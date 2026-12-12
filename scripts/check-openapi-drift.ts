/**
 * Memastikan `docs/openapi.yaml` selalu sama dengan hasil generator.
 * Dijalankan oleh `bun run check:openapi` (CI) dan bisa dipanggil dari test.
 */

import { spawn } from "node:child_process";
import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export interface OpenApiDriftResult {
  drifted: boolean;
  output: string;
}

export async function checkOpenApiDrift(root: string): Promise<OpenApiDriftResult> {
  const generatedPath = path.join(root, "docs", ".openapi.generated.yaml");
  const committedPath = path.join(root, "docs", "openapi.yaml");

  await new Promise<void>((resolvePromise, rejectPromise) => {
    const child = spawn("bun", ["scripts/generate-openapi.ts"], {
      cwd: root,
      env: { ...process.env, OPENAPI_OUTPUT: path.relative(root, generatedPath) },
      stdio: "ignore",
    });

    child.on("exit", (code) => {
      if (code === 0) {
        resolvePromise();
      } else {
        rejectPromise(new Error(`openapi-gen gagal dengan exit code ${code}`));
      }
    });
    child.on("error", rejectPromise);
  });

  const [generated, committed] = await Promise.all([
    readFile(generatedPath, "utf8").catch(() => ""),
    readFile(committedPath, "utf8").catch(() => ""),
  ]);

  await rm(generatedPath, { force: true });

  return { drifted: generated.trim() !== committed.trim(), output: generated };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const result = await checkOpenApiDrift(process.cwd());

  if (result.drifted) {
    console.error(
      "✗ docs/openapi.yaml tidak sinkron dengan generator. Jalankan `bun run openapi-gen`.",
    );
    process.exitCode = 1;
  } else {
    console.log("✓ docs/openapi.yaml sinkron dengan generator.");
  }
}
