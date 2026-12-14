import { watch } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { OpenAPIRegistry, OpenApiGeneratorV31 } from "@asteasolutions/zod-to-openapi";
import YAML from "yaml";

import {
  artistMediaDeleteRequestSchema,
  artistMediaDeleteResponseSchema,
  dashboardArtistPageResponseSchema,
  dashboardErrorResponseSchema,
  dashboardOverviewResponseSchema,
  updateArtistPageSchema,
} from "../src/features/artists/schema/dashboard-schema";
import {
  accountProfileResponseSchema,
  dashboardProfileResponseSchema,
} from "../src/features/auth/schema";
import {
  chatAblyTokenResponseSchema,
  chatConversationIdParamSchema,
  chatConversationResponseSchema,
  chatConversationsResponseSchema,
  chatErrorResponseSchema,
  chatMessagesResponseSchema,
  chatRealtimeTokenResponseSchema,
  createChatConversationRequestSchema,
  createChatConversationResponseSchema,
  markChatConversationReadResponseSchema,
  sendChatMessageRequestSchema,
  sendChatMessageResponseSchema,
} from "../src/features/chat/schema";
import { accountReviewsResponseSchema } from "../src/features/reviews/schema/account-schema";
import { dashboardReviewsResponseSchema } from "../src/features/reviews/schema/dashboard-schema";
import {
  createServiceSchema,
  dashboardServiceArchiveResponseSchema,
  dashboardServiceCreateResponseSchema,
  dashboardServiceDeleteResponseSchema,
  dashboardServiceFilterQuerySchema,
  dashboardServiceIdParamSchema,
  dashboardServiceImagesCleanupResponseSchema,
  dashboardServiceImagesResponseSchema,
  dashboardServicesResponseSchema,
  dashboardServiceUpdateResponseSchema,
  updateServiceArchiveSchema,
  updateServiceImagesSchema,
  updateServiceSchema,
} from "../src/features/services/schema/dashboard-schema";
import {
  storageErrorResponseSchema,
  uploadPresignRequestSchema,
  uploadPresignResponseSchema,
} from "../src/lib/storage/schema";

const registry = new OpenAPIRegistry();

registry.registerComponent("securitySchemes", "sessionCookie", {
  type: "apiKey",
  in: "cookie",
  name: "better-auth.session_token",
});

registry.registerPath({
  method: "get",
  path: "/api/dashboard/overview",
  summary: "Ambil ringkasan dashboard seniman",
  description:
    "Mengembalikan jumlah layanan aktif, jumlah ulasan, dan lima layanan terbaru milik seniman yang sedang masuk.",
  tags: ["Dashboard"],
  security: [{ sessionCookie: [] }],
  responses: {
    200: {
      description: "Ringkasan dashboard berhasil dimuat.",
      content: {
        "application/json": {
          schema: dashboardOverviewResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan seniman.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Data dashboard gagal dimuat.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/api/dashboard/artist-page",
  summary: "Ambil halaman artist dashboard",
  description:
    "Mengembalikan data halaman artist milik seniman yang sedang masuk beserta daftar kategori.",
  tags: ["Dashboard"],
  security: [{ sessionCookie: [] }],
  responses: {
    200: {
      description: "Data halaman artist berhasil dimuat.",
      content: {
        "application/json": {
          schema: dashboardArtistPageResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan seniman.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Data halaman artist gagal dimuat.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "patch",
  path: "/api/dashboard/artist-page",
  summary: "Perbarui halaman artist dashboard",
  description: "Membuat atau memperbarui halaman artist milik seniman yang sedang masuk.",
  tags: ["Dashboard"],
  security: [{ sessionCookie: [] }],
  request: {
    body: {
      content: {
        "application/json": {
          schema: updateArtistPageSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Halaman artist berhasil disimpan.",
      content: {
        "application/json": {
          schema: dashboardArtistPageResponseSchema,
        },
      },
    },
    400: {
      description: "Data halaman tidak valid.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan seniman.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    409: {
      description: "Slug halaman sudah digunakan.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Halaman artist gagal disimpan.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "delete",
  path: "/api/dashboard/artist-page/media",
  summary: "Bersihkan media halaman yang belum tersimpan",
  description:
    "Menghapus object media yang sudah terunggah tetapi belum dikaitkan ke halaman artist.",
  tags: ["Dashboard"],
  security: [{ sessionCookie: [] }],
  request: {
    body: {
      content: {
        "application/json": {
          schema: artistMediaDeleteRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Media berhasil dibersihkan.",
      content: {
        "application/json": {
          schema: artistMediaDeleteResponseSchema,
        },
      },
    },
    400: {
      description: "Key media tidak valid.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan seniman atau media bukan miliknya.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    404: {
      description: "Halaman artist tidak ditemukan.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    409: {
      description: "Media sedang digunakan oleh halaman artist.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Media gagal dibersihkan.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/api/dashboard/reviews",
  summary: "Ambil ulasan dashboard seniman",
  description:
    "Mengembalikan ringkasan rating dan seluruh ulasan untuk halaman artist milik seniman yang sedang masuk.",
  tags: ["Dashboard"],
  security: [{ sessionCookie: [] }],
  responses: {
    200: {
      description: "Data ulasan berhasil dimuat.",
      content: {
        "application/json": {
          schema: dashboardReviewsResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan seniman.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Data ulasan gagal dimuat.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/api/dashboard/profile",
  summary: "Ambil profil akun dashboard seniman",
  description:
    "Mengembalikan informasi akun, metode login, dan ringkasan halaman artist milik seniman yang sedang masuk.",
  tags: ["Dashboard"],
  security: [{ sessionCookie: [] }],
  responses: {
    200: {
      description: "Data profil berhasil dimuat.",
      content: {
        "application/json": {
          schema: dashboardProfileResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan seniman.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Data profil gagal dimuat.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/api/dashboard/services",
  summary: "Ambil daftar layanan dashboard",
  description:
    "Mengembalikan daftar layanan milik seniman yang sedang masuk beserta jumlah data pada setiap filter status.",
  tags: ["Dashboard"],
  security: [{ sessionCookie: [] }],
  request: {
    query: dashboardServiceFilterQuerySchema,
  },
  responses: {
    200: {
      description: "Daftar layanan berhasil dimuat.",
      content: {
        "application/json": {
          schema: dashboardServicesResponseSchema,
        },
      },
    },
    400: {
      description: "Filter layanan tidak valid.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan seniman.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Daftar layanan gagal dimuat.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "post",
  path: "/api/dashboard/services",
  summary: "Tambah layanan",
  description:
    "Membuat layanan baru untuk halaman artist milik seniman yang sedang masuk. Gambar diunggah terpisah setelah layanan dibuat.",
  tags: ["Dashboard"],
  security: [{ sessionCookie: [] }],
  request: {
    body: {
      content: {
        "application/json": {
          schema: createServiceSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: "Layanan berhasil dibuat.",
      content: {
        "application/json": {
          schema: dashboardServiceCreateResponseSchema,
        },
      },
    },
    400: {
      description: "Data layanan tidak valid.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan seniman.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Layanan gagal dibuat.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "put",
  path: "/api/dashboard/services/{id}",
  summary: "Perbarui layanan",
  description: "Memperbarui data layanan milik seniman yang sedang masuk.",
  tags: ["Dashboard"],
  security: [{ sessionCookie: [] }],
  request: {
    params: dashboardServiceIdParamSchema,
    body: {
      content: {
        "application/json": {
          schema: updateServiceSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Layanan berhasil diperbarui.",
      content: {
        "application/json": {
          schema: dashboardServiceUpdateResponseSchema,
        },
      },
    },
    400: {
      description: "ID atau data layanan tidak valid.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan seniman.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    404: {
      description: "Layanan tidak ditemukan.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Layanan gagal diperbarui.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "put",
  path: "/api/dashboard/services/{id}/images",
  summary: "Ganti daftar gambar layanan",
  description:
    "Mengganti seluruh daftar gambar layanan dengan key yang diunggah melalui URL presigned.",
  tags: ["Dashboard"],
  security: [{ sessionCookie: [] }],
  request: {
    params: dashboardServiceIdParamSchema,
    body: {
      content: {
        "application/json": {
          schema: updateServiceImagesSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Daftar gambar layanan berhasil disimpan.",
      content: {
        "application/json": {
          schema: dashboardServiceImagesResponseSchema,
        },
      },
    },
    400: {
      description: "ID atau key gambar tidak valid.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan seniman.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    404: {
      description: "Layanan tidak ditemukan.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Gambar layanan gagal disimpan.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "delete",
  path: "/api/dashboard/services/{id}/images",
  summary: "Bersihkan gambar layanan yang tidak terpakai",
  description: "Menghapus object gambar yang sudah terunggah tetapi belum dikaitkan ke layanan.",
  tags: ["Dashboard"],
  security: [{ sessionCookie: [] }],
  request: {
    params: dashboardServiceIdParamSchema,
    body: {
      content: {
        "application/json": {
          schema: updateServiceImagesSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Gambar layanan berhasil dibersihkan.",
      content: {
        "application/json": {
          schema: dashboardServiceImagesCleanupResponseSchema,
        },
      },
    },
    400: {
      description: "ID atau key gambar tidak valid.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan seniman.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    404: {
      description: "Layanan tidak ditemukan.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Gambar layanan gagal dibersihkan.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "patch",
  path: "/api/dashboard/services/{id}",
  summary: "Arsipkan atau pulihkan layanan",
  description:
    "Mengubah status arsip layanan milik seniman yang sedang masuk tanpa menghapus data layanan.",
  tags: ["Dashboard"],
  security: [{ sessionCookie: [] }],
  request: {
    params: dashboardServiceIdParamSchema,
    body: {
      content: {
        "application/json": {
          schema: updateServiceArchiveSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Status arsip layanan berhasil diperbarui.",
      content: {
        "application/json": {
          schema: dashboardServiceArchiveResponseSchema,
        },
      },
    },
    400: {
      description: "ID atau aksi layanan tidak valid.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan seniman.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    404: {
      description: "Layanan tidak ditemukan.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Status arsip layanan gagal diperbarui.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "delete",
  path: "/api/dashboard/services/{id}",
  summary: "Hapus layanan",
  description:
    "Menghapus layanan milik seniman yang sedang masuk beserta media terkait secara permanen.",
  tags: ["Dashboard"],
  security: [{ sessionCookie: [] }],
  request: {
    params: dashboardServiceIdParamSchema,
  },
  responses: {
    200: {
      description: "Layanan berhasil dihapus.",
      content: {
        "application/json": {
          schema: dashboardServiceDeleteResponseSchema,
        },
      },
    },
    400: {
      description: "ID layanan tidak valid.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan seniman.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    404: {
      description: "Layanan tidak ditemukan.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Layanan gagal dihapus.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "post",
  path: "/api/upload/presign",
  summary: "Buat URL upload avatar",
  description:
    "Membuat URL presigned untuk mengunggah avatar langsung ke object storage tanpa mengirim credential storage melalui browser.",
  tags: ["Storage"],
  security: [{ sessionCookie: [] }],
  request: {
    body: {
      content: {
        "application/json": {
          schema: uploadPresignRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "URL upload berhasil dibuat.",
      content: {
        "application/json": {
          schema: uploadPresignResponseSchema,
        },
      },
    },
    400: {
      description: "Metadata file tidak valid atau kuota bucket tercapai.",
      content: {
        "application/json": {
          schema: storageErrorResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: storageErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan seniman.",
      content: {
        "application/json": {
          schema: storageErrorResponseSchema,
        },
      },
    },
    500: {
      description: "URL upload gagal dibuat.",
      content: {
        "application/json": {
          schema: storageErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/api/accounts/profile",
  summary: "Ambil profil akun pengguna",
  description: "Mengembalikan informasi akun dan metode login milik pengguna yang sedang masuk.",
  tags: ["Akun"],
  security: [{ sessionCookie: [] }],
  responses: {
    200: {
      description: "Data profil berhasil dimuat.",
      content: {
        "application/json": {
          schema: accountProfileResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan pengguna biasa.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Data profil gagal dimuat.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/api/accounts/reviews",
  summary: "Ambil ulasan milik pengguna",
  description:
    "Mengembalikan seluruh ulasan yang ditulis pengguna yang sedang masuk beserta balasan seniman.",
  tags: ["Akun"],
  security: [{ sessionCookie: [] }],
  responses: {
    200: {
      description: "Data ulasan berhasil dimuat.",
      content: {
        "application/json": {
          schema: accountReviewsResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan pengguna biasa.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Data ulasan gagal dimuat.",
      content: {
        "application/json": {
          schema: dashboardErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/api/conversations",
  summary: "Ambil daftar percakapan",
  description:
    "Mengembalikan percakapan yang dapat diakses oleh pengguna atau seniman yang sedang masuk.",
  tags: ["Chat"],
  security: [{ sessionCookie: [] }],
  responses: {
    200: {
      description: "Daftar percakapan berhasil dimuat.",
      content: {
        "application/json": {
          schema: chatConversationsResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Daftar percakapan gagal dimuat.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "post",
  path: "/api/conversations",
  summary: "Mulai percakapan dengan seniman",
  description:
    "Membuat atau mengambil percakapan antara pengguna yang sedang masuk dan halaman seniman tertentu.",
  tags: ["Chat"],
  security: [{ sessionCookie: [] }],
  request: {
    body: {
      content: {
        "application/json": {
          schema: createChatConversationRequestSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: "Percakapan berhasil disiapkan.",
      content: {
        "application/json": {
          schema: createChatConversationResponseSchema,
        },
      },
    },
    400: {
      description: "Data percakapan tidak valid.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna bukan pengunjung atau tidak dapat menghubungi halaman sendiri.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    404: {
      description: "Halaman seniman tidak ditemukan.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Percakapan gagal dibuat.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/api/conversations/{conversationId}",
  summary: "Ambil detail percakapan",
  description:
    "Mengembalikan detail percakapan jika pengguna yang sedang masuk memiliki akses ke percakapan tersebut.",
  tags: ["Chat"],
  security: [{ sessionCookie: [] }],
  request: {
    params: chatConversationIdParamSchema,
  },
  responses: {
    200: {
      description: "Detail percakapan berhasil dimuat.",
      content: {
        "application/json": {
          schema: chatConversationResponseSchema,
        },
      },
    },
    400: {
      description: "ID percakapan tidak valid.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna tidak memiliki akses ke percakapan.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    404: {
      description: "Percakapan tidak ditemukan.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Detail percakapan gagal dimuat.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/api/conversations/{conversationId}/messages",
  summary: "Ambil pesan percakapan",
  description:
    "Mengembalikan hingga 100 pesan terbaru dari percakapan yang dapat diakses pengguna yang sedang masuk.",
  tags: ["Chat"],
  security: [{ sessionCookie: [] }],
  request: {
    params: chatConversationIdParamSchema,
  },
  responses: {
    200: {
      description: "Pesan berhasil dimuat.",
      content: {
        "application/json": {
          schema: chatMessagesResponseSchema,
        },
      },
    },
    400: {
      description: "ID percakapan tidak valid.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna tidak memiliki akses ke percakapan.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    404: {
      description: "Percakapan tidak ditemukan.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Pesan gagal dimuat.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "post",
  path: "/api/conversations/{conversationId}/messages",
  summary: "Kirim pesan",
  description:
    "Menyimpan pesan baru pada percakapan yang dapat diakses pengguna yang sedang masuk.",
  tags: ["Chat"],
  security: [{ sessionCookie: [] }],
  request: {
    params: chatConversationIdParamSchema,
    body: {
      content: {
        "application/json": {
          schema: sendChatMessageRequestSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: "Pesan berhasil dikirim.",
      content: {
        "application/json": {
          schema: sendChatMessageResponseSchema,
        },
      },
    },
    400: {
      description: "ID percakapan atau isi pesan tidak valid.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna tidak memiliki akses ke percakapan.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    404: {
      description: "Percakapan tidak ditemukan.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Pesan gagal dikirim.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "post",
  path: "/api/conversations/{conversationId}/read",
  summary: "Tandai percakapan sudah dibaca",
  description: "Memperbarui waktu baca peserta aktif pada sebuah percakapan.",
  tags: ["Chat"],
  security: [{ sessionCookie: [] }],
  request: {
    params: chatConversationIdParamSchema,
  },
  responses: {
    200: {
      description: "Status baca berhasil diperbarui.",
      content: {
        "application/json": {
          schema: markChatConversationReadResponseSchema,
        },
      },
    },
    400: {
      description: "ID percakapan tidak valid.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    403: {
      description: "Pengguna tidak memiliki akses ke percakapan.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    404: {
      description: "Percakapan tidak ditemukan.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
    500: {
      description: "Status baca gagal diperbarui.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/api/chat/token",
  summary: "Buat token realtime chat lokal",
  description:
    "Membuat token singkat untuk koneksi WebSocket realtime lokal. Transport production memakai GET /api/chat/ably/token.",
  tags: ["Chat"],
  security: [{ sessionCookie: [] }],
  responses: {
    200: {
      description: "Token realtime berhasil dibuat.",
      content: {
        "application/json": {
          schema: chatRealtimeTokenResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/api/chat/ably/token",
  summary: "Buat Ably token request realtime chat",
  description:
    "Membuat Ably TokenRequest yang ditandatangani server untuk koneksi realtime chat production. clientId diisi dengan id user yang masuk dan capability dibatasi pada channel percakapan.",
  tags: ["Chat"],
  security: [{ sessionCookie: [] }],
  responses: {
    200: {
      description: "Ably TokenRequest berhasil dibuat.",
      content: {
        "application/json": {
          schema: chatAblyTokenResponseSchema,
        },
      },
    },
    401: {
      description: "Pengguna belum masuk.",
      content: {
        "application/json": {
          schema: chatErrorResponseSchema,
        },
      },
    },
  },
});

const generator = new OpenApiGeneratorV31(registry.definitions);
const document = generator.generateDocument({
  openapi: "3.1.0",
  info: {
    title: "Arkon API",
    version: "0.1.0",
    description: "Kontrak API Platform Seniman Tradisional Arkon.",
  },
  servers: [{ url: "/" }],
  tags: [
    { name: "Dashboard", description: "Endpoint dashboard seniman." },
    { name: "Akun", description: "Endpoint area akun pengguna." },
    { name: "Chat", description: "Endpoint percakapan pengguna dan seniman." },
    { name: "Storage", description: "Endpoint upload media." },
  ],
});

const outputPath = process.env.OPENAPI_OUTPUT
  ? resolve(process.cwd(), process.env.OPENAPI_OUTPUT)
  : resolve(process.cwd(), "docs/openapi.yaml");

async function generate() {
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, YAML.stringify(document), "utf8");
  console.log(`OpenAPI ditulis ke ${outputPath}`);
}

await generate();

if (process.argv.includes("--watch")) {
  console.log("Memantau perubahan schema OpenAPI…");
  watch(resolve(process.cwd(), "src"), { recursive: true }, () => {
    void generate();
  });
}
