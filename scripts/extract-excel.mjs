import XLSX from 'xlsx';
import { writeFileSync, mkdirSync } from 'fs';

const workbook = XLSX.readFile('Feasts Feasts Feasts.xlsx');

function normalizeIC(ic) {
  if (!ic || ic === '-' || ic === 'N/A' || ic === 'No IC' || ic === 'Not Assigned') return ic || 'Not Assigned';
  const lower = String(ic).toLowerCase().trim();
  if (lower === 'thomas' || lower === 'thom') return 'Thomas';
  if (lower === 'derhui' || lower === 'der hui' || lower === 'dh') return 'Derhui';
  if (lower === 'eugene') return 'Eugene';
  return ic;
}

function parseRating(val) {
  if (val === null || val === undefined || val === '' || val === '-') return null;
  const num = Number(val);
  return isNaN(num) ? null : num;
}

function extractLink(text) {
  if (!text) return undefined;
  const str = String(text);
  const match = str.match(/https?:\/\/[^\s,)]+/);
  return match ? match[0] : undefined;
}

// ===================== LONDON =====================
function parseLondon() {
  const sheet = workbook.Sheets['windrush line overground London'];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  // Cols: #, Station, Time Target, Selection, Link, IC, DH Rating, Eugene Rating, Thomas Rating, Place Points
  const stations = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || !row[1] || !row[3]) continue;
    const ic = normalizeIC(row[5]);
    if (ic === '-') continue; // skip unassigned
    stations.push({
      number: row[0],
      station: String(row[1]).trim(),
      selection: String(row[3]).trim(),
      link: row[4] ? String(row[4]).trim() : extractLink(row[3]),
      picker: ic,
      ratings: {
        Derhui: parseRating(row[6]),
        Eugene: parseRating(row[7]),
        Thomas: parseRating(row[8]),
      },
      placePoints: parseRating(row[9]),
    });
  }

  // Calculate total scores per person (sum of placePoints for their stations)
  const totalScores = { Thomas: 0, Derhui: 0, Eugene: 0 };
  for (const s of stations) {
    if (s.picker === 'Thomas' || s.picker === 'Derhui' || s.picker === 'Eugene') {
      if (s.placePoints != null) {
        totalScores[s.picker] += s.placePoints;
      }
    }
  }

  // Lower total = better
  const winner = Object.entries(totalScores).sort((a, b) => a[1] - b[1])[0][0];

  return {
    id: 'london-overground',
    name: 'Windrush Line Overground',
    displayName: 'Windrush Line Overground London',
    city: 'London',
    competitive: true,
    stations,
    totalScores,
    winner,
  };
}

// ===================== SEMI CIRCLE =====================
function parseSemiCircle() {
  const sheet = workbook.Sheets['Semi Circle Feast'];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  // Cols: Station, Owner, Food, Address, Website, ?, Alternative
  const stations = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || !row[0]) continue;
    stations.push({
      number: i,
      station: String(row[0]).trim(),
      selection: row[2] ? String(row[2]).trim() : 'TBD',
      link: row[4] ? String(row[4]).trim() : undefined,
      picker: normalizeIC(row[1]),
      ratings: {},
    });
  }
  return {
    id: 'semi-circle',
    name: 'Semi Circle Feast',
    displayName: 'Semi Circle Feast',
    city: 'Singapore',
    competitive: false,
    stations,
  };
}

// ===================== EW LINE =====================
function parseEWLine() {
  const sheet = workbook.Sheets['EW Line'];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  // Cols: No, Station Number, Station Name, Interchange/Notes, Food Options, ?, Whose Job
  const stations = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row[0] === undefined || !row[2]) continue;
    stations.push({
      number: row[0],
      station: String(row[2]).trim(),
      selection: row[4] ? String(row[4]).trim().split('\n')[0] : 'TBD',
      link: extractLink(row[3]),
      notes: row[3] ? String(row[3]).trim().substring(0, 200) : undefined,
      picker: normalizeIC(row[6]),
      ratings: {},
    });
  }
  return {
    id: 'ew-line',
    name: 'East-West Line',
    displayName: 'East-West Line',
    city: 'Singapore',
    competitive: false,
    stations,
  };
}

// ===================== PURPLE LINE =====================
function parsePurpleLine() {
  const sheet = workbook.Sheets['(1) Purple Line'];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  // Cols: #, Station, Notes, Selection, Time Target, IC, DH Rating, Eugene Rating, Thomas Rating
  const stations = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || !row[1] || !row[3] || String(row[3]).trim() === '') continue;
    const ic = normalizeIC(row[5]);
    stations.push({
      number: row[0],
      station: String(row[1]).trim(),
      selection: String(row[3]).trim().split('\n')[0],
      notes: row[2] ? String(row[2]).trim() : undefined,
      picker: ic,
      ratings: {
        Derhui: parseRating(row[6]),
        Eugene: parseRating(row[7]),
        Thomas: parseRating(row[8]),
      },
    });
  }

  // Calculate place points per station
  for (const s of stations) {
    const vals = Object.values(s.ratings).filter(v => v != null);
    s.placePoints = vals.reduce((sum, v) => sum + v, 0);
  }

  // Total scores from Excel (rows 20-22)
  const totalScores = { Derhui: 51, Thomas: 54, Eugene: 60 };
  const winner = 'Derhui';

  return {
    id: 'purple-line',
    name: 'Purple Line',
    displayName: '(1) Purple Line',
    city: 'Singapore',
    competitive: true,
    stations,
    totalScores,
    winner,
  };
}

// ===================== DOWNTOWN LINE =====================
function parseDowntownLine() {
  const sheet = workbook.Sheets['(2) Downtown Line'];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  // Same headers as Purple. Rows 1-17 are scored. 18+ are unscored.
  const stations = [];
  for (let i = 1; i <= 34; i++) {
    const row = rows[i];
    if (!row || !row[1]) continue;
    const ic = normalizeIC(row[5]);
    const hasRatings = row[6] != null || row[7] != null || row[8] != null;
    stations.push({
      number: row[0],
      station: String(row[1]).trim(),
      selection: row[3] ? String(row[3]).trim().split('\n')[0].split('\r')[0] : 'TBD',
      link: extractLink(row[3]),
      notes: hasRatings ? undefined : (i > 17 ? 'unscored' : undefined),
      picker: ic,
      ratings: {
        Derhui: parseRating(row[6]),
        Eugene: parseRating(row[7]),
        Thomas: parseRating(row[8]),
      },
    });
  }

  for (const s of stations) {
    const vals = Object.values(s.ratings).filter(v => v != null);
    if (vals.length > 0) {
      s.placePoints = vals.reduce((sum, v) => sum + v, 0);
    }
  }

  // Eugene's individual ratings are missing from the spreadsheet.
  // Only DH and Thomas ratings available. Scores incomplete.
  return {
    id: 'downtown-line',
    name: 'Downtown Line',
    displayName: '(2) Downtown Line',
    city: 'Singapore',
    competitive: true,
    stations,
    totalScores: { Derhui: undefined, Thomas: undefined, Eugene: undefined },
    winner: undefined, // Cannot determine without Eugene's ratings
    notes: "Eugene's individual ratings were not recorded. Full scoring unavailable.",
  };
}

// ===================== TEL PART 1 =====================
function parseTEL() {
  const sheet = workbook.Sheets['(3) TEL Part 1'];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  // Cols: #, Station, Notes, Time Target, IC, Selection, DH Rating, Eugene Rating, Thomas Rating
  // NOTE: column order differs from Purple/Downtown!
  const stations = [];
  for (let i = 1; i <= 16; i++) {
    const row = rows[i];
    if (!row || !row[1]) continue;
    const ic = normalizeIC(row[4]);
    stations.push({
      number: row[0],
      station: String(row[1]).trim(),
      selection: row[5] ? String(row[5]).trim().split('\n')[0].split('\r')[0] : 'TBD',
      link: extractLink(row[5]),
      notes: row[2] ? String(row[2]).trim() : undefined,
      picker: ic,
      ratings: {
        Derhui: parseRating(row[6]),
        Eugene: parseRating(row[7]),
        Thomas: parseRating(row[8]),
      },
    });
  }

  for (const s of stations) {
    const vals = Object.values(s.ratings).filter(v => v != null);
    s.placePoints = vals.reduce((sum, v) => sum + v, 0);
  }

  // From Excel row 22: "Der Hui 68, Eugene 45, Thom 52"
  const totalScores = { Derhui: 68, Eugene: 45, Thomas: 52 };
  const winner = 'Eugene';

  return {
    id: 'tel-part-1',
    name: 'Thomson-East Coast Line (Part 1)',
    displayName: '(3) TEL Part 1',
    city: 'Singapore',
    competitive: true,
    stations,
    totalScores,
    winner,
  };
}

// ===================== GINZA =====================
function parseGinza() {
  const sheet = workbook.Sheets['(4) Ginza'];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  // Cols: #, Station, Notes, Selection, Link, Time Target, IC, DH Rating, Eugene Rating, Thomas Rating
  const stations = [];
  for (let i = 1; i <= 19; i++) {
    const row = rows[i];
    if (!row || !row[1]) continue;
    const ic = normalizeIC(row[6]);
    if (ic === 'No IC') continue; // skip Shibuya
    stations.push({
      number: row[0],
      station: String(row[1]).trim(),
      selection: row[3] ? String(row[3]).trim().split('\n')[0].split('\r')[0] : 'TBD',
      link: row[4] ? String(row[4]).trim() : undefined,
      notes: row[2] ? String(row[2]).trim() : undefined,
      picker: ic,
      ratings: {
        Derhui: parseRating(row[7]),
        Eugene: parseRating(row[8]),
        Thomas: parseRating(row[9]),
      },
    });
  }

  for (const s of stations) {
    const vals = Object.values(s.ratings).filter(v => v != null);
    s.placePoints = vals.reduce((sum, v) => sum + v, 0);
  }

  // From Excel rows 23-25: raw sums (lower=better) DH=70, Thom=74, Eugene=90
  const totalScores = { Derhui: 70, Thomas: 74, Eugene: 90 };
  const winner = 'Derhui';

  return {
    id: 'ginza',
    name: 'Ginza Line',
    displayName: '(4) Ginza Line',
    city: 'Tokyo',
    competitive: true,
    stations,
    totalScores,
    winner,
  };
}

// ===================== MAIN =====================
const feasts = [
  parseSemiCircle(),
  parseEWLine(),
  parseLondon(),
  parsePurpleLine(),
  parseDowntownLine(),
  parseTEL(),
  parseGinza(),
];

mkdirSync('data', { recursive: true });
writeFileSync('data/feasts.json', JSON.stringify(feasts, null, 2));

console.log('Extracted feasts:');
for (const f of feasts) {
  console.log(`  ${f.displayName} (${f.city}) — ${f.stations.length} stations — competitive: ${f.competitive}${f.winner ? ` — winner: ${f.winner}` : ''}`);
}
console.log('\nWritten to data/feasts.json');
