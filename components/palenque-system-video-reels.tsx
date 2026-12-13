"use client"

import React, { useState, useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  Compass,
  Sparkles,
  ShieldCheck,
  Video,
  Maximize2,
  QrCode,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAppStore } from "@/lib/store"
import { PalenqueFloatingShareButton } from "@/components/momentos-go-section"
import { PromoQRModal } from "@/components/promo-qr-share-card"

export function buildQuienesSomosShareUrl(episodeIndex?: number, ambassadorCode?: string | null): string {
  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://palenquego.com"
  const params = new URLSearchParams()
  if (episodeIndex && episodeIndex >= 1 && episodeIndex <= 9) {
    params.set("ep", String(episodeIndex))
  }
  if (ambassadorCode && ambassadorCode.trim()) {
    params.set("ref", ambassadorCode.trim())
  }
  const qs = params.toString()
  return `${origin}/quienes-somos${qs ? `?${qs}` : ""}`
}

export interface SystemVideoItem {
  id: string
  index: number
  stepBadge: string
  title: string
  description: string
  videoUrl: string
  posterUrl: string
}

export interface SystemVideoGroup {
  id: string
  badge: string
  heading: string
  subtitle: string
  ctaLabel: string
  icon: React.ComponentType<{ className?: string }>
  videos: SystemVideoItem[]
}

/**
 * Convierte el video original (HEVC/hvc1) a H.264 universal (`vc_h264,q_auto` -> `avc1`)
 * para garantizar reproducción fluida de imagen y audio en Windows, Mac, Android e iOS.
 */
function buildH264VideoFromCloudinary(rawVideoUrl: string): string {
  return rawVideoUrl.replace("/video/upload/", "/video/upload/vc_h264,q_auto/")
}

/**
 * Usa `so_35p` (35% de avance del video) para capturar siempre la escena real
 * del presentador y las diapositivas en lugar de la cortinilla inicial.
 */
function buildPosterFromCloudinaryVideo(rawVideoUrl: string): string {
  return rawVideoUrl
    .replace("/video/upload/", "/video/upload/so_35p/")
    .replace(/\.mp4(\?.*)?$/i, ".jpg")
}

const RAW_VIDEO_URLS = [
  "https://res.cloudinary.com/de4vznty1/video/upload/v1795962444/Caba%C3%B1a_1.mp4",
  "https://res.cloudinary.com/de4vznty1/video/upload/v1795962473/Caba%C3%B1a_2.mp4",
  "https://res.cloudinary.com/de4vznty1/video/upload/v1795962503/caba%C3%B1a-3.mp4",
  "https://res.cloudinary.com/de4vznty1/video/upload/v1795962541/caba%C3%B1a-4.mp4",
  "https://res.cloudinary.com/de4vznty1/video/upload/v1795962572/caba%C3%B1a-5.mp4",
  "https://res.cloudinary.com/de4vznty1/video/upload/v1797176963/Subir_-_caba%C3%B1a_6.mp4",
  "https://res.cloudinary.com/de4vznty1/video/upload/v1795962622/caba%C3%B1a-7.mp4",
  "https://res.cloudinary.com/de4vznty1/video/upload/v1797103576/caba%C3%B1a-8-2.mp4",
  "https://res.cloudinary.com/de4vznty1/video/upload/v1797177421/caba%C3%B1a_9_letras_buenas.mp4",
] as const

export const SYSTEM_VIDEO_ITEMS: SystemVideoItem[] = [
  {
    id: "sys-vid-1",
    index: 1,
    stepBadge: "Episodio 1 · Naturaleza",
    title: "Turismo regenerativo, costa y comunidad local",
    description: "Cómo conectamos playas, montañas y productores locales en experiencias reales.",
    videoUrl: buildH264VideoFromCloudinary(RAW_VIDEO_URLS[0]),
    posterUrl: buildPosterFromCloudinaryVideo(RAW_VIDEO_URLS[0]),
  },
  {
    id: "sys-vid-2",
    index: 2,
    stepBadge: "Episodio 2 · Movilidad",
    title: "El cerebro de la Movilidad Soberana",
    description: "Tecnología pensada para conectar guías, rutas seguras y viajeros desde el móvil.",
    videoUrl: buildH264VideoFromCloudinary(RAW_VIDEO_URLS[1]),
    posterUrl: buildPosterFromCloudinaryVideo(RAW_VIDEO_URLS[1]),
  },
  {
    id: "sys-vid-3",
    index: 3,
    stepBadge: "Episodio 3 · Visión",
    title: "Visión y liderazgo detrás de PalenqueGo",
    description: "Conoce el propósito que impulsa nuestro ecosistema turístico colaborativo.",
    videoUrl: buildH264VideoFromCloudinary(RAW_VIDEO_URLS[2]),
    posterUrl: buildPosterFromCloudinaryVideo(RAW_VIDEO_URLS[2]),
  },
  {
    id: "sys-vid-4",
    index: 4,
    stepBadge: "Episodio 4 · Pools",
    title: "Configura Pools grupales y gana como líder",
    description: "Organiza salidas compartidas, reduce el precio /p y obtén recompensas.",
    videoUrl: buildH264VideoFromCloudinary(RAW_VIDEO_URLS[3]),
    posterUrl: buildPosterFromCloudinaryVideo(RAW_VIDEO_URLS[3]),
  },
  {
    id: "sys-vid-5",
    index: 5,
    stepBadge: "Episodio 5 · Embajadores",
    title: "Decide quién te representa y prosperen juntos",
    description: "Comercios y embajadores aliados colaborando bajo reglas claras y justas.",
    videoUrl: buildH264VideoFromCloudinary(RAW_VIDEO_URLS[4]),
    posterUrl: buildPosterFromCloudinaryVideo(RAW_VIDEO_URLS[4]),
  },
  {
    id: "sys-vid-6",
    index: 6,
    stepBadge: "Episodio 6 · Cabañas",
    title: "Arquitecto de experiencias y cabañas de bambú",
    description: "Pon tu terreno a valer con cabañas ecológicas y tecnología para llenarlas de viajeros.",
    videoUrl: buildH264VideoFromCloudinary(RAW_VIDEO_URLS[5]),
    posterUrl: buildPosterFromCloudinaryVideo(RAW_VIDEO_URLS[5]),
  },
  {
    id: "sys-vid-7",
    index: 7,
    stepBadge: "Episodio 7 · Hucha Palenque",
    title: "La Nueva Siembra: Hucha Palenque (1% verde)",
    description: "Transformamos el flujo digital en bosques de bambú que recuperan acuíferos.",
    videoUrl: buildH264VideoFromCloudinary(RAW_VIDEO_URLS[6]),
    posterUrl: buildPosterFromCloudinaryVideo(RAW_VIDEO_URLS[6]),
  },
  {
    id: "sys-vid-8",
    index: 8,
    stepBadge: "Episodio 8 · Taller Palenque",
    title: "Taller Palenque: ingeniería sostenible en bambú",
    description: "Producción con estándares de calidad para construir estancias duraderas.",
    videoUrl: buildH264VideoFromCloudinary(RAW_VIDEO_URLS[7]),
    posterUrl: buildPosterFromCloudinaryVideo(RAW_VIDEO_URLS[7]),
  },
  {
    id: "sys-vid-9",
    index: 9,
    stepBadge: "Episodio 9 · Recompensas",
    title: "Fichas de viaje y beneficios sin fricción",
    description: "Pagos ágiles en transporte, estancias y gastronomía con premios por conservar.",
    videoUrl: buildH264VideoFromCloudinary(RAW_VIDEO_URLS[8]),
    posterUrl: buildPosterFromCloudinaryVideo(RAW_VIDEO_URLS[8]),
  },
]

export const SYSTEM_VIDEO_REEL_GROUPS: SystemVideoGroup[] = [
  {
    id: "sys-video-group-1",
    badge: "CONOCE PALENQUEGO · SERIE 1 DE 3",
    heading: "Descubre nuestra visión y movilidad inteligente",
    subtitle: "Pasa el cursor sobre un video para previsualizar o haz clic para verlo con audio",
    ctaLabel: "Reproducir (3)",
    icon: Compass,
    videos: SYSTEM_VIDEO_ITEMS.slice(0, 3),
  },
  {
    id: "sys-video-group-2",
    badge: "CONOCE PALENQUEGO · SERIE 2 DE 3",
    heading: "Pools grupales, embajadores y cabañas aliadas",
    subtitle: "Pasa el cursor sobre un video para previsualizar o haz clic para verlo con audio",
    ctaLabel: "Reproducir (3)",
    icon: ShieldCheck,
    videos: SYSTEM_VIDEO_ITEMS.slice(3, 6),
  },
  {
    id: "sys-video-group-3",
    badge: "CONOCE PALENQUEGO · SERIE 3 DE 3",
    heading: "Impacto ambiental, Taller Palenque y beneficios",
    subtitle: "Pasa el cursor sobre un video para previsualizar o haz clic para verlo con audio",
    ctaLabel: "Reproducir (3)",
    icon: Sparkles,
    videos: SYSTEM_VIDEO_ITEMS.slice(6, 9),
  },
]

const SEEN_STORAGE_KEY = "palenque_seen_system_videos_v1"
const SEEN_EVENT_NAME = "palenque-system-videos-updated"

export function getSeenSystemVideoIds(): string[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(SEEN_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function markSystemVideoSeen(videoId: string): string[] {
  if (typeof window === "undefined") return []
  try {
    const current = getSeenSystemVideoIds()
    if (current.includes(videoId)) return current
    const next = [...current, videoId]
    localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(next))
    window.dispatchEvent(new CustomEvent(SEEN_EVENT_NAME, { detail: next }))
    return next
  } catch {
    return []
  }
}

export function useSeenSystemVideos() {
  const [seenIds, setSeenIds] = useState<string[]>([])

  useEffect(() => {
    setSeenIds(getSeenSystemVideoIds())
    const handler = () => setSeenIds(getSeenSystemVideoIds())
    window.addEventListener(SEEN_EVENT_NAME, handler)
    window.addEventListener("storage", handler)
    return () => {
      window.removeEventListener(SEEN_EVENT_NAME, handler)
      window.removeEventListener("storage", handler)
    }
  }, [])

  return {
    seenIds,
    markSeen: (id: string) => setSeenIds(markSystemVideoSeen(id)),
  }
}

/**
 * Tarjeta horizontal 16:9 sin recortes para videos panorámicos:
 * - Arriba: Marco `aspect-video` (16:9 exacto) que muestra el 100% del encuadre horizontal.
 * - Al hacer hover: Reproduce vista previa silenciosa adelantando la cortinilla inicial.
 * - Abajo: Pie limpio con título y botón sin tapar las diapositivas del video.
 */
function SystemVideoLandscapeCard({
  item,
  positionLabel,
  isSeen,
  layoutMode = "carousel",
  onSelect,
}: {
  item: SystemVideoItem
  positionLabel: string
  isSeen: boolean
  layoutMode?: "grid3" | "carousel"
  onSelect: () => void
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [isHovering, setIsHovering] = useState(false)

  const handleMouseEnter = () => {
    setIsHovering(true)
    const vid = videoRef.current
    if (vid) {
      vid.muted = true
      if (vid.currentTime < 2) {
        try {
          vid.currentTime = 2.5
        } catch {
          // ignore if metadata not loaded yet
        }
      }
      vid.play().catch(() => {})
    }
  }

  const handleMouseLeave = () => {
    setIsHovering(false)
    const vid = videoRef.current
    if (vid) {
      vid.pause()
      try {
        vid.currentTime = 0
      } catch {
        // ignore
      }
    }
  }

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onSelect}
      className={cn(
        "rounded-2xl overflow-hidden bg-white dark:bg-background border transition-all duration-200 flex flex-col cursor-pointer select-none group shrink-0 snap-start",
        layoutMode === "grid3"
          ? "w-[260px] sm:w-[285px]"
          : "w-[255px] sm:w-[280px]",
        isHovering
          ? "border-[#105238] shadow-[0_12px_28px_rgba(16,82,56,0.16)] -translate-y-0.5"
          : "border-slate-200/90 dark:border-border shadow-2xs hover:border-[#105238]/45",
      )}
    >
      {/* Marco panorámico 16:9 exacto (0% de recorte sobre el video horizontal) */}
      <div className="relative aspect-video w-full bg-[#072619] overflow-hidden">
        <video
          ref={videoRef}
          src={item.videoUrl}
          poster={item.posterUrl}
          muted
          loop
          playsInline
          preload="none"
          onLoadedMetadata={(e) => {
            if (isHovering && e.currentTarget.currentTime < 2) {
              try {
                e.currentTarget.currentTime = 2.5
              } catch {
                // ignore
              }
            }
          }}
          className="w-full h-full object-contain bg-black"
        />

        {/* Miniatura fotográfica nítida siempre visible en reposo (evita que al salir del hover quede la cortinilla verde del segundo 0) */}
        <img
          src={item.posterUrl}
          alt={item.title}
          className={cn(
            "pointer-events-none absolute inset-0 w-full h-full object-cover transition-opacity duration-200",
            isHovering ? "opacity-0" : "opacity-100",
          )}
        />

        {/* Sombra muy sutil solo arriba para legibilidad de pastillas */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-black/50 to-transparent" />

        {/* Pastilla de episodio arriba a la izquierda */}
        <span
          className={cn(
            "absolute top-2 left-2 z-10 text-[10px] font-black px-2 py-0.5 rounded-full inline-flex items-center gap-1 shadow-xs transition-colors",
            isHovering
              ? "bg-[#8ee01a] text-[#105238]"
              : "bg-[#105238]/90 text-white backdrop-blur-xs",
          )}
        >
          <Play className="w-2.5 h-2.5 fill-current" />
          <span>{item.stepBadge}</span>
        </span>

        {/* Contador / Visto arriba a la derecha */}
        <span
          className={cn(
            "absolute top-2 right-2 z-10 h-5 px-2 rounded-full text-[10px] font-extrabold inline-flex items-center gap-0.5 border",
            isSeen
              ? "bg-[#eaf0e2]/95 text-[#105238] border-[#8ee01a]"
              : "bg-black/60 text-white border-white/20",
          )}
        >
          {isSeen && <Check className="w-2.5 h-2.5" />}
          <span>{positionLabel}</span>
        </span>

        {/* Botón central de Play (desaparece al reproducir en hover para dejar limpio el video) */}
        <div
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-200",
            isHovering ? "opacity-0" : "opacity-100",
          )}
        >
          <span className="w-10 h-10 rounded-full bg-[#105238]/90 border-2 border-[#8ee01a] text-[#8ee01a] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </span>
        </div>
      </div>

      {/* Pie inferior limpio debajo del video (no tapa caras ni textos de la presentación) */}
      <div className="p-3 flex-1 flex flex-col justify-between gap-1.5">
        <div>
          <h5 className="text-xs sm:text-[13px] font-extrabold text-slate-900 dark:text-foreground leading-snug line-clamp-2 group-hover:text-[#105238] dark:group-hover:text-[#8ee01a] transition-colors">
            {item.title}
          </h5>
          <p className="text-[11px] text-slate-500 dark:text-muted-foreground line-clamp-2 mt-0.5 leading-relaxed">
            {item.description}
          </p>
        </div>

        <div className="pt-1.5 border-t border-slate-100 dark:border-border flex items-center justify-between text-[11px] font-extrabold text-[#105238] dark:text-[#8ee01a]">
          <span>{isHovering ? "Clic para activar sonido" : "Ver presentación"}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  )
}

/**
 * Reproductor Panorámico 16:9 en Portal (`document.body` con z-[99999]):
 * - Jamás queda tapado por barras fijas ni tarjetas del feed.
 * - Muestra el video horizontal 16:9 completo (`object-contain`) tanto en escritorio como en móvil.
 * - Incluye botón de pantalla completa nativa para girar en móvil si se desea.
 */
export function SystemVideoViewerModal({
  videos,
  initialIndex,
  onClose,
}: {
  videos: SystemVideoItem[]
  initialIndex: number
  onClose: () => void
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const [isMuted, setIsMuted] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [progress, setProgress] = useState(0)
  const [showQrModal, setShowQrModal] = useState(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const recommendations = useAppStore((s) => s.recommendations)
  const ambassadorCode = (recommendations?.[0] as any)?.codigo_embajador || null

  const currentVideo = videos[currentIndex] || videos[0]
  const currentEpisodeShareUrl = currentVideo
    ? buildQuienesSomosShareUrl(currentVideo.index, ambassadorCode)
    : buildQuienesSomosShareUrl(undefined, ambassadorCode)

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  useEffect(() => {
    if (currentVideo) {
      markSystemVideoSeen(currentVideo.id)
    }
    setProgress(0)
    setIsPaused(false)
  }, [currentVideo])

  useEffect(() => {
    const vid = videoRef.current
    if (!vid) return
    vid.muted = isMuted
    const playPromise = vid.play()
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        vid.muted = true
        setIsMuted(true)
        vid.play().catch(() => {})
      })
    }
  }, [currentIndex])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowRight" && currentIndex < videos.length - 1) {
        setCurrentIndex((i) => i + 1)
      }
      if (e.key === "ArrowLeft" && currentIndex > 0) {
        setCurrentIndex((i) => i - 1)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [currentIndex, videos.length, onClose])

  if (!currentVideo || typeof document === "undefined") return null

  const togglePlayPause = () => {
    const vid = videoRef.current
    if (!vid) return
    if (vid.paused) {
      vid.play().catch(() => {})
      setIsPaused(false)
    } else {
      vid.pause()
      setIsPaused(true)
    }
  }

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation()
    const vid = videoRef.current
    const next = !isMuted
    setIsMuted(next)
    if (vid) vid.muted = next
  }

  const requestNativeFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation()
    const vid = videoRef.current as any
    if (!vid) return
    if (vid.requestFullscreen) {
      vid.requestFullscreen().catch(() => {})
    } else if (vid.webkitEnterFullscreen) {
      vid.webkitEnterFullscreen()
    }
  }

  const goPrev = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (currentIndex > 0) setCurrentIndex((i) => i - 1)
  }

  const goNext = (e?: React.MouseEvent) => {
    e?.stopPropagation()
    if (currentIndex < videos.length - 1) {
      setCurrentIndex((i) => i + 1)
    } else {
      onClose()
    }
  }

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center px-3 py-6 sm:px-6 sm:py-8 animate-in fade-in duration-150"
    >
      {/* Flecha anterior en escritorio */}
      {currentIndex > 0 && (
        <button
          type="button"
          onClick={goPrev}
          className="hidden lg:flex w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white items-center justify-center mr-4 transition-colors cursor-pointer shrink-0"
          aria-label="Video anterior"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}

      {/* Contenedor Teatro Panorámico con aire garantizado arriba y abajo en cualquier resolución */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[min(820px,calc((82vh-116px)*16/9))] max-h-[86vh] rounded-3xl bg-[#072619] border border-white/15 shadow-[0_25px_70px_rgba(0,0,0,0.75)] flex flex-col"
      >
        {/* Cabecera superior compacta con segmentos tipo historia + controles */}
        <div className="px-4 py-2.5 bg-[#092b1d] border-b border-white/10 space-y-2 shrink-0 rounded-t-3xl">
          <div className="flex items-center gap-1.5">
            {videos.map((v, idx) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden cursor-pointer"
                aria-label={`Ir al episodio ${idx + 1}`}
              >
                <div
                  className="h-full bg-[#8ee01a] transition-all duration-150"
                  style={{
                    width:
                      idx < currentIndex
                        ? "100%"
                        : idx === currentIndex
                          ? `${progress}%`
                          : "0%",
                  }}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 rounded-xl bg-[#105238] border border-[#8ee01a]/50 text-[#8ee01a] flex items-center justify-center shrink-0">
                <Video className="w-3.5 h-3.5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-white truncate leading-tight">
                  PalenqueGo · Quiénes Somos
                </p>
                <p className="text-[10px] text-[#8ee01a] font-bold truncate leading-tight">
                  {currentVideo.stepBadge} ({currentIndex + 1} de {videos.length})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={togglePlayPause}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center border border-white/15 cursor-pointer"
                aria-label={isPaused ? "Reproducir" : "Pausar"}
                title={isPaused ? "Reproducir" : "Pausar"}
              >
                {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center border border-white/15 cursor-pointer"
                aria-label={isMuted ? "Activar sonido" : "Silenciar"}
                title={isMuted ? "Activar sonido" : "Silenciar"}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={requestNativeFullscreen}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center border border-white/15 cursor-pointer"
                aria-label="Pantalla completa"
                title="Pantalla completa"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center border border-white/15 cursor-pointer"
                aria-label="Cerrar reproductor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Escenario de Video 16:9 Completo (0% recorte tanto en PC como en celular) */}
        <div
          onClick={togglePlayPause}
          className="relative w-full aspect-video bg-black flex items-center justify-center cursor-pointer min-h-0"
        >
          <video
            key={currentVideo.id}
            ref={videoRef}
            src={currentVideo.videoUrl}
            poster={currentVideo.posterUrl}
            autoPlay
            playsInline
            muted={isMuted}
            onPlay={() => setIsPaused(false)}
            onPause={() => setIsPaused(true)}
            onTimeUpdate={(e) => {
              const el = e.currentTarget
              if (el.duration > 0) {
                setProgress(Math.min(100, (el.currentTime / el.duration) * 100))
              }
            }}
            onEnded={() => goNext()}
            className="w-full h-full object-contain"
          />

          {isPaused && (
            <div className="pointer-events-none absolute inset-0 bg-black/30 flex items-center justify-center">
              <span className="w-14 h-14 rounded-full bg-[#105238]/90 border-2 border-[#8ee01a] text-[#8ee01a] flex items-center justify-center shadow-xl">
                <Play className="w-6 h-6 fill-current ml-0.5" />
              </span>
            </div>
          )}
        </div>

        {/* Pie inferior con 1 sola fila uniforme de botones h-9 rounded-full en móvil y escritorio */}
        <div className="px-4 py-3 bg-[#092b1d] border-t border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 shrink-0 rounded-b-3xl">
          <div className="min-w-0 flex-1">
            <h4 className="text-xs sm:text-sm font-black text-white leading-snug line-clamp-1">
              {currentVideo.title}
            </h4>
            <p className="text-[11px] text-white/75 leading-snug line-clamp-1 mt-0.5">
              {currentVideo.description}
            </p>
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-2 w-full lg:w-auto pt-2 lg:pt-0 border-t border-white/10 lg:border-t-0 shrink-0">
            <div className="flex items-center gap-1.5">
              <PalenqueFloatingShareButton
                title={`${currentVideo.stepBadge} · ${currentVideo.title}`}
                shareUrl={currentEpisodeShareUrl}
                align="left"
                variant="dark"
                size="pill"
                className="w-auto"
                buttonClassName="h-9 px-3 sm:px-3.5 w-auto rounded-full whitespace-nowrap"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setShowQrModal(true)
                }}
                title="Código QR público de esta presentación"
                className="h-9 px-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <QrCode className="w-3.5 h-3.5 text-[#8ee01a] shrink-0" />
                <span>QR</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={goPrev}
                aria-label="Episodio anterior"
                className="h-9 w-9 lg:w-auto lg:px-3.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span className="hidden lg:inline">Anterior</span>
              </button>

              <button
                type="button"
                onClick={(e) => goNext(e)}
                aria-label="Siguiente episodio"
                className="h-9 w-9 lg:w-auto lg:px-4 rounded-full bg-[#8ee01a] hover:bg-[#9dec2a] text-[#105238] text-xs font-black inline-flex items-center justify-center gap-1 cursor-pointer shadow-md whitespace-nowrap transition-colors"
              >
                <span className="hidden lg:inline">
                  {currentIndex < videos.length - 1 ? "Siguiente episodio" : "Finalizar"}
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {showQrModal && (
        <PromoQRModal
          shareUrl={currentEpisodeShareUrl}
          title={`${currentVideo.stepBadge} · ${currentVideo.title}`}
          subtitle="Presentación pública de PalenqueGo (9 episodios)"
          badgeLabel="Quiénes Somos · PalenqueGo"
          onClose={() => setShowQrModal(false)}
        />
      )}

      {/* Flecha siguiente en escritorio */}
      {currentIndex < videos.length - 1 && (
        <button
          type="button"
          onClick={(e) => goNext(e)}
          className="hidden lg:flex w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white items-center justify-center ml-4 transition-colors cursor-pointer shrink-0"
          aria-label="Siguiente video"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </div>,
    document.body,
  )
}

/**
 * Bloque de presentación de 3 en 3 para el Feed:
 * - En escritorio: Grilla proporcional de 3 tarjetas horizontales 16:9 lado a lado.
 * - En móvil: Carrusel horizontal deslizable 16:9.
 */
export function SystemVideoFeedReelStrip({ group }: { group: SystemVideoGroup }) {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const { seenIds } = useSeenSystemVideos()
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)
  const GroupIcon = group.icon

  const scrollTrack = (dir: "left" | "right") => {
    if (!trackRef.current) return
    trackRef.current.scrollBy({ left: dir === "right" ? 295 : -295, behavior: "smooth" })
  }

  return (
    <>
      <div className="bg-gradient-to-br from-[#eaf0e2]/70 via-white to-[#f6f9f2] dark:from-card dark:to-card border border-[#105238]/20 rounded-3xl p-4 shadow-[0_8px_24px_rgba(16,82,56,0.06)] space-y-3.5">
        {/* Cabecera Escritorio (sm+) */}
        <div className="hidden sm:flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span className="w-9 h-9 rounded-2xl bg-[#105238] text-[#8ee01a] flex items-center justify-center shadow-xs shrink-0">
              <GroupIcon className="w-4 h-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black uppercase tracking-wider text-[#105238] dark:text-[#8ee01a]">
                {group.badge}
              </p>
              <h4 className="text-[15px] font-extrabold text-slate-900 dark:text-foreground leading-snug">
                {group.heading}
              </h4>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollTrack("left")}
              className="flex w-7 h-7 rounded-full bg-white dark:bg-card border border-slate-200/90 items-center justify-center text-slate-600 hover:bg-[#f0f2f5] hover:text-slate-900 shadow-2xs transition-all cursor-pointer"
              aria-label="Anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack("right")}
              className="flex w-7 h-7 rounded-full bg-white dark:bg-card border border-slate-200/90 items-center justify-center text-slate-600 hover:bg-[#f0f2f5] hover:text-slate-900 shadow-2xs transition-all cursor-pointer"
              aria-label="Siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewerIndex(0)}
              className="text-xs font-black bg-[#105238] text-[#8ee01a] px-3.5 py-1.5 rounded-full hover:bg-[#0c3e2b] transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>{group.ctaLabel}</span>
            </button>
          </div>
        </div>

        {/* Cabecera Móvil (< sm): Solo Icono + Botón arriba */}
        <div className="sm:hidden flex items-center justify-between gap-2">
          <span className="w-9 h-9 rounded-2xl bg-[#105238] text-[#8ee01a] flex items-center justify-center shadow-xs shrink-0">
            <GroupIcon className="w-4 h-4" />
          </span>
          <button
            type="button"
            onClick={() => setViewerIndex(0)}
            className="text-xs font-black bg-[#105238] text-[#8ee01a] px-3.5 py-1.5 rounded-full hover:bg-[#0c3e2b] transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>{group.ctaLabel}</span>
          </button>
        </div>

        {/* Carrusel panorámico 16:9 amplio para ver con total nitidez presentador y diapositivas */}
        <div
          ref={trackRef}
          className="flex items-stretch gap-3.5 overflow-x-auto scrollbar-hide snap-x py-1"
        >
          {group.videos.map((vid, idx) => (
            <SystemVideoLandscapeCard
              key={vid.id}
              item={vid}
              positionLabel={`${idx + 1}/3`}
              isSeen={seenIds.includes(vid.id)}
              layoutMode="grid3"
              onSelect={() => setViewerIndex(idx)}
            />
          ))}
        </div>

        {/* Pie Móvil (< sm): Encabezado y Título completos ABAJO de las tarjetas */}
        <div className="sm:hidden w-full pt-1.5 border-t border-[#105238]/15">
          <p className="text-[10px] font-black uppercase tracking-wider text-[#105238] dark:text-[#8ee01a] leading-snug">
            {group.badge}
          </p>
          <h4 className="text-[15px] font-extrabold text-slate-900 dark:text-foreground leading-snug mt-0.5">
            {group.heading}
          </h4>
        </div>
      </div>

      {viewerIndex !== null && (
        <SystemVideoViewerModal
          videos={group.videos}
          initialIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
        />
      )}
    </>
  )
}

/**
 * Sección permanente "¿Quiénes Somos?" en Mi Perfil del usuario con los 9 videos horizontales 16:9.
 */
export function QuienesSomosProfileReelSection() {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const { seenIds } = useSeenSystemVideos()
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)
  const [showSeriesQr, setShowSeriesQr] = useState(false)
  const recommendations = useAppStore((s) => s.recommendations)
  const ambassadorCode = (recommendations?.[0] as any)?.codigo_embajador || null
  const seriesShareUrl = buildQuienesSomosShareUrl(undefined, ambassadorCode)

  const scrollTrack = (dir: "left" | "right") => {
    if (!trackRef.current) return
    trackRef.current.scrollBy({ left: dir === "right" ? 300 : -300, behavior: "smooth" })
  }

  return (
    <>
      <div className="bg-gradient-to-br from-[#eaf0e2]/80 via-white to-[#f6f9f2] dark:from-card dark:to-card border border-[#105238]/20 rounded-3xl p-4 sm:p-5 shadow-[0_8px_24px_rgba(16,82,56,0.06)] space-y-4">
        {/* Cabecera balanceada y espaciosa con contraste nítido en todos los botones */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 pb-3 border-b border-[#105238]/10">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-2xl bg-[#105238] text-[#8ee01a] flex items-center justify-center shadow-xs shrink-0 mt-0.5">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black uppercase tracking-wider text-[#105238] dark:text-[#8ee01a]">
                QUIÉNES SOMOS · CONOCE PALENQUEGO
              </p>
              <h4 className="text-base sm:text-[17px] font-extrabold text-slate-900 dark:text-foreground leading-snug">
                Nuestro ecosistema en 9 presentaciones cortas
              </h4>
              <p className="text-xs text-slate-600 dark:text-muted-foreground mt-0.5 leading-relaxed">
                Pasa el cursor sobre un video para previsualizar, ábrelo con audio o compártelo en público.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-[1fr_auto_1.25fr] sm:flex items-center gap-2 w-full md:w-auto shrink-0">
            <PalenqueFloatingShareButton
              title="Quiénes Somos · Conoce el Ecosistema PalenqueGo (9 videos)"
              shareUrl={seriesShareUrl}
              align="responsive"
              variant="light"
              size="pill"
              className="w-full sm:w-auto"
              buttonClassName="h-10 sm:h-9 px-3 sm:px-3.5 w-full sm:w-auto"
            />
            <button
              type="button"
              onClick={() => setShowSeriesQr(true)}
              title="Compartir QR de Quiénes Somos"
              className="h-10 sm:h-9 px-3 sm:px-3.5 rounded-full bg-white hover:bg-[#eaf0e2] border border-[#105238]/25 text-[#105238] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            >
              <QrCode className="w-3.5 h-3.5 shrink-0" />
              <span>QR</span>
            </button>
            <button
              type="button"
              onClick={() => setViewerIndex(0)}
              className="h-10 sm:h-9 px-3.5 sm:px-4 rounded-full bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] text-xs font-black inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current shrink-0" />
              <span>Ver los 9 videos</span>
            </button>
          </div>
        </div>

        {/* Carrusel con flechas laterales limpias integradas en los bordes */}
        <div className="relative group/qsreel">
          <button
            type="button"
            onClick={() => scrollTrack("left")}
            className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 hover:bg-[#105238] text-[#105238] hover:text-[#8ee01a] border border-[#105238]/20 items-center justify-center shadow-md transition-all opacity-0 group-hover/qsreel:opacity-100 cursor-pointer"
            aria-label="Deslizar a la izquierda"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            ref={trackRef}
            className="flex items-stretch gap-3.5 overflow-x-auto scrollbar-hide snap-x py-1"
          >
            {SYSTEM_VIDEO_ITEMS.map((vid, idx) => (
              <SystemVideoLandscapeCard
                key={vid.id}
                item={vid}
                positionLabel={`${idx + 1}/9`}
                isSeen={seenIds.includes(vid.id)}
                layoutMode="carousel"
                onSelect={() => setViewerIndex(idx)}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollTrack("right")}
            className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 hover:bg-[#105238] text-[#105238] hover:text-[#8ee01a] border border-[#105238]/20 items-center justify-center shadow-md transition-all opacity-0 group-hover/qsreel:opacity-100 cursor-pointer"
            aria-label="Deslizar a la derecha"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {viewerIndex !== null && (
        <SystemVideoViewerModal
          videos={SYSTEM_VIDEO_ITEMS}
          initialIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
        />
      )}

      {showSeriesQr && (
        <PromoQRModal
          shareUrl={seriesShareUrl}
          title="Quiénes Somos · Conoce el Ecosistema PalenqueGo"
          subtitle="9 presentaciones oficiales sobre turismo, movilidad y alianzas"
          badgeLabel="Presentación Oficial · 9 Videos"
          onClose={() => setShowSeriesQr(false)}
        />
      )}
    </>
  )
}
