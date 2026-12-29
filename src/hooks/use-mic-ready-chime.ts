"use client";

import { useEffect } from "react";

import { playMicReadyChime } from "@/hooks/use-audio-playback";
import { turnStateIs, type SessionState } from "@/lib/session-reducer";

/**
 * Plays the mic-ready chime (PDR-024, Een geluid als de microfoon klaar is) each time the
 * microphone goes live in a turn: when the turn state is `listening` and
 * `microphoneIsLive` turns true, the moment the live dot appears. It dispatches nothing.
 *
 * The effect is keyed on that one boolean, so it runs again only when the boolean
 * changes, and plays only when it has become true: once per time the microphone goes
 * live, again after Cancel and Reply, and never on the renders in between. React's Strict
 * Mode runs an effect twice only when the component mounts, and `LanguageBuddy` mounts in
 * the setup phase, where the boolean is false.
 */
export function useMicReadyChime(state: SessionState): void {
  const microphoneIsLive =
    turnStateIs(state, "listening") && state.turnState.microphoneIsLive;

  useEffect(() => {
    if (!microphoneIsLive) {
      return;
    }

    playMicReadyChime();
  }, [microphoneIsLive]);
}
