"use client"

import React, { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { UserPlus, LogIn, Compass, X, Loader2, Play, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAppStore, API_BASE } from "@/lib/store"
import {
  MomentosGoViewerModal,
  type MomentoGoItem,
} from "@/components/momentos-go-section"

interface MomentoPublicPageProps {
  params: Promise<{ id: string }>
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
  const [otherMomentos, setOtherMomentos] = useState<MomentoGoItem[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [actionFeedback, setActionFeedback] = useState<string | null>(null)
  const [authPromptItem, setAuthPromptItem] = useState<MomentoGoItem | null>(null)

  useEffect(() => {
    let cancelled = false
    const loadOtherActiveMomentos = async () => {
      try {
        const listRes = await fetch(`${API_BASE}/stores/list/momentos/`, { cache: "no-store" })
        if (!listRes.ok) return
        const listData = await listRes.json()
        const activeList: MomentoGoItem[] = Array.isArray(listData)
          ? listData
          : Array.isArray(listData?.momentos)
            ? listData.momentos
            : Array.isArray(listData?.results)
              ? listData.results
              : []
        if (!cancelled) setOtherMomentos(activeList)
      } catch {
        // Ignorar si falla la carga de sugerencias
      }
    }

    const loadMomento = async () => {
      setLoading(true)
      try {
        const res = await fetch(`${API_BASE}/stores/list/momentos/${momentoId}/`)
        if (!res.ok) {
          await loadOtherActiveMomentos()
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
        await loadOtherActiveMomentos()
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

  const handleExecuteAction = async (item: MomentoGoItem) => {
    const token =
      accessToken || (typeof window !== "undefined" ? localStorage.getItem("access_token") : null)

    // Visitante público sin sesión: puede ver todo el Momento libremente, pero para reservar/unirse debe registrarse
    if (!isAuthenticated && !token) {
      setAuthPromptItem(item)
      return
    }

    if (item.modalidad === "POOL" || item.modalidad === "DESAFIO") {
      if (item.pool && token) {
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
            setTimeout(() => setActionFeedback(null), 3500)
            return
          }
        } catch {
          // fallback al servicio vinculado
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

  const handleMarkViewed = (id: number) => {
    fetch(`${API_BASE}/stores/list/momentos/${id}/view/`, {
      method: "POST",
    }).catch(() => {})
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-3 text-white">
        <Loader2 className="w-8 h-8 text-[#8ee01a] animate-spin" />
        <p className="text-xs font-bold text-white/80">Cargando Momento Go...</p>
      </div>
    )
  }

  if (expiredOrMissing || !current) {
    const hasOthers = otherMomentos.length > 0
    const openOtherMomento = (idx: number) => {
      setItems(otherMomentos)
      setActiveIndex(idx)
      setExpiredOrMissing(false)
    }

    return (
      <div className="min-h-screen bg-[#f5f6f8] flex flex-col items-center justify-center p-5 text-center">
        <div className={`bg-white border border-slate-200 rounded-3xl p-7 ${hasOthers ? "max-w-lg" : "max-w-md"} w-full shadow-lg space-y-4`}>
          <div className="w-14 h-14 rounded-2xl bg-[#eaf0e2] text-[#105238] flex items-center justify-center mx-auto">
            {hasOthers ? <Sparkles className="w-7 h-7" /> : <Compass className="w-7 h-7" />}
          </div>

          {hasOthers && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eaf0e2] border border-[#aeb6a1]/60 text-[#105238] text-[11px] font-extrabold">
              <span className="w-2 h-2 rounded-full bg-[#8ee01a] animate-pulse" />
              {otherMomentos.length === 1
                ? "1 Momento Go activo ahora"
                : `${otherMomentos.length} Momentos Go activos ahora`}
            </div>
          )}

          <h1 className="text-lg font-black text-slate-900">
            Este Momento Go ya cumplió sus 24 horas
          </h1>

          <p className="text-xs text-slate-600 leading-relaxed">
            {hasOthers
              ? "¡Pero todavía hay experiencias frescas en vivo! Toca cualquiera de estos Momentos Go para explorarlos ahora mismo:"
              : "Los Momentos Go duran 24 horas para mostrarte siempre experiencias frescas en tiempo real. Explora las ofertas, pools y destinos activos hoy en PalenqueGo."}
          </p>

          {hasOthers && (
            <div className="flex gap-3 overflow-x-auto pb-2 pt-1 snap-x scrollbar-hide justify-start sm:justify-center">
              {otherMomentos.slice(0, 6).map((m, idx) => {
                const thumb = m.thumbnail_cloudinary_url || m.media_cloudinary_url
                const isVideo = Boolean(m.es_video && !m.thumbnail_cloudinary_url)
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => openOtherMomento(idx)}
                    className="group relative w-28 h-40 rounded-2xl overflow-hidden shrink-0 snap-start border-2 border-[#105238]/20 hover:border-[#8ee01a] shadow-md transition-all hover:scale-[1.03] active:scale-95 bg-[#105238] text-left cursor-pointer"
                  >
                    {thumb && !isVideo ? (
                      <img
                        src={thumb}
                        alt={m.titulo || m.tienda_nombre || "Momento Go"}
                        className="w-full h-full object-cover"
                      />
                    ) : thumb && isVideo ? (
                      <video
                        src={thumb}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#105238]" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#105238]/85 text-[#8ee01a] flex items-center justify-center shadow">
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </div>
                    <div className="absolute bottom-2 left-2 right-2">
                      <p className="text-[10px] font-extrabold text-[#8ee01a] truncate">
                        {m.tienda_nombre || "PalenqueGo"}
                      </p>
                      <p className="text-[11px] font-bold text-white line-clamp-2 leading-tight">
                        {m.titulo || m.servicio_nombre || "Ver Momento"}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          <div className="space-y-2 pt-1">
            {hasOthers && (
              <Button
                onClick={() => openOtherMomento(0)}
                className="w-full h-11 rounded-2xl bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] font-black text-xs cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 mr-1.5 fill-current" />
                {otherMomentos.length === 1
                  ? "Ver Momento Go activo"
                  : `Ver los ${otherMomentos.length} Momentos Go activos`}
              </Button>
            )}
            <Button
              onClick={() => router.push("/")}
              variant={hasOthers ? "outline" : "default"}
              className={
                hasOthers
                  ? "w-full h-10 rounded-2xl border-[#aeb6a1] text-[#105238] hover:bg-[#eaf0e2] font-bold text-xs cursor-pointer"
                  : "w-full h-11 rounded-2xl bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] font-black text-xs cursor-pointer"
              }
            >
              Explorar PalenqueGo
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Visor Exacto 1:1 de Momentos Go (idéntico en móvil 100dvh y escritorio) */}
      <MomentosGoViewerModal
        momentos={items}
        activeIndex={activeIndex}
        onChangeIndex={(idx) => setActiveIndex(idx)}
        onClose={() => router.push("/")}
        onExecuteAction={handleExecuteAction}
        onOpenBusiness={(storeId) => router.push(`/b/${storeId}`)}
        onMarkViewed={handleMarkViewed}
        onDeleted={() => router.push("/")}
      />

      {/* Aviso flotante de acción (por encima del visor z-[99999]) */}
      {actionFeedback && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[100020] px-4 py-2.5 rounded-full bg-[#105238] border border-[#8ee01a] text-[#8ee01a] text-xs font-black shadow-2xl">
          {actionFeedback}
        </div>
      )}

      {/* Modal de Registro / Inicio de Sesión cuando un visitante público intenta Reservar o Unirse */}
      {authPromptItem && (
        <div
          onClick={() => setAuthPromptItem(null)}
          className="fixed inset-0 z-[100030] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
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
