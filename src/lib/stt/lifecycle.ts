import type { SttCallbacks } from "./types";

export type SttLifecycle = {
  /** Ends the engine. Safe to call twice; `teardown` runs on every call. */
  stop(): void;
  /** Stops the engine and reports the failure, unless it has already ended. */
  fail(message: string, error: unknown): void;
  /** True from the first `stop()` or `fail()` on. Read it live, don't destructure it. */
  readonly hasEnded: boolean;
};

/**
 * The bookkeeping every provider needs to honour the `SttCallbacks` rules: nothing is
 * reported once ended, and `onFailed` comes at most once, after the engine has stopped.
 *
 * `teardown` releases the provider's resources and runs on every `stop()`, not only the
 * first: a provider calls `stop()` a second time when a turn ended while the permission
 * prompt was open, to release the stream that arrived late.
 */
export function createLifecycle(
  callbacks: SttCallbacks,
  teardown: () => void,
): SttLifecycle {
  let hasEnded = false;

  function stop() {
    // Before teardown: tearing down can make pending work reject, and `fail()` has to
    // ignore that once ended.
    hasEnded = true;
    teardown();
  }

  function fail(message: string, error: unknown) {
    if (hasEnded) {
      return;
    }

    stop();
    callbacks.onFailed(message, error);
  }

  return {
    stop,
    fail,
    get hasEnded() {
      return hasEnded;
    },
  };
}
