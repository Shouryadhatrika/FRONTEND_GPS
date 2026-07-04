import { ChevronDown, X } from "lucide-react"
import { useState } from "react"
import { cn } from "@/utils/helpers"

interface FAQ {
  id: number
  question: string
  answer: string
}

interface Props {
  onClose: () => void
}

const FAQS: FAQ[] = [
  {
    id: 1,
    question: "How do I track a vehicle in real-time?",
    answer:
      "Go to the Live Tracking page, select one or more vehicles from the left panel, and click Search. The map will update in real-time with vehicle positions and routes. You can also enable geofence overlays to monitor restricted zones.",
  },
  {
    id: 2,
    question: "What do the vehicle status indicators mean?",
    answer:
      "Green = Online (active), Yellow = Idle (parked), Red = Offline (no signal), Orange = Ignition On (in motion). Hover over the status badge in any view to see the last known position and timestamp.",
  },
  {
    id: 3,
    question: "How can I view historical routes?",
    answer:
      "Click History, select a vehicle and date range, then click Load. The map shows the complete route taken that day. Use the seek scrubber to jump to any point in time and view speed, location, and idle data at that moment.",
  },
  {
    id: 4,
    question: "How do I generate and export reports?",
    answer:
      "Navigate to any report page (Performance, Distance, Speed, etc.). Use the filters to narrow by zone, police station, or date. Click Generate Report, then Export as PDF or Excel. Filters and date ranges are retained for easy re-runs.",
  },
  {
    id: 5,
    question: "What notifications will I receive?",
    answer:
      "You can receive alerts for geofence breaches, ignition on/off, no signal (GPS loss), and overspeed events. See all notifications in the Alerts page, filterable by type and vehicle. Mark individual or all notifications as read.",
  },
  {
    id: 6,
    question: "Can I change my password?",
    answer:
      "Yes. Click your profile icon (top-right), select Reset Password, then enter your current password and new password. Password changes take effect immediately on your next login.",
  },
  {
    id: 7,
    question: "What is the AI assistant for?",
    answer:
      "The floating Sparkles icon opens a chat assistant. Ask natural questions like 'Show me all offline vehicles' or 'Track TS09PA6386' and the assistant will propose actions. Confirm or deny before any action executes.",
  },
  {
    id: 8,
    question: "How do I contact support?",
    answer:
      "Open your profile and select Contacts. All station and support phone numbers are listed there with direct calling. For technical issues, contact the Support Team at +91-40-2345-6800.",
  },
]

export default function FaqModal({ onClose }: Props) {
  const [expanded, setExpanded] = useState<Set<number>>(new Set())

  const toggle = (id: number) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="animate-fade-in w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl dark:bg-[#0f1a28] max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between sticky top-0 bg-white dark:bg-[#0f1a28] pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">FAQs</h3>
            <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">Frequently asked questions</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-4 space-y-2">
          {FAQS.map((faq) => {
            const isOpen = expanded.has(faq.id)
            return (
              <div
                key={faq.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-900/30 overflow-hidden"
              >
                <button
                  onClick={() => toggle(faq.id)}
                  className={cn(
                    "w-full flex items-center justify-between p-4 text-left transition-colors",
                    isOpen ? "bg-slate-50 dark:bg-slate-800/50" : "hover:bg-slate-50 dark:hover:bg-slate-800/30",
                  )}
                >
                  <p className="text-[13px] font-semibold text-slate-900 dark:text-white">{faq.question}</p>
                  <ChevronDown
                    size={18}
                    className={cn("flex-shrink-0 text-slate-500 transition-transform", isOpen && "rotate-180")}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-200 dark:border-slate-700 px-4 py-3 bg-white dark:bg-[#0f1a28]">
                    <p className="text-[12px] text-slate-600 dark:text-slate-400 leading-relaxed">{faq.answer}</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
