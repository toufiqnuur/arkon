/**
 * Pemeriksa aturan proyek yang dapat dieksekusi secara mekanis.
 *
 * Setiap aturan di sini berasal dari klaim yang sebelumnya hanya tertulis di
 * AGENTS.md. Jalankan dengan `bun run check:rules` (dipakai juga oleh
 * `bun test` melalui `src/__tests__/project-rules.test.ts`).
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export interface RuleViolation {
  rule: string;
  file: string;
  message: string;
}

interface RuleContext {
  root: string;
  files: string[];
  readFile: (relativePath: string) => Promise<string>;
}

const CLIENT_DIRECTIVE = /^\s*["']use client["']/;

const NEXT_SPECIAL_FILES = new Set([
  "page.tsx",
  "layout.tsx",
  "route.ts",
  "not-found.tsx",
  "loading.tsx",
  "error.tsx",
  "global-error.tsx",
  "template.tsx",
  "default.tsx",
  "openapi.yaml",
  "globals.css",
  "proxy.ts",
  "middleware.ts",
]);

const HOOK_PATTERN =
  /\b(useState|useEffect|useLayoutEffect|useMemo|useCallback|useRef|useContext|useReducer|useTransition|useDeferredValue|useQuery|useMutation|usePathname|useRouter|useSearchParams|useParams|useForm|useSession|useActionState)\s*\(/;

// Komentar yang diizinkan: directive/perintah tooling, bukan penjelasan kode.
const ALLOWED_COMMENT_PATTERN = /\/\/\s*biome-ignore|\/\/\s*@|@__PURE__/;
const STRING_LITERAL_PATTERN = /(["'`])(?:\\.|(?!\1).)*\1/g;

const RAW_PALETTE_PATTERN =
  /\b(?:bg|text|border|ring|fill|stroke|from|via|to|divide|outline|decoration|placeholder|shadow)-(?:white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(?:-\d{2,3})?\b/;

const FEATURE_COMPONENT_IMPORT_PATTERN =
  /from\s+["'](@\/features\/[^"']+\/(?:components|pages)\/[^/"']+)["']/g;

const PUBLIC_API_ROUTES = new Set(["src/app/api/auth/[...all]/route.ts"]);

/** Lokasi yang boleh memuat definisi schema Zod di luar feature. */
const SCHEMA_ALLOWED_PATHS = [/^src\/lib\/config\//, /^src\/lib\/db\/schema\//];

/**
 * File yang boleh memakai WebSocket.
 * `src/lib/db/client.ts` memakai driver Neon, sedangkan hook chat memakai transport
 * WebSocket custom khusus development lokal. Transport production akan memakai Ably.
 */
const WEBSOCKET_ALLOWED_FILES = new Set([
  "src/lib/db/client.ts",
  "src/features/chat/hooks/use-chat-realtime.ts",
]);

async function listFiles(root: string, dir = "src"): Promise<string[]> {
  const absoluteDir = path.join(root, dir);
  const entries = await readdir(absoluteDir, { withFileTypes: true }).catch(() => []);

  const files: string[] = [];

  for (const entry of entries) {
    const relative = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await listFiles(root, relative)));
      continue;
    }

    // Hanya file kode yang diperiksa.
    if (/\.(ts|tsx|css)$/.test(entry.name)) {
      files.push(relative);
    }
  }

  return files.sort();
}

function isTestFile(file: string) {
  return /\.(test|int\.test)\.tsx?$/.test(file);
}

function hasForbiddenComment(content: string) {
  for (const line of content.split("\n")) {
    const stripped = line.replace(STRING_LITERAL_PATTERN, '""');
    const hashIndex = stripped.indexOf("//");
    const blockIndex = stripped.indexOf("/*");
    const commentIndex =
      hashIndex === -1
        ? blockIndex
        : blockIndex === -1
          ? hashIndex
          : Math.min(hashIndex, blockIndex);
    if (commentIndex === -1) continue;
    if (commentIndex > 0 && stripped[commentIndex - 1] === ":") continue;
    if (ALLOWED_COMMENT_PATTERN.test(line)) continue;
    return true;
  }
  return false;
}

async function listEmptyDirs(root: string, dir = "src"): Promise<string[]> {
  const absoluteDir = path.join(root, dir);
  const entries = await readdir(absoluteDir, { withFileTypes: true }).catch(() => []);

  if (entries.length === 0) return [dir];

  const emptyDirs: string[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    emptyDirs.push(...(await listEmptyDirs(root, path.join(dir, entry.name))));
  }

  return emptyDirs;
}

function isSchemaFile(file: string) {
  return /(^|\/)[a-z0-9-]*schema\.ts$/.test(file);
}

function createContext(root: string, files: string[]): RuleContext {
  return {
    root,
    files,
    readFile: async (relativePath: string) => {
      try {
        return await readFile(path.join(root, relativePath), "utf8");
      } catch {
        return "";
      }
    },
  };
}

export async function runProjectRuleChecks(root: string): Promise<RuleViolation[]> {
  const files = await listFiles(root);
  const context = createContext(root, files);
  const violations: RuleViolation[] = [];

  const report = (rule: string, file: string, message: string) => {
    violations.push({ rule, file, message });
  };

  for (const dir of await listEmptyDirs(root)) {
    report(
      "no-empty-directory",
      dir,
      "Folder kosong dilarang; buat folder hanya saat berisi file.",
    );
  }

  const packageJson = JSON.parse(
    await readFile(path.join(root, "package.json"), "utf8").catch(() => "{}"),
  ) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };

  for (const file of files) {
    const content = await context.readFile(file);
    const isClient = CLIENT_DIRECTIVE.test(content);
    // File test boleh memuat contoh pola terlarang (fixture), jadi aturan
    // berbasis isi tidak berlaku untuk file test.
    const skipContentChecks = isTestFile(file);

    if (isClient) {
      if (/from\s+["'](@\/lib\/db|drizzle-orm)/.test(content)) {
        report(
          "client-no-db-import",
          file,
          "Komponen client tidak boleh mengimpor @/lib/db atau drizzle-orm.",
        );
      }

      if (/import\s*\{[^}]*\bredirect\b[^}]*\}\s*from\s*["']next\/navigation["']/.test(content)) {
        report(
          "client-no-redirect",
          file,
          "Komponen client tidak boleh memakai redirect() dari next/navigation.",
        );
      }
    }

    if (!isTestFile(file) && HOOK_PATTERN.test(content) && !isClient) {
      report(
        "hooks-need-use-client",
        file,
        'File yang memakai React hook harus diawali-direktif "use client".',
      );
    }

    if (!skipContentChecks && /\b(localStorage|sessionStorage)\b/.test(content)) {
      report("no-web-storage", file, "Jangan menyimpan token/credensial di localStorage.");
    }

    if (!skipContentChecks && /\b(prefetchQuery|ensureQueryData)\b/.test(content)) {
      report(
        "no-deprecated-query-helpers",
        file,
        "Gunakan queryClient.query() sebagai pengganti prefetchQuery/ensureQueryData.",
      );
    }

    if (!skipContentChecks && /experimental[._]ppr/.test(content)) {
      report("no-experimental-ppr", file, "Jangan memakai experimental.ppr/experimental_ppr.");
    }

    if (!skipContentChecks && /(^|\s)enum\s+[A-Z]/.test(content)) {
      report("no-enum", file, "Gunakan union literal, bukan enum.");
    }

    if (!skipContentChecks && hasForbiddenComment(content)) {
      report(
        "no-code-comments",
        file,
        "Kode tidak boleh mengandung komentar; hanya directive tooling (biome-ignore, @ts-*, @vitest-*, @__PURE__) yang diizinkan.",
      );
    }

    if (!skipContentChecks && RAW_PALETTE_PATTERN.test(content)) {
      report(
        "no-raw-palette-classes",
        file,
        "Gunakan semantic token dari globals.css, bukan kelas palet Tailwind mentah.",
      );
    }

    if (!skipContentChecks && /queryKey\s*:\s*["'`]/.test(content)) {
      report("query-key-must-be-array", file, "queryKey harus berupa array terstruktur.");
    }

    if (
      !skipContentChecks &&
      /WebSocketServer|new\s+WebSocket\(/.test(content) &&
      !WEBSOCKET_ALLOWED_FILES.has(file)
    ) {
      report("no-custom-websocket", file, "Gunakan Ably untuk realtime, bukan WebSocket custom.");
    }

    if (
      (file.startsWith("src/app/dashboard/") || file.startsWith("src/app/accounts/")) &&
      (/^\s*["']use cache["']/m.test(content) ||
        /HydrationBoundary|\bdehydrate\(|\bprefetchQuery\b/.test(content))
    ) {
      report(
        "csr-route-no-prefetch",
        file,
        "Route CSR (dashboard/accounts) tidak boleh memakai use cache/HydrationBoundary/prefetch.",
      );
    }

    if (
      /z\.object\(|createSelectSchema\(|createInsertSchema\(/.test(content) &&
      !isSchemaFile(file) &&
      !SCHEMA_ALLOWED_PATHS.some((pattern) => pattern.test(file))
    ) {
      report(
        "zod-schema-location",
        file,
        "Definisi schema Zod harus berada di file bernama *schema.ts.",
      );
    }

    if (
      path.basename(file) === "service.ts" &&
      !/^src\/features\/[^/]+\/lib\/service\.ts$/.test(file)
    ) {
      report(
        "service-ts-location",
        file,
        "service.ts hanya boleh berada di src/features/<feature>/lib/service.ts.",
      );
    }

    if (isTestFile(file) && !file.includes("__tests__/")) {
      report("test-location", file, "File test harus berada di direktori __tests__.");
    }

    if (
      isTestFile(file) &&
      /@testing-library\/react|\brender\(/.test(content) &&
      !content.includes("@vitest-environment jsdom")
    ) {
      report(
        "component-test-needs-jsdom",
        file,
        "Test komponen harus mendeklarasikan // @vitest-environment jsdom.",
      );
    }

    if (file.endsWith("route.ts") && file.startsWith("src/app/api/")) {
      if (
        !PUBLIC_API_ROUTES.has(file) &&
        !/getSession|requireSession|requireRole|auth\.api\.getSession/.test(content)
      ) {
        report("api-route-needs-auth", file, "Route handler API harus memeriksa session di awal.");
      }

      if (
        /request\.json\(\)|searchParams|\bparams\b/.test(content) &&
        !/\.safeParse\(|\.parse\(/.test(content)
      ) {
        report("api-route-needs-zod", file, "Input route handler harus divalidasi dengan Zod.");
      }
    }

    const baseName = path.basename(file);
    const isMigrationFile = file.startsWith("src/lib/db/migrations/");

    if (file.startsWith("src/app/") && (baseName === "page.tsx" || baseName === "route.ts")) {
      for (const match of content.matchAll(FEATURE_COMPONENT_IMPORT_PATTERN)) {
        const importedFile = match[1]?.split("/").at(-1);

        if (importedFile && !importedFile.endsWith("-pages")) {
          report(
            "page-component-pages-suffix",
            file,
            "Komponen yang diimpor oleh page/route harus memakai akhiran -pages.",
          );
        }
      }
    }

    if (
      !isMigrationFile &&
      !NEXT_SPECIAL_FILES.has(baseName) &&
      !/^[a-z0-9-]+(\.[a-z0-9-]+)*\.(ts|tsx|css|json|md|ico)$/.test(baseName)
    ) {
      report("kebab-case-filename", file, "Nama file harus kebab-case.");
    }

    if (
      file.startsWith("src/features/") &&
      /export\s+default\b/.test(content) &&
      !file.startsWith("src/app/")
    ) {
      report(
        "no-default-export",
        file,
        "Gunakan named export; export default hanya untuk src/app.",
      );
    }

    // Barrel hanya boleh di root feature (src/features/<feature>/index.ts) sebagai
    // public API; barrel nested seperti components/index.ts tetap terlarang.
    if (
      file.startsWith("src/features/") &&
      /\/index\.tsx?$/.test(file) &&
      !/^src\/features\/[^/]+\/index\.tsx?$/.test(file)
    ) {
      report("no-feature-barrel", file, "Barrel hanya boleh di root feature, bukan di sub-folder.");
    }

    if (isSchemaFile(file) && /passwordHash|internalNotes/.test(content)) {
      report(
        "no-sensitive-fields-in-schema",
        file,
        "Field sensitif tidak boleh muncul di schema response/feature.",
      );
    }
  }

  // Aturan hasil eval: fitur dengan komponen form wajib punya test, supaya
  // perilaku kondisional form/profil tidak hanya diverifikasi lewat schema.
  const featuresWithForm = new Set<string>();
  const featuresWithTest = new Set<string>();
  const featuresWithComponentTest = new Set<string>();

  for (const file of files) {
    const match = /^src\/features\/([^/]+)\//.exec(file);

    if (!match?.[1]) {
      continue;
    }

    const feature = match[1];

    if (/\/components\/[^/]+-form\.tsx$/.test(file)) {
      featuresWithForm.add(feature);
    }

    if (/\/__tests__\/[^/]+\.test\.tsx?$/.test(file)) {
      featuresWithTest.add(feature);
    }

    if (/\/__tests__\/[^/]+\.test\.tsx$/.test(file)) {
      featuresWithComponentTest.add(feature);
    }
  }

  for (const feature of featuresWithForm) {
    if (!featuresWithTest.has(feature)) {
      report(
        "feature-form-needs-test",
        `src/features/${feature}`,
        `Fitur ${feature} punya komponen form tetapi tidak punya test di __tests__/.`,
      );
    }

    if (!featuresWithComponentTest.has(feature)) {
      report(
        "feature-form-needs-component-test",
        `src/features/${feature}`,
        `Fitur ${feature} punya komponen form tetapi tidak punya test komponen (*.test.tsx).`,
      );
    }
  }

  const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };

  for (const forbidden of ["socket.io", "socket.io-client"]) {
    if (dependencies[forbidden]) {
      report("no-websocket-dependency", "package.json", `Dependency ${forbidden} dilarang.`);
    }
  }

  const nextConfig = await readFile(path.join(root, "next.config.ts"), "utf8").catch(() => "");

  if (!/cacheComponents\s*:\s*true/.test(nextConfig)) {
    report(
      "cache-components-enabled",
      "next.config.ts",
      "next.config.ts harus mengaktifkan cacheComponents: true.",
    );
  }

  return violations;
}

async function main() {
  const root = process.cwd();
  const violations = await runProjectRuleChecks(root);

  if (violations.length === 0) {
    console.log("✓ Semua aturan proyek terpenuhi.");
    return;
  }

  for (const violation of violations) {
    console.error(`✗ [${violation.rule}] ${violation.file}: ${violation.message}`);
  }

  console.error(`\n${violations.length} pelanggaran aturan proyek.`);
  process.exitCode = 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  await main();
}
