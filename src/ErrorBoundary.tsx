import { Component, createElement, type ErrorInfo } from 'react'
import { ErrorBoundaryContext } from './internal-context.js'
import { createErrorStore } from './store.js'
import type { ErrorBoundaryProps, ErrorStateRecord, FallbackProps } from './types.js'

type ErrorBoundaryState =
  | {
      didCatch: true
      error: unknown
    }
  | {
      didCatch: false
      error: null
    }

const initialState: ErrorBoundaryState = {
  didCatch: false,
  error: null,
}

const hasArrayChanged = (a: unknown[] = [], b: unknown[] = []): boolean => {
  const lengthHasChanged = a.length !== b.length
  const dataHasChanged = a.some((item, index) => !Object.is(item, b[index]))

  return lengthHasChanged || dataHasChanged
}

export class ErrorBoundary<T extends ErrorStateRecord = ErrorStateRecord> extends Component<
  ErrorBoundaryProps<T>,
  ErrorBoundaryState
> {
  private readonly store = createErrorStore<T>((this.props.errorState ?? {}) as T)

  constructor(props: ErrorBoundaryProps<T>) {
    super(props)

    this.resetErrorBoundary = this.resetErrorBoundary.bind(this)
    this.state = initialState
  }

  static getDerivedStateFromError = (error: Error): ErrorBoundaryState => ({
    didCatch: true,
    error,
  })

  private hasErrorStateEnabled = (props: ErrorBoundaryProps<T>) => props.errorState !== undefined

  resetErrorBoundary(...args: unknown[]) {
    const { error } = this.state

    if (error !== null) {
      this.props.onReset?.({
        args,
        reason: 'imperative-api',
      })

      if (this.hasErrorStateEnabled(this.props)) {
        this.store.getState().resetError()
      }

      this.setState(initialState)
    }
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    this.props.onError?.(error, info)
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps<T>, prevState: ErrorBoundaryState) {
    const { didCatch } = this.state
    const { errorState, resetKeys } = this.props
    const wasErrorStateEnabled = this.hasErrorStateEnabled(prevProps)
    const isErrorStateEnabled = this.hasErrorStateEnabled(this.props)

    if (didCatch && prevState.error !== null && hasArrayChanged(prevProps.resetKeys, resetKeys)) {
      this.props.onReset?.({
        next: resetKeys,
        prev: prevProps.resetKeys,
        reason: 'keys',
      })

      if (isErrorStateEnabled) {
        this.store.getState().resetError()
      }

      this.setState(initialState)
      return
    }

    if (!wasErrorStateEnabled && isErrorStateEnabled && errorState !== undefined) {
      this.store.getState().replaceInitialState(errorState)
      return
    }

    if (wasErrorStateEnabled && !isErrorStateEnabled) {
      this.store.getState().replaceInitialState({} as T)
      return
    }
    if (isErrorStateEnabled && prevProps.errorState !== errorState && errorState !== undefined) {
      this.store.getState().replaceInitialState(errorState)

      if (didCatch) {
        this.props.onReset?.({
          reason: 'error-state',
          prev: prevProps.errorState,
          next: errorState,
        })

        this.setState(initialState)
      }
    }
  }

  render() {
    const { children, fallbackRender, FallbackComponent, fallback } = this.props
    const { didCatch, error } = this.state

    let childToRender = children

    if (didCatch) {
      const props: FallbackProps = {
        error,
        resetErrorBoundary: this.resetErrorBoundary,
      }

      if (typeof fallbackRender === 'function') {
        childToRender = fallbackRender(props)
      } else if (FallbackComponent) {
        childToRender = createElement(FallbackComponent, props)
      } else if (fallback !== undefined) {
        childToRender = fallback
      } else {
        throw error
      }
    }

    return createElement(
      ErrorBoundaryContext.Provider,
      {
        value: {
          didCatch,
          error,
          resetErrorBoundary: this.resetErrorBoundary,
          store: this.store as unknown as ReturnType<typeof createErrorStore<ErrorStateRecord>>,
        },
      },
      childToRender,
    )
  }
}
