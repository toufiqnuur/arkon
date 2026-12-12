import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

interface WilayahApiItem {
  code: string | number;
  name: string;
}

interface WilayahApiPayload {
  data: WilayahApiItem[];
  meta: Record<string, unknown>;
}

const apiBaseUrl = "https://wilayah.id/api";
const outputDirectory = resolve(process.cwd(), "public/data/wilayah");
const regenciesDirectory = resolve(outputDirectory, "regencies");

async function fetchWilayah(url: string): Promise<WilayahApiPayload> {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "Arkon-App/0.1 (+static wilayah data importer)",
    },
  });

  if (!response.ok) {
    throw new Error(`Gagal mengambil ${url}: ${response.status}`);
  }

  const payload: unknown = await response.json();

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("data" in payload) ||
    !Array.isArray(payload.data) ||
    !("meta" in payload) ||
    typeof payload.meta !== "object" ||
    payload.meta === null
  ) {
    throw new Error(`Format API wilayah tidak valid: ${url}`);
  }

  return payload as WilayahApiPayload;
}

function normalizeItems(items: WilayahApiItem[]) {
  return items.map((item) => ({
    code: String(item.code).trim(),
    name: item.name.trim(),
  }));
}

async function writeJson(path: string, value: unknown) {
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

async function syncWilayahData() {
  await mkdir(regenciesDirectory, { recursive: true });

  const provincesPayload = await fetchWilayah(`${apiBaseUrl}/provinces.json`);
  const provinces = normalizeItems(provincesPayload.data);

  await writeJson(resolve(outputDirectory, "provinces.json"), {
    data: provinces,
    meta: {
      administrative_area_level: 1,
      updated_at:
        typeof provincesPayload.meta.updated_at === "string"
          ? provincesPayload.meta.updated_at
          : null,
      source: `${apiBaseUrl}/provinces.json`,
    },
  });

  let regencyCount = 0;

  for (const province of provinces) {
    const regenciesPayload = await fetchWilayah(`${apiBaseUrl}/regencies/${province.code}.json`);
    const regencies = normalizeItems(regenciesPayload.data);
    regencyCount += regencies.length;

    await writeJson(resolve(regenciesDirectory, `${province.code}.json`), {
      data: regencies,
      meta: {
        administrative_area_level: 2,
        updated_at:
          typeof regenciesPayload.meta.updated_at === "string"
            ? regenciesPayload.meta.updated_at
            : null,
        province_code: province.code,
        source: `${apiBaseUrl}/regencies/${province.code}.json`,
      },
    });
  }

  console.log(
    `Data wilayah diperbarui: ${provinces.length} provinsi, ${regencyCount} kabupaten/kota.`,
  );
}

await syncWilayahData();
