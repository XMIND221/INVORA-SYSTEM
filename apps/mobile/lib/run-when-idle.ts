type IdleHost = typeof globalThis & {
  requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
  cancelIdleCallback?: (handle: number) => void;
};

const host = globalThis as IdleHost;

/** Attend un trou dans le rendu. Remplace InteractionManager, retiré de React Native. */
export function runWhenIdle(work: () => void, timeoutMs?: number): { cancel: () => void } {
  if (typeof host.requestIdleCallback === 'function') {
    const handle = host.requestIdleCallback(
      () => work(),
      timeoutMs == null ? undefined : { timeout: timeoutMs },
    );
    return {
      cancel: () => host.cancelIdleCallback?.(handle),
    };
  }

  const timer = setTimeout(work, timeoutMs ?? 0);
  return { cancel: () => clearTimeout(timer) };
}
