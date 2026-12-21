"use client"



import { useState, useEffect } from "react"

import { Bell, Mail, MessageSquare, Check, Sparkles, ShieldAlert, ShieldCheck, Users, Car, Store, ExternalLink, CheckCheck, Moon, Clock, Tag, Building2, QrCode, Monitor } from "lucide-react"

import { Button } from "@/components/ui/button"

import { useAppStore, InAppNotification } from "@/lib/store"

import { PromoQRModal, type PromoQRShareCardProps } from "@/components/promo-qr-share-card"



interface NotificationsScreenProps {

  onBack: () => void

  onNavigate?: (tab: string) => void

}



export function isPromoterOrAllyNotification(notif: any): boolean {
  if (!notif) return false
  const t = (notif.titulo || "").toLowerCase()
  const m = (notif.mensaje || "").toLowerCase()
  const link = (notif.enlace_accion || "").toLowerCase()

  if (
    link.startsWith("businesses:") ||
    link.startsWith("/panel-aliados/") ||
    link.startsWith("/admin/") ||
    link === "admin" ||
    link.includes("promoterinvitation")
  ) {
    return false
  }

  return (
    notif.tipo === "COMISION" ||
    link === "recomendaciones" ||
    (link === "profile" && (t.includes("comision") || t.includes("alianza") || t.includes("ganar"))) ||
    t.includes("comision") ||
    t.includes("comisiones") ||
    t.includes("alianza") ||
    t.includes("ganar comisiones") ||
    t.includes("aliado comercial") ||
    t.includes("promotor") ||
    m.includes("enlace exclusivo") ||
    m.includes("comparte tu enlace") ||
    m.includes("gana comisi") ||
    m.includes("alianza b2b") ||
    m.includes("comisiones mutuas")
  )
}

export function isFlashOfferNotification(notif: any): boolean {
  if (!notif) return false
  const t = (notif.titulo || "").toLowerCase()
  const m = (notif.mensaje || "").toLowerCase()
  const link = (notif.enlace_accion || "").toLowerCase()

  return (
    notif.tipo === "PROMOCION" ||
    link.startsWith("/s/") ||
    t.includes("oferta flash") ||
    t.includes("oferta rel") ||
    t.includes("promocion") ||
    t.includes("promocion") ||
    t.includes("descuento") ||
    m.includes("oferta flash") ||
    m.includes("cupos flash")
  )
}

export function NotificationsScreen({ onBack, onNavigate }: NotificationsScreenProps) {

  const [activeSubTab, setActiveSubTab] = useState<"inbox" | "settings">("inbox")

  const [inboxFilter, setInboxFilter] = useState<"ALL" | "PROMOCION" | "COMISION" | "RESERVA" | "SAFEFLOW" | "POOL">("ALL")

  const [qrModalData, setQrModalData] = useState<PromoQRShareCardProps | null>(null)
  const [panelDesktopPromptUrl, setPanelDesktopPromptUrl] = useState<string | null>(null)

  const { 

    inboxNotifications, 

    unreadNotificationsCount, 

    fetchNotifications, 

    markNotificationAsRead, 

    markAllNotificationsAsRead,

    notificationPreferences,

    fetchNotificationPreferences,

    updateNotificationPreferences

  } = useAppStore()



  useEffect(() => {

    fetchNotifications()

    fetchNotificationPreferences()

  }, [fetchNotifications, fetchNotificationPreferences])



  const notificationChannels = [

    {

      id: "canal_email" as const,

      label: "Notificaciones por Email",

      description: "Recibe actualizaciones sobre reservas, pools y promociones",

      icon: Mail,

    },

    {

      id: "canal_sms" as const,

      label: "Notificaciones por SMS",

      description: "Alertas instantáneas en tu teléfono",

      icon: MessageSquare,

    },

    {

      id: "canal_push" as const,

      label: "Notificaciones Push",

      description: "Recordatorios y avisos en la app",

      icon: Bell,

    },

  ]



  const alertCategories = [

    { key: "alert_reservas" as const, label: "Reservas confirmadas", desc: "Avisos de boletos y reservas aceptadas" },

    { key: "alert_pool" as const, label: "Actualizaciones de Pool", desc: "Nuevos integrantes y salida de grupos" },

    { key: "alert_remates" as const, label: "Remates Flow disponibles", desc: "Subastas y oportunidades de viaje activas" },

    { key: "alert_safeflow" as const, label: "Alertas Safe-Flow", desc: "Pánico SOS, monitoreo y desvíos de ruta" },

    { key: "alert_recomendaciones" as const, label: "Comisiones por recomendaciones", desc: "Avisos de recompensas y saldo ganado" },

    { key: "alert_promociones" as const, label: "Promociones y ofertas", desc: "Descuentos en transporte y tours oficiales" },

  ]



  const getNotificationIcon = (tipo: string, icono: string) => {

    switch (tipo) {

      case "SAFEFLOW":

        return icono === "ShieldAlert" ? ShieldAlert : ShieldCheck

      case "PLAN":

        return Sparkles

      case "CHOFER":

      case "REMATE":

        return Car

      case "POOL":

        return Users

      case "RESERVA":

        return Store

      case "COMISION":

        return Sparkles

      case "PROMOCION":

        return Tag

      case "SISTEMA":

        return icono === "Building2" ? Building2 : Bell

      default:

        return icono === "Building2" ? Building2 : Bell

    }

  }



  const getPriorityColors = (prioridad: string, leido: boolean) => {

    if (leido) {

      return "bg-card border-border text-muted-foreground opacity-80"

    }

    switch (prioridad) {

      case "DANGER":

        return "bg-rose-500/10 border-rose-500/40 text-foreground"

      case "WARNING":

        return "bg-amber-500/10 border-amber-500/40 text-foreground"

      case "SUCCESS":

        return "bg-emerald-500/10 border-emerald-500/40 text-foreground"

      default:

        return "bg-blue-500/10 border-blue-500/40 text-foreground"

    }

  }



  const getIconBadgeColor = (prioridad: string) => {

    switch (prioridad) {

      case "DANGER":

        return "bg-rose-500 text-white"

      case "WARNING":

        return "bg-amber-500 text-white"

      case "SUCCESS":

        return "bg-emerald-600 text-white"

      default:

        return "bg-blue-600 text-white"

    }

  }



  return (

    <div className="flex flex-col min-h-full pb-20 items-center">

      {/* Header */}

      <div className="bg-gradient-to-br from-primary to-primary/80 px-4 pt-12 pb-5 text-primary-foreground shadow-md w-full">

        <div className="max-w-3xl mx-auto w-full">

          <button onClick={onBack} className="mb-3 text-primary-foreground/90 hover:text-white text-xs font-bold flex items-center gap-1">

            ← Volver

          </button>

        <div className="flex items-center justify-between">

          <div>

            <h1 className="text-2xl font-black tracking-tight">Centro de Notificaciones</h1>

            <p className="text-primary-foreground/80 text-xs mt-1">Avisos importantes de tus viajes, seguridad y membresía</p>

          </div>

          <div className="relative p-2.5 bg-white/10 rounded-2xl border border-white/20">

            <Bell className="w-6 h-6 text-white" />

            {unreadNotificationsCount > 0 && (

              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[11px] font-black rounded-full flex items-center justify-center ring-2 ring-white animate-pulse">

                {unreadNotificationsCount}

              </span>

            )}

          </div>

        </div>



        {/* Sub-Tabs: Buzón vs Ajustes */}

        <div className="flex gap-2 mt-5 p-1 bg-black/15 rounded-xl">

          <button

            onClick={() => setActiveSubTab("inbox")}

            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${

              activeSubTab === "inbox"

                ? "bg-white text-primary shadow-xs"

                : "text-primary-foreground/75 hover:text-white"

            }`}

          >

            Buzón de Avisos

            {unreadNotificationsCount > 0 && (

              <span className="bg-rose-500 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full">

                {unreadNotificationsCount}

              </span>

            )}

          </button>

          <button

            onClick={() => setActiveSubTab("settings")}

            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${

              activeSubTab === "settings"

                ? "bg-white text-primary shadow-xs"

                : "text-primary-foreground/75 hover:text-white"

            }`}

          >

            Canales y Ajustes

          </button>

        </div>

        </div>

      </div>



      {/* CONTENIDO 1: BUZÓN DE AVISOS */}

      {activeSubTab === "inbox" && (

        <div className="px-4 py-5 space-y-3 w-full max-w-3xl mx-auto">

          <div className="flex items-center justify-between pb-2 border-b border-border">

            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">

              {inboxNotifications.length} Notificaci{inboxNotifications.length === 1 ? "ón" : "ones"}

            </span>

            {unreadNotificationsCount > 0 && (

              <button

                onClick={markAllNotificationsAsRead}

                className="text-xs font-bold text-primary hover:underline flex items-center gap-1"

              >

                <CheckCheck className="w-3.5 h-3.5" /> Marcar todas leídas

              </button>

            )}

          </div>



          {/* Selector de Categorías / Filtro Rápido */}

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">

            {[

              { id: "ALL", label: "Todas" },

              { id: "PROMOCION", label: "Ofertas Flash y Promos" },

              { id: "RESERVA", label: "Reservas" },

              { id: "SAFEFLOW", label: "Safe-Flow" },

              { id: "POOL", label: "Grupos Pool" },

            ].map((f) => (

              <button

                key={f.id}

                onClick={() => setInboxFilter(f.id as any)}

                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${

                  inboxFilter === f.id

                    ? "bg-primary text-primary-foreground shadow-xs"

                    : "bg-muted text-muted-foreground hover:bg-muted/80"

                }`}

              >

                {f.label}

              </button>

            ))}

          </div>



          {(() => {
            const filteredNotifications = inboxNotifications.filter((n) => {
              if (inboxFilter === "ALL") return true
              if (inboxFilter === "PROMOCION") {
                // Muestra TODAS las ofertas flash (tanto para promover como para comprar)
                return isFlashOfferNotification(n)
              }
              if (inboxFilter === "RESERVA") {
                return n.tipo === "RESERVA"
              }
              if (inboxFilter === "SAFEFLOW") {
                return n.tipo === "SAFEFLOW"
              }
              if (inboxFilter === "POOL") {
                return n.tipo === "POOL"
              }
              return n.tipo === inboxFilter
            })

            if (filteredNotifications.length === 0) {
              return (
                <div className="py-16 text-center space-y-3">
                  <div className="w-16 h-16 bg-muted/60 rounded-full flex items-center justify-center mx-auto text-muted-foreground">
                    <Bell className="w-8 h-8 opacity-40" />
                  </div>
                  <p className="font-bold text-foreground">Buzón al día</p>
                  <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                    No tienes notificaciones pendientes en esta categoría.
                  </p>
                </div>
              )
            }

            return filteredNotifications.map((notif) => {
              const IconComp = getNotificationIcon(notif.tipo, notif.icono)
              const isPromoterOrAlly = isPromoterOrAllyNotification(notif)
              const isFlash = isFlashOfferNotification(notif)

              // Detectar enlace de embajador/aliado (/ref/<slug>) o enlace promocional (/s/<id>) para habilitar botón QR
              const msgText = notif.mensaje || ""
              const refMatch = msgText.match(/(https?:\/\/[^\s"'<>]+\/ref\/[a-zA-Z0-9_-]+)/i)
              const originUrl = typeof window !== "undefined" ? window.location.origin : "https://palenquego.com"
              const directPromoUrl = refMatch
                ? refMatch[1].replace(/[.,;)]+$/, "")
                : notif.enlace_accion?.startsWith("/ref/")
                ? `${originUrl}${notif.enlace_accion}`
                : isFlash && notif.enlace_accion?.startsWith("/s/")
                ? `${originUrl}${notif.enlace_accion}`
                : null

              const discountMatch = `${notif.titulo || ""} ${msgText}`.match(/(\d{1,2})\s*%\s*(?:OFF|de descuento)/i)
              const extractedDiscount = discountMatch ? Number(discountMatch[1]) : 0

              return (
                <div
                  key={notif.id}
                  onClick={() => !notif.leido && markNotificationAsRead(notif.id)}
                  className={`border rounded-2xl p-4 transition-all shadow-xs relative ${getPriorityColors(notif.prioridad, notif.leido)}`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className={`p-2.5 rounded-xl shrink-0 ${getIconBadgeColor(notif.prioridad)}`}>
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <h4 className="font-black text-sm text-foreground truncate">{notif.titulo}</h4>
                          {isFlash && (
                            <span className="px-2 py-0.5 rounded-full bg-[#eaf0e2] border border-[#aeb6a1] text-[#105238] font-extrabold text-[10px] tracking-wide shrink-0">
                              OFERTA FLASH
                            </span>
                          )}
                        </div>
                        {!notif.leido && (
                          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 animate-ping" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed mb-3">{notif.mensaje}</p>

                      <div className="flex items-center justify-between gap-2 flex-wrap pt-2 border-t border-border/50 text-[11px] text-muted-foreground">
                        <span>
                          {notif.creado_el 
                            ? new Date(notif.creado_el).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) + " - " + new Date(notif.creado_el).toLocaleDateString([], { day: '2-digit', month: '2-digit', year: 'numeric' })
                            : "Reciente"}
                        </span>

                        <div className="flex items-center gap-2.5 ml-auto">
                          {directPromoUrl && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setQrModalData({
                                  shareUrl: directPromoUrl,
                                  title: notif.titulo || "Promoción PalenqueGo",
                                  discount: extractedDiscount,
                                  isFlashOffer: isFlash,
                                  badgeLabel: isPromoterOrAlly
                                    ? isFlash
                                      ? "Oferta Flash · Enlace de Socio"
                                      : "Enlace de Socio / Embajador"
                                    : undefined,
                                })
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#eaf0e2] hover:bg-[#105238] text-[#105238] hover:text-[#8ee01a] border border-[#aeb6a1]/70 font-extrabold text-[11px] transition-colors"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              Compartir QR
                            </button>
                          )}

                        {notif.enlace_accion && (
                          <a
                            href={notif.enlace_accion}
                            onClick={(e) => {
                              e.preventDefault()

                              // CASO 1: PROMOTOR O ALIADO COMERCIAL (Gana comisiones compartiendo)
                              if (isPromoterOrAlly) {
                                onNavigate?.("recomendaciones")
                                return
                              }

                              // CASO 2: RESERVAS (Ver Voucher QR, Estado y Pagar en Mi Perfil)
                              if (notif.tipo === "RESERVA" || notif.enlace_accion === "profile" || (notif.titulo && notif.titulo.toLowerCase().includes("reserva"))) {
                                onNavigate?.("profile")
                                return
                              }

                              // CASO 3: PANEL ALIADOS (Alianzas B2B, Postulaciones de Chofer y reservas en Back Django)
                              if (
                                notif.enlace_accion === "admin" ||
                                notif.enlace_accion?.includes("admin") ||
                                notif.enlace_accion?.startsWith("/panel-aliados/")
                              ) {
                                const rawPath = notif.enlace_accion || ""
                                const targetPath = rawPath.startsWith("/panel-aliados/")
                                  ? rawPath
                                  : rawPath.startsWith("/admin/")
                                    ? rawPath.replace(/^\/admin\//, "/panel-aliados/")
                                    : "/panel-aliados/marketing/promoterinvitation/"
                                const token =
                                  useAppStore.getState().accessToken ||
                                  (typeof window !== "undefined" ? localStorage.getItem("access_token") : null)
                                const ssoUrl = token
                                  ? `https://palenquego.com/panel-aliados/sso/?token=${token}&next=${encodeURIComponent(targetPath)}`
                                  : `https://palenquego.com${targetPath}`
                                const isDesktop =
                                  typeof window !== "undefined" &&
                                  window.matchMedia("(min-width: 1024px)").matches
                                if (isDesktop) {
                                  window.open(ssoUrl, "_blank")
                                } else {
                                  setPanelDesktopPromptUrl(ssoUrl)
                                }
                                return
                              }

                              // CASO 3: VIAJERO (Compra / Reserva el servicio con descuento)
                              if (notif.tipo === "PROMOCION" || notif.enlace_accion?.startsWith("/s/")) {
                                if (notif.enlace_accion?.startsWith("/s/")) {
                                  window.location.href = notif.enlace_accion
                                } else {
                                  onNavigate?.("marketplace")
                                }
                                return
                              }

                              // CASO 4: Enlaces externos
                              if (notif.enlace_accion && notif.enlace_accion.startsWith("http")) {
                                window.open(notif.enlace_accion, "_blank")
                                return
                              }

                              // CASO 5: Navegación interna segura
                              if (notif.enlace_accion && onNavigate) {
                                let targetTab = notif.enlace_accion.trim()
                                if (targetTab.startsWith("/?tab=")) {
                                  targetTab = targetTab.replace("/?tab=", "").split("&")[0]
                                } else if (targetTab.startsWith("/")) {
                                  targetTab = targetTab.slice(1)
                                }
                                if (targetTab === "businesses:driver") {
                                  if (typeof window !== "undefined") {
                                    sessionStorage.setItem("palenque_driver_apply_mode", "true")
                                    sessionStorage.removeItem("palenque_promoter_mode")
                                  }
                                  onNavigate("businesses")
                                } else if (targetTab === "businesses:ambassador") {
                                  if (typeof window !== "undefined") {
                                    sessionStorage.setItem("palenque_promoter_mode", "true")
                                    sessionStorage.removeItem("palenque_driver_apply_mode")
                                  }
                                  onNavigate("businesses")
                                } else if (targetTab === "servicios") {
                                  onNavigate("marketplace")
                                } else {
                                  if (targetTab === "planes" && typeof window !== "undefined") {
                                    sessionStorage.setItem("palenque_highlight_bronce", "true")
                                  }
                                  useAppStore.getState().fetchCurrentUser().catch(() => {})
                                  onNavigate(targetTab)
                                }
                              }
                            }}
                            className="font-bold hover:underline flex items-center gap-1 text-[#105238]"
                          >
                            {isPromoterOrAlly
                              ? "Ver en Mis Enlaces"
                              : notif.enlace_accion?.includes("driverproxy")
                              ? "Gestionar baja en Panel"
                              : notif.enlace_accion?.includes("kycdocument")
                              ? "Revisar KYC en Panel"
                              : notif.enlace_accion?.includes("driverinvitation")
                              ? "Ver Postulación en Panel"
                              : notif.enlace_accion === "businesses:driver"
                              ? "Postularme como Chofer"
                              : notif.enlace_accion === "businesses:ambassador"
                              ? "Ser Embajador"
                              : notif.enlace_accion === "planes"
                              ? "Activar Plan Bronce"
                              : notif.enlace_accion === "admin" ||
                                notif.enlace_accion?.includes("admin") ||
                                notif.enlace_accion?.includes("promoterinvitation") ||
                                notif.enlace_accion?.startsWith("/panel-aliados/")
                              ? "Revisar y Aprobar"
                              : (notif.tipo === "RESERVA" || (notif.titulo && notif.titulo.toLowerCase().includes("reserva")))
                              ? "Ver mi Reserva"
                              : (notif.tipo === "PROMOCION" || notif.enlace_accion?.startsWith("/s/"))
                              ? "Aprovechar Oferta"
                              : "Ver detalle"}{" "}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })
          })()}
        </div>
      )}

      {/* CONTENIDO 2: AJUSTES DE CANALES, TIPOS DE ALERTAS Y HORAS SILENCIOSAS */}

      {activeSubTab === "settings" && (

        <div className="px-4 py-5 space-y-6 w-full max-w-3xl mx-auto">

          {/* SECCIÓN 1: CANALES */}

          <div>

            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">CANALES DE TRANSMISIÓN</h3>

            <div className="space-y-2.5">

              {notificationChannels.map((type) => {

                const Icon = type.icon

                const isEnabled = !!notificationPreferences[type.id]

                return (

                  <div key={type.id} className="bg-card border border-border rounded-xl p-3.5 flex items-start gap-3.5 shadow-xs">

                    <div className="p-2.5 bg-primary/10 rounded-lg shrink-0 mt-0.5">

                      <Icon className="w-5 h-5 text-primary" />

                    </div>

                    <div className="flex-1 min-w-0">

                      <p className="font-semibold text-foreground text-sm">{type.label}</p>

                      <p className="text-xs text-muted-foreground mt-0.5">{type.description}</p>

                    </div>

                    <button

                      type="button"

                      onClick={() =>

                        updateNotificationPreferences({

                          [type.id]: !isEnabled,

                        })

                      }

                      className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${

                        isEnabled ? "bg-primary" : "bg-muted border border-border"

                      }`}

                    >

                      <div

                        className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform ${

                          isEnabled ? "translate-x-6" : "translate-x-1"

                        }`}

                      />

                    </button>

                  </div>

                )

              })}

            </div>

          </div>



          {/* SECCIÓN 2: TIPOS DE ALERTAS */}

          <div>

            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">TIPOS DE ALERTAS</h3>

            <div className="space-y-2 bg-card border border-border rounded-xl divide-y divide-border p-1 shadow-xs">

              {alertCategories.map((item) => {

                const checked = !!notificationPreferences[item.key]

                return (

                  <div key={item.key} className="flex items-center justify-between p-3">

                    <div className="pr-3">

                      <p className="font-medium text-foreground text-sm">{item.label}</p>

                      <p className="text-[11px] text-muted-foreground">{item.desc}</p>

                    </div>

                    <button

                      type="button"

                      onClick={() =>

                        updateNotificationPreferences({

                          [item.key]: !checked,

                        })

                      }

                      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${

                        checked ? "bg-primary" : "bg-muted border border-border"

                      }`}

                    >

                      <div

                        className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${

                          checked ? "translate-x-5.5" : "translate-x-0.5"

                        }`}

                      />

                    </button>

                  </div>

                )

              })}

            </div>

          </div>



          {/* SECCIÓN 3: HORAS SILENCIOSAS */}

          <div>

            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">HORAS SILENCIOSAS</h3>

            <div className="bg-card border border-border rounded-xl p-4 space-y-3.5 shadow-xs">

              <div className="flex items-start justify-between gap-3">

                <div className="flex items-start gap-3">

                  <div className="p-2.5 bg-amber-500/10 text-amber-600 rounded-lg shrink-0 mt-0.5">

                    <Moon className="w-5 h-5" />

                  </div>

                  <div>

                    <h4 className="font-bold text-foreground text-sm">Pausa nocturna automática</h4>

                    <p className="text-xs text-muted-foreground mt-0.5">

                      No recibirás notificaciones sonoras durante estas horas (las alertas SOS de Safe-Flow siempre tienen prioridad crítica).

                    </p>

                  </div>

                </div>

                <button

                  type="button"

                  onClick={() =>

                    updateNotificationPreferences({

                      quiet_hours_enabled: !notificationPreferences.quiet_hours_enabled,

                    })

                  }

                  className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${

                    notificationPreferences.quiet_hours_enabled ? "bg-primary" : "bg-muted border border-border"

                  }`}

                >

                  <div

                    className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform ${

                      notificationPreferences.quiet_hours_enabled ? "translate-x-6" : "translate-x-1"

                    }`}

                  />

                </button>

              </div>



              {notificationPreferences.quiet_hours_enabled && (

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border">

                  <div className="space-y-1">

                    <label className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">

                      <Clock className="w-3 h-3" /> Desde

                    </label>

                    <input

                      type="time"

                      value={notificationPreferences.quiet_start || "22:00"}

                      onChange={(e) =>

                        updateNotificationPreferences({

                          quiet_start: e.target.value,

                        })

                      }

                      className="w-full bg-muted/40 border border-border rounded-lg px-2.5 py-1.5 text-xs font-semibold text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"

                    />

                  </div>

                  <div className="space-y-1">

                    <label className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">

                      <Clock className="w-3 h-3" /> Hasta

                    </label>

                    <input

                      type="time"

                      value={notificationPreferences.quiet_end || "07:00"}

                      onChange={(e) =>

                        updateNotificationPreferences({

                          quiet_end: e.target.value,

                        })

                      }

                      className="w-full bg-muted/40 border border-border rounded-lg px-2.5 py-1.5 text-xs font-semibold text-foreground focus:outline-hidden focus:ring-1 focus:ring-primary"

                    />

                  </div>

                </div>

              )}

            </div>

          </div>

        </div>

      )}

      {qrModalData && (
        <PromoQRModal
          {...qrModalData}
          onClose={() => setQrModalData(null)}
        />
      )}

      {panelDesktopPromptUrl && (
        <div
          onClick={() => setPanelDesktopPromptUrl(null)}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-card border border-slate-200 dark:border-border shadow-2xl p-5 space-y-4 text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-muted text-[#105238] dark:text-[#8ee01a] flex items-center justify-center shrink-0">
                <Monitor className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-foreground">
                  Abre tu Panel desde PC
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-muted-foreground">
                  Recomendado en modo escritorio
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Para revisar documentos KYC, aprobar choferes y gestionar tu empresa con una mejor experiencia de usuario, te recomendamos abrir tu <strong>Panel de Negocios desde tu computadora</strong>.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <Button
                type="button"
                onClick={() => setPanelDesktopPromptUrl(null)}
                className="w-full h-10 rounded-xl bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold text-xs cursor-pointer"
              >
                Entendido
              </Button>
              <button
                type="button"
                onClick={() => {
                  const url = panelDesktopPromptUrl
                  setPanelDesktopPromptUrl(null)
                  window.open(url, "_blank")
                }}
                className="w-full py-2 text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:text-muted-foreground dark:hover:text-foreground cursor-pointer"
              >
                Abrir aquí en el celular de todas formas
              </button>
            </div>
          </div>
        </div>
      )}

    </div>

  )

}

