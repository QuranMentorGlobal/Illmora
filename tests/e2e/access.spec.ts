import { test, expect } from "@playwright/test";
import { readState, type E2EState } from "./helpers/state";
import { selectAs, rowCount } from "./helpers/postgrest";

let S: E2EState;
test.beforeAll(() => {
  S = readState();
});

test.describe("disabled membership loses access immediately (SPEC §9)", () => {
  test("a disabled member reads zero rows in their academy", async () => {
    // RLS keys on an ACTIVE membership, so a disabled member's JWT must see
    // nothing in that academy.
    const res = await selectAs(
      S.disabledUser.jwt,
      "academy_members",
      `academy_id=eq.${S.disabledUser.academyId}&select=id`,
    );
    expect(
      rowCount(res),
      "LIKELY RLS BUG — disabled member can still read academy_members; check membership status in is_member()",
    ).toBe(0);
  });
});

test.describe("role-gated portal routes are protected (SPEC §9)", () => {
  // Direct HTTP request, not UI driving. An unauthenticated request to an admin
  // portal must NOT render it — it redirects to /login.
  test("unauthenticated request to an academy admin portal redirects to login", async ({
    request,
  }) => {
    const res = await request.get(`/${S.academies.A.slug}/admin`, { maxRedirects: 0 });
    // Next redirect() from a Server Component surfaces as a 3xx to /login.
    expect([302, 303, 307, 308]).toContain(res.status());
    expect(res.headers()["location"] ?? "").toContain("/login");
  });
});

test.describe("health endpoint", () => {
  test("GET /api/health returns 200 when configured against the test project", async ({
    request,
  }) => {
    const res = await request.get(`/api/health`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
  });
});
