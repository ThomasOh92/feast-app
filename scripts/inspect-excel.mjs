import XLSX from 'xlsx';

const workbook = XLSX.readFile('Feasts Feasts Feasts.xlsx');

for (const sheetName of workbook.SheetNames) {
  console.log(`\n=== SHEET: "${sheetName}" ===`);
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  // Print first 25 rows to understand structure
  for (let i = 0; i < Math.min(data.length, 25); i++) {
    console.log(`Row ${i}:`, JSON.stringify(data[i]));
  }
  console.log(`Total rows: ${data.length}`);
}
