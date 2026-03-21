import { createElement, forwardRef, type ComponentClass, type ComponentType } from 'react'
import { ErrorBoundary } from './ErrorBoundary.js'
import type { ErrorBoundaryProps, ErrorStateRecord } from './types.js'

export const withErrorBoundary = <
  Type extends ComponentClass<unknown>,
  Props extends object,
  TErrorState extends ErrorStateRecord = ErrorStateRecord,
>(
  WrappedComponent: ComponentType<Props>,
  errorBoundaryProps: ErrorBoundaryProps<TErrorState>,
) => {
  const ComponentWithErrorBoundary = forwardRef<InstanceType<Type>, Props>((props, ref) =>
    createElement(
      ErrorBoundary<TErrorState>,
      errorBoundaryProps,
      createElement(WrappedComponent, { ...props, ref } as Props),
    ),
  )

  const name = WrappedComponent.displayName || WrappedComponent.name || 'Unknown'
  ComponentWithErrorBoundary.displayName = `withErrorBoundary(${name})`

  return ComponentWithErrorBoundary
}
