import { useCallback, useEffect, useState } from "react";

import { subscribePreferenceOwner, userPreference } from "../shared/session/preferenceOwner.js";

// Keep in sync with the boot script in index.html (it reads the browser-wide
// key: the signed-out look).
export const glassEffectsPreferenceKey = "linkx_enable_glass_effects";
export const glassEffectsPreferenceEvent = "linkx_glass_effects_preference_change";
// Kept per account (settings-A G5, 2026-12-25; preferenceOwner.js).
export const GLASS_EFFECTS_PREFERENCE_BASE = "linkx.glassEffects.v1";
const stored = userPreference(GLASS_EFFECTS_PREFERENCE_BASE, glassEffectsPreferenceKey);

export function readGlassEffectsPreference() {
  return stored.read() === "true";
}

function applyGlassEffects(enabled) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.glass = enabled ? "on" : "off";
}

export function writeGlassEffectsPreference(enabled) {
  stored.write(String(enabled));
  applyGlassEffects(enabled);
  window.dispatchEvent(new CustomEvent(glassEffectsPreferenceEvent, { detail: { enabled } }));
}

// Another account signed in (or out): its own choice applies at once
// (called by the ThemeProvider, which is always there).
export function refreshGlassEffectsPreference() {
  const enabled = readGlassEffectsPreference();
  applyGlassEffects(enabled);
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(glassEffectsPreferenceEvent, { detail: { enabled } }));
}

export function useGlassEffects() {
  const [areGlassEffectsEnabled, setAreGlassEffectsEnabled] = useState(readGlassEffectsPreference);

  useEffect(() => {
    const sync = (event) => {
      const enabled = typeof event?.detail?.enabled === "boolean"
        ? event.detail.enabled
        : readGlassEffectsPreference();
      applyGlassEffects(enabled);
      setAreGlassEffectsEnabled(enabled);
    };
    window.addEventListener("storage", sync);
    window.addEventListener(glassEffectsPreferenceEvent, sync);
    const unsubscribe = subscribePreferenceOwner(sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(glassEffectsPreferenceEvent, sync);
      unsubscribe();
    };
  }, []);

  const setGlassEffectsEnabled = useCallback((enabled) => {
    const normalized = !!enabled;
    setAreGlassEffectsEnabled(normalized);
    writeGlassEffectsPreference(normalized);
  }, []);

  return { areGlassEffectsEnabled, setGlassEffectsEnabled };
}
