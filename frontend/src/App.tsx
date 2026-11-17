import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { RouterProvider } from 'react-router-dom'
import { ErrorBoundary } from './components/feedback/ErrorBoundary'
import { NetworkStatusBanner } from './components/feedback/NetworkStatusBanner'
import { ToastProvider } from './components/feedback/ToastProvider'
import { router } from './routes'

export function App() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5, // 5 minutes
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  )

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <NetworkStatusBanner />
        <ErrorBoundary title="Aplikasi gagal dimuat">
          <RouterProvider router={router} />
        </ErrorBoundary>
      </ToastProvider>
    </QueryClientProvider>
  )
}

export default App
