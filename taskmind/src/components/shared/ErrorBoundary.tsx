import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: (error: Error, reset: () => void) => ReactNode
}

interface State {
  error: Error | null
}

function DefaultFallback({ error, onReset }: { error: Error; onReset: () => void }) {
  return (
    <div
      role="alert"
      className="mx-auto my-12 flex max-w-md flex-col items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-6 dark:border-red-900/50 dark:bg-red-950/40"
    >
      <h2 className="text-lg font-semibold text-red-900 dark:text-red-200">
        문제가 발생했어요
      </h2>
      <p className="text-sm text-red-800 dark:text-red-300">
        예상치 못한 오류로 화면을 표시할 수 없습니다. 다시 시도하거나 페이지를
        새로고침 해주세요.
      </p>
      <pre className="max-w-full overflow-x-auto rounded bg-red-100 p-2 text-xs text-red-900 dark:bg-red-950 dark:text-red-200">
        {error.message}
      </pre>
      <button
        type="button"
        onClick={onReset}
        className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
      >
        다시 시도
      </button>
    </div>
  )
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('[ErrorBoundary]', error, errorInfo)
  }

  reset = (): void => {
    this.setState({ error: null })
  }

  render(): ReactNode {
    const { error } = this.state
    if (error) {
      return this.props.fallback
        ? this.props.fallback(error, this.reset)
        : <DefaultFallback error={error} onReset={this.reset} />
    }
    return this.props.children
  }
}
