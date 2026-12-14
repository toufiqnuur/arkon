"use client";

import { useEffect, useState } from "react";

import type { WilayahItem } from "@/features/artists/schema/wilayah-schema";
import { wilayahDataSchema } from "@/features/artists/schema/wilayah-schema";

const provincesUrl = "/data/wilayah/provinces.json";

function getRegenciesUrl(provinceCode: string) {
  return `/data/wilayah/regencies/${provinceCode}.json`;
}

export function useProvinces() {
  const [provinces, setProvinces] = useState<WilayahItem[]>([]);
  const [isLoadingProvinces, setIsLoadingProvinces] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProvinces() {
      try {
        const response = await fetch(provincesUrl, { signal: controller.signal });
        const payload: unknown = await response.json();
        const parsed = wilayahDataSchema.parse(payload);

        setProvinces(parsed.data);
        setErrorMessage(null);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setErrorMessage("Gagal memuat daftar provinsi.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingProvinces(false);
        }
      }
    }

    void loadProvinces();

    return () => controller.abort();
  }, []);

  return {
    provinces,
    isLoadingProvinces,
    errorMessage,
  };
}

export function useWilayahOptions(selectedRegion: string) {
  const { provinces, isLoadingProvinces, errorMessage: provinceErrorMessage } = useProvinces();
  const [regencies, setRegencies] = useState<WilayahItem[]>([]);
  const [isLoadingRegencies, setIsLoadingRegencies] = useState(false);
  const [regencyErrorMessage, setRegencyErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const province = provinces.find((item) => item.name === selectedRegion);

    if (!province) {
      setRegencies([]);
      setIsLoadingRegencies(false);
      return;
    }

    const provinceCode = province.code;
    const controller = new AbortController();

    async function loadRegencies() {
      setIsLoadingRegencies(true);
      setRegencies([]);

      try {
        const response = await fetch(getRegenciesUrl(provinceCode), {
          signal: controller.signal,
        });
        const payload: unknown = await response.json();
        const parsed = wilayahDataSchema.parse(payload);

        setRegencies(parsed.data);
        setRegencyErrorMessage(null);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setRegencyErrorMessage("Gagal memuat daftar kabupaten/kota.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingRegencies(false);
        }
      }
    }

    void loadRegencies();

    return () => controller.abort();
  }, [provinces, selectedRegion]);

  return {
    provinces,
    regencies,
    isLoadingProvinces,
    isLoadingRegencies,
    errorMessage: provinceErrorMessage ?? regencyErrorMessage,
  };
}
