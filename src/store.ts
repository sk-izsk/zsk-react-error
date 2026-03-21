import { createStore, type StoreApi } from 'zustand/vanilla'
import type { ErrorStateRecord, ErrorStoreState, KeyType } from './types.js'

const nullifyKeys = <T extends ErrorStateRecord>(state: T, keys?: Array<KeyType<T>>) => {
  const modifiedState = { ...state }

  const writeableState = modifiedState as Record<string, unknown>

  if (!keys || keys.length === 0) {
    for (const key of Object.keys(writeableState)) {
      writeableState[key] = null
    }
    return modifiedState
  }

  for (const key of keys) {
    if (key in writeableState) {
      writeableState[key] = null
    }
  }

  return modifiedState
}

export const createErrorStore = <T extends ErrorStateRecord>(
  initialState: T,
): StoreApi<ErrorStoreState<T>> => {
  return createStore<ErrorStoreState<T>>((set) => ({
    errorState: initialState,
    initialErrorState: initialState,
    setErrorState: (partial) => {
      set((state) => ({
        errorState: {
          ...state.errorState,
          ...partial,
        },
      }))
    },
    resetError: (keys) => {
      set((state) => ({
        errorState: nullifyKeys(state.errorState, keys),
      }))
    },
    replaceInitialState: (next) => {
      set({
        initialErrorState: next,
        errorState: next,
      })
    },
  }))
}
