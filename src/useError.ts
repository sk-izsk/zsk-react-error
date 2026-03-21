import { useContext, useMemo } from 'react'
import { useStore } from 'zustand/react'
import { ErrorBoundaryContext } from './internal-context.js'
import type { ErrorStateRecord, UseErrorApi } from './types.js'
import { useErrorBoundary } from './useErrorBoundary.js'

export const useError = <T extends ErrorStateRecord = ErrorStateRecord>(): UseErrorApi<T> => {
  const context = useContext(ErrorBoundaryContext)

  if (context === null) {
    throw new Error('useError must be used within an ErrorBoundary subtree')
  }

  const { error: caughtError } = context
  const { resetBoundary, showBoundary } = useErrorBoundary()

  const error = useStore(context.store, (state) => state.errorState) as T
  const setErrorState = useStore(context.store, (state) => state.setErrorState)
  const resetErrorState = useStore(context.store, (state) => state.resetError)

  return useMemo(() => {
    return {
      error,
      caughtError,
      updateError: (partial) => {
        setErrorState(partial)
      },
      resetError: (keys) => {
        resetErrorState(keys)
      },
      resetBoundary,
      showBoundary,
    }
  }, [error, caughtError, resetBoundary, showBoundary, setErrorState, resetErrorState])
}
