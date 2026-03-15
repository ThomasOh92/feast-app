/**
 * Parse Telegram export data and generate data/telegram-media.json
 * Maps photos, videos, and comments to each feast station
 */

import { readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, "..");

const feasts = JSON.parse(
  readFileSync(join(projectRoot, "data/feasts.json"), "utf8")
);
const mainData = JSON.parse(
  readFileSync(
    join(projectRoot, "telegram-data/feast-main/result.json"),
    "utf8"
  )
);
const commentsData = JSON.parse(
  readFileSync(
    join(projectRoot, "telegram-data/feast-comments/result.json"),
    "utf8"
  )
);

// Feast date ranges inferred from Telegram messages
const FEAST_DATE_RANGES = {
  "downtown-line": { start: "2022-12-27", end: "2022-12-28" },
  "tel-part-1": { start: "2024-09-07", end: "2024-09-08" },
  ginza: { start: "2025-03-31", end: "2025-04-01" },
  "london-overground": { start: "2025-09-19", end: "2025-09-20" },
};

// Extract plain text from a message (handles string or array text fields)
function getText(msg) {
  if (!msg.text) return "";
  if (typeof msg.text === "string") return msg.text;
  return msg.text
    .map((p) => (typeof p === "string" ? p : p.text || ""))
    .join("");
}

// Get YYYY-MM-DD date string from message
function getDateStr(msg) {
  return msg.date.slice(0, 10);
}

// Determine which feast a message belongs to
function getFeastForDate(dateStr) {
  for (const [feastId, range] of Object.entries(FEAST_DATE_RANGES)) {
    if (dateStr >= range.start && dateStr <= range.end) return feastId;
  }
  return null;
}

// Normalize station name for fuzzy matching
function normalizeForMatch(name) {
  return name
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/mrt|station|blvd|boulevard/g, "");
}

// Find a matching station in feasts.json by name similarity
function findMatchingStation(text, feastId) {
  const feast = feasts.find((f) => f.id === feastId);
  if (!feast) return null;

  const textNorm = normalizeForMatch(text.slice(0, 100));

  // Fuzzy match against station names
  for (const station of feast.stations) {
    const sNorm = normalizeForMatch(station.station);
    if (textNorm.includes(sNorm) || sNorm.includes(textNorm.slice(0, 8))) {
      return station.station;
    }
  }

  // Try station-code-based matching by extracting number from text
  const codePatterns = {
    "downtown-line": /\bDT[-\s]?(\d+)/i,
    "tel-part-1": /\bTE[L]?[-\s]?(\d+)/i,
    ginza: /\bG[-\s]?(\d+)\b/i,
    "london-overground": /\bWR[-\s]?(\d+)/i,
  };

  const pattern = codePatterns[feastId];
  if (pattern) {
    const match = text.match(pattern);
    if (match) {
      const num = parseInt(match[1]);
      // For Ginza, station number in Telegram = station.number in feasts.json
      // For others, try to find by matching DT number to station index
      // Map DT codes to station names using known mapping
      const dtStationMap = {
        1: "Bukit Panjang",
        2: "Cashew",
        3: "Hillview",
        5: "Beauty World", // DT4 Hume is skipped
        6: "King Albert Park",
        7: "Sixth Avenue",
        8: "Tan Kah Kee",
        9: "Botanic Gardens",
        10: "Stevens",
        11: "Newton",
        12: "Little India",
        13: "Rochor",
        14: "Bugis",
        15: "Promenade",
        16: "Bayfront",
        17: "Downtown",
        18: "Telok Ayer",
        19: "Chinatown",
      };
      const telStationMap = {
        1: "Woodlands North",
        2: "Woodlands",
        3: "Woodlands South",
        4: "Springleaf",
        5: "Lentor",
        6: "Mayflower",
        7: "Bright Hill",
        8: "Upper Thomson",
        9: "Caldecott",
        10: "Stevens",
        11: "Napier",
        12: "Orchard Blvd",
        13: "Orchard",
        14: "Great World",
        15: "Havelock",
        16: "Outram Park",
        17: "Outram Park", // TE17 = same as 16 in our data
      };
      const ginzaStationMap = {
        2: "Omote-sando",
        3: "Gaiemmae",
        4: "Aoyama-itchome",
        5: "Akasaka-mitsuke",
        6: "Tameike-sanno",
        7: "Toranomon",
        8: "Shimbashi",
        9: "Ginza",
        10: "Kyobashi",
        11: "Nihombashi",
        12: "Mitsukoshimae",
        13: "Kanda",
        14: "Suehirocho",
        15: "Ueno-hirokoji",
        16: "Ueno",
        17: "Inaricho",
        18: "Tawaramachi",
        19: "Asakusa",
      };
      const wrStationMap = {
        1: "Highbury and Islington",
        2: "Canonbury",
        3: "Dalston Junction",
        4: "Haggerston",
        5: "Hoxton",
        6: "Shoreditch High Street",
        7: "Whitechapel",
        8: "Shadwell",
        9: "Wapping",
        10: "Rotherhite",
        11: "Canada Water",
        12: "Surrey Quays",
        13: "New Cross",
      };

      const maps = {
        "downtown-line": dtStationMap,
        "tel-part-1": telStationMap,
        ginza: ginzaStationMap,
        "london-overground": wrStationMap,
      };

      const stationName = maps[feastId]?.[num];
      if (stationName) return stationName;
    }
  }

  return null;
}

// Check if a message is a station header (has substantial food-related text)
function isStationHeader(text, feastId) {
  if (text.length < 30) return false;

  const codePatterns = {
    "downtown-line": /\bDT[-\s]?(\d+)|Bukit Panjang|Cashew|Hillview/i,
    "tel-part-1":
      /\bTE[L]?[-\s]?(\d+)|Woodlands North|Woodlands[^s]|Springleaf|Lentor|Mayflower|Bright Hill/i,
    ginza: /\bG[-\s]?(\d+)\b/i,
    "london-overground": /\bWR[-\s]?(\d+)/i,
  };

  return codePatterns[feastId]?.test(text) ?? false;
}

// ─── Build output structure ───────────────────────────────────────────────────

const output = {};

// Initialize with empty media for all feasts that have Telegram data
for (const [feastId] of Object.entries(FEAST_DATE_RANGES)) {
  const feast = feasts.find((f) => f.id === feastId);
  if (!feast) continue;
  output[feastId] = { stations: {} };
  for (const station of feast.stations) {
    output[feastId].stations[station.station] = {
      photos: [],
      videos: [],
      description: "",
      comments: [],
    };
  }
}

// ─── Process feast-main messages ─────────────────────────────────────────────

let currentFeastId = null;
let currentStation = null;

for (const msg of mainData.messages) {
  if (msg.type !== "message") continue;

  const dateStr = getDateStr(msg);
  const feastId = getFeastForDate(dateStr);
  if (!feastId || !output[feastId]) continue;

  if (feastId !== currentFeastId) {
    currentFeastId = feastId;
    currentStation = null;
  }

  const text = getText(msg);

  // Try to identify a new station header
  if (isStationHeader(text, feastId)) {
    const stationName = findMatchingStation(text, feastId);
    if (stationName && output[feastId].stations[stationName]) {
      currentStation = stationName;
      // Set description from the text (trim to reasonable length)
      if (!output[feastId].stations[stationName].description) {
        output[feastId].stations[stationName].description = text.trim();
      }
    }
  }

  // Add media to current station
  if (currentStation && output[feastId].stations[currentStation]) {
    if (msg.photo) {
      const photoPath = `/telegram-data/feast-main/${msg.photo}`;
      if (
        !output[feastId].stations[currentStation].photos.includes(photoPath)
      ) {
        output[feastId].stations[currentStation].photos.push(photoPath);
      }
    }
    if (msg.file && msg.media_type === "video_file") {
      const videoPath = `/telegram-data/feast-main/${msg.file}`;
      if (
        !output[feastId].stations[currentStation].videos.includes(videoPath)
      ) {
        output[feastId].stations[currentStation].videos.push(videoPath);
      }
    }
  }
}

// ─── Process feast-comments messages ─────────────────────────────────────────

// Build a map of feast-comments message ID → station name (from forwarded posts)
const commentsStationMap = new Map(); // msg_id → { feastId, stationName }

let commentsFeastId = null;
let commentsCurrentStation = null;
let lastForwardedMsgId = null;

for (const msg of commentsData.messages) {
  if (msg.type !== "message") continue;

  const dateStr = getDateStr(msg);
  const feastId = getFeastForDate(dateStr);
  if (!feastId || !output[feastId]) continue;

  const text = getText(msg);
  const isForwarded = !!msg.forwarded_from;

  // Forwarded messages are the station posts
  if (isForwarded && isStationHeader(text, feastId)) {
    const stationName = findMatchingStation(text, feastId);
    if (stationName && output[feastId].stations[stationName]) {
      commentsStationMap.set(msg.id, { feastId, stationName });
      commentsFeastId = feastId;
      commentsCurrentStation = stationName;
      lastForwardedMsgId = msg.id;

      // Also add photos from feast-comments forwarded posts (may differ from feast-main)
      if (msg.photo) {
        const photoPath = `/telegram-data/feast-comments/${msg.photo}`;
        const existing = output[feastId].stations[stationName].photos;
        if (!existing.includes(photoPath)) {
          existing.push(photoPath);
        }
      }
    }
  } else if (isForwarded && msg.photo && commentsCurrentStation && commentsFeastId) {
    // Additional photos forwarded for the current station
    const photoPath = `/telegram-data/feast-comments/${msg.photo}`;
    const existing = output[commentsFeastId].stations[commentsCurrentStation].photos;
    if (!existing.includes(photoPath)) {
      existing.push(photoPath);
    }
    if (lastForwardedMsgId) {
      commentsStationMap.set(msg.id, {
        feastId: commentsFeastId,
        stationName: commentsCurrentStation,
      });
    }
  } else if (isForwarded && msg.file && msg.media_type === "video_file" && commentsCurrentStation && commentsFeastId) {
    // Video from forwarded post
    const videoPath = `/telegram-data/feast-comments/${msg.file}`;
    const existing = output[commentsFeastId].stations[commentsCurrentStation].videos;
    if (!existing.includes(videoPath)) {
      existing.push(videoPath);
    }
    if (lastForwardedMsgId) {
      commentsStationMap.set(msg.id, {
        feastId: commentsFeastId,
        stationName: commentsCurrentStation,
      });
    }
  }
}

// Second pass: collect participant comments (replies to station posts)
for (const msg of commentsData.messages) {
  if (msg.type !== "message") continue;
  if (msg.forwarded_from) continue; // Skip forwarded posts
  if (!msg.from) continue; // Skip service messages

  const text = getText(msg);
  if (!text || text.length < 2) continue;

  const replyToId = msg.reply_to_message_id;
  if (!replyToId) continue;

  // Find which station this comment belongs to
  const stationInfo = commentsStationMap.get(replyToId);
  if (!stationInfo) continue;

  const { feastId, stationName } = stationInfo;
  if (!output[feastId]?.stations[stationName]) continue;

  output[feastId].stations[stationName].comments.push({
    from: msg.from,
    text: text.trim(),
    date: msg.date,
  });
}

// ─── Write output ─────────────────────────────────────────────────────────────

const outputPath = join(projectRoot, "data/telegram-media.json");
writeFileSync(outputPath, JSON.stringify(output, null, 2));

// Print summary
for (const [feastId, data] of Object.entries(output)) {
  console.log(`\n=== ${feastId} ===`);
  for (const [stationName, media] of Object.entries(data.stations)) {
    if (
      media.photos.length > 0 ||
      media.videos.length > 0 ||
      media.comments.length > 0
    ) {
      console.log(
        `  ${stationName}: ${media.photos.length} photos, ${media.videos.length} videos, ${media.comments.length} comments`
      );
    }
  }
}

console.log(`\nDone! Output written to ${outputPath}`);
