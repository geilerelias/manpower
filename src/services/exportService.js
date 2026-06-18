import { saveAs } from "file-saver";

function normalizeRows(records) {
  return records.map((record) => record.values);
}

function escapeCell(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function exportCsv(records, filename) {
  const rows = normalizeRows(records);
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const csvRows = [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((header) => {
          const value = String(row[header] ?? "").replaceAll('"', '""');
          return `"${value}"`;
        })
        .join(",")
    )
  ];
  const csv = csvRows.join("\r\n");
  saveAs(new Blob([csv], { type: "text/csv;charset=utf-8" }), `${filename}.csv`);
}

export function exportExcel(records, filename) {
  const rows = normalizeRows(records);
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const table = `
    <html>
      <head><meta charset="UTF-8" /></head>
      <body>
        <table>
          <thead><tr>${headers.map((header) => `<th>${escapeCell(header)}</th>`).join("")}</tr></thead>
          <tbody>
            ${rows
              .map((row) => `<tr>${headers.map((header) => `<td>${escapeCell(row[header])}</td>`).join("")}</tr>`)
              .join("")}
          </tbody>
        </table>
      </body>
    </html>`;

  saveAs(new Blob([table], { type: "application/vnd.ms-excel;charset=utf-8" }), `${filename}.xls`);
}
