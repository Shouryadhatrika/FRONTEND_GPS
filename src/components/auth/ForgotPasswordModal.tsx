import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react"
import { Check, Lock, User, X } from "lucide-react"
import { cn } from "@/utils/helpers"

interface Props {
  onClose: () => void
}

const OTP_LENGTH = 6
const RESEND_SECONDS = 30

export default function ForgotPasswordModal({ onClose }: Props) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const [username, setUsername] = useState("")
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""))
  const [countdown, setCountdown] = useState(RESEND_SECONDS)
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const inputsRef = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    if (step !== 2) return
    setCountdown(RESEND_SECONDS)
    const id = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(id)
          return 0
        }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [step])

  const sendOtp = () => {
    if (!username.trim()) {
      setError("Please enter your username.")
      return
    }
    setError("")
    setOtp(Array(OTP_LENGTH).fill(""))
    setStep(2)
    setTimeout(() => inputsRef.current[0]?.focus(), 50)
  }

  const handleOtpChange = (index: number, e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "")
    if (!val) {
      setOtp((prev) => {
        const next = [...prev]
        next[index] = ""
        return next
      })
      return
    }
    const digit = val[val.length - 1]
    setOtp((prev) => {
      const next = [...prev]
      next[index] = digit
      return next
    })
    if (index < OTP_LENGTH - 1) inputsRef.current[index + 1]?.focus()
  }

  const handleOtpKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus()
    }
  }

  const verifyOtp = () => {
    if (otp.some((d) => !d)) {
      setError("Please enter the complete 6-digit OTP.")
      return
    }
    setError("")
    setStep(3)
  }

  const resetPassword = () => {
    if (password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }
    if (password !== confirm) {
      setError("Passwords do not match.")
      return
    }
    setError("")
    setStep(4)
  }

  const stepIndex = step === 4 ? 3 : step

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="animate-fade-in w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-[#0f1a28]">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {step === 4 ? "All Done" : "Reset Password"}
            </h3>
            <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
              {step === 1 && "Enter your username to receive an OTP."}
              {step === 2 && `Enter the 6-digit code sent to ${username}.`}
              {step === 3 && "Choose a new password for your account."}
              {step === 4 && "Your password has been reset successfully."}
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

        {/* Step indicator */}
        {step !== 4 && (
          <div className="mt-5 flex items-center justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <span
                  className={cn(
                    "h-2.5 w-2.5 rounded-full transition-colors",
                    s <= stepIndex ? "bg-[#29abe2]" : "bg-slate-200 dark:bg-slate-700",
                  )}
                />
                {s < 3 && (
                  <span
                    className={cn(
                      "h-0.5 w-8 rounded transition-colors",
                      s < stepIndex ? "bg-[#29abe2]" : "bg-slate-200 dark:bg-slate-700",
                    )}
                  />
                )}
              </div>
            ))}
          </div>
        )}

        <div className="mt-6">
          {step === 1 && (
            <div className="space-y-4">
              <div className="relative">
                <User size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-[14px] outline-none focus:border-[#29abe2] focus:ring-2 focus:ring-[#29abe2]/20 dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
                />
              </div>
              <button
                onClick={sendOtp}
                className="w-full rounded-lg bg-[#29abe2] py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#1d8ec0]"
              >
                Send OTP
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex justify-center gap-2">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      inputsRef.current[i] = el
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(i, e)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    className="h-12 w-11 rounded-lg border border-slate-300 bg-white text-center text-lg font-bold text-slate-900 outline-none focus:border-[#29abe2] focus:ring-2 focus:ring-[#29abe2]/20 dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
                  />
                ))}
              </div>
              <div className="text-center text-[13px] text-slate-500 dark:text-slate-400">
                {countdown > 0 ? (
                  <span>
                    Resend OTP in <span className="font-semibold text-slate-700 dark:text-slate-200">{countdown}s</span>
                  </span>
                ) : (
                  <button onClick={sendOtp} className="font-semibold text-[#29abe2] hover:underline">
                    Resend OTP
                  </button>
                )}
              </div>
              <button
                onClick={verifyOtp}
                className="w-full rounded-lg bg-[#29abe2] py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#1d8ec0]"
              >
                Verify OTP
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="relative">
                <Lock size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="New password"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-[14px] outline-none focus:border-[#29abe2] focus:ring-2 focus:ring-[#29abe2]/20 dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
                />
              </div>
              <div className="relative">
                <Lock size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-[14px] outline-none focus:border-[#29abe2] focus:ring-2 focus:ring-[#29abe2]/20 dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
                />
              </div>
              <button
                onClick={resetPassword}
                className="w-full rounded-lg bg-[#29abe2] py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#1d8ec0]"
              >
                Reset Password
              </button>
            </div>
          )}

          {step === 4 && (
            <div className="flex flex-col items-center gap-4 py-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                <Check size={28} />
              </span>
              <button
                onClick={onClose}
                className="w-full rounded-lg bg-[#29abe2] py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#1d8ec0]"
              >
                Back to Sign In
              </button>
            </div>
          )}

          {error && step !== 4 && (
            <p className="mt-3 text-center text-[12px] font-medium text-red-600 dark:text-red-400">{error}</p>
          )}
        </div>
      </div>
    </div>
  )
}
