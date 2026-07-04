import { FileSpreadsheet, FileText } from "lucide-react"
import { exportToExcel, exportToPdf, type TableValue } from "@/utils/export"
import { cn } from "@/utils/helpers"

interface Props {
  columns: string[]
  rows: Array<Record<string, TableValue>>
  fileName: string
  title: string
  disabled?: boolean
  size?: "sm" | "md"
}

export default function ExportButtons({ columns, rows, fileName, title, disabled, size = "md" }: Props) {
  const isEmpty = disabled || rows.length === 0
  const base = cn(
    "inline-flex items-center gap-1.5 rounded-lg font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50",
    size === "sm" ? "px-2.5 py-1.5 text-[12px]" : "px-3 py-2 text-[13px]",
  )

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => exportToExcel(columns, rows, fileName)}
        disabled={isEmpty}
        className={cn(base, "bg-emerald-600 hover:bg-emerald-700")}
      >
        <FileSpreadsheet size={size === "sm" ? 14 : 16} />
        Excel
      </button>
      <button
        type="button"
        onClick={() => exportToPdf(columns, rows, fileName, title)}
        disabled={isEmpty}
        className={cn(base, "bg-red-600 hover:bg-red-700")}
      >
        <FileText size={size === "sm" ? 14 : 16} />
        PDF
      </button>
    </div>
  )
}
