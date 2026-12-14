/** Public API feature artists: komponen, hooks, query client, dan schema client-safe. */

export { ArtistCard } from "./components/artist-card";
export { ArtistPageForm } from "./components/artist-page-form";
export { ArtistSearchBar } from "./components/artist-search-bar";
export { ExploreFilters } from "./components/explore-filters";
export {
  buildExploreHref,
  buildPageItems,
  ExplorePagination,
} from "./components/explore-pagination";
export { HomeCategoryHint, HomeHeroCollage, HomeHeroCollageSkeleton } from "./components/home-hero";
export { ArtistProfile } from "./pages/artist-detail-pages";
export { ArtistDirectoryHome } from "./pages/artist-home-pages";
export { DashboardOverview } from "./pages/dashboard-overview-pages";
export { DashboardPanggung } from "./pages/dashboard-panggung-pages";
export { ExploreDirectory } from "./pages/explore-pages";
export {
  dashboardArtistPageQueryKey,
  dashboardArtistPageQueryOptions,
  dashboardOverviewQueryKey,
  dashboardOverviewQueryOptions,
  deleteArtistMediaUpload,
  updateDashboardArtistPage,
} from "./queries/dashboard-queries";
export type {
  ArtistPageCategory,
  DashboardArtistPage,
  DashboardArtistPageData,
  DashboardErrorResponse,
  DashboardLatestService,
  // Type DashboardOverview dari dashboard-schema tidak diexport karena bentrok
  // dengan nama komponen pages; akses lewat @/features/artists/dashboard-schema.
  DashboardOverviewResponse,
  UpdateArtistPageInput,
  UpdateArtistPageValues,
} from "./schema/dashboard-schema";
export {
  artistMediaDeleteRequestSchema,
  artistMediaDeleteResponseSchema,
  artistMediaUploadKeySchema,
  artistPageCategorySchema,
  dashboardArtistPageDataSchema,
  dashboardArtistPageResponseSchema,
  dashboardArtistPageSchema,
  dashboardErrorResponseSchema,
  dashboardLatestServiceSchema,
  dashboardOverviewResponseSchema,
  dashboardOverviewSchema,
  updateArtistPageSchema,
} from "./schema/dashboard-schema";
export type { WilayahData, WilayahItem } from "./schema/wilayah-schema";
export { wilayahDataSchema, wilayahItemSchema } from "./schema/wilayah-schema";
export { useProvinces, useWilayahOptions } from "./use-wilayah-options";
