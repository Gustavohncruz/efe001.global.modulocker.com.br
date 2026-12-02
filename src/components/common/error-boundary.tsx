import { Component, type ErrorInfo, type ReactNode } from 'react'
import { IconAlertTriangle } from '@tabler/icons-react'
import { Button } from '@/components/form'
import { isChunkLoadError, reloadForNewVersion } from '@/helpers/chunk-reload'
import { useTheme } from '@/theme'

interface ErrorFallbackProps {
  onRetry: () => void
}

const ErrorFallback = ({ onRetry }: ErrorFallbackProps) => {
  const { theme } = useTheme()

  return (
    <div className="flex min-h-[60vh] flex-1 flex-col items-center justify-center gap-4 p-8">
      <div
        className="flex w-full max-w-xl flex-col items-center gap-3 rounded-xl border p-8 text-center"
        style={{
          backgroundColor: theme.background.primary,
          borderColor: theme.border.secondary
        }}
      >
        <span style={{ color: theme.text.error }}>
          <IconAlertTriangle size={48} />
        </span>
        <span className="text-base" style={{ color: theme.text.primary }}>
          Não foi possível exibir esta tela
        </span>
        <span className="text-sm" style={{ color: theme.text.opacity }}>
          Tente novamente. Se o problema continuar, recarregue a aplicação.
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button label="Tentar novamente" variant="outline" onClick={onRetry} />
        <Button
          label="Recarregar aplicação"
          onClick={() => window.location.reload()}
        />
      </div>
    </div>
  )
}

interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
  resetKey?: unknown
}

interface ErrorBoundaryState {
  error: Error | null
  reloading: boolean
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null, reloading: false }

  /**
   * @param error erro lançado por qualquer descendente
   * @returns estado que troca a árvore quebrada pelo fallback
   */
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error, reloading: isChunkLoadError(error) }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (isChunkLoadError(error) && reloadForNewVersion()) return

    this.setState({ reloading: false })
    console.error('[error-boundary]', error, info.componentStack)
  }

  componentDidUpdate(previous: ErrorBoundaryProps) {
    if (this.state.error && previous.resetKey !== this.props.resetKey) {
      this.handleRetry()
    }
  }

  handleRetry = () => this.setState({ error: null, reloading: false })

  render() {
    const { error, reloading } = this.state

    if (!error) return this.props.children
    if (reloading) return null

    return this.props.fallback ?? <ErrorFallback onRetry={this.handleRetry} />
  }
}

export { ErrorBoundary }
