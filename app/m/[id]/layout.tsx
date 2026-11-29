import type { Metadata } from "next"

interface LayoutProps {
  children: React.ReactNode
  params: Promise<{ id: string }>
}

function resolvePreviewImage(m: any): string {
  if (m?.thumbnail_cloudinary_url) return m.thumbnail_cloudinary_url
  const url = String(m?.media_cloudinary_url || "")
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  )
  if (ytMatch?.[1]) {
    return `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`
  }
  if (url.includes("/video/upload/")) {
    return url.replace(/\.(mp4|webm|mov|m4v)(\?.*)?$/i, ".jpg")
  }
  if (url.startsWith("http")) return url
  return "https://res.cloudinary.com/dacanh1gn/image/upload/v1791135831/palenque_banners/slide_3_tours_costa.webp"
}

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { id } = await params
  try {
    const res = await fetch(`https://palenquego.com/api/v1/stores/list/momentos/${id}/`, {
      next: { revalidate: 60 },
    })
    if (res.ok) {
      const data = await res.json()
      const m = data?.momento
      if (m) {
        const author = m.tienda_nombre || m.autor_nombre || "PalenqueGo"
        const title = `${m.titulo} · ${author} | Momentos Go`
        const description =
          m.descripcion ||
          "Mira este Momento Go y descubre experiencias, pools y rutas verificadas en PalenqueGo."
        const image = resolvePreviewImage(m)
        return {
          title,
          description,
          openGraph: {
            title,
            description,
            images: [{ url: image }],
            type: "website",
          },
          twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [image],
          },
        }
      }
    }
  } catch {
    // fallback below
  }

  return {
    title: "Momentos Go | PalenqueGo",
    description: "Descubre experiencias reales, viajes en grupo y ofertas en PalenqueGo.",
  }
}

export default function MomentoPublicLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
