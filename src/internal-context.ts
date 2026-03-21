import { createContext } from 'react'
import type { StoreApi } from 'zustand/vanilla'
import type { ErrorStateRecord, ErrorStoreState } from './types.js'

export type InternalErrorBoundaryContextValue = {
  didCatch: boolean
  error: unknown | null
  resetErrorBoundary: (...args: unknown[]) => void
  store: StoreApi<ErrorStoreState<ErrorStateRecord>>
}

export const ErrorBoundaryContext = createContext<InternalErrorBoundaryContextValue | null>(null)
