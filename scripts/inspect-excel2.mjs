import XLSX from 'xlsx';

const workbook = XLSX.readFile('Feasts Feasts Feasts.xlsx');

// Full dump of Downtown Line and Ginza
for (const sheetName of ['(2) Downtown Line', '(4) Ginza']) {
  console.log(`\n=== SHEET: "${sheetName}" ===`);
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  for (let i = 0; i < data.length; i++) {
    if (data[i] && data[i].length > 0) {
      console.log(`Row ${i}:`, JSON.stringify(data[i]));
    }
  }
}
