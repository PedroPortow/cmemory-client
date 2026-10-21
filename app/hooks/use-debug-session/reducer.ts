import { ACTIONS, initialState, type Action, type SessionState } from "./types"

export default function reducer(state: SessionState, action: Action): SessionState {
  switch (action.type) {
    case ACTIONS.START:
      return { ...initialState, loading: true }
    case ACTIONS.LOADED:
      return { ...initialState, trace: action.payload }
    case ACTIONS.FAILED:
      return { ...initialState, error: action.payload }
    case ACTIONS.SEEK:
      return state.trace
        ? {
            ...state,
            index: Math.min(Math.max(action.payload, 0), state.trace.steps.length - 1),
          }
        : state
    case ACTIONS.CLEAR:
      return initialState
  }
}
