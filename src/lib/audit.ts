import "server-only";
import { createServiceClient } from "@/lib/supabase/service";

// Audit log writer (SPEC §3, §4). SERVER-ONLY. Used before granting super-admin
// cross-tenant access, and for other sensitive actions in later phases.
//
// VERIFY AGAINST DB: audit_log(id, academy_id nullable, actor_user_id, action,
//   target, reason, created_at).

export type AuditEntry = {
  actorUserId: string;
  action: string;
  target: string;
  reason?: string;
  academyId?: string | null;
};

export async function writeAudit(entry: AuditEntry): Promise<void> {
  const service = createServiceClient();
  const { error } = await service.from("audit_log").insert({
    actor_user_id: entry.actorUserId,
    action: entry.action,
    target: entry.target,
    reason: entry.reason ?? null,
    academy_id: entry.academyId ?? null,
  });
  if (error) {
    // Auditing must not silently fail: surface it so the caller can refuse access.
    throw new Error(`Failed to write audit_log: ${error.message}`);
  }
}
