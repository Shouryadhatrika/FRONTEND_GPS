import { cn } from "@/utils/helpers"

interface Props {
  label?: string
  size?: number
  className?: string
  fullHeight?: boolean
}

export default function LoadingSpinner({ label, size = 28, className, fullHeight }: Props) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400",
        fullHeight && "min-h-[240px]",
        className,
      )}
    >
      <span
        className="inline-block animate-spin rounded-full border-[3px] border-slate-200 border-t-[#29abe2] dark:border-slate-700 dark:border-t-[#29abe2]"
        style={{ width: size, height: size }}
        role="status"
        aria-label={label || "Loading"}
      />
      {label && <span className="text-[13px] font-medium">{label}</span>}
    </div>
  )
}
