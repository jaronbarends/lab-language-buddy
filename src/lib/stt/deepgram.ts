import { z } from "zod";

import { LANGUAGES, type LanguageCode } from "@/lib/languages";
import { createRouteError, RefusalError } from "@/lib/post-json";

import { createLifecycle } from "./lifecycle";
import {
  CONNECTION_FAILED_MESSAGE,
  MIC_DENIED_MESSAGE,
  MIC_FAILED_MESSAGE,
} from "./messages";
import type { SttCallbacks } from "./types";

const DEEPGRAM_LISTEN_URL = "wss://api.deepgram.com/v1/listen";

// Don't "upgrade" this without re-checking the languages: Norwegian exists only in the
// nova-2 model family, not in nova-3 or flux.
const DEEPGRAM_MODEL = "nova-2";

// Chrome records webm/opus by default, Safari before 18.4 mp4/aac. Ask for webm/opus
// explicitly; if the browser can't do it, fall back to its own default and check below
// what it actually gave us.
const PREFERRED_RECORDING_MIME_TYPE = "audio/webm;codecs=opus";

/** How often MediaRecorder hands over a chunk, which is how often one goes to Deepgram. */
const CHUNK_INTERVAL_MS = 250;

/**
 * How long getting the microphone going may take once permission is granted. Without a
 * bound, a hanging token fetch or socket open would leave the screen waiting without
 * any sign.
 */
const LIVE_CONNECT_TIMEOUT_MS = 10_000;

const MIC_STOPPED_MESSAGE = "The microphone stopped.";

const AccessTokenSchema = z.object({ accessToken: z.string().min(1) });

// Only the part of a Deepgram `Results` message the app reads. Other message types
// (Metadata, UtteranceEnd, ...) fail the parse and are ignored.
const MessageSchema = z.object({
  type: z.literal("Results"),
  is_final: z.boolean(),
  channel: z.object({
    alternatives: z.array(z.object({ transcript: z.string() })).min(1),
  }),
});

/**
 * Starts the microphone and the Deepgram socket and returns the function that ends them.
 * Safe to call it twice.
 *
 * Audio goes out and `onTranscript` comes back, or `onFailed` if any step breaks.
 * Stopping detaches the handlers before the socket closes, so nothing can arrive after
 * it (the reducer's contract for async sources). Whatever Deepgram has not yet flushed at
 * that moment is dropped; the transcript on screen, interim words included, is what
 * Send, Edit and Cancel act on.
 */
export function startDeepgramTranscription(
  language: LanguageCode,
  callbacks: SttCallbacks,
): () => void {
  let stream: MediaStream | null = null;
  let socket: WebSocket | null = null;
  let recorder: MediaRecorder | null = null;
  let connectTimer: ReturnType<typeof setTimeout> | null = null;
  // Aborted by stop(), so a cancelled or timed-out start does not leave a token request
  // running.
  const tokenRequest = new AbortController();

  function clearConnectTimer() {
    if (connectTimer) {
      clearTimeout(connectTimer);
      connectTimer = null;
    }
  }

  function teardown() {
    // Runs after hasEnded is set: the abort rejects the token fetch, and fail() ignores
    // that once ended.
    tokenRequest.abort();
    clearConnectTimer();

    if (recorder && recorder.state !== "inactive") {
      recorder.ondataavailable = null;
      recorder.onstart = null;
      recorder.onerror = null;
      recorder.onstop = null;
      recorder.stop();
    }
    stream?.getTracks().forEach((track) => track.stop());

    if (socket) {
      socket.onopen = null;
      socket.onmessage = null;
      socket.onerror = null;
      socket.onclose = null;
      socket.close();
    }
  }

  const lifecycle = createLifecycle(callbacks, teardown);
  const { stop, fail } = lifecycle;

  async function connect() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      const permissionWasDenied =
        error instanceof DOMException && error.name === "NotAllowedError";
      fail(permissionWasDenied ? MIC_DENIED_MESSAGE : MIC_FAILED_MESSAGE, error);
      return;
    }
    if (lifecycle.hasEnded) {
      // Left `listening` while the permission prompt was open; the stream arrived late.
      stop();
      return;
    }

    // Started only now: time spent on the permission prompt must not count.
    connectTimer = setTimeout(() => {
      fail(
        CONNECTION_FAILED_MESSAGE,
        new DOMException("Timed out", "TimeoutError"),
      );
    }, LIVE_CONNECT_TIMEOUT_MS);

    let accessToken: string;
    try {
      accessToken = await fetchAccessToken(tokenRequest.signal);
    } catch (error) {
      fail(CONNECTION_FAILED_MESSAGE, error);
      return;
    }
    if (lifecycle.hasEnded) {
      stop();
      return;
    }

    // Constructing a WebSocket can throw synchronously; like every other step it ends in
    // a failure rather than in a rejection nobody handles.
    try {
      openSocket(accessToken);
    } catch (error) {
      fail(CONNECTION_FAILED_MESSAGE, error);
    }
  }

  function openSocket(accessToken: string) {
    const url = new URL(DEEPGRAM_LISTEN_URL);
    url.searchParams.set("model", DEEPGRAM_MODEL);
    url.searchParams.set("language", LANGUAGES[language].deepgramLang);
    url.searchParams.set("interim_results", "true");
    // No `encoding` or `sample_rate`: Deepgram reads the container header of the
    // webm/opus stream itself.

    // Browsers can't set an Authorization header on a WebSocket handshake, so the token
    // travels in the Sec-WebSocket-Protocol subprotocol. 'Bearer' for this short-lived
    // token; 'token' (which also works for the permanent key) is refused with a bare 401.
    const newSocket = new WebSocket(url, ["Bearer", accessToken]);
    socket = newSocket;

    let finalized = "";

    newSocket.onopen = () => startStreamingAudio(newSocket);

    newSocket.onmessage = (event: MessageEvent<unknown>) => {
      const message = parseMessage(event.data);
      if (!message) {
        return;
      }

      const transcript = message.channel.alternatives[0].transcript;
      if (!transcript) {
        return;
      }

      if (message.is_final) {
        finalized = `${finalized} ${transcript}`.trim();
        callbacks.onTranscript({ finalized, interim: "" });
        return;
      }

      callbacks.onTranscript({ finalized, interim: transcript });
    };

    // Either of these while we are still listening means the connection is gone: a
    // deliberate close from `stop()` has detached both handlers already.
    newSocket.onerror = () => fail(CONNECTION_FAILED_MESSAGE, new Error("Socket error"));
    newSocket.onclose = (event) =>
      fail(
        CONNECTION_FAILED_MESSAGE,
        new Error(`Socket closed (${event.code}) ${event.reason}`.trim()),
      );
  }

  function startStreamingAudio(liveSocket: WebSocket) {
    if (!stream) {
      return;
    }

    try {
      const newRecorder = new MediaRecorder(
        stream,
        MediaRecorder.isTypeSupported(PREFERRED_RECORDING_MIME_TYPE)
          ? { mimeType: PREFERRED_RECORDING_MIME_TYPE }
          : undefined,
      );
      recorder = newRecorder;

      newRecorder.ondataavailable = (event: BlobEvent) => {
        if (event.data.size > 0 && liveSocket.readyState === WebSocket.OPEN) {
          liveSocket.send(event.data);
        }
      };

      // The recording has begun, and its real format is known, only at the `start`
      // event: until then `mimeType` may still be empty when none was asked for.
      // Deepgram's streaming endpoint takes webm/opus and ogg/opus; Safari's mp4/aac
      // (before 18.4) it would swallow without an error, so refuse it here rather than
      // listen to nothing. Until this event the connect deadline is still running.
      newRecorder.onstart = () => {
        if (!recordingFormatIsStreamable(newRecorder.mimeType)) {
          fail(
            MIC_FAILED_MESSAGE,
            new Error(`Unsupported recording format: ${newRecorder.mimeType}`),
          );
          return;
        }

        clearConnectTimer();
        callbacks.onMicrophoneStarted();
      };

      // After the start the recorder can still fail, and it stops by itself when its
      // tracks end (a headset unplugged, an interruption by iOS). Its `stop` caused by
      // our own cleanup does not get here: `stop()` detaches these handlers first.
      newRecorder.onerror = () =>
        fail(MIC_STOPPED_MESSAGE, new Error("Recorder error"));
      newRecorder.onstop = () =>
        fail(MIC_STOPPED_MESSAGE, new Error("Recording stopped unexpectedly"));

      newRecorder.start(CHUNK_INTERVAL_MS);
    } catch (error) {
      fail(MIC_FAILED_MESSAGE, error);
    }
  }

  // Deliberately not awaited: the caller needs `stop` straight away, to use as the
  // effect cleanup, while the connection is still being set up. `connect` handles its
  // own errors, so nothing is left unhandled.
  void connect();

  return stop;
}

async function fetchAccessToken(signal: AbortSignal): Promise<string> {
  const response = await fetch("/api/stt/deepgram-token", { method: "POST", signal });
  if (!response.ok) {
    // A refusal (ADR-033) comes out as a `RefusalError`, which `connect` hands to `fail`
    // like any other error; it reaches `onFailed` unchanged. Any other failure keeps the
    // message it had before refusals existed, naming only the status.
    const routeError = await createRouteError(response);
    if (routeError instanceof RefusalError) {
      throw routeError;
    }
    throw new Error(`Token request failed with status ${response.status}`);
  }

  return AccessTokenSchema.parse(await response.json()).accessToken;
}

function recordingFormatIsStreamable(mimeType: string): boolean {
  return mimeType.startsWith("audio/webm") || mimeType.startsWith("audio/ogg");
}

function parseMessage(data: unknown) {
  if (typeof data !== "string") {
    return null;
  }

  try {
    const parsed = MessageSchema.safeParse(JSON.parse(data));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
