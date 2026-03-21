import type { ComponentType, ErrorInfo, PropsWithChildren, ReactNode } from 'react'

export type KeyType<T> = Extract<keyof T, string>

export type ErrorStateRecord = Record<string, unknown | null>

export type FallbackProps = {
  error: unknown
  resetErrorBoundary: (...args: unknown[]) => void
}

export type OnErrorCallback = (error: unknown, info: ErrorInfo) => void

export type OnResetDetails<T extends ErrorStateRecord> =
  | { reason: 'imperative-api'; args: unknown[] }
  | {
      reason: 'keys'
      prev: unknown[] | undefined
      next: unknown[] | undefined
    }
  | {
      reason: 'error-state'
      prev: T | undefined
      next: T | undefined
    }

export type ErrorStoreState<T extends ErrorStateRecord> = {
  errorState: T
  initialErrorState: T
  setErrorState: (partial: Partial<T>) => void
  resetError: (keys?: Array<KeyType<T>>) => void
  replaceInitialState: (next: T) => void
}

type ErrorBoundarySharedProps<T extends ErrorStateRecord> = PropsWithChildren<{
  onError?: OnErrorCallback
  onReset?: (details: OnResetDetails<T>) => void
  resetKeys?: unknown[]
  errorState?: T
}>

export type ErrorBoundaryPropsWithComponent<T extends ErrorStateRecord> =
  ErrorBoundarySharedProps<T> & {
    fallback?: never
    FallbackComponent: ComponentType<FallbackProps>
    fallbackRender?: never
  }

export type ErrorBoundaryPropsWithRender<T extends ErrorStateRecord> =
  ErrorBoundarySharedProps<T> & {
    fallback?: never
    FallbackComponent?: never
    fallbackRender: (props: FallbackProps) => ReactNode
  }

export type ErrorBoundaryPropsWithFallback<T extends ErrorStateRecord> =
  ErrorBoundarySharedProps<T> & {
    fallback: ReactNode
    FallbackComponent?: never
    fallbackRender?: never
  }

export type ErrorBoundaryProps<T extends ErrorStateRecord = ErrorStateRecord> =
  | ErrorBoundaryPropsWithFallback<T>
  | ErrorBoundaryPropsWithComponent<T>
  | ErrorBoundaryPropsWithRender<T>

export type UseErrorBoundaryApi = {
  error: unknown | null
  resetBoundary: () => void
  showBoundary: (error: unknown) => void
}

export type UseErrorApi<T extends ErrorStateRecord = ErrorStateRecord> = {
  error: T
  caughtError: unknown | null
  updateError: (partial: Partial<T>) => void
  resetError: (keys?: Array<KeyType<T>>) => void
  resetBoundary: () => void
  showBoundary: (error: unknown) => void
}
