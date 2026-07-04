import { useEffect, useRef, useState } from "react"
import { Send, X } from "lucide-react"
import type { Vehicle } from "@/types"
import { askAssistant, type AssistantMessage, type AssistantResult } from "@/api/assistant"
import { useAuth } from "@/contexts/AuthContext"
import { cn } from "@/utils/helpers"
import { actionLog } from "@/utils/actionLog"

interface Props {
  vehicles: Vehicle[]
  onClose: () => void
  onTrackVehicles?: (vehicleIds: number[]) => void
  onToggleGeofences?: (show: boolean) => void
}

export default function AssistantPanel({ vehicles, onClose, onTrackVehicles, onToggleGeofences }: Props) {
  const { user } = useAuth()
  const [messages, setMessages] = useState<AssistantMessage[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [actionToConfirm, setActionToConfirm] = useState<AssistantResult | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, actionToConfirm])

  const handleSubmit = async () => {
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput("")
    setMessages((prev) => [...prev, { role: "user", content: userMessage }])
    setLoading(true)

    try {
      const result = await askAssistant(userMessage, messages, {
        vehicles,
        userRole: user?.role ?? "PS",
      })

      setMessages((prev) => [...prev, { role: "assistant", content: result.text }])

      if (result.action) {
        setActionToConfirm(result)
      }
    } catch (error) {
      setMessages((prev) => [...prev, { role: "assistant", content: "Something went wrong. Please try again." }])
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleExecuteAction = async (result: AssistantResult) => {
    if (!result.action) return

    const action = result.action
    const { type, params } = action

    // TODO: backend permission check
    if (type === "trackVehicles" && onTrackVehicles && "vehicleIds" in params) {
      onTrackVehicles(params.vehicleIds as number[])
      actionLog.log({
        action: type,
        params,
        result: { success: true },
      })
    } else if (type === "toggleGeofences" && onToggleGeofences && "show" in params) {
      onToggleGeofences(params.show as boolean)
      actionLog.log({
        action: type,
        params,
        result: { success: true },
      })
    }

    setActionToConfirm(null)
    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: `✓ ${action.type === "trackVehicles" ? "Tracking vehicles on the map" : "Geofence overlay updated"}` },
    ])
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="fixed right-4 bottom-20 w-96 max-w-[calc(100vw-2rem)] h-[500px] flex flex-col rounded-2xl bg-white shadow-2xl dark:bg-[#0f1a28] border border-slate-200 dark:border-slate-700 animate-fade-in z-40">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
        <div>
          <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white">AI Assistant</h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Traffic management helper</p>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 p-4">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center">
            <div>
              <p className="text-[12px] text-slate-600 dark:text-slate-400 max-w-xs">
                Ask me about vehicles, reports, alerts, or geofences. I&apos;ll help you manage your fleet.
              </p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <div key={i} className={cn("flex gap-2", msg.role === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-xs rounded-lg px-3 py-2 text-[12px] leading-relaxed",
                    msg.role === "user"
                      ? "bg-[#2563eb] text-white"
                      : "bg-slate-100 text-slate-900 dark:bg-slate-900 dark:text-slate-100",
                  )}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {actionToConfirm && (
              <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-900 dark:bg-blue-500/10">
                <p className="text-[12px] font-medium text-slate-900 dark:text-white mb-2">{actionToConfirm.text}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleExecuteAction(actionToConfirm)}
                    className="flex-1 rounded-lg bg-[#2563eb] px-2.5 py-1.5 text-[11px] font-medium text-white transition hover:bg-[#1d4ed8]"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setActionToConfirm(null)}
                    className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-slate-200 p-3 dark:border-slate-700">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about vehicles..."
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-[12px] outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/20 dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
            disabled={loading}
          />
          <button
            onClick={handleSubmit}
            disabled={!input.trim() || loading}
            className="rounded-lg bg-[#2563eb] p-2 text-white transition hover:bg-[#1d4ed8] disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Send"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
