// Every tenant-scoped table (SPEC §4). The cross-tenant suite loops over these
// to prove an academy-A admin can read/write ZERO academy-B rows (SPEC §9).
//
// `idColumn` is the column holding the owning academy id. `academies` is the
// tenant root, keyed by its own `id`; everything else by `academy_id`.
// platform_admins is intentionally excluded (not tenant-scoped).
//
// VERIFY AGAINST DB: this list must match the set of tables with RLS enabled.

export type TenantTable = { name: string; idColumn: "academy_id" | "id" };

export const TENANT_TABLES: TenantTable[] = [
  { name: "academies", idColumn: "id" },
  { name: "academy_members", idColumn: "academy_id" },
  { name: "invitations", idColumn: "academy_id" },
  { name: "student_profiles", idColumn: "academy_id" },
  { name: "student_guardians", idColumn: "academy_id" },
  { name: "teacher_profiles", idColumn: "academy_id" },
  { name: "teacher_availability", idColumn: "academy_id" },
  { name: "teacher_leave", idColumn: "academy_id" },
  { name: "courses", idColumn: "academy_id" },
  { name: "course_enrollments", idColumn: "academy_id" },
  { name: "classes", idColumn: "academy_id" },
  { name: "class_series", idColumn: "academy_id" },
  { name: "class_sessions", idColumn: "academy_id" },
  { name: "session_participants", idColumn: "academy_id" },
  { name: "attendance", idColumn: "academy_id" },
  { name: "teacher_attendance", idColumn: "academy_id" },
  { name: "lesson_reports", idColumn: "academy_id" },
  { name: "notifications", idColumn: "academy_id" },
  { name: "audit_log", idColumn: "academy_id" },
];
