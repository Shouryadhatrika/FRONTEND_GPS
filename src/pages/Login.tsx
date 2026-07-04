import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { ChevronDown, Eye, EyeOff, Lock, User } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import ForgotPasswordModal from "@/components/auth/ForgotPasswordModal"

export default function Login() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()

  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState("")
  const [forgotOpen, setForgotOpen] = useState(false)
  const [demoOpen, setDemoOpen] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError("")
    try {
      await login(username, password)
      navigate("/", { replace: true })
    } catch {
      setError("Invalid username or password. Please try again.")
    }
  }

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Left: image panel */}
      <div className="relative hidden min-h-[40vh] lg:flex lg:w-1/2">
        <img
          src="/images/login-bg.png"
          alt="Hyderabad city traffic at dusk"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#0d1b2a]/90 via-[#0d1b2a]/70 to-[#29abe2]/40" />
        <div className="relative z-10 flex h-full flex-col justify-end p-12 text-white">
          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#29abe2] text-lg font-extrabold">
            TS
          </div>
          <h1 className="text-4xl font-extrabold leading-tight text-balance">Hyderabad Traffic Police</h1>
          <p className="mt-2 max-w-md text-lg font-medium text-slate-200 text-pretty">
            GPS Vehicle Tracking System
          </p>
          <p className="mt-4 max-w-md text-[13px] leading-relaxed text-slate-300">
            Real-time fleet monitoring, live tracking, and analytical reporting for the Hyderabad
            Traffic Police vehicle network.
          </p>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex w-full items-center justify-center bg-[#f0f4f8] px-5 py-12 dark:bg-[#0a121d] lg:w-1/2">
        <div className="w-full max-w-sm">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-[#0f1a28] sm:p-8">
            <img
              src="/images/tstraffic_horizantal.png"
              alt="TS Traffic Police"
              className="mb-6 max-h-[60px] w-auto"
            />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Sign in to your account</h2>
            <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
              Enter your credentials to access the dashboard.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="username" className="mb-1.5 block text-[12px] font-semibold text-slate-600 dark:text-slate-300">
                  Username
                </label>
                <div className="relative">
                  <User size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    placeholder="Enter username"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-[14px] text-slate-900 outline-none transition focus:border-[#29abe2] focus:ring-2 focus:ring-[#29abe2]/20 dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-[12px] font-semibold text-slate-600 dark:text-slate-300">
                  Password
                </label>
                <div className="relative">
                  <Lock size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Enter password"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-[14px] text-slate-900 outline-none transition focus:border-[#29abe2] focus:ring-2 focus:ring-[#29abe2]/20 dark:border-slate-700 dark:bg-[#0d1623] dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-[12px] font-medium text-red-600 dark:bg-red-500/10 dark:text-red-400">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-[13px] text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#29abe2] focus:ring-[#29abe2]"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="text-[13px] font-semibold text-[#29abe2] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center rounded-lg bg-[#29abe2] py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#1d8ec0] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setDemoOpen((s) => !s)}
                className="flex w-full items-center justify-between text-[12px] font-semibold text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                aria-expanded={demoOpen}
              >
                Demo credentials
                <ChevronDown
                  size={15}
                  className={`transition-transform ${demoOpen ? "rotate-180" : ""}`}
                />
              </button>
              {demoOpen && (
                <p className="mt-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  Jt.CP: jtcp / jtcp@123 · DCP: dcp1..dcp3 / dcp&#123;n&#125;@123 · ACP: acp1..acp8 /
                  acp&#123;n&#125;@123 · PS: ps&#123;stationId&#125; / ps&#123;stationId&#125;@123
                </p>
              )}
            </div>

            <p className="mt-6 text-center text-[11px] text-slate-400">
              © 2026 Tecdatum InfoServices Pvt.Ltd.
            </p>
          </div>
        </div>
      </div>

      {forgotOpen && <ForgotPasswordModal onClose={() => setForgotOpen(false)} />}
    </div>
  )
}
