import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { withErrorBoundary } from '../src/index.js'

const ThrowComponent = ({ shouldThrow }: { shouldThrow: boolean }) => {
  if (shouldThrow) throw new Error('HOC error')
  return <div>safe</div>
}

const Fallback = ({
  error,
  resetErrorBoundary,
}: {
  error: unknown
  resetErrorBoundary: () => void
}) => (
  <div>
    <span role="alert">{(error as Error).message}</span>
    <button onClick={resetErrorBoundary}>reset</button>
  </div>
)

const Wrapped = withErrorBoundary(ThrowComponent, { FallbackComponent: Fallback })

describe('withErrorBoundary', () => {
  it('renders fallback when child throws', () => {
    render(<Wrapped shouldThrow={true} />)
    expect(screen.getByRole('alert')).toHaveTextContent('HOC error')
  })

  it('resets after calling resetErrorBoundary', () => {
    const { unmount } = render(<Wrapped shouldThrow={true} />)
    fireEvent.click(screen.getByText('reset'))
    unmount()
    render(<Wrapped shouldThrow={false} />)
    expect(screen.getByText('safe')).toBeInTheDocument()
  })
})
