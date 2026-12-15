import { eq } from "drizzle-orm";

import { auth } from "@/lib/auth/auth";
import { db, getPoolDb } from "@/lib/db/client";
import {
  artistLinks,
  artistPages,
  categories,
  conversations,
  messages,
  reviews,
  services,
  user,
} from "@/lib/db/schema";

interface SeedService {
  title: string;
  description: string;
  priceMin: number | null;
  priceMax: number | null;
  priceNote: string | null;
  durationNote: string | null;
}

interface SeedReview {
  rating: number;
  comment: string;
}

interface SeedArtist {
  name: string;
  email: string;
  displayName: string;
  slug: string;
  tagline: string;
  about: string;
  categoryId: string;
  city: string;
  region: string;
  services: SeedService[];
  reviews: SeedReview[];
}

const categoryIds = {
  batik: "10000000-0000-4000-8000-000000000001",
  anyaman: "10000000-0000-4000-8000-000000000002",
  logam: "10000000-0000-4000-8000-000000000003",
  kayu: "10000000-0000-4000-8000-000000000004",
} as const;

const artistPageIds = {
  siti: "10000000-0000-4000-8000-000000000002",
  agus: "10000000-0000-4000-8000-000000000003",
  ratna: "10000000-0000-4000-8000-000000000004",
  bagus: "10000000-0000-4000-8000-000000000005",
  dewi: "10000000-0000-4000-8000-000000000006",
  yanto: "10000000-0000-4000-8000-000000000007",
  sari: "10000000-0000-4000-8000-000000000008",
  surya: "10000000-0000-4000-8000-000000000009",
  maya: "10000000-0000-4000-8000-000000000010",
  dominico: "10000000-0000-4000-8000-000000000011",
  lisab: "10000000-0000-4000-8000-000000000012",
  bambang: "10000000-0000-4000-8000-000000000013",
  putri: "10000000-0000-4000-8000-000000000014",
  joko: "10000000-0000-4000-8000-000000000015",
} as const;

const seedArtists: SeedArtist[] = [
  {
    name: "Siti Wulandari",
    email: "seniman@arkon.local",
    displayName: "Siti Wulandari",
    slug: "siti-wulandari",
    tagline: "Batik tulis dan pewarna alami tradisional",
    about:
      "Perajin batik tulis dengan motif tradisional. Menggunakan teknik tulis manual, pewarna alami, dan pola yang dibuat khusus untuk setiap pesanan.",
    categoryId: categoryIds.batik,
    city: "Kota Yogyakarta",
    region: "Daerah Istimewa Yogyakarta",
    services: [
      {
        title: "Jasa Batik Custom",
        description:
          "Pembuatan batik tulis untuk seragam, koleksi, atau dekorasi dengan motif pilihan.",
        priceMin: 350000,
        priceMax: 1500000,
        priceNote: "Harga bergantung pada motif dan tingkat kompleksitas.",
        durationNote: "2–4 minggu",
      },
      {
        title: "Konsultasi Desain Batik",
        description:
          "Konsultasi pembuatan pola, pemilihan warna, dan penyesuaian motif untuk kebutuhan proyek.",
        priceMin: 150000,
        priceMax: 300000,
        priceNote: null,
        durationNote: "60 menit",
      },
      {
        title: "Perbaikan Motif Batik",
        description:
          "Perbaikan bagian batik yang pudar, robek, atau perlu diselaraskan dengan motif semula.",
        priceMin: 100000,
        priceMax: 500000,
        priceNote: "Penilaian gratis pada konsultasi awal.",
        durationNote: "3–7 hari",
      },
    ],
    reviews: [
      {
        rating: 5,
        comment: "Hasilnya rapi dan sangat puas dengan motifnya.",
      },
      {
        rating: 5,
        comment: "Motif yang dibuat sangat detail dan warnanya sesuai permintaan.",
      },
    ],
  },
  {
    name: "Agus Pratama",
    email: "seniman2@arkon.local",
    displayName: "Agus Pratama",
    slug: "agus-pratama",
    tagline: "Anyaman rotan untuk furnitur dan dekorasi rumah",
    about:
      "Pengrajin anyaman rotan yang mengerjakan furnitur, pagar, dan dekorasi rumah dengan pola tradisional serta finishing yang tahan lama.",
    categoryId: categoryIds.anyaman,
    city: "Kota Bandung",
    region: "Jawa Barat",
    services: [
      {
        title: "Anyaman Rotan Custom",
        description:
          "Pembuatan furnitur atau dekorasi anyaman sesuai ukuran, fungsi, dan model pilihan.",
        priceMin: 450000,
        priceMax: 3500000,
        priceNote: "Harga dihitung berdasarkan ukuran dan tingkat kompleksitas.",
        durationNote: "1–3 minggu",
      },
      {
        title: "Perbaikan Anyaman",
        description:
          "Mengganti anyaman yang rusak atau menganyam ulang furnitur rotan yang sudah lama digunakan.",
        priceMin: 150000,
        priceMax: 1200000,
        priceNote: null,
        durationNote: "2–5 hari",
      },
      {
        title: "Konsultasi Dekorasi Rotan",
        description:
          "Bantuan menentukan jenis anyaman dan finishing yang sesuai untuk ruang atau produk Anda.",
        priceMin: 100000,
        priceMax: 250000,
        priceNote: null,
        durationNote: "45 menit",
      },
    ],
    reviews: [
      {
        rating: 5,
        comment: "Anyamannya kuat dan rapi, hasilnya benar-benar sesuai gambar.",
      },
      {
        rating: 4,
        comment: "Pengerjaan bagus dan komunikasi jelas. Sedikit lama karena bahan custom.",
      },
    ],
  },
  {
    name: "Ratna Kusuma",
    email: "seniman3@arkon.local",
    displayName: "Ratna Kusuma",
    slug: "ratna-kusuma",
    tagline: "Pahatan tembaga dan perhiasan logam handmade",
    about:
      "Perajin logam yang membuat perhiasan dan dekorasi pahatan dari tembaga, kuningan, dan perak dengan sentuhan artistik khas.",
    categoryId: categoryIds.logam,
    city: "Kota Surakarta",
    region: "Jawa Tengah",
    services: [
      {
        title: "Pahatan Tembaga Custom",
        description:
          "Pembuatan relief dan dekorasi tembaga sesuai tema, ukuran, serta tingkat detail yang diinginkan.",
        priceMin: 650000,
        priceMax: 4500000,
        priceNote: "Harga minimum bergantung pada ukuran dan detail relief.",
        durationNote: "2–4 minggu",
      },
      {
        title: "Perhiasan Logam Custom",
        description:
          "Perhiasan cincin, kalung, atau gelang yang dibuat manual sesuai desain pilihan.",
        priceMin: 250000,
        priceMax: 1800000,
        priceNote: null,
        durationNote: "5–10 hari",
      },
      {
        title: "Pelestarian Logam",
        description:
          "Pembersihan, perbaikan goresan, dan pelestarian tampilan perhiasan atau objek logam.",
        priceMin: 100000,
        priceMax: 600000,
        priceNote: "Konsultasi kondisi tersedia tanpa biaya.",
        durationNote: "2–4 hari",
      },
    ],
    reviews: [
      {
        rating: 5,
        comment: "Detail reliefnya sangat indah dan finishing logamnya sangat rapi.",
      },
      {
        rating: 4,
        comment: "Perhiasannya elegan dan pengerjaannya hati-hati.",
      },
    ],
  },
  {
    name: "Bagus Prasetyo",
    email: "seniman4@arkon.local",
    displayName: "Bagus Prasetyo",
    slug: "bagus-prasetyo",
    tagline: "Ukiran kayu, patung, dan restorasi furniture",
    about:
      "Pengerja ukiran kayu dan restorasi furniture dengan detail klasik, mulai dari kursi hingga dekorasi dinding.",
    categoryId: categoryIds.kayu,
    city: "Kota Semarang",
    region: "Jawa Tengah",
    services: [
      {
        title: "Ukiran Kayu Custom",
        description:
          "Ukiran nama, motif, atau relief pada kayu sesuai ukuran dan tujuan penggunaan.",
        priceMin: 300000,
        priceMax: 2800000,
        priceNote: null,
        durationNote: "1–3 minggu",
      },
      {
        title: "Restorasi Furniture Kayu",
        description:
          "Perbaikan struktur, permukaan, dan bagian ukiran furniture kayu yang perlu dirapikan.",
        priceMin: 250000,
        priceMax: 3000000,
        priceNote: "Penilaian kerusakan diberikan setelah pemeriksaan.",
        durationNote: "1–4 minggu",
      },
      {
        title: "Kelas Ukir Dasar",
        description: "Kelas pengenalan teknik ukir dan latihan membuat motif sederhana pada kayu.",
        priceMin: 350000,
        priceMax: 750000,
        priceNote: "Termasuk bahan praktik.",
        durationNote: "2 hari",
      },
    ],
    reviews: [
      {
        rating: 5,
        comment: "Furniture kami kembali seperti baru. Hasil ukirannya sangat presisi.",
      },
      {
        rating: 5,
        comment: "Kelasnya jelas dan saya sudah bisa membuat motif sederhana dengan telaten.",
      },
    ],
  },
  {
    name: "Dewi Lestari",
    email: "seniman5@arkon.local",
    displayName: "Dewi Lestari",
    slug: "dewi-lestari",
    tagline: "Batik silk dan pewarna alami untuk koleksi eksklusif",
    about:
      "Perajin batik Pekalongan yang menggabungkan kain silk, warna alam, dan pola kontemporer untuk koleksi maupun seragam premium.",
    categoryId: categoryIds.batik,
    city: "Kota Pekalongan",
    region: "Jawa Tengah",
    services: [
      {
        title: "Batik Silk Custom",
        description:
          "Pembuatan batik tulis atau cap pada kain silk dengan motif dan paduan warna pilihan.",
        priceMin: 650000,
        priceMax: 3200000,
        priceNote: "Harga bergantung pada jenis kain dan motif.",
        durationNote: "2–5 minggu",
      },
      {
        title: "Jasa Celup Batik",
        description: "Penerapan warna pada kain batik dengan prosedur yang aman untuk bahan.",
        priceMin: 150000,
        priceMax: 800000,
        priceNote: null,
        durationNote: "2–5 hari",
      },
      {
        title: "Pola Batik Eksklusif",
        description:
          "Pembuatan pola batik orisinal untuk koleksi, seragam, atau penggunaan komersial.",
        priceMin: 900000,
        priceMax: 4500000,
        priceNote: "Hak penggunaan perlu disepakati terpisah.",
        durationNote: "3–6 minggu",
      },
    ],
    reviews: [
      {
        rating: 5,
        comment: "Warnanya lembut dan elegan. Kainnya nyaman dipakai seharian.",
      },
      {
        rating: 4,
        comment: "Pola yang dibuat orisinal dan sangat cocok dengan konsep koleksi kami.",
      },
    ],
  },
  {
    name: "Yanto",
    email: "seniman6@arkon.local",
    displayName: "Yanto",
    slug: "yanto",
    tagline: "Anyaman songket dan pandan khas Lombok",
    about:
      "Perajin anyaman khas Lombok yang mengerjakan songket, pandan, dan dekorasi rumah dengan warna berani serta pola khas.",
    categoryId: categoryIds.anyaman,
    city: "Kabupaten Lombok Tengah",
    region: "Nusa Tenggara Barat",
    services: [
      {
        title: "Anyaman Songket",
        description:
          "Pembuatan kain dan aksesori songket dengan sentuhan emas serta motif pilihan.",
        priceMin: 750000,
        priceMax: 5500000,
        priceNote: "Harga bergantung pada bahan baku dan ukuran.",
        durationNote: "3–6 minggu",
      },
      {
        title: "Anyaman Pandan",
        description: "Anyaman daun pandan untuk tikar, tas, bingkai, dan dekorasi rumah.",
        priceMin: 200000,
        priceMax: 1800000,
        priceNote: null,
        durationNote: "1–3 minggu",
      },
      {
        title: "Dekorasi Anyaman",
        description:
          "Pembuatan dekorasi dinding, partisi, dan aksen rumah dari bahan anyaman pilihan.",
        priceMin: 500000,
        priceMax: 3500000,
        priceNote: null,
        durationNote: "2–4 minggu",
      },
    ],
    reviews: [
      {
        rating: 5,
        comment: "Anyaman songket-nya sangat halus dan motifnya sangat menarik.",
      },
      {
        rating: 4,
        comment: "Dekorasi ruang tamu jadi jauh lebih hangat. Hasilnya sangat cepat.",
      },
    ],
  },
  {
    name: "Sari Andriani",
    email: "seniman7@arkon.local",
    displayName: "Sari Andriani",
    slug: "sari-andriani",
    tagline: "Perhiasan perak handmade dan ukiran logam",
    about:
      "Perajin perak yang mengerjakan perhiasan halus dan pelestarian barang perak antik dengan teknik tradisional.",
    categoryId: categoryIds.logam,
    city: "Kota Yogyakarta",
    region: "Daerah Istimewa Yogyakarta",
    services: [
      {
        title: "Perhiasan Perak Custom",
        description:
          "Perhiasan perak custom untuk cincin, kalung, gelang, atau set dengan desain pilihan.",
        priceMin: 350000,
        priceMax: 2800000,
        priceNote: "Harga bergantung pada kadar perak dan tingkat detail.",
        durationNote: "1–3 minggu",
      },
      {
        title: "Ukiran Perak",
        description:
          "Ukiran atau relief sederhana pada perhiasan perak sesuai desain dan tujuan penggunaannya.",
        priceMin: 250000,
        priceMax: 1500000,
        priceNote: null,
        durationNote: "5–10 hari",
      },
      {
        title: "Perawatan Perhiasan",
        description:
          "Pembersihan, pengasahan, dan perbaikan bagian perhiasan perak yang digunakan sehari-hari.",
        priceMin: 100000,
        priceMax: 500000,
        priceNote: null,
        durationNote: "2–4 hari",
      },
    ],
    reviews: [
      {
        rating: 5,
        comment: "Perhiasannya terasa handmade tanpa mengurangi nilai estetiknya.",
      },
      {
        rating: 5,
        comment: "Perawatannya cepat dan perhiasan saya kembali berkilau.",
      },
    ],
  },
  {
    name: "Surya",
    email: "seniman8@arkon.local",
    displayName: "Surya",
    slug: "surya",
    tagline: "Ukiran topeng Bali dan patung kayu artistik",
    about:
      "Perajin ukiran Bali yang membuat topeng, patung, dan dekorasi dinding dari kayu dengan simbol serta warna khas Bali.",
    categoryId: categoryIds.kayu,
    city: "Kota Denpasar",
    region: "Bali",
    services: [
      {
        title: "Ukiran Topeng Bali",
        description: "Pembuatan topeng Bali dengan karakter, warna, dan ukuran sesuai kebutuhan.",
        priceMin: 550000,
        priceMax: 4500000,
        priceNote: "Harga bergantung pada kompleksitas ukiran dan finishing.",
        durationNote: "2–5 minggu",
      },
      {
        title: "Patung Kayu Custom",
        description: "Patung dekoratif dari kayu untuk koleksi, rumah, event, atau hadiah.",
        priceMin: 700000,
        priceMax: 6500000,
        priceNote: null,
        durationNote: "3–8 minggu",
      },
      {
        title: "Restorasi Ukiran",
        description: "Pemulihan warna, permukaan, dan bagian ukiran yang rusak atau pudar.",
        priceMin: 300000,
        priceMax: 3500000,
        priceNote: "Penilaian kondisi diberikan setelah pemeriksaan.",
        durationNote: "1–4 minggu",
      },
    ],
    reviews: [
      {
        rating: 5,
        comment: "Karakter topengnya sangat hidup. Finishing warnanya juga tepat.",
      },
      {
        rating: 4,
        comment: "Patungnya artistik dan pengerjaannya detail sekali.",
      },
    ],
  },
  {
    name: "Maya Prameswari",
    email: "seniman9@arkon.local",
    displayName: "Maya Prameswari",
    slug: "maya-prameswari",
    tagline: "Tenun ikat dan pewarna alami buatan tangan",
    about:
      "Penenun yang mengerjakan tenun ikat dengan pewarna alami dan motif daerah, serta menyediakan program belajar singkat.",
    categoryId: categoryIds.batik,
    city: "Kota Bandung",
    region: "Jawa Barat",
    services: [
      {
        title: "Tenun Ikat Custom",
        description:
          "Pengerjaan tenun ikat untuk fashion, dekorasi, atau koleksi dengan warna dan motif pilihan.",
        priceMin: 550000,
        priceMax: 4200000,
        priceNote: "Harga bergantung pada ukuran, motif, dan bahan.",
        durationNote: "2–6 minggu",
      },
      {
        title: "Celup Alami",
        description:
          "Pewarna kain dengan bahan alam dan kebutuhan warna yang sesuai untuk tenun atau busana.",
        priceMin: 150000,
        priceMax: 900000,
        priceNote: null,
        durationNote: "2–5 hari",
      },
      {
        title: "Pelatihan Tenun Dasar",
        description:
          "Latihan teknik tenun ikat dasar, penanganan benang, dan proses pewarnaan alami.",
        priceMin: 450000,
        priceMax: 1250000,
        priceNote: "Termasuk latihan menenun dan bahan dasar.",
        durationNote: "2–3 hari",
      },
    ],
    reviews: [
      {
        rating: 5,
        comment: "Kainnya nyaman dan motifnya memiliki makna yang jelas.",
      },
      {
        rating: 4,
        comment: "Pelatihannya jelas dan saya sudah bisa menenun motif sederhana.",
      },
    ],
  },
  {
    name: "I Gusti Domenico",
    email: "seniman10@arkon.local",
    displayName: "I Gusti Domenico",
    slug: "i-gusti-domenico",
    tagline: "Ukiran batu dan kerajinan bambu untuk ruang",
    about:
      "Pengerja ukiran batu dan bambu yang menggabungkan teknik tradisional Bali dengan kebutuhan dekorasi kontemporer.",
    categoryId: categoryIds.kayu,
    city: "Kabupaten Gianyar",
    region: "Bali",
    services: [
      {
        title: "Ukiran Batu",
        description: "Ukiran relief atau arca dari batu alam untuk dekorasi, simbol, dan koleksi.",
        priceMin: 650000,
        priceMax: 7000000,
        priceNote: "Harga bergantung pada jenis batu, ukuran, dan detail.",
        durationNote: "2–6 minggu",
      },
      {
        title: "Kerajinan Bambu",
        description:
          "Pembuatan aksen rumah dan perabot dari bambu dengan anyaman serta bentuk yang kuat.",
        priceMin: 250000,
        priceMax: 2800000,
        priceNote: null,
        durationNote: "1–3 minggu",
      },
      {
        title: "Patung Miniatur",
        description:
          "Patung miniatur bertema budaya Bali atau figur pilihan untuk koleksi dan hadiah.",
        priceMin: 350000,
        priceMax: 2500000,
        priceNote: "Harga dihitung berdasarkan ukuran dan detail.",
        durationNote: "2–4 minggu",
      },
    ],
    reviews: [
      {
        rating: 5,
        comment: "Ukiran batunya sangat proporsional, bukan sekadar bentuk yang bagus.",
      },
      {
        rating: 4,
        comment: "Kerajinan bambunya kuat dan simbol yang digubah sangat tepat.",
      },
    ],
  },
  {
    name: "Lisa Rahmawati",
    email: "seniman11@arkon.local",
    displayName: "Lisa Rahmawati",
    slug: "lisa-rahmawati",
    tagline: "Batik jlamprang dan tenun lurik khas Jawa Tengah",
    about:
      "Perajin batik dan tenen dengan warna-warna alam. Mendalami motif jlamprang dan lurik untuk koleksi, seragam, dan dekorasi rumah.",
    categoryId: categoryIds.batik,
    city: "Kota Semarang",
    region: "Jawa Tengah",
    services: [
      {
        title: "Batik Jlamprang",
        description:
          "Pembuatan batik jlamprang dengan motif geometris dan pewarnaan yang tahan lama.",
        priceMin: 300000,
        priceMax: 1800000,
        priceNote: "Harga bergantung pada motif dan tingkat kerapian.",
        durationNote: "2–4 minggu",
      },
      {
        title: "Tenun Lurik",
        description:
          "Penenunan kain lurik untuk selendang, seragam, dandekorasi dengan warna pilihan.",
        priceMin: 250000,
        priceMax: 1400000,
        priceNote: null,
        durationNote: "1–3 minggu",
      },
      {
        title: "Konsultasi Motif",
        description:
          "Pendampingan pemilihan motif, paduan warna, dan penyesuaian bahan untuk kebutuhan proyek.",
        priceMin: 150000,
        priceMax: 400000,
        priceNote: "Biaya konsultasi dapat dikreditkan ke pesanan batik.",
        durationNote: "2–5 hari",
      },
    ],
    reviews: [
      {
        rating: 5,
        comment: "Motif jlamprangnya presisi dan warnanya tidak luntur saat dicuci.",
      },
      {
        rating: 4,
        comment: "Konsultasi motifnya membantu sekali menentukan paduan warna.",
      },
    ],
  },
  {
    name: "Bambang Santoso",
    email: "seniman12@arkon.local",
    displayName: "Bambang Santoso",
    slug: "bambang-santoso",
    tagline: "Anyaman bambu dan rotan untuk furnitur rumah",
    about:
      "Pengrajin bambu dan rotan yang mengerjakan furnitur serta dekorasi rumah dengananyaman tangan yang kuat dan rapi.",
    categoryId: categoryIds.anyaman,
    city: "Kota Palembang",
    region: "Sumatera Selatan",
    services: [
      {
        title: "Kursi Rotan",
        description:
          "Pembuatan kursi dan bangku rotan dengananyaman tangan dan rangka bambu yang kokoh.",
        priceMin: 450000,
        priceMax: 3200000,
        priceNote: "Harga bergantung pada ukuran dan tingkat kerapian.",
        durationNote: "2–4 minggu",
      },
      {
        title: "Lampu Anyaman",
        description: "Lampu gantung dan lampu meja dari anyaman bambu dengan motif pilihan.",
        priceMin: 350000,
        priceMax: 1800000,
        priceNote: null,
        durationNote: "1–3 minggu",
      },
      {
        title: "Rak Dinding Rotan",
        description:
          "Pembuatan rak dan keranjang dinding dari rotan untuk penyimpanan dekorasi rumah.",
        priceMin: 300000,
        priceMax: 1500000,
        priceNote: null,
        durationNote: "1–2 minggu",
      },
    ],
    reviews: [
      {
        rating: 5,
        comment: "Anyaman kursinya rapi danrangkanya benar-benar kuat.",
      },
      {
        rating: 4,
        comment: "Lampu anyamannyabagus dan pengirimannya cepat.",
      },
    ],
  },
  {
    name: "Putri Maharani",
    email: "seniman13@arkon.local",
    displayName: "Putri Maharani",
    slug: "putri-maharani",
    tagline: "Perhiasan perak dan ukiran logam untuk koleksi",
    about:
      "Perajin perhiasan perak dengan teknik ukiran manual. Fokus pada cincin, kalung, dan aksesori dengan motif ter Kawung.",
    categoryId: categoryIds.logam,
    city: "Kota Surakarta",
    region: "Jawa Tengah",
    services: [
      {
        title: "Cincin Perak",
        description: "Pembuatan cincin perak dengan ukiran manual dan pilihan batu berlian.",
        priceMin: 400000,
        priceMax: 2500000,
        priceNote: "Harga bergantung pada bahan perak dan tingkat ukiran.",
        durationNote: "1–3 minggu",
      },
      {
        title: "Kalung Etnis",
        description:
          "Kalung dan liontin dengan motif ter Kawung yang bisa disesuaikan dengan pesanan.",
        priceMin: 500000,
        priceMax: 4500000,
        priceNote: null,
        durationNote: "2–5 minggu",
      },
      {
        title: "Ukiran Logam Custom",
        description:
          "Ukiran logo, nama, atau motif pada perak, kuningan, dan tembaga sesuai desain.",
        priceMin: 250000,
        priceMax: 1200000,
        priceNote: "Biaya desain tambahan dihitung terpisah.",
        durationNote: "3–7 hari",
      },
    ],
    reviews: [
      {
        rating: 5,
        comment: "Cincin peraknya halus dan motifnya mengikuti desain yang saya kirim.",
      },
      {
        rating: 4,
        comment: "Pengiriman sedikit lama karena pesanan custom, tapi hasilnya memuaskan.",
      },
    ],
  },
  {
    name: "Joko Susilo",
    email: "seniman14@arkon.local",
    displayName: "Joko Susilo",
    slug: "joko-susilo",
    tagline: "Ukiran kayu jati untuk furnitur dan interior",
    about:
      "Pengukir kayu jati yang mengerjakan furnitur bergaya Jawa klasik, mulai dari kursi hingga ukiran dinding untuk interior.",
    categoryId: categoryIds.kayu,
    city: "Kota Palembang",
    region: "Sumatera Selatan",
    services: [
      {
        title: "Kursi Ukir Jati",
        description:
          "Pembuatan kursi ukir jati dengan motif khas Jawa klasik dan finishing yang tahan lama.",
        priceMin: 1200000,
        priceMax: 7500000,
        priceNote: "Harga bergantung pada jenis kayu dan tingkat kehalusan ukiran.",
        durationNote: "4–8 minggu",
      },
      {
        title: "Ukiran Dinding",
        description: "Panel ukiran kayu untuk dinding ruang tamu, ruang kerja, atauarea musala.",
        priceMin: 1500000,
        priceMax: 12000000,
        priceNote: null,
        durationNote: "5–10 minggu",
      },
      {
        title: "Meja Kopi Jati",
        description:
          "Meja kopi dan meja samping dari kayu jati dengan kaki ukir dan opsi permukaan panes.",
        priceMin: 1800000,
        priceMax: 9000000,
        priceNote: "Harga belum termasuk ongkos kirim area yang jauh.",
        durationNote: "4–7 minggu",
      },
    ],
    reviews: [
      {
        rating: 5,
        comment: "Ukirannya detail sekali dan kayunya terasa kokoh.",
      },
      {
        rating: 4,
        comment: "Meja kopinyabagus, hanya saja finishingnya perlu dua kali poles.",
      },
    ],
  },
];

const seedCategories = [
  {
    id: categoryIds.batik,
    slug: "kriya-tradisional",
    name: "Batik & Tekstil",
    sortOrder: 1,
  },
  {
    id: categoryIds.anyaman,
    slug: "anyaman",
    name: "Anyaman",
    sortOrder: 2,
  },
  {
    id: categoryIds.logam,
    slug: "logam",
    name: "Logam",
    sortOrder: 3,
  },
  {
    id: categoryIds.kayu,
    slug: "kayu-batu",
    name: "Kayu & Batu",
    sortOrder: 4,
  },
] as const;

const seedReviewers = [
  { name: "Budi Santoso", email: "pelanggan@arkon.local" },
  { name: "Andika Prasetyo", email: "pelanggan2@arkon.local" },
  { name: "Citra Ayu", email: "pelanggan3@arkon.local" },
  { name: "Dimas Nugroho", email: "pelanggan4@arkon.local" },
  { name: "Eliana Putri", email: "pelanggan5@arkon.local" },
] as const;

const ids = {
  artistPage: artistPageIds.siti,
  conversation: "30000000-0000-4000-8000-000000000001",
  firstMessage: "40000000-0000-4000-8000-000000000001",
  secondMessage: "40000000-0000-4000-8000-000000000002",
} as const;

const seedChatThreads = [
  {
    conversationId: ids.conversation,
    customerMessageId: ids.firstMessage,
    artistMessageId: ids.secondMessage,
    reviewerIndex: 0,
    customerBody: "Halo, apakah menerima jasa batik custom?",
    artistBody: "Halo, terima kasih. Boleh ceritakan kebutuhan motifnya.",
  },
  {
    conversationId: "30000000-0000-4000-8000-000000000002",
    customerMessageId: "40000000-0000-4000-8000-000000000003",
    artistMessageId: "40000000-0000-4000-8000-000000000004",
    reviewerIndex: 1,
    customerBody: "Apakah ada paket batik untuk seragam kantor?",
    artistBody: "Ada. Berapa jumlah orang dan warna seragam yang diinginkan?",
  },
  {
    conversationId: "30000000-0000-4000-8000-000000000003",
    customerMessageId: "40000000-0000-4000-8000-000000000005",
    artistMessageId: "40000000-0000-4000-8000-000000000006",
    reviewerIndex: 2,
    customerBody: "Saya mencari batik tulis dengan motif Gunungan.",
    artistBody: "Motif Gunungan bisa dibuat. Saya kirim pilihan warnanya ya.",
  },
  {
    conversationId: "30000000-0000-4000-8000-000000000004",
    customerMessageId: "40000000-0000-4000-8000-000000000007",
    artistMessageId: "40000000-0000-4000-8000-000000000008",
    reviewerIndex: 3,
    customerBody: "Berapa lama proses pengerjaan satu lembar?",
    artistBody: "Biasanya dua sampai empat minggu, tergantung motif dan jumlah kain.",
  },
] as const;

function makeSeedUuid(prefix: string, index: number) {
  return `${prefix}-0000-4000-8000-${String(index).padStart(12, "0")}`;
}

function getItemAt<T>(items: readonly T[], index: number) {
  const item = items[index % items.length];

  if (!item) {
    throw new Error("Data seed tidak ditemukan");
  }

  return item;
}

async function ensureUser(input: {
  name: string;
  email: string;
  password: string;
  role: "user" | "artist";
}) {
  let seededUser = await db.query.user.findFirst({
    where: eq(user.email, input.email),
  });

  if (!seededUser) {
    await auth.api.signUpEmail({
      body: {
        name: input.name,
        email: input.email,
        password: input.password,
      },
    });

    seededUser = await db.query.user.findFirst({
      where: eq(user.email, input.email),
    });
  }

  if (!seededUser) {
    throw new Error(`Gagal membuat user seed: ${input.email}`);
  }

  await db
    .update(user)
    .set({
      name: input.name,
      emailVerified: true,
      role: input.role,
    })
    .where(eq(user.id, seededUser.id));

  return seededUser.id;
}

async function main() {
  const artistUserIds: string[] = [];

  for (const artist of seedArtists) {
    artistUserIds.push(
      await ensureUser({
        name: artist.name,
        email: artist.email,
        password: "SenimanDemo123!",
        role: "artist",
      }),
    );
  }

  const reviewerUserIds: string[] = [];

  for (const reviewer of seedReviewers) {
    reviewerUserIds.push(
      await ensureUser({
        name: reviewer.name,
        email: reviewer.email,
        password: "PelangganDemo123!",
        role: "user",
      }),
    );
  }

  const artistIds = Object.values(artistPageIds);

  await getPoolDb().transaction(async (tx) => {
    for (const category of seedCategories) {
      await tx
        .insert(categories)
        .values(category)
        .onConflictDoUpdate({
          target: categories.id,
          set: {
            slug: category.slug,
            name: category.name,
            sortOrder: category.sortOrder,
          },
        });
    }

    for (const [artistIndex, artist] of seedArtists.entries()) {
      const artistPageId = getItemAt(artistIds, artistIndex);
      const artistUserId = getItemAt(artistUserIds, artistIndex);

      await tx
        .insert(artistPages)
        .values({
          id: artistPageId,
          userId: artistUserId,
          slug: artist.slug,
          displayName: artist.displayName,
          tagline: artist.tagline,
          about: artist.about,
          categoryId: artist.categoryId,
          city: artist.city,
          region: artist.region,
          isPublished: true,
        })
        .onConflictDoUpdate({
          target: artistPages.id,
          set: {
            userId: artistUserId,
            slug: artist.slug,
            displayName: artist.displayName,
            tagline: artist.tagline,
            about: artist.about,
            categoryId: artist.categoryId,
            city: artist.city,
            region: artist.region,
            isPublished: true,
          },
        });

      await tx
        .insert(artistLinks)
        .values({
          id: makeSeedUuid("10000000", artistIndex + 3),
          artistPageId,
          type: "social",
          label: "Instagram",
          url: `https://instagram.com/${artist.slug}`,
          sortOrder: 1,
        })
        .onConflictDoUpdate({
          target: artistLinks.id,
          set: {
            artistPageId,
            type: "social",
            label: "Instagram",
            url: `https://instagram.com/${artist.slug}`,
            sortOrder: 1,
          },
        });

      for (const [serviceIndex, service] of artist.services.entries()) {
        await tx
          .insert(services)
          .values({
            id: makeSeedUuid("20000000", artistIndex * 3 + serviceIndex + 1),
            artistPageId,
            title: service.title,
            description: service.description,
            priceMin: service.priceMin,
            priceMax: service.priceMax,
            priceNote: service.priceNote,
            durationNote: service.durationNote,
            status: "active",
            archivedAt: null,
            sortOrder: serviceIndex + 1,
          })
          .onConflictDoUpdate({
            target: services.id,
            set: {
              artistPageId,
              title: service.title,
              description: service.description,
              priceMin: service.priceMin,
              priceMax: service.priceMax,
              priceNote: service.priceNote,
              durationNote: service.durationNote,
              status: "active",
              archivedAt: null,
              sortOrder: serviceIndex + 1,
            },
          });
      }

      for (const [reviewIndex, review] of artist.reviews.entries()) {
        const reviewerUserId = getItemAt(reviewerUserIds, artistIndex + reviewIndex);

        await tx
          .insert(reviews)
          .values({
            id: makeSeedUuid("50000000", artistIndex * artist.reviews.length + reviewIndex + 1),
            artistPageId,
            userId: reviewerUserId,
            rating: review.rating,
            comment: review.comment,
          })
          .onConflictDoUpdate({
            target: [reviews.artistPageId, reviews.userId],
            set: {
              rating: review.rating,
              comment: review.comment,
            },
          });
      }
    }

    for (const [threadIndex, thread] of seedChatThreads.entries()) {
      const customerId = getItemAt(reviewerUserIds, thread.reviewerIndex);
      const artistId = getItemAt(artistUserIds, 0);
      const lastMessageAt = new Date(Date.now() - threadIndex * 60 * 60 * 1000);

      const [conversation] = await tx
        .insert(conversations)
        .values({
          id: thread.conversationId,
          userId: customerId,
          artistPageId: ids.artistPage,
          lastMessageAt,
        })
        .onConflictDoUpdate({
          target: [conversations.userId, conversations.artistPageId],
          set: {
            lastMessageAt,
          },
        })
        .returning({ id: conversations.id });

      if (!conversation) {
        throw new Error("Gagal membuat percakapan seed");
      }

      for (const message of [
        {
          id: thread.customerMessageId,
          conversationId: conversation.id,
          senderId: customerId,
          body: thread.customerBody,
          createdAt: new Date(lastMessageAt.getTime() - 5 * 60 * 1000),
        },
        {
          id: thread.artistMessageId,
          conversationId: conversation.id,
          senderId: artistId,
          body: thread.artistBody,
          createdAt: lastMessageAt,
        },
      ]) {
        await tx
          .insert(messages)
          .values(message)
          .onConflictDoUpdate({
            target: messages.id,
            set: {
              conversationId: message.conversationId,
              senderId: message.senderId,
              body: message.body,
              createdAt: message.createdAt,
            },
          });
      }
    }
  });

  console.log(
    `Seed data selesai: ${seedArtists.length} artist, ${
      seedArtists.length * 3
    } layanan, dan ${seedArtists.length * 2} ulasan.`,
  );
}

await main();
