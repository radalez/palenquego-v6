import type { Metadata } from "next"

const PREVIEW_POSTER =
  "https://res.cloudinary.com/de4vznty1/video/upload/so_35p/v1795962503/caba%C3%B1a-3.jpg"

export const metadata: Metadata = {
  title: "Quiénes Somos · Conoce el Ecosistema PalenqueGo",
  description:
    "Explora en 9 presentaciones breves nuestra visión de turismo colaborativo, movilidad segura, Pools en grupo, red de embajadores y cabañas sostenibles.",
  openGraph: {
    title: "Quiénes Somos · Conoce el Ecosistema PalenqueGo",
    description:
      "Mira las 9 presentaciones oficiales de PalenqueGo: movilidad inteligente, Pools grupales, alianzas con comercios, embajadores e impacto ambiental.",
    images: [{ url: PREVIEW_POSTER, width: 1280, height: 720 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Quiénes Somos · Conoce el Ecosistema PalenqueGo",
    description:
      "Mira las 9 presentaciones oficiales de PalenqueGo: turismo colaborativo, movilidad segura, Pools grupales y red de embajadores.",
    images: [PREVIEW_POSTER],
  },
}

export default function QuienesSomosPublicLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
