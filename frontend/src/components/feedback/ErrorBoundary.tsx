import { AlertOctagon, RefreshCw } from 'lucide-react'
import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

interface ErrorBoundaryProps {
  children: ReactNode
  /** Judul fallback; beda untuk batas global vs batas per-layout. */
  title?: string
  /** Nilai yang berubah (mis. pathname) ⇒ batas direset otomatis saat navigasi. */
  resetKey?: string
}

interface ErrorBoundaryState {
  error: Error | null
}

/**
 * Menangkap error render agar satu komponen rusak tidak membuat layar putih.
 * Dipasang global (membungkus router) dan per-layout (membungkus `<Outlet/>`).
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null })
    }
  }

  render(): ReactNode {
    const { error } = this.state

    if (!error) {
      return this.props.children
    }

    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl items-center px-4 py-10">
        <Card className="w-full space-y-3 text-center" role="alert">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <AlertOctagon className="h-6 w-6" />
          </span>
          <h2 className="text-lg font-bold text-navy">
            {this.props.title ?? 'Terjadi kesalahan pada halaman ini'}
          </h2>
          <p className="text-sm text-muted">
            Silakan muat ulang halaman. Bila masalah berlanjut, hubungi pengelola.
          </p>
          <p className="break-words rounded-xl bg-tint px-3 py-2 text-left font-mono text-xs text-ink">
            {error.message || 'Kesalahan tidak diketahui'}
          </p>
          <div className="flex justify-center gap-2 pt-1">
            <Button
              type="button"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={() => window.location.reload()}
            >
              Muat Ulang Halaman
            </Button>
          </div>
        </Card>
      </div>
    )
  }
}
