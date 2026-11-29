"use client"

import React, { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import {
  ChevronLeft,
  ChevronRight,
  Share2,
  Download,
  Volume2,
  VolumeX,
  Store as StoreIcon,
  Users,
  Sparkles,
  Check,
  Copy,
  MessageCircle,
  Lock,
  UserPlus,
  LogIn,
  Compass,
  X,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useAppStore, API_BASE, getProxyImage } from "@/lib/store"
import {
  getMomentoMeta,
  getMomentoPoster,
  getYouTubeId,
  type MomentoGoItem,
} from "@/components/momentos-go-section"

interface MomentoPublicPageProps {
  params: Promise<{ id: string }>
}

function buildYouTubeEmbed(url: string): string | null {
  const id = getYouTubeId(url)
  return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1` : null
}

export default function MomentoPublicPage({ params }: MomentoPublicPageProps) {
  const router = useRouter()
  const resolvedParams = use(params)
  const momentoId = resolvedParams.id

  const isAuthenticated = useAppStore((s) => s.isAuthenticated)
  const accessToken = useAppStore((s) => s.accessToken)

  const [loading, setLoading] = useState(true)
  const [expiredOrMissing, setExpiredOrMissing] = useState(false)
  const [items, setItems] = useState<MomentoGoItem[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [muted, setMuted] = useState(false)
  const [showShareMenu, setShowShareMenu] = useState(false)
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [joiningPool, setJoiningPool] = useState(false)
  const [actionFeedback, setActionFeedback] = useState<string | null>(null)
  const [authPromptItem, setAuthPromptItem] = useState<MomentoGoItem | null>(null)

  useEffect(() => {
    let cancelled = false
    const loadMomento = async () => {
      setLoading(true)
      try {
        const res = await fetch(`${API_BASE}/stores/list/momentos/${momentoId}/`)
        if (!res.ok) {
          if (!cancelled) {
            setExpiredOrMissing(true)
            setLoading(false)
          }
          return
        }
        const data = await res.json()
        if (!cancelled && data?.momento) {
          const related = Array.isArray(data.related) ? data.related : []
          setItems([data.momento, ...related])
          setActiveIndex(0)
          setExpiredOrMissing(false)
        }
      } catch {
        if (!cancelled) setExpiredOrMissing(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    loadMomento()
    return () => {
      cancelled = true
    }
  }, [momentoId])

  const current = items[activeIndex] || null
  const shareUrl =
    current && typeof window !== "undefined"
      ? `${window.location.origin}/m/${current.id}`
      : `https://palenquegov6.netlify.app/m/${momentoId}`

  const handleCopyLink = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    }
  }

  const handleShareSocial = (network: "whatsapp" | "facebook" | "x" | "native") => {
    if (!current) return
    const text = `${current.titulo} — Mira este Momento Go en PalenqueGo`
    if (network === "native" && typeof navigator !== "undefined" && typeof (navigator as any).share === "function") {
      navigator.share({ title: current.titulo, text, url: shareUrl }).catch(() => {})
      setShowShareMenu(false)
      return
    }
    if (network === "whatsapp") {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`${text}\n${shareUrl}`)}`,
        "_blank",
        "noopener,noreferrer",
      )
    } else if (network === "facebook") {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
        "_blank",
        "noopener,noreferrer",
      )
    } else if (network === "x") {
      window.open(
        `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`,
        "_blank",
        "noopener,noreferrer",
      )
    }
    setShowShareMenu(false)
  }

  const handleDownloadWatermarked = () => {
    if (!current?.download_watermarked_url) return
    setDownloading(true)
    const link = document.createElement("a")
    link.href = current.download_watermarked_url
    link.target = "_blank"
    link.rel = "noopener noreferrer"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setTimeout(() => setDownloading(false), 2200)
  }

  const goToAuth = (mode: "register" | "login", item: MomentoGoItem) => {
    if (typeof window !== "undefined") {
      const targetAfterAuth = item.servicio
        ? `/s/${item.servicio}`
        : item.tienda
          ? `/b/${item.tienda}`
          : `/m/${item.id}`
      sessionStorage.setItem("palenque_post_auth_redirect", targetAfterAuth)
    }
    router.push(`/?auth=${mode}`)
  }

  const handlePrimaryAction = async (item: MomentoGoItem) => {
    const token =
      accessToken || (typeof window !== "undefined" ? localStorage.getItem("access_token") : null)

    // Si es visitante público sin cuenta iniciada y pulsa Reservar / Unirme / Desafío -> exigir registro/login
    if (!isAuthenticated && !token) {
      setAuthPromptItem(item)
      return
    }

    if (item.modalidad === "POOL" || item.modalidad === "DESAFIO") {
      if (item.pool && token) {
        setJoiningPool(true)
        try {
          const res = await fetch(`${API_BASE}/pools/${item.pool}/join/`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          })
          const d = await res.json().catch(() => ({}))
          if (res.ok) {
            setActionFeedback(
              d.message || "Te uniste al Pool con éxito. Redirigiendo a Mis Viajes...",
            )
            setTimeout(() => router.push("/?tab=pool"), 1400)
            return
          }
          if (d.error) {
            setActionFeedback(d.error)
            return
          }
        } catch {
          // fallback a servicio abajo
        } finally {
          setJoiningPool(false)
        }
      }
    }

    if (item.servicio) {
      router.push(`/s/${item.servicio}`)
      return
    }
    if (item.tienda) {
      router.push(`/b/${item.tienda}`)
      return
    }
    router.push("/")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#072619] flex flex-col items-center justify-center gap-3 text-white">
        <Loader2 className="w-8 h-8 text-[#8ee01a] animate-spin" />
        <p className="text-xs font-bold text-white/80">Cargando Momento Go...</p>
      </div>
    )
  }

  if (expiredOrMissing || !current) {
    return (
      <div className="min-h-screen bg-[#f5f6f8] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 max-w-md w-full shadow-lg space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#eaf0e2] text-[#105238] flex items-center justify-center mx-auto">
            <Compass className="w-7 h-7" />
          </div>
          <h1 className="text-lg font-black text-slate-900">
            Este Momento Go ya cumplió sus 24 horas
          </h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Los Momentos Go duran 24 horas para mostrarte siempre experiencias frescas en tiempo real. Explora las ofertas, pools y destinos activos hoy en PalenqueGo.
          </p>
          <Button
            onClick={() => router.push("/")}
            className="w-full h-11 rounded-2xl bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] font-black text-xs cursor-pointer"
          >
            Explorar PalenqueGo
          </Button>
        </div>
      </div>
    )
  }

  const meta = getMomentoMeta(current.modalidad)
  const MetaIcon = meta.icon
  const ytEmbed = buildYouTubeEmbed(current.media_cloudinary_url)
  const poster = getMomentoPoster(current)

  return (
    <div className="min-h-screen bg-[#0b1511] text-white flex flex-col">
      {/* Barra superior pública con marca PalenqueGo */}
      <header className="px-4 sm:px-6 py-3.5 border-b border-white/10 bg-[#072619]/90 backdrop-blur-md flex items-center justify-between gap-3 sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
            aria-label="Ir al inicio"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex items-center gap-2 cursor-pointer"
          >
            <img
              src="/logo-white.png"
              alt="PalenqueGo"
              className="w-7 h-7 object-contain"
            />
            <span className="text-base font-black tracking-tight text-white">
              Palenque<span className="text-[#8ee01a]">Go</span>
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {!isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={() => goToAuth("login", current)}
                className="h-8 px-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => goToAuth("register", current)}
                className="h-8 px-3.5 rounded-full bg-[#8ee01a] hover:bg-[#9dec2a] text-[#105238] text-xs font-black transition-colors cursor-pointer"
              >
                Registrarse
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => router.push("/")}
              className="h-8 px-3.5 rounded-full bg-[#105238] border border-[#8ee01a]/50 text-[#8ee01a] text-xs font-black cursor-pointer"
            >
              Abrir App
            </button>
          )}
        </div>
      </header>

      {/* Escenario central público */}
      <main className="flex-1 flex items-center justify-center p-3 sm:p-6">
        <div className="w-full max-w-5xl bg-[#131b17] border border-white/10 rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12">
          {/* Columna de Video / Foto */}
          <div className="lg:col-span-7 relative bg-black flex items-center justify-center min-h-[300px] sm:min-h-[440px] lg:h-[76vh] lg:max-h-[640px]">
            {ytEmbed ? (
              <iframe
                key={current.media_cloudinary_url}
                src={ytEmbed}
                title={current.titulo}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="w-full aspect-video border-0"
              />
            ) : current.es_video ? (
              <video
                key={current.media_cloudinary_url}
                src={
                  current.media_cloudinary_url.includes("/video/upload/")
                    ? current.media_cloudinary_url.replace(
                        "/video/upload/",
                        "/video/upload/vc_h264,q_auto/",
                      )
                    : current.media_cloudinary_url
                }
                poster={poster}
                controls
                autoPlay
                playsInline
                muted={muted}
                className="w-full h-full max-h-[76vh] object-contain"
              />
            ) : (
              <img
                src={getProxyImage(current.media_cloudinary_url)}
                alt={current.titulo}
                className="w-full h-full max-h-[76vh] object-contain"
              />
            )}

            {!ytEmbed && (
              <div className="absolute top-3.5 left-3.5 flex items-center gap-2 pointer-events-none">
                <span
                  className={cn(
                    "px-2.5 py-1 rounded-full text-[11px] font-black inline-flex items-center gap-1",
                    meta.badgeClass,
                  )}
                >
                  <MetaIcon className="w-3 h-3" />
                  {meta.badge}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-black/60 text-white text-[11px] font-bold">
                  Activo 24h
                </span>
              </div>
            )}

            {!ytEmbed && current.es_video && (
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center border border-white/15 cursor-pointer"
                aria-label={muted ? "Activar sonido" : "Silenciar"}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            )}
          </div>

          {/* Columna Derecha: Detalles, Compartir, Descarga con Marca y CTA */}
          <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-5 bg-[#16201b]">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  {current.tienda && current.tienda_nombre ? (
                    <button
                      type="button"
                      onClick={() => router.push(`/b/${current.tienda}`)}
                      className="text-xs font-extrabold text-[#8ee01a] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <StoreIcon className="w-3.5 h-3.5" />
                      <span>{current.tienda_nombre}</span>
                    </button>
                  ) : (
                    <span className="text-xs font-extrabold text-[#8ee01a]">
                      @{current.autor_nombre}
                    </span>
                  )}
                  <h1 className="text-lg sm:text-xl font-black text-white mt-1 leading-snug">
                    {current.titulo}
                  </h1>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-white/10 text-white/80 text-[11px] font-bold shrink-0">
                  {activeIndex + 1}/{items.length}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                <p className="text-[10px] font-black uppercase tracking-wider text-white/55">
                  Descripción del Momento Go
                </p>
                <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                  {current.descripcion ||
                    "Descubre esta experiencia real compartida en la comunidad PalenqueGo."}
                </p>
              </div>

              {/* Información de Pool o Tarifa /p */}
              {(current.pool_detalle || current.precio_promo || current.servicio_precio) && (
                <div className="p-4 rounded-2xl bg-[#105238]/40 border border-[#8ee01a]/30 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-white/70 font-semibold">
                      {current.pool_detalle ? "Viaje grupal activo" : "Tarifa especial"}
                    </p>
                    <p className="text-xl font-black text-[#8ee01a]">
                      $
                      {Number(
                        current.precio_promo ||
                          current.pool_detalle?.precio_persona ||
                          current.servicio_precio ||
                          0,
                      ).toFixed(2)}{" "}
                      <span className="text-xs text-white/75 font-semibold">/p</span>
                    </p>
                  </div>

                  {current.pool_detalle && (
                    <span className="px-3 py-1.5 rounded-xl bg-black/35 text-xs font-extrabold text-white inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#8ee01a]" />
                      {current.pool_detalle.miembros_count}/{current.pool_detalle.meta_personas}{" "}
                      viajeros
                    </span>
                  )}
                </div>
              )}

              {actionFeedback && (
                <div className="p-3 rounded-xl bg-[#eaf0e2] text-[#105238] text-xs font-extrabold">
                  {actionFeedback}
                </div>
              )}

              {/* Barra de Compartir en Redes y Descargar Video con Marca de Agua */}
              <div className="space-y-2 pt-1">
                <div className="flex flex-wrap gap-2">
                  <div className="relative flex-1 min-w-[140px]">
                    <button
                      type="button"
                      onClick={() => setShowShareMenu((v) => !v)}
                      className="w-full h-10 px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5 text-[#8ee01a]" />
                      <span>Compartir en redes</span>
                    </button>

                    {showShareMenu && (
                      <div className="absolute left-0 right-0 bottom-12 z-30 bg-[#0d281c] border border-[#8ee01a]/35 rounded-2xl p-2 shadow-2xl space-y-1">
                        <button
                          type="button"
                          onClick={() => handleShareSocial("whatsapp")}
                          className="w-full px-3 py-2 rounded-xl hover:bg-white/10 text-left text-xs font-bold text-white flex items-center gap-2 cursor-pointer"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-[#8ee01a]" />
                          <span>WhatsApp</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShareSocial("facebook")}
                          className="w-full px-3 py-2 rounded-xl hover:bg-white/10 text-left text-xs font-bold text-white flex items-center gap-2 cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5 text-[#8ee01a]" />
                          <span>Facebook</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShareSocial("x")}
                          className="w-full px-3 py-2 rounded-xl hover:bg-white/10 text-left text-xs font-bold text-white flex items-center gap-2 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#8ee01a]" />
                          <span>X (Twitter)</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleCopyLink}
                          className="w-full px-3 py-2 rounded-xl hover:bg-white/10 text-left text-xs font-bold text-white flex items-center gap-2 cursor-pointer"
                        >
                          {copied ? (
                            <Check className="w-3.5 h-3.5 text-[#8ee01a]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-[#8ee01a]" />
                          )}
                          <span>{copied ? "Enlace copiado" : "Copiar enlace público"}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {current.download_watermarked_url && (
                    <button
                      type="button"
                      onClick={handleDownloadWatermarked}
                      disabled={downloading}
                      title="Descarga el video con el logo oficial de PalenqueGo y el @usuario"
                      className="flex-1 min-w-[165px] h-10 px-3.5 rounded-xl bg-[#eaf0e2] hover:bg-white text-[#105238] text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    >
                      <Download className="w-3.5 h-3.5 shrink-0" />
                      <span>{downloading ? "Preparando MP4..." : "Descargar con marca"}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Botón Principal de Reserva / Pool + Navegación entre Momentos */}
            <div className="space-y-3 pt-3 border-t border-white/10">
              {current.modalidad !== "HISTORIA" ? (
                <Button
                  type="button"
                  disabled={joiningPool}
                  onClick={() => handlePrimaryAction(current)}
                  className="w-full h-12 rounded-2xl bg-[#8ee01a] hover:bg-[#9dec2a] text-[#105238] font-black text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  {!isAuthenticated && <Lock className="w-4 h-4" />}
                  <span>
                    {joiningPool
                      ? "Procesando..."
                      : !isAuthenticated
                        ? `${meta.cta} (Regístrate gratis)`
                        : meta.cta}
                  </span>
                </Button>
              ) : current.servicio || current.tienda ? (
                <Button
                  type="button"
                  onClick={() => handlePrimaryAction(current)}
                  className="w-full h-12 rounded-2xl bg-[#8ee01a] hover:bg-[#9dec2a] text-[#105238] font-black text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <span>Reservar o ver comercio</span>
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={() => router.push("/")}
                  className="w-full h-11 rounded-2xl bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] border border-[#8ee01a]/40 font-black text-xs cursor-pointer"
                >
                  Descubrir más experiencias en PalenqueGo
                </Button>
              )}

              {items.length > 1 && (
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={activeIndex === 0}
                    onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                    className="h-9 px-3.5 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-35 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Momento anterior</span>
                  </button>
                  <button
                    type="button"
                    disabled={activeIndex >= items.length - 1}
                    onClick={() => setActiveIndex((i) => Math.min(items.length - 1, i + 1))}
                    className="h-9 px-3.5 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-35 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>Siguiente Momento</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Modal de Registro / Inicio de Sesión cuando un visitante público intenta Reservar o Unirse */}
      {authPromptItem && (
        <div
          onClick={() => setAuthPromptItem(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-slate-900 w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-200 relative space-y-4"
          >
            <button
              type="button"
              onClick={() => setAuthPromptItem(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-[#105238] text-[#8ee01a] flex items-center justify-center">
              <UserPlus className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-black text-slate-900 leading-snug">
                Regístrate gratis para reservar esta experiencia
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Puedes ver y compartir todos los Momentos Go libremente. Para reservar cupos, unirte a un Pool grupal o recibir tu Voucher QR oficial, crea tu cuenta en segundos.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#eaf0e2] border border-[#91c44a]/40">
              <p className="text-xs font-extrabold text-[#105238] truncate">
                {authPromptItem.titulo}
              </p>
              <p className="text-[11px] text-[#105238]/80 truncate mt-0.5">
                {authPromptItem.tienda_nombre || authPromptItem.autor_nombre}
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <Button
                type="button"
                onClick={() => goToAuth("register", authPromptItem)}
                className="w-full h-11 rounded-2xl bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Crear cuenta gratis y continuar</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => goToAuth("login", authPromptItem)}
                className="w-full h-11 rounded-2xl border-slate-300 text-slate-800 hover:bg-slate-100 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Ya tengo cuenta · Iniciar sesión</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
