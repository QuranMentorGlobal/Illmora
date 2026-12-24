import { beforeEach, describe, expect, it, vi } from "vitest";

// Mock every DB-touching dependency so guards are tested as pure logic.
vi.mock("@/lib/auth/session", () => ({
  requireSessionUser: vi.fn(),
  getSessionUser: vi.fn(),
}));
vi.mock("@/lib/tenancy/resolve", () => ({
  resolveAcademyBySlug: vi.fn(),
}));
vi.mock("@/lib/auth/access", () => ({
  getMemberships: vi.fn(),
  isPlatformAdmin: vi.fn(),
}));
vi.mock("@/lib/audit", () => ({
  writeAudit: vi.fn(),
}));

import {
  requireMember,
  requireRole,
  requireOwnRecord,
  requirePlatformAdmin,
  requirePlatformAdminWithReason,
  type GuardContext,
} from "@/lib/auth/guards";
import { requireSessionUser } from "@/lib/auth/session";
import { resolveAcademyBySlug } from "@/lib/tenancy/resolve";
import { getMemberships, isPlatformAdmin } from "@/lib/auth/access";
import { writeAudit } from "@/lib/audit";
import { GuardError } from "@/lib/auth/errors";

const USER_A = { id: "user-a", email: "a@illmora.test", emailVerified: true };
const ACADEMY_A = {
  id: "acad-A",
  slug: "academy-a",
  name: "Academy A",
  timezone: "Europe/London",
  status: "active" as const,
};
const ACADEMY_B = { ...ACADEMY_A, id: "acad-B", slug: "academy-b", name: "Academy B" };

function member(over: Partial<{ academy_id: string; role: string; status: string }> = {}) {
  return {
    id: "m1",
    academy_id: over.academy_id ?? ACADEMY_A.id,
    user_id: USER_A.id,
    role: (over.role ?? "academy_admin") as never,
    status: (over.status ?? "active") as never,
  };
}

async function expectCode(p: Promise<unknown>, code: string) {
  await expect(p).rejects.toSatisfy(
    (e: unknown) => e instanceof GuardError && (e as GuardError).code === code,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(requireSessionUser).mockResolvedValue(USER_A);
  vi.mocked(resolveAcademyBySlug).mockResolvedValue(ACADEMY_A);
  vi.mocked(getMemberships).mockResolvedValue([member()]);
  vi.mocked(isPlatformAdmin).mockResolvedValue(false);
  vi.mocked(writeAudit).mockResolvedValue(undefined);
});

describe("requireMember", () => {
  it("returns context for an active member", async () => {
    const ctx = await requireMember("academy-a");
    expect(ctx.academy.id).toBe(ACADEMY_A.id);
    expect(ctx.membership.status).toBe("active");
  });

  it("rejects an unauthenticated caller", async () => {
    vi.mocked(requireSessionUser).mockRejectedValueOnce(
      Object.assign(new Error("x"), { code: "unauthenticated" }),
    );
    await expect(requireMember("academy-a")).rejects.toThrow();
  });

  it("404s an unknown slug (wrong academy)", async () => {
    vi.mocked(resolveAcademyBySlug).mockResolvedValueOnce(null);
    await expectCode(requireMember("nope"), "not_found");
  });

  it("rejects a suspended academy", async () => {
    vi.mocked(resolveAcademyBySlug).mockResolvedValueOnce({ ...ACADEMY_A, status: "suspended" });
    await expectCode(requireMember("academy-a"), "academy_suspended");
  });

  it("forbids a non-member", async () => {
    vi.mocked(getMemberships).mockResolvedValueOnce([]);
    await expectCode(requireMember("academy-a"), "forbidden");
  });

  it("forbids a disabled member", async () => {
    vi.mocked(getMemberships).mockResolvedValueOnce([member({ status: "disabled" })]);
    await expectCode(requireMember("academy-a"), "forbidden");
  });

  it("forbids an invited-but-not-active member", async () => {
    vi.mocked(getMemberships).mockResolvedValueOnce([member({ status: "invited" })]);
    await expectCode(requireMember("academy-a"), "forbidden");
  });
});

describe("requireRole", () => {
  it("allows the matching role", async () => {
    vi.mocked(getMemberships).mockResolvedValue([member({ role: "teacher" })]);
    const ctx = await requireRole("academy-a", ["teacher"]);
    expect(ctx.membership.role).toBe("teacher");
  });

  it("rejects the wrong role", async () => {
    vi.mocked(getMemberships).mockResolvedValue([member({ role: "student" })]);
    await expectCode(requireRole("academy-a", ["academy_admin"]), "forbidden_role");
  });
});

describe("requireOwnRecord", () => {
  const ctxFor = (role: string): GuardContext => ({
    user: USER_A,
    academy: ACADEMY_A,
    membership: member({ role }) as never,
  });

  it("gives academy_admin full access", () => {
    expect(() => requireOwnRecord(ctxFor("academy_admin"), {})).not.toThrow();
  });

  it("allows a teacher only for assigned records", () => {
    expect(() => requireOwnRecord(ctxFor("teacher"), { isAssignedTeacher: true })).not.toThrow();
    expect(() => requireOwnRecord(ctxFor("teacher"), { isAssignedTeacher: false })).toThrow(
      GuardError,
    );
  });

  it("allows a student only for their own rows", () => {
    expect(() => requireOwnRecord(ctxFor("student"), { ownerUserId: USER_A.id })).not.toThrow();
    expect(() => requireOwnRecord(ctxFor("student"), { ownerUserId: "someone-else" })).toThrow(
      GuardError,
    );
  });
});

describe("requirePlatformAdmin", () => {
  it("rejects a non platform-admin", async () => {
    vi.mocked(isPlatformAdmin).mockResolvedValueOnce(false);
    await expectCode(requirePlatformAdmin(), "forbidden");
  });

  it("allows a platform admin", async () => {
    vi.mocked(isPlatformAdmin).mockResolvedValueOnce(true);
    await expect(requirePlatformAdmin()).resolves.toEqual(USER_A);
  });
});

describe("requirePlatformAdminWithReason (cross-tenant)", () => {
  it("rejects when no reason is given and writes no audit row", async () => {
    vi.mocked(isPlatformAdmin).mockResolvedValue(true);
    await expectCode(
      requirePlatformAdminWithReason({ reason: "   ", action: "view", target: "acad-B" }),
      "forbidden",
    );
    expect(writeAudit).not.toHaveBeenCalled();
  });

  it("writes an audit row then grants access when a reason is given", async () => {
    vi.mocked(isPlatformAdmin).mockResolvedValue(true);
    const user = await requirePlatformAdminWithReason({
      reason: "support ticket #42",
      action: "view",
      target: "acad-B",
      academyId: "acad-B",
    });
    expect(user).toEqual(USER_A);
    expect(writeAudit).toHaveBeenCalledOnce();
    expect(vi.mocked(writeAudit).mock.calls[0][0]).toMatchObject({
      actorUserId: USER_A.id,
      reason: "support ticket #42",
      academyId: "acad-B",
    });
  });
});

describe("a user with two memberships gets the right scope in each", () => {
  it("teacher in A, student in B", async () => {
    vi.mocked(resolveAcademyBySlug).mockImplementation(async (slug: string) =>
      slug === "academy-a" ? ACADEMY_A : slug === "academy-b" ? ACADEMY_B : null,
    );
    vi.mocked(getMemberships).mockImplementation(async (_userId: string, academyId: string) =>
      academyId === ACADEMY_A.id
        ? [member({ academy_id: ACADEMY_A.id, role: "teacher" })]
        : [member({ academy_id: ACADEMY_B.id, role: "student" })],
    );

    const inA = await requireRole("academy-a", ["teacher"]);
    expect(inA.membership.role).toBe("teacher");

    const inB = await requireRole("academy-b", ["student"]);
    expect(inB.membership.role).toBe("student");

    // Role does not leak across academies.
    await expectCode(requireRole("academy-b", ["teacher"]), "forbidden_role");
  });
});
