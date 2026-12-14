import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { runProjectRuleChecks } from "../../scripts/check-project-rules";
import projectRuleViolationsFixture from "./fixtures/project-rule-violations.json" with {
  type: "json",
};

const repoRoot = path.resolve(import.meta.dirname, "../..");

describe("aturan proyek pada repo ini", () => {
  it("tidak ada pelanggaran aturan proyek", async () => {
    const violations = await runProjectRuleChecks(repoRoot);

    expect(violations).toEqual([]);
  });
});

describe("detektor aturan (fixture)", () => {
  let fixtureRoot: string;

  const violatingFiles = projectRuleViolationsFixture as Record<string, string>;

  beforeAll(async () => {
    fixtureRoot = await mkdtemp(path.join(tmpdir(), "arkon-rules-"));

    await writeFile(
      path.join(fixtureRoot, "package.json"),
      JSON.stringify({ dependencies: { "socket.io": "^4.0.0" } }),
    );
    await writeFile(path.join(fixtureRoot, "next.config.ts"), "export default {};\n");

    for (const [relativePath, content] of Object.entries(violatingFiles)) {
      const absolutePath = path.join(fixtureRoot, relativePath);
      await mkdir(path.dirname(absolutePath), { recursive: true });
      await writeFile(absolutePath, content);
    }

    await mkdir(path.join(fixtureRoot, "src/features/kosong"), { recursive: true });
  });

  afterAll(async () => {
    await rm(fixtureRoot, { recursive: true, force: true });
  });

  it("menangkap setiap pelanggaran yang disimulasikan", async () => {
    const violations = await runProjectRuleChecks(fixtureRoot);
    const rules = new Set(violations.map((violation) => violation.rule));

    for (const expectedRule of [
      "client-no-db-import",
      "client-no-redirect",
      "no-web-storage",
      "no-deprecated-query-helpers",
      "no-experimental-ppr",
      "no-raw-palette-classes",
      "no-code-comments",
      "no-empty-directory",
      "no-enum",
      "query-key-must-be-array",
      "no-custom-websocket",
      "csr-route-no-prefetch",
      "zod-schema-location",
      "service-ts-location",
      "kebab-case-filename",
      "no-default-export",
      "no-feature-barrel",
      "no-sensitive-fields-in-schema",
      "api-route-needs-auth",
      "api-route-needs-zod",
      "component-test-needs-jsdom",
      "hooks-need-use-client",
      "no-websocket-dependency",
      "cache-components-enabled",
      "feature-form-needs-test",
      "feature-form-needs-component-test",
      "page-component-pages-suffix",
    ]) {
      expect(rules, `aturan ${expectedRule} harus terdeteksi`).toContain(expectedRule);
    }
  });
});
