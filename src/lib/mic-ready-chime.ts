/**
 * The sound that says the microphone is live (PDR-024, Een geluid als de microfoon klaar
 * is): two short notes rising a fifth, 210 ms in all. It is made in code instead of
 * loaded from a file, so there is no asset and no licence, and it is easy to adjust. It
 * was chosen by ear on an iPhone, out of three candidates, so a change to it means
 * listening on an iPhone again.
 *
 * This module only builds the sound. Playing it is `playMicReadyChime` in
 * `src/hooks/use-audio-playback.ts`.
 */

/** The same rate as the silent unlock clip in `use-audio-playback.ts`. */
const CHIME_SAMPLE_RATE = 44100;

/**
 * The chime is scaled so its loudest sample has this amplitude. A first try at 0.3 was
 * too soft on the iPhone loudspeaker; 0.75 is loud enough and stays clear of 1, where
 * the samples would clip.
 */
const CHIME_PEAK = 0.75;

/**
 * One note of the chime. Times are in seconds; `startSeconds` counts from the start of
 * the chime. Every frequency is above ~500 Hz, below which an iPhone loudspeaker barely
 * reproduces anything.
 */
type ChimeNote = {
  frequency: number;
  startSeconds: number;
  durationSeconds: number;
  /** A soft rise from silence, so the note doesn't click when it starts. */
  attackSeconds: number;
  /** The time constant of the exponential decay. */
  decaySeconds: number;
  /** A fade to 0 at the very end, so the note doesn't click when it stops. */
  releaseSeconds: number;
};

// Two rising notes a fifth apart. The high note starts 10 ms before the low one has
// faded out, so there is no gap between them, and it rings a little longer, because that
// is where the sound ends.
const FIFTH_LOW_NOTE: ChimeNote = {
  frequency: 660,
  startSeconds: 0,
  durationSeconds: 0.1,
  attackSeconds: 0.005,
  decaySeconds: 0.04,
  releaseSeconds: 0.02,
};
const FIFTH_HIGH_NOTE: ChimeNote = {
  frequency: 990,
  startSeconds: 0.09,
  durationSeconds: 0.12,
  attackSeconds: 0.005,
  decaySeconds: 0.05,
  releaseSeconds: 0.03,
};

/**
 * The chime as a mono 16-bit PCM WAV `data:` URI, for an audio element's `src`. It is
 * built anew on every call, so a caller makes it once and keeps it.
 *
 * The whole is scaled so its loudest sample reaches `CHIME_PEAK`. It is one sample longer
 * than the chime, so the last sample falls on the end of the high note, where its release
 * has reached 0: the first and the last sample are both 0, and nothing clicks.
 */
export function createMicReadyChimeDataUri(): string {
  // The high note ends last, so its end is the end of the chime.
  const sampleCount =
    Math.round(getNoteEndSeconds(FIFTH_HIGH_NOTE) * CHIME_SAMPLE_RATE) + 1;
  const samples = Array.from({ length: sampleCount }, (_, index) =>
    getChimeSample(index / CHIME_SAMPLE_RATE),
  );
  const loudestSample = samples.reduce(
    (loudest, sample) => Math.max(loudest, Math.abs(sample)),
    0,
  );
  const scale = CHIME_PEAK / loudestSample;

  return createWavDataUri(samples.map((sample) => sample * scale));
}

/** The unscaled wave of the chime at `time`, in seconds from its start. */
function getChimeSample(time: number): number {
  return getNoteSample(FIFTH_LOW_NOTE, time) + getNoteSample(FIFTH_HIGH_NOTE, time);
}

/** A note as a sine at its own frequency, 0 outside the note. */
function getNoteSample(note: ChimeNote, time: number): number {
  const phase = 2 * Math.PI * note.frequency * (time - note.startSeconds);
  return getNoteLevel(note, time) * Math.sin(phase);
}

/**
 * How loud `note` is at `time`, from 0 to 1, and 0 outside the note: a raised-cosine
 * attack, an exponential decay from the start and a linear release that reaches 0 at the
 * end.
 */
function getNoteLevel(note: ChimeNote, time: number): number {
  const noteTime = time - note.startSeconds;
  if (noteTime < 0 || noteTime >= note.durationSeconds) {
    return 0;
  }

  const attack =
    noteTime < note.attackSeconds
      ? (1 - Math.cos((Math.PI * noteTime) / note.attackSeconds)) / 2
      : 1;
  const decay = Math.exp(-noteTime / note.decaySeconds);
  const release = Math.min(1, (note.durationSeconds - noteTime) / note.releaseSeconds);
  return attack * decay * release;
}

function getNoteEndSeconds(note: ChimeNote): number {
  return note.startSeconds + note.durationSeconds;
}

/**
 * `samples` (each from -1 to 1) as a mono 16-bit PCM WAV at `CHIME_SAMPLE_RATE`, encoded
 * as a `data:` URI.
 */
function createWavDataUri(samples: number[]): string {
  const bytesPerSample = 2;
  const dataByteCount = samples.length * bytesPerSample;
  const headerByteCount = 44;
  const view = new DataView(new ArrayBuffer(headerByteCount + dataByteCount));

  writeAscii(view, 0, "RIFF");
  view.setUint32(4, headerByteCount - 8 + dataByteCount, true);
  writeAscii(view, 8, "WAVE");
  writeAscii(view, 12, "fmt ");
  view.setUint32(16, 16, true); // Size of the fmt chunk.
  view.setUint16(20, 1, true); // PCM.
  view.setUint16(22, 1, true); // Mono.
  view.setUint32(24, CHIME_SAMPLE_RATE, true);
  view.setUint32(28, CHIME_SAMPLE_RATE * bytesPerSample, true); // Bytes per second.
  view.setUint16(32, bytesPerSample, true); // Bytes per frame.
  view.setUint16(34, 16, true); // Bits per sample.
  writeAscii(view, 36, "data");
  view.setUint32(40, dataByteCount, true);

  samples.forEach((sample, index) => {
    view.setInt16(
      headerByteCount + index * bytesPerSample,
      Math.round(sample * 0x7fff),
      true,
    );
  });

  let binary = "";
  new Uint8Array(view.buffer).forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return `data:audio/wav;base64,${btoa(binary)}`;
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let index = 0; index < text.length; index++) {
    view.setUint8(offset + index, text.charCodeAt(index));
  }
}
