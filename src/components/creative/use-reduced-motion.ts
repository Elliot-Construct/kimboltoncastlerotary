"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches;
}

function getServerSnapshot() {
  // Server render assumes motion is reduced so SSR markup matches the
  // conservative client state; components re-render on hydration.
  return true;
}

/**
 * Tracks the user's prefers-reduced-motion setting.
 * All creative components in src/components/creative/ gate their motion on this:
 * when true, animations are suppressed and content renders in its final state.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}