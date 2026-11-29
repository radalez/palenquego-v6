"use client"

import React, { useState, useEffect, useRef } from "react"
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
} from "lucide-react"
import { cn } from "@/lib/utils"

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

function buildPosterFromCloudinaryVideo(videoUrl: string): string {
  return videoUrl
    .replace("/video/upload/", "/video/upload/so_1/")
    .replace(/\.mp4(\?.*)?$/i, ".jpg")
}

export const SYSTEM_VIDEO_ITEMS: SystemVideoItem[] = [
  {
    id: "sys-vid-1",
    index: 1,
    stepBadge: "Video 1 · Bienvenida",
    title: "Descubre cabañas, hoteles y experiencias reales",
    description: "Explora alojamientos y rincones auténticos verificados dentro de PalenqueGo.",
    videoUrl: "https://res.cloudinary.com/de4vznty1/video/upload/v1795962444/Caba%C3%B1a_1.mp4",
    posterUrl: buildPosterFromCloudinaryVideo(
      "https://res.cloudinary.com/de4vznty1/video/upload/v1795962444/Caba%C3%B1a_1.mp4",
    ),
  },
  {
    id: "sys-vid-2",
    index: 2,
    stepBadge: "Video 2 · Reserva Ágil",
    title: "Reserva en segundos con tarifas claras /p",
    description: "Elige tu fecha, horario y número de personas sin costos ocultos.",
    videoUrl: "https://res.cloudinary.com/de4vznty1/video/upload/v1795962473/Caba%C3%B1a_2.mp4",
    posterUrl: buildPosterFromCloudinaryVideo(
      "https://res.cloudinary.com/de4vznty1/video/upload/v1795962473/Caba%C3%B1a_2.mp4",
    ),
  },
  {
    id: "sys-vid-3",
    index: 3,
    stepBadge: "Video 3 · Voucher QR",
    title: "Recibe tu código QR y contacto directo al instante",
    description: "Presenta tu voucher digital al llegar al establecimiento con total respaldo.",
    videoUrl: "https://res.cloudinary.com/de4vznty1/video/upload/v1795962503/caba%C3%B1a-3.mp4",
    posterUrl: buildPosterFromCloudinaryVideo(
      "https://res.cloudinary.com/de4vznty1/video/upload/v1795962503/caba%C3%B1a-3.mp4",
    ),
  },
  {
    id: "sys-vid-4",
    index: 4,
    stepBadge: "Video 4 · Pools en Grupo",
    title: "Viaja en grupo con Pools y reduce tu tarifa /p",
    description: "Súmate a grupos abiertos o lidera tu propia salida para ahorrar juntos.",
    videoUrl: "https://res.cloudinary.com/de4vznty1/video/upload/v1795962541/caba%C3%B1a-4.mp4",
    posterUrl: buildPosterFromCloudinaryVideo(
      "https://res.cloudinary.com/de4vznty1/video/upload/v1795962541/caba%C3%B1a-4.mp4",
    ),
  },
  {
    id: "sys-vid-5",
    index: 5,
    stepBadge: "Video 5 · Ofertas Flash",
    title: "Caza promociones con reloj en vivo",
    description: "Aprovecha cupos con descuento directo antes de que finalice la cuenta regresiva.",
    videoUrl: "https://res.cloudinary.com/de4vznty1/video/upload/v1795962572/caba%C3%B1a-5.mp4",
    posterUrl: buildPosterFromCloudinaryVideo(
      "https://res.cloudinary.com/de4vznty1/video/upload/v1795962572/caba%C3%B1a-5.mp4",
    ),
  },
  {
    id: "sys-vid-6",
    index: 6,
    stepBadge: "Video 6 · Rutas Safe-Flow",
    title: "Monitorea tu ruta y transporte con GPS en vivo",
    description: "Viaja con tranquilidad siguiendo paradas y ubicación en tiempo real.",
    videoUrl: "https://res.cloudinary.com/de4vznty1/video/upload/v1795962600/caba%C3%B1a-6.mp4",
    posterUrl: buildPosterFromCloudinaryVideo(
      "https://res.cloudinary.com/de4vznty1/video/upload/v1795962600/caba%C3%B1a-6.mp4",
    ),
  },
  {
    id: "sys-vid-7",
    index: 7,
    stepBadge: "Video 7 · Palenque Go",
    title: "Explora rápido y entrena tus recomendaciones",
    description: "Guarda tus lugares favoritos con un toque y recibe avisos de grupos.",
    videoUrl: "https://res.cloudinary.com/de4vznty1/video/upload/v1795962622/caba%C3%B1a-7.mp4",
    posterUrl: buildPosterFromCloudinaryVideo(
      "https://res.cloudinary.com/de4vznty1/video/upload/v1795962622/caba%C3%B1a-7.mp4",
    ),
  },
  {
    id: "sys-vid-8",
    index: 8,
    stepBadge: "Video 8 · Red de Comercios",
    title: "Conecta con negocios locales y alianzas",
    description: "Hoteles, cabañas, gastronomía y transporte unidos en una sola plataforma.",
    videoUrl: "https://res.cloudinary.com/de4vznty1/video/upload/v1795962657/caba%C3%B1a-8.mp4",
    posterUrl: buildPosterFromCloudinaryVideo(
      "https://res.cloudinary.com/de4vznty1/video/upload/v1795962657/caba%C3%B1a-8.mp4",
    ),
  },
  {
    id: "sys-vid-9",
    index: 9,
    stepBadge: "Video 9 · Comunidad",
    title: "Comparte experiencias y crece como Embajador",
    description: "Recomienda tus sitios preferidos de PalenqueGo y genera recompensas.",
    videoUrl: "https://res.cloudinary.com/de4vznty1/video/upload/v1795962682/caba%C3%B1a-9.mp4",
    posterUrl: buildPosterFromCloudinaryVideo(
      "https://res.cloudinary.com/de4vznty1/video/upload/v1795962682/caba%C3%B1a-9.mp4",
    ),
  },
]

export const SYSTEM_VIDEO_REEL_GROUPS: SystemVideoGroup[] = [
  {
    id: "sys-video-group-1",
    badge: "PRESENTACIÓN PALENQUEGO · PARTE 1",
    heading: "Conoce en video cómo descubrir y reservar estancias",
    subtitle: "Pasa el cursor para previsualizar o haz clic para reproducir",
    ctaLabel: "Ver Reel (3)",
    icon: Compass,
    videos: SYSTEM_VIDEO_ITEMS.slice(0, 3),
  },
  {
    id: "sys-video-group-2",
    badge: "PRESENTACIÓN PALENQUEGO · PARTE 2",
    heading: "Ahorra en grupo, caza ofertas y viaja seguro",
    subtitle: "Pasa el cursor para previsualizar o haz clic para reproducir",
    ctaLabel: "Ver Reel (3)",
    icon: ShieldCheck,
    videos: SYSTEM_VIDEO_ITEMS.slice(3, 6),
  },
  {
    id: "sys-video-group-3",
    badge: "PRESENTACIÓN PALENQUEGO · PARTE 3",
    heading: "Explora nuestra comunidad de viajeros y comercios",
    subtitle: "Pasa el cursor para previsualizar o haz clic para reproducir",
    ctaLabel: "Ver Reel (3)",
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
 * Tarjeta individual de video con auto-reproducción silenciosa al hacer hover
 * y apertura del visor completo estilo Reel al hacer clic.
 */
function SystemVideoHoverCard({
  item,
  positionLabel,
  isSeen,
  compact = false,
  onSelect,
}: {
  item: SystemVideoItem
  positionLabel: string
  isSeen: boolean
  compact?: boolean
  onSelect: () => void
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [isHovering, setIsHovering] = useState(false)

  const handleMouseEnter = () => {
    setIsHovering(true)
    const vid = videoRef.current
    if (vid) {
      vid.muted = true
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
        "shrink-0 snap-start rounded-2xl overflow-hidden relative group bg-[#072619] border shadow-sm flex flex-col justify-between p-3.5 text-left cursor-pointer select-none transition-all duration-300",
        compact
          ? "w-[175px] sm:w-[195px] h-[270px] sm:h-[290px]"
          : "w-[210px] sm:w-[225px] h-[300px] sm:h-[315px]",
        isHovering
          ? "border-[#8ee01a] shadow-[0_12px_28px_rgba(16,82,56,0.22)] -translate-y-0.5"
          : "border-[#105238]/25",
      )}
    >
      <video
        ref={videoRef}
        src={item.videoUrl}
        poster={item.posterUrl}
        muted
        loop
        playsInline
        preload="metadata"
        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-[#072619]/95 via-[#072619]/35 to-black/35 pointer-events-none" />

      {/* Fila superior: Pastilla de paso + Contador / Estado */}
      <div className="relative z-10 flex items-center justify-between gap-1.5">
        <span
          className={cn(
            "text-[10px] font-black px-2.5 py-1 rounded-full shadow-xs inline-flex items-center gap-1",
            isHovering
              ? "bg-[#8ee01a] text-[#105238]"
              : "bg-[#eaf0e2]/95 text-[#105238]",
          )}
        >
          <Play className="w-2.5 h-2.5 fill-current" />
          <span className="truncate max-w-[125px]">{item.stepBadge}</span>
        </span>

        <span
          className={cn(
            "h-6 px-2 rounded-full text-[10px] font-bold flex items-center justify-center gap-0.5 border",
            isSeen
              ? "bg-[#105238]/90 text-[#8ee01a] border-[#8ee01a]/40"
              : "bg-black/45 text-white border-white/20",
          )}
          title={isSeen ? "Ya visto" : "Pendiente por ver"}
        >
          {isSeen && <Check className="w-2.5 h-2.5" />}
          <span>{positionLabel}</span>
        </span>
      </div>

      {/* Botón central sutil cuando no está en hover */}
      <div
        className={cn(
          "relative z-10 self-center w-11 h-11 rounded-full bg-[#105238]/85 border border-[#8ee01a]/70 text-[#8ee01a] flex items-center justify-center shadow-lg transition-all duration-200 pointer-events-none",
          isHovering ? "opacity-0 scale-90" : "opacity-95 scale-100",
        )}
      >
        <Play className="w-4 h-4 fill-current ml-0.5" />
      </div>

      {/* Texto inferior */}
      <div className="relative z-10 space-y-1.5">
        <h5 className="text-xs sm:text-[13px] font-extrabold text-white leading-snug line-clamp-2">
          {item.title}
        </h5>
        <p className="text-[11px] text-white/80 leading-relaxed line-clamp-2">
          {item.description}
        </p>
        <div className="pt-0.5 flex items-center gap-1 text-[11px] font-extrabold text-[#8ee01a]">
          <span>{isHovering ? "Clic para abrir con audio" : "Ver video completo"}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  )
}

/**
 * Visor vertical pantalla completa (estilo Reel / Momento, pero independiente de Momentos Go).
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
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const currentVideo = videos[currentIndex] || videos[0]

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
    vid.currentTime = 0
    vid.muted = isMuted
    vid.play().catch(() => {
      // Si el navegador exige silencio inicial, reproducimos silenciado
      vid.muted = true
      setIsMuted(true)
      vid.play().catch(() => {})
    })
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

  if (!currentVideo) return null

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

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-150"
    >
      {/* Flecha anterior en escritorio */}
      {currentIndex > 0 && (
        <button
          type="button"
          onClick={goPrev}
          className="hidden sm:flex w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white items-center justify-center mr-4 transition-colors cursor-pointer shrink-0"
          aria-label="Video anterior"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {/* Marco vertical tipo Reel */}
      <div
        onClick={(e) => {
          e.stopPropagation()
          togglePlayPause()
        }}
        className="relative w-full max-w-[390px] h-[88vh] max-h-[740px] rounded-3xl overflow-hidden bg-[#072619] border border-white/15 shadow-2xl flex flex-col justify-between cursor-pointer select-none"
      >
        <video
          ref={videoRef}
          src={currentVideo.videoUrl}
          poster={currentVideo.posterUrl}
          playsInline
          muted={isMuted}
          onTimeUpdate={(e) => {
            const el = e.currentTarget
            if (el.duration > 0) {
              setProgress(Math.min(100, (el.currentTime / el.duration) * 100))
            }
          }}
          onEnded={() => goNext()}
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/55 pointer-events-none" />

        {/* Barras superiores de progreso por segmento + controles */}
        <div className="relative z-20 p-3.5 space-y-3">
          <div className="flex items-center gap-1">
            {videos.map((v, idx) => (
              <button
                key={v.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setCurrentIndex(idx)
                }}
                className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden cursor-pointer"
                aria-label={`Ir al video ${idx + 1}`}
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
              <span className="w-8 h-8 rounded-xl bg-[#105238] border border-[#8ee01a]/50 text-[#8ee01a] flex items-center justify-center shrink-0">
                <Video className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-white truncate">
                  PalenqueGo · Quiénes Somos
                </p>
                <p className="text-[10px] text-[#8ee01a] font-bold">
                  {currentVideo.stepBadge} ({currentIndex + 1}/{videos.length})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={toggleMute}
                className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center border border-white/15 cursor-pointer"
                aria-label={isMuted ? "Activar sonido" : "Silenciar"}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onClose()
                }}
                className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center border border-white/15 cursor-pointer"
                aria-label="Cerrar visor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Indicador central de pausa */}
        {isPaused && (
          <div className="relative z-20 self-center w-14 h-14 rounded-full bg-black/60 border border-white/25 text-white flex items-center justify-center pointer-events-none">
            <Pause className="w-6 h-6" />
          </div>
        )}

        {/* Zonas táctiles laterales en móvil + Pie informativo */}
        <div className="relative z-20 p-4 space-y-3">
          <div className="space-y-1">
            <h4 className="text-base font-black text-white leading-snug">
              {currentVideo.title}
            </h4>
            <p className="text-xs text-white/85 leading-relaxed">
              {currentVideo.description}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={goPrev}
              className="h-9 px-3.5 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-35 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              Anterior
            </button>

            <button
              type="button"
              onClick={(e) => goNext(e)}
              className="h-9 px-4 rounded-full bg-[#8ee01a] hover:bg-[#9dec2a] text-[#105238] text-xs font-black inline-flex items-center gap-1 cursor-pointer shadow-md"
            >
              <span>{currentIndex < videos.length - 1 ? "Siguiente video" : "Finalizar"}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Flecha siguiente en escritorio */}
      {currentIndex < videos.length - 1 && (
        <button
          type="button"
          onClick={(e) => goNext(e)}
          className="hidden sm:flex w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white items-center justify-center ml-4 transition-colors cursor-pointer shrink-0"
          aria-label="Siguiente video"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}
    </div>
  )
}

/**
 * Tira de presentación de 3 videos para el Feed (no Momentos Go).
 */
export function SystemVideoFeedReelStrip({ group }: { group: SystemVideoGroup }) {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const { seenIds } = useSeenSystemVideos()
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)
  const GroupIcon = group.icon

  const scrollTrack = (dir: "left" | "right") => {
    if (!trackRef.current) return
    trackRef.current.scrollBy({ left: dir === "right" ? 240 : -240, behavior: "smooth" })
  }

  return (
    <>
      <div className="bg-card border border-[#105238]/25 rounded-3xl p-4 shadow-[0_8px_24px_rgba(16,82,56,0.07)] space-y-3">
        <div className="flex items-start sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
            <span className="w-9 h-9 rounded-2xl bg-[#105238] text-[#8ee01a] flex items-center justify-center shadow-sm shrink-0 mt-0.5 sm:mt-0">
              <GroupIcon className="w-4 h-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black uppercase tracking-wider text-[#105238] dark:text-[#8ee01a] truncate">
                {group.badge}
              </p>
              <h4 className="text-sm sm:text-[15px] font-extrabold text-foreground leading-snug line-clamp-2">
                {group.heading}
              </h4>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 pt-0.5 sm:pt-0">
            <button
              type="button"
              onClick={() => scrollTrack("left")}
              className="hidden sm:flex w-7 h-7 rounded-full bg-white dark:bg-card border border-slate-200/90 items-center justify-center text-slate-600 hover:bg-[#f0f2f5] hover:text-slate-900 shadow-2xs transition-all cursor-pointer"
              aria-label="Anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack("right")}
              className="hidden sm:flex w-7 h-7 rounded-full bg-white dark:bg-card border border-slate-200/90 items-center justify-center text-slate-600 hover:bg-[#f0f2f5] hover:text-slate-900 shadow-2xs transition-all cursor-pointer"
              aria-label="Siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewerIndex(0)}
              className="text-xs font-black bg-[#105238] text-[#8ee01a] px-3.5 py-1.5 rounded-full hover:bg-[#0c3e2b] transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>{group.ctaLabel}</span>
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex items-stretch gap-3 overflow-x-auto scrollbar-hide snap-x py-1"
        >
          {group.videos.map((vid, idx) => (
            <SystemVideoHoverCard
              key={vid.id}
              item={vid}
              positionLabel={`${idx + 1}/${group.videos.length}`}
              isSeen={seenIds.includes(vid.id)}
              onSelect={() => setViewerIndex(idx)}
            />
          ))}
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
 * Sección permanente "¿Quiénes Somos?" para Mi Perfil del usuario con el Reel completo de 9 videos.
 */
export function QuienesSomosProfileReelSection() {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const { seenIds } = useSeenSystemVideos()
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)

  const scrollTrack = (dir: "left" | "right") => {
    if (!trackRef.current) return
    trackRef.current.scrollBy({ left: dir === "right" ? 260 : -260, behavior: "smooth" })
  }

  return (
    <>
      <div className="bg-gradient-to-br from-[#eaf0e2]/85 via-white to-[#f6f9f2] dark:from-card dark:to-card border border-[#105238]/20 rounded-3xl p-4 sm:p-5 shadow-[0_8px_24px_rgba(16,82,56,0.06)] space-y-3.5">
        <div className="flex flex-wrap items-start sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-2xl bg-[#105238] text-[#8ee01a] flex items-center justify-center shadow-xs shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black uppercase tracking-wider text-[#105238] dark:text-[#8ee01a]">
                QUIÉNES SOMOS · CONOCE PALENQUEGO
              </p>
              <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-foreground leading-snug">
                Descubre cómo funciona nuestro ecosistema en 9 videos cortos
              </h4>
              <p className="text-xs text-slate-600 dark:text-muted-foreground mt-0.5">
                Pasa el cursor sobre cualquier tarjeta para previsualizar o haz clic para ver la guía en formato Reel.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollTrack("left")}
              className="hidden sm:flex w-8 h-8 rounded-full bg-white dark:bg-card border border-slate-200 items-center justify-center text-slate-600 hover:bg-[#f0f2f5] hover:text-slate-900 shadow-2xs transition-all cursor-pointer"
              aria-label="Deslizar a la izquierda"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack("right")}
              className="hidden sm:flex w-8 h-8 rounded-full bg-white dark:bg-card border border-slate-200 items-center justify-center text-slate-600 hover:bg-[#f0f2f5] hover:text-slate-900 shadow-2xs transition-all cursor-pointer"
              aria-label="Deslizar a la derecha"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewerIndex(0)}
              className="h-9 px-4 rounded-full bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] text-xs font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Ver los 9 videos</span>
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex items-stretch gap-3 overflow-x-auto scrollbar-hide snap-x py-1"
        >
          {SYSTEM_VIDEO_ITEMS.map((vid, idx) => (
            <SystemVideoHoverCard
              key={vid.id}
              item={vid}
              positionLabel={`${idx + 1}/9`}
              isSeen={seenIds.includes(vid.id)}
              compact
              onSelect={() => setViewerIndex(idx)}
            />
          ))}
        </div>
      </div>

      {viewerIndex !== null && (
        <SystemVideoViewerModal
          videos={SYSTEM_VIDEO_ITEMS}
          initialIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
        />
      )}
    </>
  )
}
