// Thin PostgREST client that talks to Supabase REST with a SPECIFIC user's JWT,
// so RLS is exercised exactly as it is for that user (SPEC §9: "hit PostgREST
// directly with each user's JWT, not only the UI").

export type RestResult = {
  status: number;
  ok: boolean;
  body: unknown;
  // PostgREST error code, when present (e.g. "42501" = RLS violation).
  code?: string;
};

function base(): { url: string; anonKey: string } {
  const url = (process.env.TEST_SUPABASE_URL ?? "").replace(/\/$/, "");
  const anonKey = process.env.TEST_SUPABASE_ANON_KEY ?? "";
  if (!url || !anonKey) throw new Error("TEST_SUPABASE_URL / TEST_SUPABASE_ANON_KEY not set.");
  return { url, anonKey };
}

async function parse(res: Response): Promise<RestResult> {
  const text = await res.text();
  let body: unknown = text;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    /* keep raw text */
  }
  const code =
    body && typeof body === "object" && "code" in body
      ? String((body as { code?: unknown }).code)
      : undefined;
  return { status: res.status, ok: res.ok, body, code };
}

function headers(jwt: string, extra: Record<string, string> = {}): HeadersInit {
  const { anonKey } = base();
  return {
    apikey: anonKey,
    Authorization: `Bearer ${jwt}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

export async function selectAs(
  jwt: string,
  table: string,
  query = "select=*",
): Promise<RestResult> {
  const { url } = base();
  const res = await fetch(`${url}/rest/v1/${table}?${query}`, {
    method: "GET",
    headers: headers(jwt),
  });
  return parse(res);
}

export async function insertAs(
  jwt: string,
  table: string,
  row: Record<string, unknown>,
): Promise<RestResult> {
  const { url } = base();
  const res = await fetch(`${url}/rest/v1/${table}`, {
    method: "POST",
    headers: headers(jwt, { Prefer: "return=representation" }),
    body: JSON.stringify(row),
  });
  return parse(res);
}

export async function updateAs(
  jwt: string,
  table: string,
  filter: string,
  patch: Record<string, unknown>,
): Promise<RestResult> {
  const { url } = base();
  const res = await fetch(`${url}/rest/v1/${table}?${filter}`, {
    method: "PATCH",
    headers: headers(jwt, { Prefer: "return=representation" }),
    body: JSON.stringify(patch),
  });
  return parse(res);
}

// True iff the result returned at least one row (a successful read or write).
export function rowCount(result: RestResult): number {
  return Array.isArray(result.body) ? result.body.length : result.ok && result.body ? 1 : 0;
}
