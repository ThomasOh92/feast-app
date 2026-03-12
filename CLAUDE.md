# Feast History App

## What is this?
A Next.js app showcasing the food adventure history of Thomas, Derhui, and Eugene. They ride transit lines (mostly Singapore MRT, also London and Tokyo), each pick food at assigned stations, eat everything in a day, then force-rank each other's choices.

## Participants
- **Thomas** (the app owner)
- **Derhui** (aka DH, Der Hui)
- **Eugene**

## Scoring System
- Each person is assigned stations and picks a food choice
- You **cannot rank your own** station's food
- Rankings are force-ranked: 1 = best, higher = worse
- **Place Points** = sum of ranks from the other two raters (lower = better)
- **Winner** = person whose stations have the lowest total Place Points
- Lifetime league sorted by total accumulated score (lower = better). Wins are not a separate metric.

## Data
- Source of truth: `Feasts Feasts Feasts.xlsx` (7 sheets)
- Extracted to `data/feasts.json` via `node scripts/extract-excel.mjs`
- MRT station coordinates in `data/mrt-stations.json` (173 stations, 6 lines)
- Non-competitive feasts: Semi Circle, East-West Line (early experiments)
- Competitive feasts: London Overground, Purple Line, Downtown Line, TEL Part 1, Ginza
- Downtown Line has incomplete data (Eugene's individual ratings missing)

## Tech Stack
- Next.js (App Router) + TypeScript + Tailwind CSS
- `xlsx` for Excel parsing
- `react-leaflet` + Leaflet for interactive Singapore MRT map
- Clean & minimal design (white bg, generous whitespace)

## Project Structure
- `app/` — pages (home, feast/[id], stats, map)
- `components/` — MrtMap (client-side, dynamically imported)
- `lib/types.ts` — TypeScript types
- `lib/feasts.ts` — data loading + utility functions
- `data/` — static JSON data files
- `scripts/` — Excel extraction scripts

## Commands
- `npm run dev` — start dev server
- `npx next build` — production build
- `node scripts/extract-excel.mjs` — re-extract data from Excel
