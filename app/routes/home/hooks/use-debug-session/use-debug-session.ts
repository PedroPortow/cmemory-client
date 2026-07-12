import { useCallback, useEffect, useReducer } from "react";
import { ReadyState } from "react-use-websocket/dist/lib/constants";
import { useWebSocket } from "react-use-websocket/dist/lib/use-websocket";
import type { ClientMessage, ServerMessage } from "~/lib/protocol";
import reducer from "./reducer";
import type { ConnectionStatus } from "./types";
import { initialState } from "./types";

const WS_URL = import.meta.env.VITE_WS_URL || "ws://localhost:8080/ws";

const connectionByReadyState: Partial<Record<ReadyState, ConnectionStatus>> = {
  [ReadyState.CONNECTING]: "connecting",
  [ReadyState.OPEN]: "open",
};

export function useDebugSession() {
  const [state, dispatch] = useReducer(reducer, initialState);

  function onMessage(event: MessageEvent) {
    dispatch(JSON.parse(event.data) as ServerMessage);
  }

  const { sendJsonMessage, readyState } = useWebSocket(WS_URL, {
    onMessage,
    shouldReconnect: () => true,
    reconnectInterval: 1500,
  });
  const send = sendJsonMessage as (msg: ClientMessage) => void;

  // compiled -> start_debug
  useEffect(() => {
    if (state.execution === "compiled") send({ type: "start_debug" });
  }, [state.execution, send]);

  const connection = connectionByReadyState[readyState] ?? "disconnected";
  const connected = connection === "open";
  const { execution } = state;

  const compileAndStart = useCallback(
    (source: string) => {
      dispatch({ type: "compile_start" });
      send({ type: "start", payload: { source } });
    },
    [send],
  );

  const canCompile =
    connected && (execution === "idle" || execution === "exited");

  const canStep = connected && execution === "paused";
  const canRestart =
    connected &&
    (execution === "paused" ||
      execution === "running" ||
      execution === "exited");

  const editorLocked =
    connected && execution !== "idle" && execution !== "exited";

  const next = useCallback(() => send({ type: "debug_next" }), [send]);
  const stepInto = useCallback(() => send({ type: "debug_step_into" }), [send]);
  const stepOut = useCallback(() => send({ type: "debug_step_out" }), [send]);
  const continue_ = useCallback(() => send({ type: "debug_continue" }), [send]);
  const restart = useCallback(() => send({ type: "start_debug" }), [send]);
  const stop = useCallback(() => send({ type: "stop_debug" }), [send]);

  return {
    state,
    connection,
    canCompile,
    canStep,
    canRestart,
    editorLocked,
    compileAndStart,
    next,
    stepInto,
    stepOut,
    continue_,
    restart,
    stop,
  };
}
