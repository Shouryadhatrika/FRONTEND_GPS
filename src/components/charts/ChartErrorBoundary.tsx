import { Component, type ReactNode } from "react"

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

/**
 * Isolates chart rendering failures so a broken chart never takes down the
 * surrounding table / export controls.
 */
export default class ChartErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: unknown) {
    console.log("[v0] Chart failed to render:", error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-[13px] text-slate-400 shadow-sm dark:border-slate-800 dark:bg-[#0f1a28]">
          Chart could not be displayed. The table below still has the full data.
        </div>
      )
    }
    return this.props.children
  }
}
