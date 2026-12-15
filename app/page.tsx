import Link from "next/link"
import { Button } from "@/components/ui/button"
import { SiteFooter, SiteHeader } from "@/components/site-chrome"
import { ShieldCheck, Store, Truck } from "lucide-react"

const STEPS = [
  {
    title: "Donatur mengunggah makanan",
    body: "Foto, jumlah porsi, batas layak konsumsi, dan lokasi pengambilan.",
  },
  {
    title: "Admin memeriksa kelayakan",
    body: "Makanan yang tidak layak konsumsi ditolak sebelum tampil ke penerima.",
  },
  {
    title: "Penerima mengajukan permohonan",
    body: "Pilih ambil sendiri ke lokasi donatur, atau minta diantar ke alamat Anda.",
  },
  {
    title: "Penerima mengonfirmasi",
    body: "Setelah makanan sampai, penerima mengonfirmasi dan memberi ulasan untuk donatur.",
  },
]


export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.08fr_0.92fr] lg:px-8 lg:pb-28">
          <div>
            <h1 className="max-w-[16ch] text-[2.6rem] font-extrabold leading-[1.04] tracking-[-0.035em] text-daun sm:text-6xl">
              Makanan layak tidak seharusnya berakhir di tempat sampah.
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-muted-foreground">
              BagiRasa mempertemukan warung, katering, dan rumah tangga yang punya makanan berlebih dengan orang yang
              membutuhkannya. Setiap donasi diperiksa admin, lalu diambil sendiri atau diantar donatur.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 rounded-full px-7 text-base">
                <Link href="/register?role=donor">Saya ingin berbagi</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-daun/25 bg-transparent px-7 text-base">
                <Link href="/register?role=recipient">Saya membutuhkan makanan</Link>
              </Button>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">
              Sudah punya akun?{" "}
              <Link href="/login" className="font-semibold text-hijau underline-offset-4 hover:underline">
                Masuk
              </Link>
            </p>
          </div>

          {/* Ilustrasi dari logo BagiRasa + dua cara serah terima yang tersedia */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative flex aspect-[5/4] items-center justify-center overflow-hidden rounded-[2rem] bg-sage-soft">
              <span aria-hidden className="relative block aspect-square w-[68%] max-w-[340px] overflow-hidden rounded-full bg-card">
                <img
                  src="/BagiRasa_logo.png"
                  alt=""
                  className="absolute max-w-none"
                  style={{ width: "208%", top: "-50%", left: "2%" }}
                />
              </span>
            </div>
            <div
              className="step-on absolute -left-2 top-6 flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-[0_16px_40px_-24px_rgba(23,54,42,0.5)] sm:-left-6"
              style={{ animationDelay: "250ms" }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage-soft text-hijau">
                <Store className="h-4.5 w-4.5" />
              </span>
              <span className="text-sm leading-tight">
                <span className="block font-bold text-daun">Ambil sendiri</span>
                <span className="text-muted-foreground">ke lokasi donatur</span>
              </span>
            </div>
            <div
              className="step-on absolute -right-2 bottom-6 flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-[0_16px_40px_-24px_rgba(23,54,42,0.5)] sm:-right-6"
              style={{ animationDelay: "700ms" }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-kuning/30 text-daun">
                <Truck className="h-4.5 w-4.5" />
              </span>
              <span className="text-sm leading-tight">
                <span className="block font-bold text-daun">Diantar donatur</span>
                <span className="text-muted-foreground">ke alamat penerima</span>
              </span>
            </div>
          </div>
        </section>

        {/* Cara kerja — urutan nyata, jadi diberi nomor */}
        <section id="cara-kerja" className="scroll-mt-20 border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
            <h2 className="max-w-[22ch] text-3xl font-extrabold tracking-[-0.025em] text-daun sm:text-4xl">
              Dari dapur donatur sampai ke meja penerima
            </h2>
            <p className="mt-4 max-w-[38rem] text-muted-foreground">
              Empat langkah, dan setiap pihak bisa melihat status donasi di setiap langkahnya.
            </p>
            <ol className="mt-12 grid gap-10 md:grid-cols-4 md:gap-6">
              {STEPS.map((step, i) => (
                <li key={step.title} className="relative">
                  {i < STEPS.length - 1 && (
                    <span aria-hidden className="absolute left-12 right-0 top-5 hidden h-px bg-border md:block" />
                  )}
                  <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-daun text-sm font-bold text-nasi">
                    {i + 1}
                  </span>
                  <h3 className="mt-5 font-bold text-daun">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Dua peran */}
        <section id="peran" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid overflow-hidden rounded-[2rem] lg:grid-cols-2">
            <div id="donatur" className="scroll-mt-24 bg-daun p-8 text-nasi sm:p-12">
              <h2 className="text-3xl font-extrabold tracking-[-0.025em]">Punya makanan berlebih?</h2>
              <ul className="mt-6 space-y-3 text-nasi/85">
                <li>Unggah donasi dalam beberapa menit, lengkap dengan foto dan batas layak konsumsi.</li>
                <li>Pilih yang paling mudah: penerima datang mengambil, atau Anda yang mengantar.</li>
                <li>Lihat siapa yang menerima, kapan diambil, dan ulasan dari mereka.</li>
              </ul>
              <Button asChild size="lg" className="mt-9 h-12 rounded-full bg-kuning px-7 text-base text-daun hover:bg-kuning/90">
                <Link href="/register?role=donor">Daftar sebagai donatur</Link>
              </Button>
            </div>
            <div id="penerima" className="scroll-mt-24 bg-sage-soft p-8 sm:p-12">
              <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-daun">Membutuhkan makanan?</h2>
              <ul className="mt-6 space-y-3 text-daun/80">
                <li>Lihat donasi yang sudah diperiksa admin dan masih layak dikonsumsi.</li>
                <li>Ajukan permohonan dengan alasan singkat dan jumlah orang yang akan makan.</li>
                <li>Ambil sendiri ke lokasi donatur, atau minta diantar ke alamat Anda.</li>
              </ul>
              <Button asChild size="lg" className="mt-9 h-12 rounded-full px-7 text-base">
                <Link href="/register?role=recipient">Daftar sebagai penerima</Link>
              </Button>
            </div>
          </div>

          <p className="mt-8 flex items-start gap-3 text-sm text-muted-foreground sm:items-center">
            <ShieldCheck className="h-5 w-5 flex-shrink-0 text-hijau" />
            Setiap donasi dan setiap permohonan diperiksa admin BagiRasa sebelum diteruskan.
          </p>
        </section>

        {/* Penutup */}
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-8 rounded-[2rem] border border-border bg-card px-6 py-14 text-center sm:px-12">
            {/* Hanya ilustrasi tangan & nasi kotak dari logo, tanpa wordmark */}
            <span aria-hidden className="relative block h-40 w-40 overflow-hidden">
              <img
                src="/BagiRasa_logo.png"
                alt=""
                className="absolute max-w-none"
                style={{ width: 333, height: 333, left: 0, top: -87 }}
              />
            </span>
            <div>
              <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-daun sm:text-4xl">
                Mulai dari satu kotak nasi.
              </h2>
              <p className="mx-auto mt-4 max-w-[32rem] text-muted-foreground">
                Daftar gratis, lalu unggah donasi pertama Anda atau cari makanan yang tersedia di sekitar Anda.
              </p>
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
