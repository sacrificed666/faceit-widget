import "server-only";
import { problemStatus, type Outcome } from "./loader";

// How long a CDN may keep an answer and serve it while it refreshes, in seconds
export interface Caching {
  fresh: number;
  stale: number;
}

// An outcome as JSON: the value, or the problem with a status, never cached
export const respond = <T>(outcome: Outcome<T>, caching: Caching): Response => {
  if (outcome.ok) {
    return Response.json(outcome.value, {
      headers: {
        "Cache-Control": `public, max-age=0, s-maxage=${caching.fresh}, stale-while-revalidate=${caching.stale}`,
      },
    });
  }
  return Response.json(
    { error: outcome.problem },
    { status: problemStatus(outcome.problem), headers: { "Cache-Control": "no-store" } },
  );
};

// A request the server cannot read, such as a broken nickname or id
export const invalid = (): Response =>
  Response.json({ error: "invalid" }, { status: 400, headers: { "Cache-Control": "no-store" } });
