import type { ReportResponse } from "@/types"

interface Props {
  data: ReportResponse
}

export default function ReportTable({ data }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[13px]">
        <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wide text-slate-500 dark:bg-[#0d1623] dark:text-slate-400">
          <tr>
            <th className="px-4 py-3 font-semibold">#</th>
            {data.columns.map((c) => (
              <th key={c} className="whitespace-nowrap px-4 py-3 font-semibold">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {data.rows.map((row, i) => (
            <tr key={i} className="hover:bg-slate-50 dark:hover:bg-white/[0.03]">
              <td className="px-4 py-2.5 text-slate-400">{i + 1}</td>
              {data.columns.map((c) => (
                <td key={c} className="whitespace-nowrap px-4 py-2.5 text-slate-700 dark:text-slate-200">
                  {String(row[c] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
