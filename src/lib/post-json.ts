import { ChatErrorSchema, type Refusal } from "@/lib/chat-schema";

/**
 * A call that one of our routes turned away before it reached the provider (ADR-033), as
 * opposed to one that failed. It carries the reason, so the error state can say why
 * (PDR-023). The drivers recognise it with `instanceof` and pass `refusal` on to `FAILED`.
 */
export class RefusalError extends Error {
  readonly refusal: Refusal;

  constructor(message: string, refusal: Refusal) {
    super(message);
    this.name = "RefusalError";
    this.refusal = refusal;
  }
}

/**
 * POSTs a JSON body to one of our routes and returns the parsed JSON of a successful
 * answer, which the caller still has to validate. A failing answer throws the error
 * `createRouteError` makes of it: a `RefusalError` for a refusal, otherwise an `Error`
 * carrying the route's own message. Shared by the drivers that call `/api/chat` and
 * `/api/evaluation`.
 */
export async function postJson(
  url: string,
  body: unknown,
  signal: AbortSignal,
): Promise<unknown> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    throw await createRouteError(response);
  }

  return response.json();
}

type PostJsonWithDeadlineOptions<Result> = {
  /** After this the request is aborted and `onFailure` is called with `timedOut: true`. */
  timeoutMs: number;
  /** Validates the parsed JSON of a successful answer. Throwing makes it a failure. */
  parse: (json: unknown) => Result;
  onResult: (result: Result) => void;
  /** Not called for a request the caller cancelled with the returned function. */
  onFailure: (error: unknown, details: { timedOut: boolean }) => void;
};

/**
 * `postJson` with a deadline, for the effect hooks: the validated result goes to
 * `onResult`, any failure (including the deadline passing) to `onFailure`.
 *
 * Returns a function that cancels the request: it clears the deadline and aborts the
 * fetch. A cancelled request calls neither callback, so it is meant as the effect's
 * cleanup.
 */
export function postJsonWithDeadline<Result>(
  url: string,
  body: unknown,
  options: PostJsonWithDeadlineOptions<Result>,
): () => void {
  const { timeoutMs, parse, onResult, onFailure } = options;
  const abortController = new AbortController();

  // An abort from the returned function means nobody is waiting any more; an abort from
  // this deadline means somebody is, so it has to end in `onFailure`.
  let requestHasTimedOut = false;
  const timeoutId = setTimeout(() => {
    requestHasTimedOut = true;
    abortController.abort();
  }, timeoutMs);

  postJson(url, body, abortController.signal)
    .then((json) => {
      onResult(parse(json));
    })
    .catch((error: unknown) => {
      if (abortController.signal.aborted && !requestHasTimedOut) {
        return;
      }
      onFailure(error, { timedOut: requestHasTimedOut });
    })
    .finally(() => clearTimeout(timeoutId));

  return () => {
    clearTimeout(timeoutId);
    abortController.abort();
  };
}

/**
 * The error a failing answer from one of our routes becomes. The routes answer a failure
 * in the shape of `ChatErrorSchema`: one with a `refusal` becomes a `RefusalError`, any
 * other an `Error` with the route's own message, and an answer in neither shape (not
 * JSON, or not ours) an `Error` naming the status.
 *
 * Used by `postJson` and by the token requests of the speech recognition providers
 * (`fetchAccessToken` in `src/lib/stt/`), so a refusal is read the same way on every path
 * that can show one.
 */
export async function createRouteError(response: Response): Promise<Error> {
  const statusError = new Error(`Request failed with status ${response.status}`);

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    // Not JSON — the status is all there is.
    return statusError;
  }

  const parsedError = ChatErrorSchema.safeParse(body);
  if (!parsedError.success) {
    return statusError;
  }

  const { error, refusal } = parsedError.data;
  return refusal ? new RefusalError(error, refusal) : new Error(error);
}
