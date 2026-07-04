import { useState } from "react"
import { Check, Lock, X } from "lucide-react"

interface Props {
  onClose: () => void
}

export default function ChangePasswordModal({ onClose }: Props) {
  const [current, setCurrent] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const handleSubmit = () => {
    if (!current.trim()) {
      setError("Please enter your current password.")
      return
    }
    if (password.length < 6) {
      setError("New password must be at least 6 characters.")
      return
    }
    if (password !== confirm) {
      setError("Passwords do not match.")
      return
    }
    setError("")
    setSuccess(true)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="animate-fade-in w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-[#0f1a28]">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {success ? "Password Updated" : "Change Password"}
            </h3>
            <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
              {success
                ? "Your password has been changed successfully."
                : "Enter your current and new password to update your account."}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-6">
          {!success ? (
            <div className="space-y-4">
              <div className="relative">
                <Lock size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={current}
                  onChange={(e) => setCurrent(e.target.value)}
                  placeholder="Current password"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-[14px] outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/20 dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
                />
              </div>
              <div className="relative">
                <Lock size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="New password"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-[14px] outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/20 dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
                />
              </div>
              <div className="relative">
                <Lock size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-[14px] outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/20 dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
                />
              </div>
              <button
                onClick={handleSubmit}
                className="w-full rounded-lg bg-[#2563eb] py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#1d4ed8]"
              >
                Update Password
              </button>
              {error && <p className="text-center text-[12px] font-medium text-red-600 dark:text-red-400">{error}</p>}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 py-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                <Check size={28} />
              </span>
              <button
                onClick={onClose}
                className="w-full rounded-lg bg-[#2563eb] py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#1d4ed8]"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
