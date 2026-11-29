"use client"

import React, { Suspense, useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Compass,
  Check,
  QrCode,
  UserPlus,
  ArrowRight,
  Video,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAppStore } from "@/lib/store"
import {
  SYSTEM_VIDEO_ITEMS,
  buildQuienesSomosShareUrl,
  markSystemVideoSeen,
  useSeenSystemVideos,
} from "@/components/palenque-system-video-reels"
import { PalenqueFloatingShareButton } from "@/components/momentos-go-section"
import { PromoQRModal } from "@/components/promo-qr-share-card"

function QuienesSomosPublicContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isAuthenticated, recommendations } = useAppStore()
  const { seenIds, markSeen } = useSeenSystemVideos()

  const epParam = Number(searchParams.get("ep") || "1")
  const initialIdx =
    !Number.isNaN(epParam) && epParam >= 1 && epParam <= SYSTEM_VIDEO_ITEMS.length
      ? epParam - 1
      : 0

  const [currentIndex, setCurrentIndex] = useState<number>(initialIdx)
  const [isMuted, setIsMuted] = useState<boolean>(false)
  const [isPaused, setIsPaused] = useState<boolean>(false)
  const [progress, setProgress] = useState<number>(0)
  const [showQrModal, setShowQrModal] = useState<boolean>(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const playerTopRef = useRef<HTMLDivElement | null>(null)

  const refFromUrl = searchParams.get("ref")
  const ownAmbassadorCode = (recommendations?.[0] as any)?.codigo_embajador || null
  const activeRefCode = ownAmbassadorCode || refFromUrl || null

  // Si alguien llegó con ?ref=<codigo_embajador>, guardar atribución por 30 días
  useEffect(() => {
    if (!refFromUrl || typeof window === "undefined") return
    const cleanRef = refFromUrl.trim()
    if (!cleanRef) return
    document.cookie = `palenque_ref=${encodeURIComponent(cleanRef)}; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=Lax`
    localStorage.setItem("palenque_ref", cleanRef)
  }, [refFromUrl])

  const currentVideo = SYSTEM_VIDEO_ITEMS[currentIndex] || SYSTEM_VIDEO_ITEMS[0]
  const currentShareUrl = buildQuienesSomosShareUrl(currentVideo.index, activeRefCode)
  const fullSeriesShareUrl = buildQuienesSomosShareUrl(undefined, activeRefCode)

  useEffect(() => {
    if (currentVideo) {
      markSeen(currentVideo.id)
      markSystemVideoSeen(currentVideo.id)
    }
    setProgress(0)
    setIsPaused(false)
  }, [currentVideo.id])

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

  const selectEpisode = (idx: number) => {
    setCurrentIndex(idx)
    if (playerTopRef.current) {
      playerTopRef.current.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  const goPrev = () => {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1)
  }

  const goNext = () => {
    if (currentIndex < SYSTEM_VIDEO_ITEMS.length - 1) {
      setCurrentIndex((i) => i + 1)
    } else {
      setCurrentIndex(0)
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f6f3] text-slate-900 flex flex-col">
      {/* Cabecera pública corporativa PalenqueGo */}
      <header className="sticky top-0 z-40 bg-[#105238] border-b border-white/10 text-white shadow-md">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-4 py-3 flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <span className="w-9 h-9 rounded-2xl bg-[#8ee01a] text-[#105238] flex items-center justify-center shadow-xs shrink-0">
              <Compass className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <span className="text-sm sm:text-base font-black tracking-tight block leading-none text-white truncate">
                PalenqueGo
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold text-[#8ee01a] block mt-0.5 truncate">
                Quiénes Somos · 9 Presentaciones
              </span>
            </div>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              className="h-9 px-2.5 sm:px-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-[#8ee01a] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Ver Código QR para compartir"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Código QR</span>
            </button>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => router.push("/")}
                className="h-9 px-3.5 sm:px-4 rounded-full bg-[#8ee01a] hover:bg-[#9dec2a] text-[#105238] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors whitespace-nowrap"
              >
                <span>Mi cuenta</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => router.push("/")}
                className="h-9 px-3.5 sm:px-4 rounded-full bg-[#8ee01a] hover:bg-[#9dec2a] text-[#105238] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors whitespace-nowrap"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span className="sm:hidden">Unirme</span>
                <span className="hidden sm:inline">Unirme / Iniciar sesión</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Contenido Principal Público */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-8 space-y-8">
        {/* 1. Reproductor Panorámico Principal 16:9 */}
        <section ref={playerTopRef} className="scroll-mt-20">
          <div className="max-w-4xl mx-auto rounded-3xl bg-[#072619] border border-[#105238]/30 shadow-[0_22px_55px_rgba(16,82,56,0.22)] flex flex-col">
            {/* Barra de progreso segmentada 1 a 9 + Controles */}
            <div className="px-4 sm:px-5 py-3 bg-[#092b1d] border-b border-white/10 space-y-2.5 rounded-t-3xl">
              <div className="flex items-center gap-1.5">
                {SYSTEM_VIDEO_ITEMS.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className="h-1.5 flex-1 rounded-full bg-white/25 overflow-hidden cursor-pointer"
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
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-xl bg-[#105238] border border-[#8ee01a]/50 text-[#8ee01a] flex items-center justify-center shrink-0">
                    <Video className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-extrabold text-white truncate leading-tight">
                      PalenqueGo · Quiénes Somos
                    </p>
                    <p className="text-[11px] text-[#8ee01a] font-bold truncate leading-tight">
                      {currentVideo.stepBadge} ({currentIndex + 1} de {SYSTEM_VIDEO_ITEMS.length})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={togglePlayPause}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center border border-white/15 cursor-pointer"
                    title={isPaused ? "Reproducir" : "Pausar"}
                  >
                    {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMute}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center border border-white/15 cursor-pointer"
                    title={isMuted ? "Activar sonido" : "Silenciar"}
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={requestNativeFullscreen}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center border border-white/15 cursor-pointer"
                    title="Pantalla completa"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Video 16:9 */}
            <div
              onClick={togglePlayPause}
              className="relative w-full aspect-video bg-black flex items-center justify-center cursor-pointer"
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
                onEnded={goNext}
                className="w-full h-full object-contain"
              />

              {isPaused && (
                <div className="pointer-events-none absolute inset-0 bg-black/30 flex items-center justify-center">
                  <span className="w-16 h-16 rounded-full bg-[#105238]/90 border-2 border-[#8ee01a] text-[#8ee01a] flex items-center justify-center shadow-xl">
                    <Play className="w-7 h-7 fill-current ml-0.5" />
                  </span>
                </div>
              )}

              {isMuted && (
                <button
                  type="button"
                  onClick={toggleMute}
                  className="absolute bottom-3 left-3 px-3 py-1.5 rounded-full bg-[#105238]/90 border border-[#8ee01a] text-[#8ee01a] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-lg cursor-pointer"
                >
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>Toca para activar audio</span>
                </button>
              )}
            </div>

            {/* Pie del reproductor con Compartir + Navegación */}
            <div className="px-4 sm:px-5 py-3.5 bg-[#092b1d] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-b-3xl">
              <div className="min-w-0 flex-1">
                <h1 className="text-sm sm:text-base font-black text-white leading-snug">
                  {currentVideo.title}
                </h1>
                <p className="text-xs text-white/75 mt-0.5 leading-relaxed">
                  {currentVideo.description}
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto shrink-0">
                <div className="flex items-center gap-1.5">
                  <PalenqueFloatingShareButton
                    title={`${currentVideo.stepBadge} · ${currentVideo.title}`}
                    shareUrl={currentShareUrl}
                    align="left"
                    variant="dark"
                    size="pill"
                    buttonClassName="h-8 px-2.5 sm:px-3.5 w-auto"
                  />
                  <button
                    type="button"
                    onClick={() => setShowQrModal(true)}
                    className="h-8 px-2.5 rounded-full bg-white/10 hover:bg-white/20 text-[#8ee01a] border border-white/15 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>QR</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={goPrev}
                    className="h-8 px-2.5 sm:px-3 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 text-white text-xs font-bold inline-flex items-center gap-0.5 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Ant.</span>
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    className="h-8 px-3 sm:px-3.5 rounded-full bg-[#8ee01a] hover:bg-[#9dec2a] text-[#105238] text-xs font-black inline-flex items-center gap-1 cursor-pointer shadow-md"
                  >
                    <span>
                      {currentIndex < SYSTEM_VIDEO_ITEMS.length - 1 ? (
                        <>
                          <span className="sm:hidden">Siguiente</span>
                          <span className="hidden sm:inline">Siguiente episodio</span>
                        </>
                      ) : (
                        "Volver al 1"
                      )}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Colección Completa de los 9 Videos para Explorar Libremente */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-[#105238]">
                SERIE COMPLETA · ACCESO PÚBLICO LIBRE
              </p>
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                Los 9 capítulos de quiénes somos y cómo funciona PalenqueGo
              </h2>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <PalenqueFloatingShareButton
                title="Quiénes Somos · Conoce el Ecosistema PalenqueGo (9 videos)"
                shareUrl={fullSeriesShareUrl}
                align="responsive"
                variant="light"
                size="pill"
                className="w-full sm:w-auto"
                buttonClassName="h-10 sm:h-9 w-full sm:w-auto"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SYSTEM_VIDEO_ITEMS.map((item, idx) => {
              const isPlaying = idx === currentIndex
              const isSeen = seenIds.includes(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectEpisode(idx)}
                  className={cn(
                    "rounded-2xl overflow-hidden bg-white border text-left transition-all flex flex-col cursor-pointer group",
                    isPlaying
                      ? "border-2 border-[#105238] ring-2 ring-[#8ee01a]/70 shadow-md"
                      : "border-slate-200/90 hover:border-[#105238]/50 shadow-2xs hover:-translate-y-0.5",
                  )}
                >
                  <div className="relative aspect-video w-full bg-[#072619] overflow-hidden">
                    <img
                      src={item.posterUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/35" />

                    <span
                      className={cn(
                        "absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1",
                        isPlaying
                          ? "bg-[#8ee01a] text-[#105238]"
                          : "bg-[#105238]/90 text-white",
                      )}
                    >
                      <Play className="w-2.5 h-2.5 fill-current" />
                      <span>{item.stepBadge}</span>
                    </span>

                    <span
                      className={cn(
                        "absolute top-2.5 right-2.5 h-5 px-2 rounded-full text-[10px] font-extrabold inline-flex items-center gap-0.5 border",
                        isSeen
                          ? "bg-[#eaf0e2]/95 text-[#105238] border-[#8ee01a]"
                          : "bg-black/60 text-white border-white/20",
                      )}
                    >
                      {isSeen && <Check className="w-2.5 h-2.5" />}
                      <span>{idx + 1}/9</span>
                    </span>

                    <div className="absolute inset-0 flex items-center justify-center">
                      <span
                        className={cn(
                          "w-11 h-11 rounded-full border-2 flex items-center justify-center shadow-lg transition-transform group-hover:scale-105",
                          isPlaying
                            ? "bg-[#8ee01a] border-white text-[#105238]"
                            : "bg-[#105238]/90 border-[#8ee01a] text-[#8ee01a]",
                        )}
                      >
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900 leading-snug line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold text-[#105238]">
                      <span>{isPlaying ? "Reproduciendo ahora" : "Ver este episodio"}</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* 3. Bloque de Invitación para Visitantes No Registrados */}
        {!isAuthenticated && (
          <section className="rounded-3xl bg-[#105238] text-white p-6 sm:p-8 border-2 border-[#8ee01a]/60 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-2xl">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#8ee01a] text-[#105238] text-[10px] font-black uppercase tracking-wider">
                Únete al Ecosistema PalenqueGo
              </span>
              <h3 className="text-lg sm:text-xl font-black leading-snug">
                ¿Listo para viajar en grupo, publicar tu negocio o ganar como Embajador?
              </h3>
              <p className="text-xs sm:text-sm text-[#eaf0e2]/90 leading-relaxed">
                Crea tu cuenta gratuita en segundos para reservar experiencias verificadas, armar Pools compartidos o generar ingresos recomendando comercios aliados.
              </p>
            </div>

            <button
              type="button"
              onClick={() => router.push("/")}
              className="h-11 px-6 rounded-full bg-[#8ee01a] hover:bg-[#9dec2a] text-[#105238] text-sm font-black inline-flex items-center gap-2 shrink-0 cursor-pointer shadow-md transition-transform active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              <span>Crear cuenta o entrar</span>
            </button>
          </section>
        )}
      </main>

      {showQrModal && (
        <PromoQRModal
          shareUrl={currentShareUrl}
          title={`${currentVideo.stepBadge} · ${currentVideo.title}`}
          subtitle="Acceso público a las 9 presentaciones de PalenqueGo"
          badgeLabel="Quiénes Somos · PalenqueGo"
          onClose={() => setShowQrModal(false)}
        />
      )}
    </div>
  )
}

export default function QuienesSomosPublicPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f4f6f3] flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-[#105238] border-t-[#8ee01a] animate-spin" />
          <p className="text-sm font-bold text-[#105238]">Cargando presentación Quiénes Somos...</p>
        </div>
      }
    >
      <QuienesSomosPublicContent />
    </Suspense>
  )
}
