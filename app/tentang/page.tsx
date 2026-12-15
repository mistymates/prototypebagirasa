import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { Eye, HandHeart, ShieldCheck, Store, Truck } from "lucide-react"

export const metadata: Metadata = {
  title: "Tentang Kami | BagiRasa",
  description:
    "BagiRasa adalah platform donasi makanan yang mempertemukan pemilik makanan berlebih dengan orang yang membutuhkannya.",
}

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Diperiksa sebelum dibagikan",
    body: "Admin memeriksa setiap donasi, mulai dari foto, jenis makanan, sampai batas layak konsumsinya. Setiap permohonan penerima juga ditinjau sebelum diteruskan ke donatur.",
  },
  {
    icon: Eye,
    title: "Jelas siapa menerima apa",
    body: "Donatur, penerima, dan admin melihat status yang sama: menunggu verifikasi, disetujui, diambil atau dikirim, sampai diterima.",
  },
  {
    icon: HandHeart,
    title: "Serah terima yang fleksibel",
    body: "Penerima bisa datang mengambil ke lokasi donatur, atau donatur yang mengantar ke alamat penerima. Dipilih saat mengajukan permohonan.",
  },
]

const ROLES = [
  {
    name: "Donatur",
    who: "Warung, katering, restoran, kantor, atau rumah tangga yang punya makanan berlebih.",
    does: "Mengunggah donasi, menyiapkan makanan untuk diambil atau mengantarnya, lalu membaca ulasan penerima.",
  },
  {
    name: "Penerima",
    who: "Individu, keluarga, panti, atau komunitas yang membutuhkan makanan.",
    does: "Mencari donasi yang tersedia, mengajukan permohonan, lalu mengonfirmasi saat makanan sudah diterima.",
  },
  {
    name: "Admin BagiRasa",
    who: "Tim yang menjaga kualitas dan keamanan platform.",
    does: "Memeriksa kelayakan makanan, meninjau permohonan, dan memantau distribusi sampai selesai.",
  },
]

const FAQ = [
  {
    q: "Apakah BagiRasa berbayar?",
    a: "Tidak. Mendaftar, mengunggah donasi, dan mengajukan permohonan tidak dipungut biaya.",
  },
  {
    q: "Makanan apa saja yang bisa didonasikan?",
    a: "Makanan masak, bahan mentah, makanan kemasan, dan makanan beku, selama masih layak dikonsumsi dan belum melewati batas waktunya. Makanan yang tidak memenuhi syarat akan ditolak admin.",
  },
  {
    q: "Bagaimana jika ada beberapa penerima yang mengajukan donasi yang sama?",
    a: "Admin memilih satu permohonan yang disetujui. Permohonan lain untuk donasi tersebut otomatis ditolak, dan donasinya tidak lagi ditampilkan di daftar donasi tersedia.",
  },
  {
    q: "Siapa yang bisa melihat alamat dan nomor telepon saya?",
    a: "Alamat dan nomor telepon hanya ditampilkan kepada donatur atau penerima dalam donasi yang sedang Anda jalani, serta kepada admin.",
  },
  {
    q: "Kapan sebuah donasi dianggap selesai?",
    a: "Saat penerima menekan Konfirmasi Donasi Diterima. Setelah itu donasi masuk ke riwayat kedua pihak.",
  },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <main>
        {/* Pembuka */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:px-8">
          <h1 className="max-w-[20ch] text-[2.4rem] font-extrabold leading-[1.06] tracking-[-0.035em] text-daun sm:text-[3.4rem]">
            Kami ingin makanan yang masih layak sampai ke orang yang membutuhkannya.
          </h1>
          <p className="mt-6 max-w-[40rem] text-lg leading-relaxed text-muted-foreground">
            BagiRasa adalah platform donasi makanan. Kami mempertemukan pihak yang punya makanan berlebih dengan orang
            yang membutuhkan, lalu memastikan setiap donasi diperiksa dan setiap serah terima tercatat sampai selesai.
          </p>
        </section>

        {/* Masalah yang ingin dikurangi — satu angka, dengan sumbernya */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 rounded-[2rem] bg-daun px-7 py-12 text-nasi sm:px-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:py-16">
            <div>
              <p className="text-[3.2rem] font-extrabold leading-none tracking-[-0.04em] text-kuning sm:text-[5rem]">
                23–48 juta ton
              </p>
              <p className="mt-4 max-w-[30rem] text-lg text-nasi/90">
                makanan terbuang di Indonesia setiap tahun, pada periode 2000–2019.
              </p>
            </div>
            <div className="space-y-4 text-nasi/80">
              <p>
                Sebagian dari makanan itu sebenarnya masih layak dimakan ketika dibuang: sisa produksi katering, stok
                warung yang tidak habis, atau hidangan acara yang berlebih.
              </p>
              <p>
                BagiRasa dibuat agar makanan seperti itu punya jalan yang jelas menuju meja orang lain, bukan tempat
                sampah.
              </p>
              <p className="pt-2 text-sm text-nasi/60">Sumber: Kajian Food Loss and Waste di Indonesia, Bappenas (2021).</p>
            </div>
          </div>
        </section>

        {/* Prinsip */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <h2 className="max-w-[24ch] text-3xl font-extrabold tracking-[-0.025em] text-daun sm:text-4xl">
            Tiga hal yang kami jaga di setiap donasi
          </h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {PRINCIPLES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="border-t-2 border-daun pt-6">
                <Icon className="h-6 w-6 text-hijau" />
                <h3 className="mt-4 text-lg font-bold text-daun">{title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Peran */}
        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
            <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-daun sm:text-4xl">Siapa saja di BagiRasa</h2>
            <dl className="mt-10 divide-y divide-border border-y border-border">
              {ROLES.map((role) => (
                <div key={role.name} className="grid gap-2 py-7 md:grid-cols-[14rem_1fr_1fr] md:gap-8">
                  <dt className="text-lg font-bold text-daun">{role.name}</dt>
                  <dd className="text-muted-foreground">{role.who}</dd>
                  <dd className="text-foreground">{role.does}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-10 flex flex-wrap gap-3 text-sm">
              <span className="inline-flex items-center gap-2 rounded-full bg-sage-soft px-4 py-2 font-semibold text-daun">
                <Store className="h-4 w-4" /> Ambil sendiri ke lokasi donatur
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-kuning/30 px-4 py-2 font-semibold text-daun">
                <Truck className="h-4 w-4" /> Diantar donatur ke alamat penerima
              </span>
            </div>
          </div>
        </section>

        {/* Pertanyaan umum */}
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8 lg:py-24">
          <div>
            <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-daun sm:text-4xl">Pertanyaan yang sering diajukan</h2>
            <p className="mt-4 max-w-[26rem] text-muted-foreground">
              Belum menemukan jawabannya? Daftar dulu dan lihat langsung alurnya dari dashboard Anda.
            </p>
          </div>
          <div className="divide-y divide-border border-y border-border">
            {FAQ.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 rounded-md font-semibold text-daun [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span
                    aria-hidden
                    className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-sage-soft text-hijau transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-[38rem] leading-relaxed text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Ajakan */}
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 rounded-[2rem] bg-sage-soft px-7 py-12 sm:px-12 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-daun sm:text-3xl">Mulai dari satu kotak nasi.</h2>
              <p className="mt-2 text-muted-foreground">Daftar sebagai donatur atau penerima. Tidak dipungut biaya.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 rounded-full px-7 text-base">
                <Link href="/register?role=donor">Saya ingin berbagi</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-daun/25 bg-transparent px-7 text-base">
                <Link href="/register?role=recipient">Saya membutuhkan makanan</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
