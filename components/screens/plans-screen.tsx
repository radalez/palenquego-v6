"use client"

import { useState, useEffect } from "react"
import { Crown, Star, Zap, Gem, Check, Building2, Monitor, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAppStore } from "@/lib/store"

interface PlansScreenProps {
  onBack: () => void
}

export function PlansScreen({ onBack }: PlansScreenProps) {
  const { userPlan, upgradePlan, plans, fetchPlans, currentUser, fetchCurrentUser } = useAppStore()
  const [loadingPlanId, setLoadingPlanId] = useState<number | null>(null)
  const [highlightBronce, setHighlightBronce] = useState(false)
  const [mobileActivatedInfo, setMobileActivatedInfo] = useState<{ planName: string; panelUrl?: string } | null>(null)

  useEffect(() => {
    if (typeof window !== "undefined") {
      const shouldHighlight = sessionStorage.getItem("palenque_highlight_bronce") === "true"
      if (shouldHighlight) {
        setHighlightBronce(true)
      }
    }
  }, [])

  const handleUpgrade = async (planId: number) => {
    setLoadingPlanId(planId)
    try {
      const res = await upgradePlan(planId)
      await fetchCurrentUser()
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("palenque_highlight_bronce")
      }
      if (res && res.activated && res.isFreePlan && res.isMobile) {
        setMobileActivatedInfo({
          planName: res.planName || "Bronce",
          panelUrl: res.panelUrl,
        })
      }
    } finally {
      setLoadingPlanId(null)
    }
  }

  useEffect(() => {
    // Solo cargamos si el array está vacío para no saturar el servidor
    if (plans.length === 0) {
      fetchPlans()
    }
  }, [fetchPlans, plans.length])

  // Recuperamos la lógica de estilos que tenías originalmente
  const getVisualConfig = (nombre: string) => {
    const name = nombre.toUpperCase()
    if (name.includes("ORO") || name.includes("GOLD")) {
      return {
        icon: Star,
        description: "Para negocios en crecimiento y flotas",
        color: "from-amber-50 to-amber-100 border-amber-200",
        features: [
          "Todo lo del Plan Bronce con mayor capacidad",
          "Hasta 5 Servicios y 5 Rutas activas",
          "Hasta 10 Choferes vinculados",
          "Múltiples Pools y Alianzas B2B",
          "Crear y activar Ofertas Flash",
          "Soporte prioritario",
        ]
      }
    }
    if (name.includes("PLATINO") || name.includes("PLATINUM")) {
      return {
        icon: Crown,
        description: "Para socios VIP y operación sin límites",
        color: "from-purple-50 to-purple-100 border-purple-200",
        features: [
          "Todo lo del Plan Gold sin restricciones",
          "Servicios, Rutas y Choferes ilimitados",
          "Pools y Alianzas B2B ilimitadas",
          "Comisión preferencial más baja (5%)",
          "Análisis avanzado y prioridad en el feed",
          "Gestor de cuenta dedicado",
        ]
      }
    }
    if (name.includes("PRO")) {
      return {
        icon: Gem,
        description: "Para profesionales y servicios",
        color: "from-pink-50 to-pink-100 border-pink-200",
        features: ["Todo del Plan Gratis", "Directorio profesional destacado", "Visibilidad en Marketplace Capa 3", "Herramientas de contratos", "Estadísticas detalladas", "Soporte 24/7"]
      }
    }
    // Default: Plan Bronce / Gratis
    return {
      icon: Zap,
      description: "Ideal para iniciar (1 de cada recurso)",
      color: "from-emerald-50 via-teal-50 to-emerald-100 border-[#91c44a]/50",
      features: [
        "1 Tienda Oficial activa",
        "1 Servicio / experiencia publicada",
        "1 Ruta de transporte y 1 Chofer",
        "1 Pool activo y 1 Alianza B2B con otro negocio",
        "Safe-Flow básico",
        "Soporte por email"
      ]
    }
  }

  return (
    <div className="flex flex-col min-h-full items-center">
      {/* Header - Restaurado con tu degradado original */}
      <div className="bg-gradient-to-br from-primary to-primary/80 px-4 pt-12 pb-6 w-full">
        <div className="max-w-3xl mx-auto w-full">
          <button onClick={onBack} className="mb-4 text-primary-foreground hover:opacity-80">
            ← Atrás
          </button>
          <h1 className="text-2xl font-bold text-primary-foreground">Planes y Membresías</h1>
          <p className="text-primary-foreground/80 text-sm mt-2">Elige el plan perfecto para potenciar Palenque Go</p>
        </div>
      </div>

      {/* Plans Grid - Dinámico pero con todo el estilo visual */}
      <div className="px-4 py-6 space-y-4 pb-24 w-full max-w-3xl mx-auto">
        {plans.map((plan) => {
          const config = getVisualConfig(plan.nombre)
          const Icon = config.icon
          const effectiveUserPlan = (currentUser?.plan || userPlan || ((currentUser?.tipo === "ALIADO" || currentUser?.es_aliado) ? "Bronce" : "")).toLowerCase();
          const planNameLower = plan.nombre.toLowerCase();
          const isCurrentPlan = Boolean(
            effectiveUserPlan && (
              effectiveUserPlan === planNameLower ||
              (effectiveUserPlan.includes("bronce") && planNameLower.includes("bronce")) ||
              (effectiveUserPlan.includes("gold") && planNameLower.includes("gold")) ||
              (effectiveUserPlan.includes("oro") && planNameLower.includes("oro")) ||
              (effectiveUserPlan.includes("plat") && planNameLower.includes("plat"))
            )
          );
          const isProcessingThis = loadingPlanId === plan.id

          return (
            <div
              key={plan.id}
              className={`bg-gradient-to-br ${config.color} rounded-2xl p-6 border-2 transition-all ${
                plan.nombre.toLowerCase().includes("bronce") && highlightBronce
                  ? "ring-4 ring-[#91c44a] shadow-xl border-[#105238]/40"
                  : isCurrentPlan ? "ring-2 ring-primary" : "hover:shadow-lg"
              }`}
            >
              {/* Banner explicativo B2B en plan Bronce */}
              {plan.nombre.toLowerCase().includes("bronce") && (
                <div className="mb-4 bg-[#eaf0e2] dark:bg-[#105238]/40 border border-[#91c44a] rounded-xl p-3 flex items-start gap-2.5 shadow-xs">
                  <Building2 className="w-5 h-5 text-[#105238] dark:text-[#8ee01a] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#105238] dark:text-[#eaf0e2]">
                      Plan para Activar tu Negocio y Proponer Alianzas B2B
                    </p>
                    <p className="text-[11px] text-[#105238]/80 dark:text-[#eaf0e2]/80 leading-snug mt-0.5">
                      Incluye <strong>1 de cada recurso</strong> para empezar gratis: 1 Tienda, 1 Servicio, 1 Ruta, 1 Chofer, 1 Pool y alianza con 1 negocio. ¿Necesitas más? Mejora a Gold o Platinum.
                    </p>
                  </div>
                </div>
              )}

              {/* Plan Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/80 rounded-lg">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">{plan.nombre}</h3>
                    <p className="text-xs text-muted-foreground">{config.description}</p>
                  </div>
                </div>
              </div>

              {/* Price - Ahora viene de tu Admin de Django */}
              <div className="mb-3">
                <p className="text-3xl font-bold text-foreground">
                  ${plan.precio_mensual}
                  <span className="text-sm text-muted-foreground ml-1">/ mes</span>
                </p>
              </div>

              {/* Capacidad / Límites del Plan */}
              {(() => {
                const isBronce = planNameLower.includes("bronce")
                const isPlat = planNameLower.includes("plat")
                const fmt = (n?: number) => (n && n >= 999 ? "Ilimitado" : `${n ?? 1}`)
                const badges = isBronce
                  ? ["1 Tienda", "1 Servicio", "1 Ruta", "1 Chofer", "1 Pool", "1 Alianza B2B"]
                  : isPlat
                  ? ["Tiendas Ilimitadas", "Servicios Ilimitados", "Rutas Ilimitadas", "Choferes Ilimitados", "Pools Ilimitados", "Alianzas Ilimitadas"]
                  : [
                      "1 Tienda",
                      `${fmt((plan as any).limite_productos)} Servicios`,
                      `${fmt((plan as any).limite_rutas)} Rutas`,
                      `${fmt((plan as any).limite_choferes)} Choferes`,
                      "Múltiples Pools",
                      "Múltiples Alianzas B2B",
                    ]
                return (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {badges.map((b) => (
                      <span
                        key={b}
                        className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/85 dark:bg-card/80 text-[#105238] dark:text-[#eaf0e2] border border-[#aeb6a1]/60"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                )
              })()}

              {/* Features - Mezcla de DB y maquetación original */}
              <div className="space-y-2 mb-6">
                {config.features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-foreground">{feature}</span>
                  </div>
                ))}
                {/* Dato dinámico de la comisión de la DB */}
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm font-semibold text-foreground">
                    {plan.comision_plataforma}% comisión en recomendaciones
                  </span>
                </div>
                {plan.permite_rutas && (
                  <div className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm font-bold text-primary">Permite Crear Rutas Abiertas</span>
                  </div>
                )}
              </div>

              {/* CTA Button */}
              {isCurrentPlan ? (
                <Button disabled className="w-full bg-[#105238] text-white font-bold opacity-90 cursor-default shadow-xs border border-[#91c44a]/40">
                  Plan Actual Activo
                </Button>
              ) : (
                <Button
                  disabled={loadingPlanId !== null}
                  className={`w-full font-bold transition-all cursor-pointer ${
                    plan.nombre.toLowerCase().includes("bronce") && highlightBronce
                      ? "bg-[#105238] hover:bg-[#0c3e2a] text-[#8ee01a] animate-pulse ring-4 ring-[#91c44a]/70 shadow-lg text-base py-3"
                      : "bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50"
                  }`}
                  onClick={() => handleUpgrade(plan.id)}
                >
                 {isProcessingThis
                   ? "Procesando..."
                   : plan.nombre.toLowerCase().includes("bronce") && highlightBronce
                   ? `¡Actualizar a ${plan.nombre} (Activar Mi Negocio)!`
                   : `Actualizar a ${plan.nombre}`}
                </Button>
              )}
            </div>
          )
        })}
      </div>

      {/* Info Box - Restaurado */}
      <div className="px-4 pb-6 mt-4">
        <div className="bg-muted/50 border border-border rounded-xl p-4">
          <p className="text-xs text-muted-foreground">
            Todos los planes incluyen acceso completo a Palenque Go. Cancela en cualquier momento sin penalidades. Los precios están sincronizados con tu configuración regional.
          </p>
        </div>
      </div>

      {/* Modal limpio en móvil tras activar Plan Bronce (sin redirigir fuera de la app) */}
      {mobileActivatedInfo && (
        <div
          onClick={() => setMobileActivatedInfo(null)}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-card border border-slate-200 dark:border-border shadow-2xl p-5 space-y-4 text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-muted text-[#105238] dark:text-[#8ee01a] flex items-center justify-center shrink-0">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-foreground">
                  ¡Plan {mobileActivatedInfo.planName} activado!
                </h3>
                <p className="text-xs text-slate-500 dark:text-muted-foreground">
                  Tu negocio ya está habilitado en PalenqueGo
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-muted/50 border border-slate-200/80 dark:border-border p-3.5 space-y-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0 mt-0.5" />
                <p>
                  Te enviamos un correo con los detalles y el enlace directo a tu <strong>Panel de Negocios</strong>.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <Monitor className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0 mt-0.5" />
                <p>
                  Para crear tus servicios, rutas de transporte o alianzas cómodamente, ábrelo preferiblemente en <strong>modo escritorio (PC)</strong> usando el botón <strong>Panel de Negocios</strong> del menú.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <Button
                type="button"
                onClick={() => {
                  setMobileActivatedInfo(null)
                  onBack()
                }}
                className="w-full h-10 rounded-xl bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold text-xs cursor-pointer"
              >
                Entendido, volver al inicio
              </Button>
              {mobileActivatedInfo.panelUrl && (
                <button
                  type="button"
                  onClick={() => {
                    const url = mobileActivatedInfo.panelUrl!
                    setMobileActivatedInfo(null)
                    window.open(url, "_blank")
                  }}
                  className="w-full py-2 text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:text-muted-foreground dark:hover:text-foreground cursor-pointer"
                >
                  Abrir panel aquí en el celular de todas formas
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}