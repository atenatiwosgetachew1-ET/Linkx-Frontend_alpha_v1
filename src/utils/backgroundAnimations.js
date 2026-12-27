import { useCallback, useEffect, useState } from "react";

import { subscribePreferenceOwner, userPreference } from "../shared/session/preferenceOwner.js";

export const backgroundAnimationPreferenceKey = "linkx_enable_background_animations";
export const backgroundAnimationPreferenceEvent = "linkx_background_animation_preference_change";
// Kept per account (settings-A G5, 2026-12-25; preferenceOwner.js); signed
// out, the browser-wide key above (the sign-in page's look).
export const BACKGROUND_ANIMATIONS_PREFERENCE_BASE = "linkx.backgroundAnimations.v1";
const stored = userPreference(BACKGROUND_ANIMATIONS_PREFERENCE_BASE, backgroundAnimationPreferenceKey);

export function readBackgroundAnimationPreference() {
  try {
    if (typeof window === "undefined" || typeof localStorage === "undefined") return false;

    const storedPreference = stored.read();
    if (storedPreference !== null) return storedPreference !== "false";

    return false;
  } catch {
    return false;
  }
}

export function writeBackgroundAnimationPreference(enabled) {
  // Unavailable storage: still notify the current document.
  if (typeof localStorage !== "undefined") stored.write(String(enabled));

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(backgroundAnimationPreferenceEvent, { detail: { enabled } })
    );
  }
}

export function useBackgroundAnimations() {
  const [areBackgroundAnimationsEnabled, setAreBackgroundAnimationsEnabled] = useState(readBackgroundAnimationPreference);

  useEffect(() => {
    const syncBackgroundPreference = (event) => {
      const enabled = typeof event?.detail?.enabled === "boolean"
        ? event.detail.enabled
        : readBackgroundAnimationPreference();

      setAreBackgroundAnimationsEnabled(enabled);
    };

    window.addEventListener("storage", syncBackgroundPreference);
    window.addEventListener(backgroundAnimationPreferenceEvent, syncBackgroundPreference);
    // Another account signed in (or out): its own choice.
    const unsubscribe = subscribePreferenceOwner(syncBackgroundPreference);

    return () => {
      unsubscribe();
      window.removeEventListener("storage", syncBackgroundPreference);
      window.removeEventListener(backgroundAnimationPreferenceEvent, syncBackgroundPreference);
    };
  }, []);

  const setBackgroundAnimationsEnabled = useCallback((enabled) => {
    const normalizedEnabled = !!enabled;
    setAreBackgroundAnimationsEnabled(normalizedEnabled);
    writeBackgroundAnimationPreference(normalizedEnabled);
  }, []);

  return { areBackgroundAnimationsEnabled, setBackgroundAnimationsEnabled };
}
