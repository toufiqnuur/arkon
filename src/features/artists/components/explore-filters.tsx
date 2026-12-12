"use client";

import { useState } from "react";

import { Select } from "@/components/ui/select";
import { useProvinces } from "@/features/artists/use-wilayah-options";

interface ExploreFilterCategory {
  id: string;
  slug: string;
  name: string;
}

interface ExploreFiltersProps {
  categories: ExploreFilterCategory[];
  initialCategory?: string;
  initialProvince?: string;
}

interface FilterOption {
  value: string;
  label: string;
}

interface FilterSelectProps {
  id: string;
  name: string;
  label: string;
  allLabel: string;
  value: string | null;
  onValueChange: (value: string | null) => void;
  options: FilterOption[];
  disabled?: boolean;
}

const triggerClassName =
  "flex min-h-12 items-center justify-between gap-3 rounded-none border-0 border-t border-line bg-transparent px-4 text-left text-sm font-medium text-ink outline-none transition-colors hover:bg-canvas rounded-pill bg-linear-to-b md:bg-linear-to-r from-canvas to-transparent focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:border-t-0 sm:border-l";

const itemClassName =
  "flex cursor-default items-center justify-between gap-3 rounded-md px-3 py-2.5 text-sm text-ink outline-none data-highlighted:bg-canvas data-selected:font-semibold";

function ChevronIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function FilterSelect({
  id,
  name,
  label,
  allLabel,
  value,
  onValueChange,
  options,
  disabled = false,
}: FilterSelectProps) {
  const itemLabels = Object.fromEntries(
    options.map((option) => [option.value, option.label] as const),
  );

  return (
    <Select.Root
      id={id}
      name={name}
      items={itemLabels}
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
    >
      <Select.Label className="sr-only">{label}</Select.Label>

      <Select.Trigger className={triggerClassName}>
        <Select.Value placeholder={allLabel} className="truncate" />
        <Select.Icon className="text-ink-muted">
          <ChevronIcon />
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Positioner sideOffset={6} align="start" className="z-50 outline-none">
          <Select.Popup className="max-h-72 min-w-[var(--anchor-width)] overflow-hidden rounded-xl border border-line bg-surface p-1 shadow-float outline-none">
            <Select.List className="max-h-72 overflow-y-auto">
              <Select.Item value={null} className={itemClassName}>
                {allLabel}
              </Select.Item>

              {options.map((option) => (
                <Select.Item key={option.value} value={option.value} className={itemClassName}>
                  {option.label}
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}

export function ExploreFilters({
  categories,
  initialCategory = "",
  initialProvince = "",
}: ExploreFiltersProps) {
  const [category, setCategory] = useState<string | null>(initialCategory || null);
  const [province, setProvince] = useState<string | null>(initialProvince || null);
  const { provinces, isLoadingProvinces, errorMessage } = useProvinces();

  const categoryOptions: FilterOption[] = categories.map((item) => ({
    value: item.slug,
    label: item.name,
  }));

  if (category && !categoryOptions.some((option) => option.value === category)) {
    categoryOptions.unshift({ value: category, label: `${category} (tidak ditemukan)` });
  }

  const provinceOptions: FilterOption[] = provinces.map((item) => ({
    value: item.name,
    label: item.name,
  }));

  if (province && !provinceOptions.some((option) => option.value === province)) {
    provinceOptions.unshift({ value: province, label: `${province} (tidak ditemukan)` });
  }

  return (
    <>
      <FilterSelect
        id="explore-filter-category"
        name="kategori"
        label="Kategori"
        allLabel="Semua kategori"
        value={category}
        onValueChange={setCategory}
        options={categoryOptions}
      />

      <FilterSelect
        id="explore-filter-province"
        name="provinsi"
        label="Provinsi"
        allLabel={isLoadingProvinces ? "Memuat provinsi..." : "Semua provinsi"}
        value={province}
        onValueChange={setProvince}
        options={provinceOptions}
        disabled={isLoadingProvinces}
      />

      {errorMessage ? (
        <p role="alert" className="w-full px-4 pb-2 text-xs text-accent">
          {errorMessage}
        </p>
      ) : null}
    </>
  );
}
