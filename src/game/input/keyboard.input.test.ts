import { describe, expect, it, vi } from "vitest";

import { ANY_KEY_DOWN_EVENT, ANY_KEY_UP_EVENT, KeyboardEventSource, KeyboardInput } from "./keyboard.input";

type Listener = (event: KeyboardEvent) => void;

function createKeyboardSource() {
  const listeners = new Map<string, Listener>();
  const source = {
    on: vi.fn((event: string, fn: Listener) => {
      listeners.set(event, fn);
    }),
    off: vi.fn((event: string, fn: Listener) => {
      if (listeners.get(event) === fn) {
        listeners.delete(event);
      }
    })
  } satisfies KeyboardEventSource;

  const emit = (event: string, code: string): void => {
    listeners.get(event)?.({ code } as KeyboardEvent);
  };

  return { source, listeners, emit };
}

describe("KeyboardInput", () => {
  it("tracks pressed keys by KeyboardEvent.code", () => {
    const { source, emit } = createKeyboardSource();
    const input = new KeyboardInput(source);

    emit(ANY_KEY_DOWN_EVENT, "Semicolon");

    expect(input.isDown("Semicolon")).toBe(true);
    expect(input.isDown("KeyQ")).toBe(false);

    emit(ANY_KEY_UP_EVENT, "Semicolon");

    expect(input.isDown("Semicolon")).toBe(false);
  });

  it("keeps simultaneous keys of both players", () => {
    const { source, emit } = createKeyboardSource();
    const input = new KeyboardInput(source);

    emit(ANY_KEY_DOWN_EVENT, "KeyQ");
    emit(ANY_KEY_DOWN_EVENT, "KeyP");
    emit(ANY_KEY_UP_EVENT, "KeyQ");

    expect(input.isDown("KeyQ")).toBe(false);
    expect(input.isDown("KeyP")).toBe(true);
  });

  it("releases every key on reset", () => {
    const { source, emit } = createKeyboardSource();
    const input = new KeyboardInput(source);

    emit(ANY_KEY_DOWN_EVENT, "KeyA");
    input.reset();

    expect(input.isDown("KeyA")).toBe(false);
  });

  it("unsubscribes from the keyboard source on destroy", () => {
    const { source, listeners } = createKeyboardSource();
    const input = new KeyboardInput(source);

    input.destroy();
    input.destroy();

    expect(source.off).toHaveBeenCalledTimes(2);
    expect(listeners.size).toBe(0);
  });
});
