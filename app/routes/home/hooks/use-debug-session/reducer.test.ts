import { describe, expect, it } from "vitest";
import type { MemorySnapshot } from "~/lib/protocol";
import reducer from "./reducer";
import type { SessionState } from "./types";
import { initialState } from "./types";

const memory: MemorySnapshot = {
  id: "snap-1",
  frames: [
    {
      function: "main",
      line: 12,
      locals: [{ name: "x", type: "int", value: "1", address: "0x1" }],
    },
  ],
  globals: null,
  heap: null,
  createdAt: "now",
};

const paused: SessionState = {
  execution: "paused",
  line: 12,
  fn: "main",
  memory,
  console: [{ kind: "stdout", text: "hello" }],
};

describe("reducer", () => {
  it("compile_start clears everything including console", () => {
    expect(reducer(paused, { type: "compile_start" })).toEqual({
      ...initialState,
      execution: "compiling",
    });
  });

  it("ready resets session but preserves console", () => {
    expect(reducer(paused, { type: "ready", payload: { sessionId: "s2" } })).toEqual({
      ...initialState,
      console: paused.console,
    });
  });

  it("compiled sets execution to compiled and appends stderr as info", () => {
    const state = reducer(
      { ...initialState, execution: "compiling" },
      {
        type: "compiled",
        payload: { sourcePath: "a.c", binaryPath: "a.out", stdout: "", stderr: "warn" },
      },
    );
    expect(state.execution).toBe("compiled");
    expect(state.console).toEqual([{ kind: "info", text: "warn" }]);
  });

  it("compiled without stderr appends nothing", () => {
    const state = reducer(
      { ...initialState, execution: "compiling" },
      {
        type: "compiled",
        payload: { sourcePath: "a.c", binaryPath: "a.out", stdout: "", stderr: "" },
      },
    );
    expect(state.console).toEqual([]);
  });

  it("compile_error returns to idle with error entry", () => {
    const state = reducer(
      { ...initialState, execution: "compiling" },
      { type: "compile_error", payload: { stderr: "boom" } },
    );
    expect(state.execution).toBe("idle");
    expect(state.console).toEqual([{ kind: "error", text: "boom" }]);
  });

  it("debug_paused sets position and memory", () => {
    const state = reducer(
      { ...initialState, execution: "running" },
      { type: "debug_paused", payload: { line: 7, function: "main", memory } },
    );
    expect(state).toMatchObject({ execution: "paused", line: 7, fn: "main", memory });
  });

  it("debug_exited clears position, keeps memory, logs message", () => {
    const state = reducer(paused, {
      type: "debug_exited",
      payload: { reason: "done", exitCode: "0" },
    });
    expect(state).toMatchObject({ execution: "exited", line: null, fn: null, memory });
    expect(state.console.at(-1)).toEqual({
      kind: "info",
      text: "program exited (done) code 0",
    });
  });

  it("debug_output and error append console entries only", () => {
    let state = reducer(paused, { type: "debug_output", payload: { output: "42" } });
    state = reducer(state, {
      type: "error",
      payload: { code: "E1", message: "bad" },
    });
    expect(state.execution).toBe("paused");
    expect(state.console.slice(-2)).toEqual([
      { kind: "stdout", text: "42" },
      { kind: "error", text: "E1: bad" },
    ]);
  });
});
