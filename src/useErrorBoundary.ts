import { useContext, useMemo, useState } from 'react'
import { ErrorBoundaryContext } from './internal-context.js'
import type { UseErrorBoundaryApi } from './types.js'

type UseErrorBoundaryState = { error: unknown; hasError: true } | { error: null; hasError: false }

export const useErrorBoundary = (): UseErrorBoundaryApi => {
  const context = useContext(ErrorBoundaryContext)

  if (context === null) {
    throw new Error('useErrorBoundary must be used within an ErrorBoundary subtree')
  }

  const { error, resetErrorBoundary } = context

  const [errorState, setErrorState] = useState<UseErrorBoundaryState>({
    error: null,
    hasError: false,
  })

  const memoizedValue = useMemo(() => {
    return {
      error,
      resetBoundary: () => {
        resetErrorBoundary()
        setErrorState({
          error: null,
          hasError: false,
        })
      },
      showBoundary: (nextError: unknown) => {
        setErrorState({ error: nextError, hasError: true })
      },
    }
  }, [error, resetErrorBoundary])

  if (errorState.hasError) {
    throw errorState.error
  }

  return memoizedValue
}
