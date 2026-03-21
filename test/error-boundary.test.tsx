import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { ErrorBoundary, getErrorMessage, useError, useErrorBoundary } from '../src/index.js'

const ThrowOnRender = ({ shouldThrow }: { shouldThrow: boolean }) => {
  if (shouldThrow) {
    throw new Error('Boom')
  }

  return <div>safe</div>
}

const BoundaryFallback = ({
  error,
  resetErrorBoundary,
}: {
  error: unknown
  resetErrorBoundary: () => void
}) => (
  <div>
    <p role="alert">{getErrorMessage(error)}</p>
    <button onClick={() => resetErrorBoundary()}>reset</button>
  </div>
)

const ShowBoundaryButton = () => {
  const { showBoundary } = useErrorBoundary()

  return <button onClick={() => showBoundary(new Error('Hook failure'))}>explode</button>
}

type FormErrors = {
  email: string | null
  password: string | null
}

const ErrorStateConsumer = () => {
  const { error, updateError, resetError } = useError<FormErrors>()

  return (
    <div>
      <p>{error.email ?? 'no-email-error'}</p>
      <p>{error.password ?? 'no-password-error'}</p>
      <button onClick={() => updateError({ email: 'Email invalid', password: 'Password short' })}>
        set-errors
      </button>
      <button onClick={() => resetError(['email'])}>clear-email</button>
    </div>
  )
}

describe('ErrorBoundary', () => {
  it('renders the fallback component when a child throws', () => {
    render(
      <ErrorBoundary FallbackComponent={BoundaryFallback}>
        <ThrowOnRender shouldThrow />
      </ErrorBoundary>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Boom')
  })

  it('supports showing a boundary from the hook', () => {
    render(
      <ErrorBoundary FallbackComponent={BoundaryFallback}>
        <ShowBoundaryButton />
      </ErrorBoundary>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'explode' }))

    // There may be multiple alerts, so check all
    expect(screen.getAllByRole('alert').map((el) => el.textContent)).toContain('Hook failure')
  })

  it('updates and resets keyed error state', () => {
    render(
      <ErrorBoundary<FormErrors>
        fallbackRender={({ error }) => <p role="alert">{getErrorMessage(error)}</p>}
        errorState={{ email: null, password: null }}
      >
        <ErrorStateConsumer />
      </ErrorBoundary>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'set-errors' }))

    expect(screen.getByText('Email invalid')).toBeInTheDocument()
    expect(screen.getByText('Password short')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'clear-email' }))

    expect(screen.getByText('no-email-error')).toBeInTheDocument()
    expect(screen.getByText('Password short')).toBeInTheDocument()
  })

  it('resets the boundary when resetErrorBoundary is called', () => {
    const Example = () => {
      const [shouldThrow, setShouldThrow] = useState(true)

      return (
        <ErrorBoundary
          fallbackRender={({ error, resetErrorBoundary }) => (
            <div>
              <p role="alert">{getErrorMessage(error)}</p>
              <button
                onClick={() => {
                  setShouldThrow(false)
                  resetErrorBoundary()
                }}
              >
                recover
              </button>
            </div>
          )}
        >
          <ThrowOnRender shouldThrow={shouldThrow} />
        </ErrorBoundary>
      )
    }

    render(<Example />)

    fireEvent.click(screen.getByRole('button', { name: 'recover' }))

    expect(screen.getByText('safe')).toBeInTheDocument()
  })
})
