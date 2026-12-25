// CI guard (SPEC §5.6 / §9): fail the build if the Supabase service-role module
// or the SUPABASE_SERVICE_ROLE_KEY env name leaked into a client bundle.
//
// Run AFTER `next build`. Scans the client-shipped chunks under .next/static
// (and the client reference manifests) for:
//   - the unique sentinel exported by src/lib/supabase/service.ts
//   - the literal "SUPABASE_SERVICE_ROLE_KEY"
//   - the literal value of SUPABASE_SERVICE_ROLE_KEY, if it is set at check time
import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";

const ROOT = process.cwd();
const CLIENT_DIR = join(ROOT, ".next", "static");

// Must match SERVICE_MODULE_SENTINEL in src/lib/supabase/service.ts.
const SENTINEL = "ILLMORA_SERVICE_ROLE_MODULE_DO_NOT_SHIP_TO_CLIENT";

const NEEDLES = [SENTINEL, "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY"];
for (const name of ["SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY"]) {
  const value = process.env[name]?.trim();
  if (value && value.length > 8) NEEDLES.push(value);
}
const secretValues = new Set(NEEDLES.slice(3));

async function* walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walk(full);
    } else if (/\.(js|mjs|cjs|map)$/.test(entry.name)) {
      yield full;
    }
  }
}

async function main() {
  try {
    await stat(CLIENT_DIR);
  } catch {
    console.error(
      `[check:bundle] ${CLIENT_DIR} not found. Run \`next build\` before this check.`,
    );
    process.exit(2);
  }

  const hits = [];
  for await (const file of walk(CLIENT_DIR)) {
    const text = await readFile(file, "utf8");
    for (const needle of NEEDLES) {
      if (text.includes(needle)) {
        hits.push({ file: file.replace(ROOT, "."), needle });
      }
    }
  }

  if (hits.length > 0) {
    console.error("[check:bundle] SERVICE-ROLE LEAK DETECTED in client bundle:");
    for (const hit of hits) {
      const shown = secretValues.has(hit.needle) ? "<secret value>" : hit.needle;
      console.error(`  - ${hit.file}  (matched: ${shown})`);
    }
    process.exit(1);
  }

  console.log("[check:bundle] OK — no service-role module or key in client bundle.");
}

main().catch((err) => {
  console.error("[check:bundle] unexpected error:", err);
  process.exit(2);
});
