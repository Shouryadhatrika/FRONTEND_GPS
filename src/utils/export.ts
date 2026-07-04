import * as XLSX from "xlsx"
import { jsPDF } from "jspdf"
import autoTable from "jspdf-autotable"

export type TableValue = string | number

/** Export an array of row objects (keyed by column header) to an .xlsx file. */
export function exportToExcel(columns: string[], rows: Array<Record<string, TableValue>>, fileName: string): void {
  const data = rows.map((row) => {
    const ordered: Record<string, TableValue> = {}
    columns.forEach((c) => {
      ordered[c] = row[c] ?? ""
    })
    return ordered
  })
  const worksheet = XLSX.utils.json_to_sheet(data, { header: columns })
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, "Data")
  XLSX.writeFile(workbook, `${fileName}.xlsx`)
}

/** Export tabular data to a landscape PDF with a title using jspdf-autotable. */
export function exportToPdf(
  columns: string[],
  rows: Array<Record<string, TableValue>>,
  fileName: string,
  title: string,
): void {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" })
  doc.setFontSize(14)
  doc.setTextColor("#0d1b2a")
  doc.text(title, 40, 36)
  doc.setFontSize(9)
  doc.setTextColor("#64748b")
  doc.text(`Generated: ${new Date().toLocaleString("en-IN")}`, 40, 52)

  autoTable(doc, {
    startY: 64,
    head: [columns],
    body: rows.map((row) => columns.map((c) => String(row[c] ?? ""))),
    styles: { fontSize: 8, cellPadding: 4 },
    headStyles: { fillColor: [41, 171, 226], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [240, 244, 248] },
    margin: { left: 40, right: 40 },
  })

  doc.save(`${fileName}.pdf`)
}
