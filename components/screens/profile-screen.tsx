"use client"
import { generateVoucherPdf } from "@/lib/voucher-pdf"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  Download,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Receipt,
  Settings,
  LogOut,
  ChevronRight,
  Bell,
  Shield,
  HelpCircle,
  Heart,
  LinkIcon,
  Ticket,
  QrCode,
  MessageCircle,
  X,
  CheckCircle2,
  Clock,
  Truck,
  Store,
  Palmtree,
  Users,
  Car,
  Building2,
  Sparkles,
  Check,
  Menu,
  ArrowRight,
} from "lucide-react"
import QRCode from "react-qr-code"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { useAppStore, API_BASE, getProxyImage, type Booking } from "@/lib/store"
import { cn } from "@/lib/utils"
import { QuienesSomosProfileReelSection } from "@/components/palenque-system-video-reels"

interface ProfileScreenProps {
  onNavigateToBilling: () => void
  onNavigateToSettings?: (tab: string) => void
}

export function ProfileScreen({ onNavigateToBilling, onNavigateToSettings }: ProfileScreenProps) {
  const router = useRouter()
  const { toast } = useToast()
  const { currentUser, logout, bookings, pools, userFavorites, recommendations, payServiceWompi, accessToken, userIntentions, setUserIntentions, setMobileMenuOpen, businesses, fetchBusinesses, fetchMyBookings } = useAppStore()
  const [myStores, setMyStores] = useState<Array<{
    id: number
    nombre_comercial: string
    logo?: string
    eslogan?: string
    rol?: string
    services_count?: number
    stories_count?: number
  }>>([])
  const [selectedQrBooking, setSelectedQrBooking] = useState<Booking | null>(null)
  const [payingWompiId, setPayingWompiId] = useState<number | null>(null)
  const [showPromoterModal, setShowPromoterModal] = useState(false)
  const [promoterCategory, setPromoterCategory] = useState<"PROMOTOR" | "ALIADO_B2B">("PROMOTOR")
  const [selectedStoreId, setSelectedStoreId] = useState<string>("")
  const [promoterPhone, setPromoterPhone] = useState(currentUser?.telefono || "")
  const [promoterMessage, setPromoterMessage] = useState("")
  const [submittingPromoter, setSubmittingPromoter] = useState(false)
  const [promoterSuccess, setPromoterSuccess] = useState<string | null>(null)
  const [promoterError, setPromoterError] = useState<string | null>(null)

  useEffect(() => {
    if (!businesses || businesses.length === 0) {
      fetchBusinesses()
    }
  }, [businesses, fetchBusinesses])

  useEffect(() => {
    fetchMyBookings?.()
    // Auto-actualizar cada 4s si el usuario tiene reservas pendientes (ej. recién pagó en Wompi o pestaña paralela)
    const timer = setInterval(() => {
      fetchMyBookings?.()
    }, 4000)
    return () => clearInterval(timer)
  }, [fetchMyBookings])

  useEffect(() => {
    if (currentUser?.tipo === "CHOFER") {
      setMyStores([])
      return
    }
    const token = accessToken || (typeof window !== "undefined" ? localStorage.getItem("access_token") : null)
    if (!token) return
    let active = true
    fetch(`${API_BASE}/stores/list/my-stores/`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.stores)) {
          setMyStores(data.stores)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [accessToken, currentUser?.tipo])

  const [showDriverLeaveModal, setShowDriverLeaveModal] = useState(false)
  const [driverLeaveReason, setDriverLeaveReason] = useState("Ya no cuento con vehículo")
  const [driverLeaveDetail, setDriverLeaveDetail] = useState("")
  const [submittingDriverLeave, setSubmittingDriverLeave] = useState(false)
  const [driverLeaveSuccess, setDriverLeaveSuccess] = useState<string | null>(null)
  const [driverLeaveError, setDriverLeaveError] = useState<string | null>(null)

  const handleSubmitDriverLeave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!driverLeaveReason.trim()) {
      setDriverLeaveError("Selecciona un motivo para continuar.")
      return
    }
    setSubmittingDriverLeave(true)
    setDriverLeaveError(null)
    try {
      const token = accessToken || (typeof window !== "undefined" ? localStorage.getItem("access_token") : null)
      const res = await fetch(`${API_BASE}/transport/solicitar-baja-chofer/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          motivo: driverLeaveReason.trim(),
          detalle: driverLeaveDetail.trim(),
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setDriverLeaveSuccess(
          data.message || "Tu solicitud de baja fue enviada a la empresa. Te notificaremos apenas la procesen."
        )
        if (data.unlinked_immediately) {
          useAppStore.getState().fetchCurrentUser()
        }
      } else {
        setDriverLeaveError(data.error || data.detail || "No se pudo enviar la solicitud.")
      }
    } catch {
      setDriverLeaveError("Error de conexión al enviar la solicitud.")
    } finally {
      setSubmittingDriverLeave(false)
    }
  }

  const isChoferUser = Boolean(
    currentUser?.tipo === "CHOFER" || 
    currentUser?.es_chofer || 
    (currentUser as any)?.is_chofer
  )
  const isAliadoUser = !isChoferUser && Boolean(
    (currentUser?.tipo === "ALIADO" || 
    currentUser?.es_aliado || 
    (currentUser as any)?.is_aliado) &&
    currentUser?.plan
  )
  const isChoferApproved = currentUser?.kyc_status === "APPROVED"
  const isBusinessActive = !isChoferUser && Boolean(userIntentions?.isBusinessOwner || isAliadoUser)
  const isDriverActive = !isAliadoUser && Boolean(userIntentions?.wantsToDrive || isChoferUser)

  useEffect(() => {
    if (isAliadoUser && !userIntentions?.isBusinessOwner) {
      setUserIntentions({ isBusinessOwner: true })
    }
    if (isChoferUser && !userIntentions?.wantsToDrive) {
      setUserIntentions({ wantsToDrive: true })
    }
    if (isChoferUser && userIntentions?.isBusinessOwner) {
      setUserIntentions({ isBusinessOwner: false })
    }
    if (isAliadoUser && userIntentions?.wantsToDrive) {
      setUserIntentions({ wantsToDrive: false })
    }
  }, [isAliadoUser, isChoferUser, userIntentions?.isBusinessOwner, userIntentions?.wantsToDrive, setUserIntentions])

  const handleApplyPromoter = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!promoterPhone.trim()) {
      setPromoterError("Por favor ingresa un número de teléfono o WhatsApp.")
      return
    }

    setSubmittingPromoter(true)
    setPromoterError(null)

    try {
      const token = accessToken || localStorage.getItem("access_token")
      const response = await fetch("/api-proxy/marketing/solicitar-promotor/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          tienda_id: selectedStoreId ? Number(selectedStoreId) : null,
          telefono_whatsapp: promoterPhone.trim(),
          mensaje: promoterMessage.trim(),
          categoria: promoterCategory,
          es_lider_pool: Boolean(userIntentions?.wantsToLeadPools),
        }),
      })

      const data = await response.json()
      if (response.ok) {
        setPromoterSuccess(
          data.message ||
            "¡Tu postulación ha sido enviada con éxito! El aliado comercial de la tienda se contactará contigo directamente por WhatsApp para coordinar tus enlaces y beneficios."
        )
      } else {
        setPromoterError(data.error || data.detail || "Ocurrió un error al enviar tu solicitud. Intenta nuevamente.")
      }
    } catch (err: any) {
      setPromoterError("No se pudo conectar con el servidor. Verifica tu conexión a internet.")
    } finally {
      setSubmittingPromoter(false)
    }
  }

  // Filtrar reservas que pertenecen estrictamente al usuario actual autenticado
  const userBookings = bookings.filter((b) => {
    if (!currentUser?.id && !currentUser?.email) return false
    if (b.userId && currentUser.id && String(b.userId) === String(currentUser.id)) return true
    if (b.userEmail && currentUser.email && b.userEmail.toLowerCase() === currentUser.email.toLowerCase()) return true
    return false
  })

  const totalSpent = userBookings.reduce((acc, b) => acc + b.totalPrice, 0)
  const poolsJoined = pools.filter((p) => (p.members ?? []).some((m) => m.name === currentUser.name)).length

  // Sort bookings so PENDIENTE appears first
  const sortedBookings = [...userBookings].sort((a, b) => {
    if (a.status === "PENDIENTE" && b.status !== "PENDIENTE") return -1
    if (a.status !== "PENDIENTE" && b.status === "PENDIENTE") return 1
    return b.id - a.id
  })

  const handlePayWompi = async (booking: Booking) => {
    setPayingWompiId(booking.id)
    const url = await payServiceWompi(booking.service.id, booking.totalPrice, booking.qrCode)
    setPayingWompiId(null)
    if (url) {
      window.location.href = url
    } else {
      toast({
        title: "Aviso de Pago",
        description: "No se pudo iniciar la pasarela Wompi en este momento. Puedes coordinar directamente por WhatsApp con el aliado.",
        variant: "destructive",
      })
    }
  }

  const formatWhatsappLink = (booking: Booking) => {
    const phone = booking.service?.socialLinks?.whatsapp || "50370000000"
    const clean = phone.replace(/[^0-9]/g, "")
    const msg = encodeURIComponent(
      `¡Hola! Quisiera coordinar o enviar comprobante de pago para mi reserva #${booking.qrCode} de "${booking.service?.name}" (${booking.date}, ${booking.guests} personas). Total: $${booking.totalPrice}`
    )
    return `https://wa.me/${clean}?text=${msg}`
  }

  const menuItems = [
    {
      icon: Heart,
      label: "Mis Favoritos",
      description: `Gestión de viajes (${userFavorites.length})`,
      action: () => onNavigateToSettings?.("favoritos"),
      tabId: "favoritos",
    },
    {
      icon: LinkIcon,
      label: "Mis Recomendaciones",
      description: `Enlaces de servicios (${recommendations.length})`,
      action: () => onNavigateToSettings?.("recomendaciones"),
      tabId: "recomendaciones",
    },
    {
      icon: Receipt,
      label: "Mis Facturas",
      description: "Historial de gastos y descargas",
      action: onNavigateToBilling,
      tabId: "billing",
    },
    {
      icon: CreditCard,
      label: "Métodos de Pago",
      description: "Tarjetas y billeteras",
      action: () => onNavigateToSettings?.("pagos-extended"),
      tabId: "pagos-extended",
    },
    {
      icon: Shield,
      label: "Privacidad y Seguridad",
      description: "Contraseñas y datos",
      action: () => onNavigateToSettings?.("privacidad-extended"),
      tabId: "privacidad-extended",
    },
    {
      icon: HelpCircle,
      label: "Ayuda y Soporte",
      description: "FAQ y contacto",
      action: () => onNavigateToSettings?.("soporte-extended"),
      tabId: "soporte-extended",
    },
  ]

  return (
    <div className="flex flex-col min-h-full w-full overflow-x-hidden items-center">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary to-primary/80 px-4 pt-12 pb-8 w-full">
        <div className="max-w-3xl mx-auto w-full">
          <div className="flex items-center gap-3 mb-6">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-white flex items-center justify-center transition-all shrink-0 border border-white/10"
              title="Abrir menú"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-2xl font-bold text-primary-foreground">Mi Perfil</h1>
          </div>

          {/* User Card */}
          <div className="bg-card rounded-2xl p-4 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden">
                {currentUser.avatar?.startsWith('http') ? (
                  <img src={currentUser.avatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xl font-bold text-primary">{currentUser.avatar || "U"}</span>
                )}
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-foreground">{currentUser.name}</h2>
                <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                  {isAliadoUser && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                      <Building2 className="w-3 h-3" />
                      <span>Aliado Comercial{currentUser.plan ? ` • ${currentUser.plan}` : ''}</span>
                    </span>
                  )}
                  {isChoferUser && (
                    <span className={cn(
                      "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border",
                      isChoferApproved
                        ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800"
                        : "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-300 dark:border-blue-800"
                    )}>
                      <Car className="w-3 h-3" />
                      <span>{isChoferApproved ? "Conductor Oficial" : "Chofer en Revisión"}</span>
                    </span>
                  )}
                  {userIntentions?.isTraveler && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      <Palmtree className="w-3 h-3" />
                      <span>Viajero</span>
                    </span>
                  )}
                  {currentUser.is_ambassador && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                      <Sparkles className="w-3 h-3" />
                      <span>Embajador Oficial</span>
                    </span>
                  )}
                  {userIntentions?.wantsToLeadPools && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-300 dark:border-blue-800">
                      <Users className="w-3 h-3" />
                      <span>Líder de Pool</span>
                    </span>
                  )}
                </div>
                {currentUser.tipo === "CHOFER" && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      currentUser.kyc_status === 'APPROVED' ? "bg-emerald-500" :
                      currentUser.kyc_status === 'PENDING' ? "bg-blue-500 animate-pulse" : "bg-red-500"
                    )} />
                    <span className={cn(
                      "text-xs font-bold",
                      currentUser.kyc_status === 'APPROVED' ? "text-emerald-600" :
                      currentUser.kyc_status === 'PENDING' ? "text-blue-600 dark:text-blue-400" : "text-red-500"
                    )}>
                      {currentUser.kyc_status === 'APPROVED' ? 'Verificado' :
                       currentUser.kyc_status === 'PENDING' ? 'En Revisión' : 'No Verificado'}
                    </span>
                  </div>
                )}
              </div>
              <Button variant="outline" size="sm" className="bg-transparent">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Banner de Modo Conductor */}
          {currentUser.tipo === "CHOFER" && (
            <div className={cn(
              "mt-4 bg-card rounded-2xl p-4 md:p-5 border-2 shadow-lg transition-all",
              currentUser.kyc_status === 'APPROVED' ? "border-emerald-500/40" :
              currentUser.kyc_status === 'PENDING' ? "border-blue-500/50" : "border-amber-500/40"
            )}>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                    currentUser.kyc_status === 'APPROVED' ? "bg-[#105238] text-white" :
                    currentUser.kyc_status === 'PENDING' ? "bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300" : "bg-amber-100 text-amber-700"
                  )}>
                    <Truck className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-foreground text-sm md:text-base">Panel de Conductor Oficial</h3>
                      <span className={cn(
                        "text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider",
                        currentUser.kyc_status === 'APPROVED' ? "bg-emerald-100 text-emerald-800" :
                        currentUser.kyc_status === 'PENDING' ? "bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-300" : "bg-red-100 text-red-800"
                      )}>
                        {currentUser.kyc_status === 'APPROVED' ? 'Aprobado' :
                         currentUser.kyc_status === 'PENDING' ? 'En Revisión' : 'KYC Requerido'}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {currentUser.kyc_status === 'APPROVED' 
                        ? "Tu cuenta está aprobada. Ingresa a tu panel de conductor para operar tu vehículo asignado y activar el GPS."
                        : currentUser.kyc_status === 'PENDING'
                        ? "Tus documentos han sido recibidos con éxito y están en proceso de validación por tu empresa de transporte o aliado."
                        : "Para comenzar a conducir y recibir rutas, debes completar la verificación de tus documentos (Licencia y Cédula)."}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto shrink-0">
                  <Button
                    onClick={() => onNavigateToSettings?.("conductor")}
                    className={cn(
                      "w-full sm:w-auto font-bold px-5 py-2.5 rounded-xl text-white shadow-sm shrink-0 text-xs md:text-sm",
                      currentUser.kyc_status === 'APPROVED' ? "bg-[#105238] hover:bg-[#0c3e2b]" :
                      currentUser.kyc_status === 'PENDING' ? "bg-blue-600 hover:bg-blue-700" : "bg-amber-600 hover:bg-amber-700"
                    )}
                  >
                    {currentUser.kyc_status === 'APPROVED' ? "Abrir Panel de Chofer →" :
                     currentUser.kyc_status === 'PENDING' ? "Ver Estado de Documentos →" : "Subir Documentos Ahora →"}
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      setDriverLeaveSuccess(null)
                      setDriverLeaveError(null)
                      setDriverLeaveDetail("")
                      setShowDriverLeaveModal(true)
                    }}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-border bg-slate-50 hover:bg-slate-100 dark:bg-muted/50 dark:hover:bg-muted text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Darme de baja como Chofer
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Banner de Modo Aliado / Comercio */}
          {currentUser.tipo === "ALIADO" && (
            <div className="mt-4 bg-card rounded-2xl p-4 md:p-5 border-2 border-[#105238]/30 shadow-lg">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-[#105238] text-white">
                    <Store className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-foreground text-sm md:text-base">Panel de Aliado Comercial</h3>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider bg-emerald-100 text-emerald-800">
                        Aliado Activo
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      Gestiona tus servicios turísticos, inventario, reservas recibidas y configuración de tu tienda oficial.
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => {
                    const ssoUrl = accessToken 
                      ? `https://palenquego.com/panel-aliados/sso/?token=${accessToken}`
                      : "https://palenquego.com/panel-aliados/";
                    window.open(ssoUrl, "_blank");
                  }}
                  className="w-full sm:w-auto font-bold px-5 py-2.5 rounded-xl text-white shadow-sm shrink-0 text-xs md:text-sm bg-[#105238] hover:bg-[#0c3e2b]"
                >
                  Abrir Panel de Negocios →
                </Button>
              </div>
            </div>
          )}

          {!isChoferUser && isAliadoUser && myStores.length > 0 && (
            <div className="mt-4 bg-card/95 backdrop-blur-md border border-border rounded-2xl p-4 shadow-md">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-[#105238]" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-foreground">
                    Mis Tiendas y Negocios
                  </h3>
                </div>
                <span className="text-[11px] font-bold text-[#105238] bg-[#eaf0e2] px-2.5 py-0.5 rounded-full">
                  {myStores.length} {myStores.length === 1 ? "tienda" : "tiendas"}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {myStores.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => router.push(`/b/${st.id}`)}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-border bg-background hover:border-[#105238]/50 hover:bg-[#eaf0e2]/40 transition-all text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {st.logo ? (
                        <img
                          src={getProxyImage(st.logo)}
                          alt={st.nombre_comercial}
                          className="w-10 h-10 rounded-xl object-cover border border-border shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-[#105238] text-[#8ee01a] flex items-center justify-center font-black text-sm shrink-0">
                          {st.nombre_comercial.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-foreground truncate group-hover:text-[#105238] transition-colors">
                          {st.nombre_comercial}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-muted-foreground">
                          <span className="font-bold text-[#105238]">
                            {st.rol === "STAFF" ? "Staff" : "Propietario"}
                          </span>
                          <span>•</span>
                          <span>{st.services_count ?? 0} servicios</span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-[#105238] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="px-4 -mt-4 w-full max-w-3xl mx-auto">
        <div className="bg-card rounded-2xl p-4 shadow-md border border-border grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">{userBookings.length}</p>
            <p className="text-xs text-muted-foreground">Reservas</p>
          </div>
          <div className="text-center border-x border-border">
            <p className="text-2xl font-bold text-secondary">{poolsJoined}</p>
            <p className="text-xs text-muted-foreground">Pools</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">${totalSpent}</p>
            <p className="text-xs text-muted-foreground">Gastado</p>
          </div>
        </div>
      </div>

      {/* SECCIÓN: MIS PREFERENCIAS E INTENCIONES */}
      <div className="px-4 mt-6 w-full max-w-3xl mx-auto">
        <div className="bg-card rounded-2xl p-4 md:p-5 border border-border shadow-sm overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-bold text-foreground">MIS INTENCIONES EN PALENQUEGO</h3>
            </div>
            <span className="text-[10px] text-muted-foreground">Toca para cambiar</span>
          </div>
          <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
            Personaliza cómo interactúas con los mapas, rutas y compras grupales:
          </p>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {/* Viajero */}
            <button
              type="button"
              onClick={() => setUserIntentions({ isTraveler: !userIntentions?.isTraveler })}
              className={`p-2.5 rounded-xl border text-left transition-all flex flex-col gap-1.5 cursor-pointer ${
                userIntentions?.isTraveler
                  ? "bg-emerald-500/10 border-emerald-500 text-emerald-900 dark:text-emerald-300"
                  : "bg-muted/40 border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              <div className="flex items-center justify-between">
                <Palmtree className="w-4 h-4" />
                {userIntentions?.isTraveler && <Check className="w-3.5 h-3.5 text-emerald-600" />}
              </div>
              <span className="text-xs font-bold leading-tight">Viajero</span>
              <span className="text-[10px] opacity-80 leading-none">Explorar y tours</span>
            </button>

            {/* Armar Pools */}
            <button
              type="button"
              onClick={() => setUserIntentions({ wantsToLeadPools: !userIntentions?.wantsToLeadPools })}
              className={`p-2.5 rounded-xl border text-left transition-all flex flex-col gap-1.5 cursor-pointer ${
                userIntentions?.wantsToLeadPools
                  ? "bg-emerald-500/10 border-emerald-500 text-emerald-900 dark:text-emerald-300"
                  : "bg-muted/40 border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              <div className="flex items-center justify-between">
                <Users className="w-4 h-4" />
                {userIntentions?.wantsToLeadPools && <Check className="w-3.5 h-3.5 text-emerald-600" />}
              </div>
              <span className="text-xs font-bold leading-tight">Líder Pool</span>
              <span className="text-[10px] opacity-80 leading-none">Organizar grupos</span>
            </button>

            {/* Chofer */}
            <button
              type="button"
              onClick={() => {
                if (isAliadoUser) {
                  toast({
                    title: "Cuenta Comercial Activa",
                    description: "Un dueño de tienda no puede activar el modo Chofer en la misma cuenta. Para hacerlo, crea una cuenta nueva con otro correo y activa allí el modo Chofer.",
                  })
                  return
                }
                setUserIntentions({ wantsToDrive: !isDriverActive })
              }}
              className={`p-2.5 rounded-xl border text-left transition-all flex flex-col gap-1.5 cursor-pointer ${
                isDriverActive
                  ? "bg-emerald-500/10 border-emerald-500 text-emerald-900 dark:text-emerald-300"
                  : "bg-muted/40 border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              <div className="flex items-center justify-between">
                <Car className="w-4 h-4" />
                {isDriverActive && <Check className="w-3.5 h-3.5 text-emerald-600" />}
              </div>
              <span className="text-xs font-bold leading-tight">Conductor</span>
              <span className="text-[10px] opacity-80 leading-none">
                {isChoferUser ? (isChoferApproved ? "Conductor Oficial" : "Chofer en Revisión") : "Tengo vehículo"}
              </span>
            </button>

            {/* Negocio */}
            <button
              type="button"
              onClick={() => {
                if (isChoferUser) {
                  toast({
                    title: "Modo Conductor Activo",
                    description: "Una cuenta de Chofer es exclusiva para conducción. Para abrir o administrar una tienda, crea una cuenta nueva con otro correo y activa tu plan comercial.",
                  })
                  return
                }
                setUserIntentions({ isBusinessOwner: !isBusinessActive })
              }}
              className={`p-2.5 rounded-xl border text-left transition-all flex flex-col gap-1.5 cursor-pointer ${
                isBusinessActive
                  ? "bg-emerald-500/10 border-emerald-500 text-emerald-900 dark:text-emerald-300"
                  : "bg-muted/40 border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              <div className="flex items-center justify-between">
                <Building2 className="w-4 h-4" />
                {isBusinessActive && <Check className="w-3.5 h-3.5 text-emerald-600" />}
              </div>
              <span className="text-xs font-bold leading-tight">Negocio</span>
              <span className="text-[10px] opacity-80 leading-none">
                {isAliadoUser ? "Aliado Activo" : isChoferUser ? "Solo cuentas comerciales" : "Transporte / Hotel"}
              </span>
            </button>
          </div>

          {/* Oportunidad de Postulación como Chofer ante Empresas de Transporte */}
          {userIntentions?.wantsToDrive && currentUser?.tipo !== "CHOFER" && (
            <div className="mt-3 bg-[#eaf0e2] border border-[#91c44a]/50 rounded-2xl p-3.5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 text-left overflow-hidden">
              <div className="flex items-start lg:items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#105238] text-[#8ee01a] flex items-center justify-center shrink-0">
                  <Car className="w-5 h-5" />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-bold text-[#105238]">
                    ¿Quieres trabajar como Chofer en rutas o traslados?
                  </p>
                  <p className="text-[11px] text-[#105238]/85 leading-snug">
                    Explora los comercios y empresas de transporte que están buscando choferes actualmente y postúlate enviando tus datos.
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    sessionStorage.setItem("palenque_driver_apply_mode", "true")
                    sessionStorage.removeItem("palenque_b2b_mode")
                    sessionStorage.removeItem("palenque_promoter_mode")
                  }
                  onNavigateToSettings?.("businesses")
                }}
                className="bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] text-xs font-bold h-9 px-3.5 rounded-xl shrink-0 w-full lg:w-auto flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Car className="w-3.5 h-3.5" />
                <span>Empresas Buscando Chofer →</span>
              </Button>
            </div>
          )}

          {/* Prompt contextual para Líder Pool */}
          {userIntentions?.wantsToLeadPools && (
            <div className="mt-3 bg-[#eaf0e2]/80 border border-[#aeb6a1]/70 rounded-2xl p-3.5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 overflow-hidden">
              <div className="flex items-start lg:items-center gap-2.5 min-w-0">
                <Users className="w-5 h-5 text-[#105238] shrink-0 mt-0.5 lg:mt-0" />
                <p className="text-xs text-[#105238] dark:text-[#eaf0e2] leading-snug">
                  <strong className="font-bold">Líder de Pool:</strong> Organiza grupos para tours, traslados o estancias y viaja con tarifas de descuento. ¡No requiere plan de pago!
                </p>
              </div>
              <Button
                size="sm"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    sessionStorage.setItem("palenque_pool_subtab", "POOLS")
                  }
                  onNavigateToSettings?.("pool")
                }}
                className="bg-[#105238] hover:bg-[#0c3e2b] text-white text-xs font-bold h-9 px-3.5 rounded-xl shrink-0 w-full lg:w-auto cursor-pointer"
              >
                Ver / Crear Pool
              </Button>
            </div>
          )}

          {/* Oportunidad de ser Embajador para Líderes de Pool */}
          {userIntentions?.wantsToLeadPools && (
            <div className="mt-2.5 bg-[#eaf0e2]/60 dark:bg-[#105238]/15 border border-[#aeb6a1]/60 rounded-2xl p-3.5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 overflow-hidden">
              <div className="flex items-start lg:items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#105238]/10 text-[#105238] dark:text-[#8ee01a] flex items-center justify-center shrink-0 border border-[#105238]/20">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="flex flex-col min-w-0">
                  <h4 className="text-xs font-bold text-foreground">
                    ¿Te gustaría también ser embajador promocionando servicios y negocios?
                  </h4>
                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                    Gana comisiones en efectivo por cada viajero que reserve tours o traslados con tus enlaces exclusivos.
                  </p>
                </div>
              </div>
              {currentUser?.is_ambassador ? (
                <Button
                  size="sm"
                  onClick={() => onNavigateToSettings?.("recomendaciones")}
                  className="bg-[#105238] hover:bg-[#0c3e2b] text-white text-xs font-bold h-9 px-3.5 rounded-xl shrink-0 w-full lg:w-auto flex items-center justify-center gap-1.5"
                >
                  <span>Mis Enlaces y Comisiones</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      sessionStorage.setItem("palenque_promoter_mode", "true")
                      sessionStorage.removeItem("palenque_b2b_mode")
                    }
                    onNavigateToSettings?.("businesses")
                  }}
                  className="bg-[#105238] hover:bg-[#0c3e2b] text-white text-xs font-bold h-9 px-3.5 rounded-xl shrink-0 w-full lg:w-auto flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Elegir Comercio a Promocionar →</span>
                </Button>
              )}
            </div>
          )}

          {/* Prompt contextual para Negocio */}
          {isBusinessActive && (
            <div className="mt-3 bg-[#eaf0e2]/85 dark:bg-[#105238]/20 border border-[#aeb6a1]/70 rounded-2xl p-3.5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 overflow-hidden">
              <div className="flex items-start lg:items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#105238] text-[#8ee01a] flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" />
                </div>
                <p className="text-xs text-[#105238] dark:text-[#eaf0e2] leading-snug min-w-0">
                  <strong className="font-bold">Interés de Negocio / Flota:</strong> Publica tus servicios, gestiona tus reservas y conecta a tus choferes.
                </p>
              </div>
              <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2 w-full lg:w-auto shrink-0">
                {isAliadoUser ? (
                  <Button
                    size="sm"
                    onClick={() => {
                      const ssoUrl = accessToken 
                        ? `https://palenquego.com/panel-aliados/sso/?token=${accessToken}`
                        : "https://palenquego.com/panel-aliados/";
                      window.open(ssoUrl, "_blank");
                    }}
                    className="bg-[#105238] hover:bg-[#0c3e2b] text-white text-xs font-bold h-9 px-4 rounded-xl w-full lg:w-auto shadow-xs cursor-pointer"
                  >
                    Abrir Mi Panel →
                  </Button>
                ) : (
                  <>
                    <Button
                      size="sm"
                      onClick={() => onNavigateToSettings?.("planes")}
                      className="bg-[#105238] hover:bg-[#0c3e2b] text-white text-xs font-bold h-9 px-4 rounded-xl w-full lg:w-auto shadow-xs cursor-pointer"
                    >
                      Activar Tienda (Plan Bronce)
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open("https://palenquego.com/reclamar-negocio/", "_blank")}
                      className="bg-white hover:bg-[#eaf0e2] dark:bg-card dark:hover:bg-white/10 border-[#105238]/35 dark:border-[#8ee01a]/40 text-[#105238] dark:text-[#8ee01a] text-xs font-bold h-9 px-3.5 rounded-xl w-full lg:w-auto shadow-2xs cursor-pointer"
                    >
                      Reclamar Negocio
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Oportunidad de Alianza Comercial B2B para Negocios */}
          {isBusinessActive && (
            <div className="mt-2.5 bg-[#eaf0e2]/80 dark:bg-[#105238]/20 border border-[#91c44a]/40 rounded-2xl p-3.5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 overflow-hidden">
              <div className="flex items-start lg:items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#91c44a]/20 text-[#105238] dark:text-[#8ee01a] flex items-center justify-center shrink-0 border border-[#91c44a]/30">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="flex flex-col min-w-0">
                  <h4 className="text-xs font-bold text-foreground">
                    ¿Te gustaría colaborar con otros negocios como Aliado Comercial?
                  </h4>
                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                    Forma alianzas estratégicas B2B con hoteles, agencias de tours y transporte de la red para ofrecer servicios combinados.
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                onClick={() => {
                  if (currentUser?.tipo !== "ALIADO" && !(currentUser as any)?.is_aliado) {
                    toast({
                      title: "Plan de Negocio Requerido",
                      description: "Para proponer alianzas comerciales B2B activa el plan para tu comercio.",
                    })
                    if (typeof window !== "undefined") {
                      sessionStorage.setItem("palenque_highlight_bronce", "true")
                    }
                    onNavigateToSettings?.("planes")
                    return
                  }
                  if (typeof window !== "undefined") {
                    sessionStorage.setItem("palenque_b2b_mode", "true")
                  }
                  onNavigateToSettings?.("businesses")
                }}
                className="bg-[#91c44a] hover:bg-[#82b43e] text-[#105238] text-xs font-bold h-9 px-3.5 rounded-xl shrink-0 w-full lg:w-auto flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Elegir Socio en Comercios →</span>
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Sección: Mis Reservas y Estancias */}
      <div className="px-4 mt-6 w-full max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-muted-foreground tracking-wide">MIS RESERVAS Y ESTANCIAS</h3>
          <Badge variant="outline" className="text-xs bg-muted text-foreground">
            {userBookings.length} {userBookings.length === 1 ? "reserva" : "reservas"}
          </Badge>
        </div>

        {sortedBookings.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-6 text-center">
            <Ticket className="w-10 h-10 text-muted-foreground mx-auto mb-2 opacity-50" />
            <p className="text-sm font-semibold text-foreground">Sin reservas activas</p>
            <p className="text-xs text-muted-foreground mt-1">Explora las experiencias en el Marketplace para realizar tu primera reserva.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedBookings.map((b) => {
              const isPending = b.status === "PENDIENTE"
              return (
                <div
                  key={b.id}
                  className="bg-[#fffdfa] dark:bg-card rounded-3xl p-4 sm:p-5 border border-[#faecd8] dark:border-border shadow-xs space-y-4 transition-all"
                >
                  {/* Fila Principal: Foto + Info + Badge */}
                  <div className="flex gap-3.5 items-center">
                    <img
                      src={b.service?.image || "/placeholder.svg"}
                      alt={b.service?.name}
                      className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl object-cover shrink-0 border border-border shadow-2xs"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-extrabold text-foreground text-sm sm:text-base truncate">{b.service?.name || "Servicio Reservado"}</h4>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px] font-black uppercase tracking-wider shrink-0 px-2.5 py-0.5 rounded-full border",
                            isPending
                              ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/40"
                              : "bg-[#eaf0e2] text-[#105238] border-[#8ee01a]"
                          )}
                        >
                          {isPending ? (
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-amber-600" />
                              Pendiente de Pago
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              {b.status === "PAGADO" ? "Pagado" : "Confirmado"}
                            </span>
                          )}
                        </Badge>
                      </div>

                      <p className="text-xs text-muted-foreground font-medium mt-1">{b.date} • {b.time}</p>
                      <p className="text-xs font-semibold text-foreground mt-1">
                        <strong className="text-[#105238] dark:text-[#8ee01a] font-black">Total: ${b.totalPrice}</strong>{" "}
                        <span className="text-muted-foreground font-normal">({b.guests} {b.guests === 1 ? "persona" : "personas"})</span>
                      </p>
                    </div>
                  </div>

                  {/* Bloque de Acciones: Fila 1 Boton Completo Wompi + Fila 2 Grid 3 Columnas Proporcionales */}
                  <div className="space-y-2 pt-1 border-t border-border/40">
                    {isPending && (
                      <Button
                        onClick={() => handlePayWompi(b)}
                        disabled={payingWompiId === b.id}
                        className="w-full h-12 bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-xs transition-all active:scale-[0.99] text-xs sm:text-sm cursor-pointer"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>{payingWompiId === b.id ? "Abriendo Wompi..." : "Pagar con Wompi"}</span>
                      </Button>
                    )}

                    <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                      <Button
                        variant="outline"
                        onClick={() => setSelectedQrBooking(b)}
                        className="w-full h-11 rounded-2xl border border-border bg-white dark:bg-card hover:bg-muted text-foreground font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer px-2"
                      >
                        <QrCode className="w-4 h-4 text-primary shrink-0" />
                        <span className="truncate">Ver Voucher QR</span>
                      </Button>

                      <Button
                        variant="outline"
                        onClick={async () => {
                          await generateVoucherPdf({
                            qrCode: b.qrCode,
                            serviceName: b.service?.name || "Servicio Turístico",
                            businessName: b.service?.businessName || "Comercio Aliado",
                            date: b.date,
                            time: b.time,
                            guests: b.guests,
                            extras: b.extras,
                            amount: b.totalPrice,
                            status: b.status,
                            customerName: currentUser?.name || "Viajero PalenqueGo",
                            customerPhone: currentUser?.telefono || "",
                            customerEmail: currentUser?.email || "",
                            isPool: Boolean(b.poolId),
                          })
                        }}
                        className="w-full h-11 rounded-2xl border border-border bg-white dark:bg-card hover:bg-muted text-foreground font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-all active:scale-95 cursor-pointer px-2"
                      >
                        <Download className="w-4 h-4 text-foreground shrink-0" />
                        <span>PDF</span>
                      </Button>

                      <a
                        href={formatWhatsappLink(b)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full h-11 rounded-2xl bg-[#00a884] hover:bg-[#008f6f] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer px-2"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Sección Estratégica: ¿Quiénes Somos? · Reel de 9 Videos del Sistema (debajo de Mis Reservas y Estancias) */}
      <div className="px-4 mt-6 w-full max-w-3xl mx-auto">
        <h3 className="text-sm font-semibold text-muted-foreground mb-3">QUIÉNES SOMOS</h3>
        <QuienesSomosProfileReelSection />
      </div>

      {/* Contact Info */}
      <div className="px-4 mt-6 w-full max-w-3xl mx-auto">
        <h3 className="text-sm font-semibold text-muted-foreground mb-3">INFORMACION DE CONTACTO</h3>
        <div className="bg-card rounded-xl border border-border divide-y divide-border">
          <div className="flex items-center gap-3 p-4">
            <Mail className="w-5 h-5 text-muted-foreground" />
            <div className="flex-1">
              <p className="text-sm text-foreground">{currentUser.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4">
            <Phone className="w-5 h-5 text-muted-foreground" />
            <div className="flex-1">
              <p className="text-sm text-foreground">{currentUser.telefono || "Sin teléfono"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4">
            <MapPin className="w-5 h-5 text-muted-foreground" />
            <div className="flex-1">
              <p className="text-sm text-foreground">San Salvador, El Salvador</p>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="px-4 mt-6 w-full max-w-3xl mx-auto">
        <h3 className="text-sm font-semibold text-muted-foreground mb-3">CONFIGURACION</h3>
        <div className="bg-card rounded-xl border border-border divide-y divide-border">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.label}
                onClick={item.label === "Mis Facturas" ? onNavigateToBilling : item.action}
                className="w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                  <Icon className="w-5 h-5 text-foreground" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </button>
            )
          })}
        </div>
      </div>

      {/* Logout Button */}
      <div className="px-4 mt-6 pb-24 w-full max-w-3xl mx-auto">
        <Button
          variant="outline"
          className="w-full h-12 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 bg-transparent"
          onClick={logout}
        >
          <LogOut className="w-5 h-5 mr-2" />
          Cerrar Sesion
        </Button>
      </div>

      {/* QR Voucher Modal */}
      {selectedQrBooking && (
        <div className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card border border-border w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-200 text-center relative">
            <button
              onClick={() => setSelectedQrBooking(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-muted flex items-center justify-center"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>

            <h3 className="text-lg font-bold text-foreground mb-1">Voucher de Reserva</h3>
            <p className="text-xs text-muted-foreground mb-4">{selectedQrBooking.service?.name}</p>

            <div className="bg-white p-4 rounded-2xl border border-border inline-flex items-center justify-center mx-auto mb-3 shadow-xs">
              <QRCode
                value={selectedQrBooking.qrCode || `RES-${selectedQrBooking.id}`}
                size={160}
                level="M"
              />
            </div>

            <p className="text-base font-mono font-bold text-foreground tracking-wide">{selectedQrBooking.qrCode}</p>
            <p className="text-xs text-muted-foreground mt-0.5 mb-4">Muestra este código al llegar al establecimiento</p>

            <div className="bg-muted rounded-xl p-3.5 text-left text-xs space-y-1.5 mb-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fecha:</span>
                <span className="font-semibold text-foreground">{selectedQrBooking.date} ({selectedQrBooking.time})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Personas:</span>
                <span className="font-semibold text-foreground">{selectedQrBooking.guests}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-border/60">
                <span className="text-muted-foreground">Total:</span>
                <span className="font-bold text-primary">${selectedQrBooking.totalPrice}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Button
                variant="outline"
                onClick={async () => {
                  await generateVoucherPdf({
                    qrCode: selectedQrBooking.qrCode,
                    serviceName: selectedQrBooking.service?.name || "Servicio Turístico",
                    businessName: selectedQrBooking.service?.businessName || "Comercio Aliado",
                    date: selectedQrBooking.date,
                    time: selectedQrBooking.time,
                    guests: selectedQrBooking.guests,
                    extras: selectedQrBooking.extras,
                    amount: selectedQrBooking.totalPrice,
                    status: selectedQrBooking.status,
                    customerName: currentUser?.name || "Viajero PalenqueGo",
                    customerPhone: currentUser?.telefono || "",
                    customerEmail: currentUser?.email || "",
                    isPool: Boolean(selectedQrBooking.poolId),
                  })
                }}
                className="w-full h-11 border-emerald-600 bg-emerald-50/60 hover:bg-emerald-100 text-emerald-900 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-2xs transition-all active:scale-95"
              >
                <Download className="w-4 h-4 text-emerald-700" />
                Descargar Voucher PDF Oficial
              </Button>

              {selectedQrBooking.status === "PENDIENTE" && (
                <Button
                  onClick={() => {
                    setSelectedQrBooking(null)
                    handlePayWompi(selectedQrBooking)
                  }}
                  className="w-full h-11 bg-primary text-primary-foreground font-semibold rounded-xl text-sm"
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Pagar con Wompi
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => setSelectedQrBooking(null)}
                className="w-full h-11 font-semibold rounded-xl text-sm"
              >
                Cerrar
              </Button>
            </div>
          </div>
        </div>
      )}
      {/* Modal Postulación a Promotor / Embajador */}
      {showPromoterModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card w-full max-w-md rounded-3xl p-6 border border-border shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowPromoterModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-muted text-muted-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-2">
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center border",
                promoterCategory === "ALIADO_B2B"
                  ? "bg-[#91c44a]/20 text-[#105238] dark:text-[#8ee01a] border-[#91c44a]/30"
                  : "bg-emerald-600/10 text-emerald-600 border-emerald-600/20"
              )}>
                {promoterCategory === "ALIADO_B2B" ? (
                  <Building2 className="w-5 h-5" />
                ) : (
                  <Sparkles className="w-5 h-5" />
                )}
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">
                  {promoterCategory === "ALIADO_B2B" ? "Proponer Alianza Comercial B2B" : "Postular como Embajador"}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {promoterCategory === "ALIADO_B2B"
                    ? "Alianzas estratégicas entre negocios de la red PalenqueGo"
                    : "Promociona negocios locales a tus grupos y gana comisiones"}
                </p>
              </div>
            </div>

            {promoterSuccess ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-foreground text-sm">¡Solicitud Enviada con Éxito!</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed px-4">
                    {promoterSuccess}
                  </p>
                </div>
                <Button
                  onClick={() => {
                    setShowPromoterModal(false)
                    setPromoterSuccess(null)
                  }}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-10 rounded-xl"
                >
                  Entendido
                </Button>
              </div>
            ) : (
              <form onSubmit={handleApplyPromoter} className="space-y-3.5 mt-4">
                {promoterError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 text-xs font-semibold">
                    {promoterError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    {promoterCategory === "ALIADO_B2B"
                      ? "Selecciona el Negocio Aliado al que deseas vincularte"
                      : "Selecciona el Comercio / Tienda que deseas promocionar"}
                  </label>
                  <select
                    value={selectedStoreId}
                    onChange={(e) => setSelectedStoreId(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-muted/50 border border-border rounded-xl text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">Seleccionar una tienda...</option>
                    {businesses && businesses.length > 0 ? (
                      businesses.map((b: any) => (
                        <option key={b.id} value={b.id}>
                          {b.name || b.nombre_comercial}
                        </option>
                      ))
                    ) : (
                      <option value="1">Comercios Afiliados Oficiales</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Tu Correo Electrónico
                  </label>
                  <input
                    type="email"
                    readOnly
                    value={currentUser?.email || ""}
                    className="w-full px-3.5 py-2.5 bg-muted/30 border border-border/60 rounded-xl text-xs text-muted-foreground cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    Teléfono / WhatsApp de Contacto *
                  </label>
                  <input
                    type="tel"
                    required
                    value={promoterPhone}
                    onChange={(e) => setPromoterPhone(e.target.value)}
                    placeholder="ej: +503 7000 0000"
                    className="w-full px-3.5 py-2.5 bg-muted/50 border border-border rounded-xl text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    {promoterCategory === "ALIADO_B2B"
                      ? "Propuesta de Alianza / Paquetes Combinados"
                      : "Propuesta o Mensaje (Opcional)"}
                  </label>
                  <textarea
                    rows={3}
                    value={promoterMessage}
                    onChange={(e) => setPromoterMessage(e.target.value)}
                    placeholder={
                      promoterCategory === "ALIADO_B2B"
                        ? "Ej: Somos Hotel El Tunco y nos gustaría ofrecer sus tours a nuestros huéspedes y publicar sus paquetes en nuestra recepción para comisionar mutuamente..."
                        : "Hola, organizo grupos y viajo frecuentemente con amigos. Me gustaría ser embajador y compartir sus servicios..."
                    }
                    className="w-full px-3.5 py-2.5 bg-muted/50 border border-border rounded-xl text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowPromoterModal(false)}
                    className="w-1/3 h-10 rounded-xl text-xs font-bold"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    disabled={submittingPromoter}
                    className={cn(
                      "w-2/3 h-10 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5",
                      promoterCategory === "ALIADO_B2B"
                        ? "bg-[#91c44a] hover:bg-[#82b43e] text-[#105238]"
                        : "bg-emerald-600 hover:bg-emerald-700"
                    )}
                  >
                    {submittingPromoter ? (
                      <span>Enviando...</span>
                    ) : (
                      <>
                        {promoterCategory === "ALIADO_B2B" ? (
                          <Building2 className="w-3.5 h-3.5" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        <span>{promoterCategory === "ALIADO_B2B" ? "Enviar Propuesta B2B" : "Enviar Solicitud"}</span>
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
      {/* Modal: Solicitar baja / desvinculación como Chofer */}
      {showDriverLeaveModal && (
        <div
          onClick={() => setShowDriverLeaveModal(false)}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-foreground">Darme de baja como Chofer</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Enviaremos una notificación a tu empresa para que procese tu desvinculación de la flota.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDriverLeaveModal(false)}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {driverLeaveSuccess ? (
              <div className="space-y-4 py-2 text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#eaf0e2] text-[#105238] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-foreground">{driverLeaveSuccess}</p>
                <Button
                  type="button"
                  onClick={() => setShowDriverLeaveModal(false)}
                  className="w-full h-11 rounded-xl bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold text-xs"
                >
                  Entendido
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmitDriverLeave} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-foreground block">Asunto / Motivo *</label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Ya no cuento con vehículo",
                      "Cambio de horario / disponibilidad",
                      "Motivos personales",
                      "Otro motivo",
                    ].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setDriverLeaveReason(opt)}
                        className={cn(
                          "px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer",
                          driverLeaveReason === opt
                            ? "bg-[#105238] text-[#8ee01a] border-[#105238]"
                            : "bg-background text-foreground border-border hover:bg-muted"
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground block">Detalles adicionales (opcional)</label>
                  <textarea
                    rows={3}
                    value={driverLeaveDetail}
                    onChange={(e) => setDriverLeaveDetail(e.target.value)}
                    placeholder="Indica brevemente desde cuándo dejas de operar o cualquier comentario para la empresa..."
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#105238]/30"
                  />
                </div>

                {driverLeaveError && (
                  <p className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    {driverLeaveError}
                  </p>
                )}

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowDriverLeaveModal(false)}
                    className="flex-1 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-muted text-slate-700 dark:text-foreground font-bold text-xs cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <Button
                    type="submit"
                    disabled={submittingDriverLeave}
                    className="flex-[1.5] h-10 rounded-xl bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold text-xs cursor-pointer"
                  >
                    {submittingDriverLeave ? "Enviando..." : "Enviar solicitud de baja"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

