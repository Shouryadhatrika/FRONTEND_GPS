import { useState, useEffect } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/utils/helpers"

interface Props {
  id: string
  title: string
  children: React.ReactNode
}

export default function CollapsibleChart({ id, title, children }: Props) {
  const [expanded, setExpanded] = useState(true)

  // Persist state in localStorage
  useEffect(() => {
    const stored = localStorage.getItem(`chart-${id}`)
    if (stored !== null) {
      setExpanded(stored === "true")
    }
  }, [id])

  const handleToggle = () => {
    const newState = !expanded
    setExpanded(newState)
    localStorage.setItem(`chart-${id}`, String(newState))
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgb(0_0_0_/_0.04),0_1px_3px_rgb(0_0_0_/_0.06)] dark:border-slate-800 dark:bg-[#0f1a28]">
      <button
        onClick={handleToggle}
        className="flex w-full items-center justify-between transition hover:opacity-70"
      >
        <h2 className="text-[14px] font-bold text-slate-900 dark:text-white">{title}</h2>
        <ChevronDown
          size={18}
          className={cn("text-slate-500 transition dark:text-slate-400", expanded && "rotate-180")}
        />
      </button>
      <div className={cn("mt-4 overflow-hidden transition-all duration-300", !expanded && "hidden")}>{children}</div>
    </div>
  )
}
