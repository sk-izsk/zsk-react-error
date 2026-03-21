# zsk-react-error

> **Inspired by [`react-error-boundary`](https://github.com/bvaughn/react-error-boundary).**
> Credits to Brian Vaughn and contributors.

A TypeScript-first React error boundary package with Zustand integration and advanced error state control.

---

## Why Zustand (and not React Context)?

- **Global, Composable State:** Zustand enables global error state that can be shared, composed, and updated from anywhere—without prop drilling or deep context trees.
- **No Context Nesting:** Avoids React context provider nesting, making error state management simpler and more scalable.
- **Performance:** Zustand updates are fast and selective, avoiding unnecessary re-renders common with context.
- **Flexible:** You can use local or global error state as needed, and extend error models easily.

## Advantages over react-error-boundary

- **Keyed error state:** Isolate and reset errors by key (e.g., per route/component).
- **Imperative error reset:** Reset errors programmatically from anywhere.
- **Zustand support:** Optional global error state for advanced scenarios.
- **Full TypeScript types:** Strongly typed API and hooks for safer code.
- **Composable hooks:** Advanced hooks for custom error workflows.

---

## API Reference & Usage

### 1. `<ErrorBoundary />`

A React component to catch errors in its subtree.

**Props:**

- `fallback`: ReactNode fallback UI.
- `FallbackComponent`: Component to render on error.
- `fallbackRender`: Render prop for fallback UI.
- `onError(error, info)`: Callback on error.
- `onReset(details)`: Callback on reset.
- `resetKeys`: Array of values to trigger reset.
- `errorState`: Optional Zustand error state object.

**TypeScript Example:**

```tsx
import { ErrorBoundary, type FallbackProps } from 'zsk-react-error'

const Fallback = ({ error, resetErrorBoundary }: FallbackProps) => (
  <div>
    <h2>Error!</h2>
    <pre>{String(error)}</pre>
    <button onClick={() => resetErrorBoundary()}>Retry</button>
  </div>
)

;<ErrorBoundary FallbackComponent={Fallback}>
  <MyComponent />
</ErrorBoundary>
```

---

### 2. `withErrorBoundary(Component, errorBoundaryProps)`

HOC to wrap any component with an error boundary.

**TypeScript Example:**

```tsx
import { withErrorBoundary } from 'zsk-react-error'

const Buggy = () => {
  throw new Error('fail')
}
export default withErrorBoundary(Buggy, {
  fallback: <div>Something went wrong</div>,
})
```

---

### 3. `useErrorBoundary()`

React hook to access error/reset logic from context.

**Returns:**

```ts
{
  error: unknown | null;
  resetBoundary: () => void;
  showBoundary: (error: unknown) => void;
}
```

**TypeScript Example:**

```tsx
import { useErrorBoundary } from 'zsk-react-error'

const RetryButton = () => {
  const { resetBoundary } = useErrorBoundary()
  return <button onClick={resetBoundary}>Retry</button>
}
```

---

### 4. `useError<T>()`

Advanced hook for Zustand-powered error state.

**Returns:**

```ts
{
  error: T;
  caughtError: unknown | null;
  updateError: (partial: Partial<T>) => void;
  resetError: (keys?: Array<string>) => void;
  resetBoundary: () => void;
  showBoundary: (error: unknown) => void;
}
```

**TypeScript Example:**

```tsx
import { useError } from 'zsk-react-error'

type MyErrorState = { network?: string | null }

const ErrorPanel = () => {
  const { error, updateError, resetError } = useError<MyErrorState>()
  return (
    <div>
      {error.network && <span>Network error: {error.network}</span>}
      <button onClick={() => resetError(['network'])}>Clear</button>
    </div>
  )
}
```

---

### 5. `getErrorMessage(error)`

Utility to extract a string message from any error.

**TypeScript Example:**

```ts
import { getErrorMessage } from 'zsk-react-error'

try {
  // ...
} catch (err) {
  alert(getErrorMessage(err))
}
```

---

## License

MIT
