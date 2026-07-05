import ExcelJS from "exceljs";

export function toCsv(rows) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(",")];

  for (const row of rows) {
    lines.push(
      headers
        .map((key) => {
          const value = row[key] ?? "";
          return `"${String(value).replace(/"/g, '""')}"`;
        })
        .join(",")
    );
  }

  return lines.join("\n");
}

export async function toWorkbook(rows, sheetName = "Report") {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(sheetName);

  if (rows.length) {
    sheet.columns = Object.keys(rows[0]).map((key) => ({
      header: key,
      key,
      width: Math.max(key.length + 4, 16)
    }));
    sheet.addRows(rows);
    sheet.getRow(1).font = { bold: true };
  }

  return workbook;
}
