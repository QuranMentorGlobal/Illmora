import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// Shared seed state between global-setup and the spec files. Written to a
// gitignored file under test-results/.

export type Role = "academy_admin" | "teacher" | "student";

export type SeededUser = {
  role: Role;
  email: string;
  password: string;
  userId: string;
  jwt: string;
};

export type SeededAcademy = {
  key: "A" | "B";
  id: string;
  slug: string;
  users: Record<Role, SeededUser>;
  sampleCourseId: string | null;
};

// A single user who is a TEACHER in academy A and a STUDENT in academy B
// (SPEC §9: a user with memberships in both gets the right scope in each).
export type DualUser = {
  email: string;
  password: string;
  userId: string;
  jwt: string;
  teacherInAcademyId: string;
  studentInAcademyId: string;
};

// A member of academy A whose membership status is `disabled` (SPEC §9: a
// disabled membership loses access immediately).
export type DisabledUser = {
  email: string;
  password: string;
  userId: string;
  jwt: string;
  academyId: string;
};

export type E2EState = {
  academies: { A: SeededAcademy; B: SeededAcademy };
  superAdmin: { userId: string; email: string; password: string; jwt: string };
  dualUser: DualUser;
  disabledUser: DisabledUser;
};

const STATE_PATH = join(process.cwd(), "test-results", "e2e-state.json");

export function writeState(state: E2EState): void {
  mkdirSync(dirname(STATE_PATH), { recursive: true });
  writeFileSync(STATE_PATH, JSON.stringify(state, null, 2), "utf8");
}

export function readState(): E2EState {
  return JSON.parse(readFileSync(STATE_PATH, "utf8")) as E2EState;
}
