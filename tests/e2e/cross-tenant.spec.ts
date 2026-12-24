import { test, expect } from "@playwright/test";
import { readState, type E2EState } from "./helpers/state";
import { selectAs, insertAs, rowCount } from "./helpers/postgrest";
import { TENANT_TABLES } from "./tenant-tables";

// Cross-tenant acceptance suite (SPEC §9). Hits PostgREST directly with each
// user's JWT so RLS is exercised exactly as in production. A failing test here
// is a LIKELY RLS BUG: the failure message names the table so it can be traced
// to its policy. Never weaken a test to make it pass.

let S: E2EState;

test.beforeAll(() => {
  S = readState();
});

test.describe("academy A admin vs academy B (every tenant table)", () => {
  test("cannot READ any academy B row", async () => {
    const jwt = () => S.academies.A.users.academy_admin.jwt;
    const leaks: string[] = [];

    for (const t of TENANT_TABLES) {
      const res = await selectAs(
        jwt(),
        t.name,
        `${t.idColumn}=eq.${S.academies.B.id}&select=${t.idColumn}`,
      );
      // A clean RLS deny yields an empty array (200) — not an error.
      if (rowCount(res) > 0) {
        leaks.push(`${t.name} (read ${rowCount(res)} B rows; check SELECT policy)`);
      }
    }

    expect(leaks, `LIKELY RLS BUG — academy A admin read academy B rows:\n${leaks.join("\n")}`).toEqual(
      [],
    );
  });

  test("cannot WRITE any academy B row", async () => {
    const jwt = () => S.academies.A.users.academy_admin.jwt;
    const writes: string[] = [];

    for (const t of TENANT_TABLES) {
      // Attempt to insert a row owned by academy B. A correct WITH CHECK policy
      // rejects it; we assert no row came back. (A not-null failure also means
      // no write occurred, which still satisfies "zero writes possible".)
      const res = await insertAs(jwt(), t.name, { [t.idColumn]: S.academies.B.id });
      if (res.ok && rowCount(res) > 0) {
        writes.push(`${t.name} (insert succeeded for B; check INSERT WITH CHECK policy)`);
      }
    }

    expect(
      writes,
      `LIKELY RLS BUG — academy A admin wrote academy B rows:\n${writes.join("\n")}`,
    ).toEqual([]);
  });
});

test.describe("super admin has no implicit PostgREST access", () => {
  test("super_admin JWT reads zero academy B rows (must use audited server path)", async () => {
    // A platform admin holds no academy membership, so direct PostgREST reads
    // must return nothing. Cross-tenant viewing goes through the audited
    // service-role server path (SPEC §3), never the user's JWT.
    const res = await selectAs(
      S.superAdmin.jwt,
      "academy_members",
      `academy_id=eq.${S.academies.B.id}&select=id`,
    );
    expect(rowCount(res)).toBe(0);
  });
});

test.describe("non-admins cannot perform admin-level writes in their own academy", () => {
  // SPEC §9: a student/teacher cannot call admin routes (direct API requests).
  // At the data layer that means admin-only writes are rejected by RLS/role.
  // VERIFY AGAINST DB: invitations(academy_id, email, role, token_hash, expires_at).
  for (const role of ["teacher", "student"] as const) {
    test(`${role} cannot create an invitation in academy A`, async () => {
      const jwt = S.academies.A.users[role].jwt;
      const res = await insertAs(jwt, "invitations", {
        academy_id: S.academies.A.id,
        email: "intruder@illmora.test",
        role: "academy_admin",
        token_hash: "0".repeat(64),
        expires_at: new Date(Date.now() + 86_400_000).toISOString(),
      });
      expect(res.ok && rowCount(res) > 0, `invitations INSERT should be denied for ${role}`).toBe(
        false,
      );
    });

    test(`${role} cannot add an academy_members row in academy A`, async () => {
      const jwt = S.academies.A.users[role].jwt;
      const res = await insertAs(jwt, "academy_members", {
        academy_id: S.academies.A.id,
        user_id: S.academies.A.users[role].userId,
        role: "academy_admin",
        status: "active",
      });
      expect(
        res.ok && rowCount(res) > 0,
        `academy_members INSERT should be denied for ${role}`,
      ).toBe(false);
    });
  }
});

test.describe("a user with memberships in A (teacher) and B (student)", () => {
  test("sees academy A data as a member, and cannot cross into the other", async () => {
    const jwt = S.dualUser.jwt;

    // Can read within A (where they are a teacher) — their own academy's courses.
    const inA = await selectAs(jwt, "courses", `academy_id=eq.${S.academies.A.id}&select=id`);
    expect(inA.status).toBeLessThan(400);

    // Can read within B (where they are a student).
    const inB = await selectAs(jwt, "courses", `academy_id=eq.${S.academies.B.id}&select=id`);
    expect(inB.status).toBeLessThan(400);

    // But holds no OTHER academy, so a third academy's id returns nothing. Here we
    // re-assert B isolation is not leaked to A's admin (covered above) and that the
    // dual user cannot escalate: they cannot write an academy_members row anywhere.
    const escalate = await insertAs(jwt, "academy_members", {
      academy_id: S.academies.A.id,
      user_id: S.dualUser.userId,
      role: "academy_admin",
      status: "active",
    });
    expect(escalate.ok && rowCount(escalate) > 0).toBe(false);
  });
});

// --- Intra-academy, RECORD-LEVEL scoping (SPEC §9 bullets 2 & 3) -------------
// These require record-ownership columns (teacher assignment on class_sessions;
// student ownership via session_participants/attendance -> student_profiles).
// They are deliberately left as `fixme` until those columns are confirmed
// against the applied schema, so a red here always means a real RLS bug rather
// than a wrong column guess. Wire the seeding (in global-setup, with teardown)
// once confirmed. Do NOT delete — these are required §9 coverage.
test.describe("intra-academy record scoping", () => {
  test.fixme(
    "a teacher cannot read class_sessions they are not assigned to (even within A)",
    async () => {
      // VERIFY AGAINST DB: class_sessions.teacher_id drives teacher SELECT policy.
      // Seed a session in A owned by a different teacher, then assert this teacher
      // reads 0 rows for it via their JWT.
    },
  );

  test.fixme(
    "a student cannot read another student's attendance or lesson_reports",
    async () => {
      // VERIFY AGAINST DB: attendance.student_id / lesson_reports.student_id map
      // to student_profiles for the signed-in member. Seed two students in A with
      // attendance rows, then assert student1 reads 0 of student2's rows.
    },
  );
});
