"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { X, Crown, Zap, Star, Gem, LogOut, ChevronRight, CreditCard, Bell, Shield, HelpCircle, Truck, Store, Map, Users, QrCode, Download, Check, Sprout } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAppStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { usePwaInstall } from "@/hooks/use-pwa-install"
import { IosInstallSpotlight } from "@/components/ios-install-spotlight"

interface SidebarMenuProps {
  activeTab: string
  onNavigate: (tab: string) => void
}

export function SidebarMenu({ activeTab, onNavigate }: SidebarMenuProps) {
  const { userPlan, logout, currentUser, isMobileMenuOpen, setMobileMenuOpen, unreadNotificationsCount } = useAppStore()
  const [isMounted, setIsMounted] = useState(false)
  const { isInstalled: isAppInstalled, canNativeInstall, platform, promptInstall } = usePwaInstall()
  const [showIosHint, setShowIosHint] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const handleMobileInstall = async () => {
    if (isAppInstalled) return
    if (canNativeInstall) {
      const result = await promptInstall()
      if (result === "accepted") {
        setMobileMenuOpen(false)
      }
      return
    }
    if (platform === "ios") {
      setMobileMenuOpen(false)
      setShowIosHint(true)
    }
  }

  const plans = [
    { id: "FREE", label: "Plan Gratis", icon: Zap, description: "Acceso básico", color: "bg-blue-100 text-blue-700" },
    { id: "ORO", label: "Partner ORO", icon: Star, description: "Gestor/Turoperador", color: "bg-amber-100 text-amber-700" },
    { id: "PLATINO", label: "Partner PLATINO", icon: Crown, description: "Socio VIP", color: "bg-purple-100 text-purple-700" },
    { id: "PRO", label: "Soporte PRO", icon: Gem, description: "Profesional", color: "bg-pink-100 text-pink-700" },
  ]

  const menuItems = [
    { id: "marketplace", label: "Experiencias", icon: Store },
    { id: "map-explorer", label: "Explorar (Mapa)", icon: Map },
    { id: "pool", label: "Mis Viajes", icon: Users },
    { id: "safeflow", label: "Safe-Flow (Seguridad)", icon: Shield },
    { id: "planes", label: "Planes y Membresías", icon: Crown },
    { id: "pagos-extended", label: "Métodos de Pago", icon: CreditCard },
    { id: "notificaciones", label: "Notificaciones", icon: Bell },
    { id: "privacidad-extended", label: "Privacidad y Seguridad", icon: Shield },
    { id: "soporte-extended", label: "Ayuda y Soporte", icon: HelpCircle },
  ]

  const handleNavigate = (id: string) => {
    onNavigate(id)
    setMobileMenuOpen(false)
  }

  return (
    <>
      {/* Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity" 
          onClick={() => setMobileMenuOpen(false)} 
        />
      )}

      {/* Sidebar Drawer */}
      <div
        className={`fixed left-0 top-0 h-full w-80 max-w-[85vw] bg-card border-r border-border z-50 transform transition-transform duration-300 ease-out overflow-y-auto shadow-2xl flex flex-col ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Cabecera del Drawer con Branding y Botón Cerrar [X] */}
        <div className="p-5 border-b border-border flex items-center justify-between shrink-0 bg-muted/30">
          <div className="flex items-center gap-3">
            <img src="/icon-192.png" alt="Palenque Go" className="w-9 h-9 object-contain rounded-xl shrink-0" />
            <div className="flex flex-col justify-center">
              <h2 className="font-extrabold text-[#105238] dark:text-[#8ee01a] text-base tracking-tight leading-tight">Palenque Go</h2>
              <span className="text-xs text-muted-foreground font-semibold tracking-tight -mt-0.5">Movilidad & Experiencias</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="w-9 h-9 rounded-xl bg-muted/80 hover:bg-muted text-foreground flex items-center justify-center transition-colors active:scale-95"
            title="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-5 flex-1">
          {/* Current Plan */}
          {isMounted && (
            <div className="mb-6 p-4 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl border border-primary/20">
              <p className="text-xs text-muted-foreground mb-2">Plan Actual</p>
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                <p className="font-semibold text-foreground">
                  {currentUser?.plan || ((currentUser?.tipo === "ALIADO" || currentUser?.es_aliado) ? "Bronce" : (userPlan || "Plan Gratis"))}
                </p>
              </div>
            </div>
          )}

          {/* Sección de Chofer / Conductor */}
          {currentUser?.tipo === "CHOFER" && (
            <div className="mb-6 p-3.5 bg-gradient-to-br from-[#105238]/10 to-[#105238]/5 rounded-2xl border-2 border-[#105238]/30 shadow-sm">
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#105238]">Modo Chofer</span>
                <span className={cn(
                  "text-[10px] font-black px-2 py-0.5 rounded-full uppercase",
                  currentUser.kyc_status === 'APPROVED' ? "bg-emerald-100 text-emerald-800" :
                  currentUser.kyc_status === 'PENDING' ? "bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-300" :
                  "bg-amber-100 text-amber-800"
                )}>
                  {currentUser.kyc_status === 'APPROVED' ? 'Aprobado' :
                   currentUser.kyc_status === 'PENDING' ? 'En Revisión' : 'KYC Requerido'}
                </span>
              </div>
              <button
                onClick={() => handleNavigate("conductor")}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all font-bold text-sm bg-[#105238] text-white shadow-sm"
              >
                <div className="flex items-center gap-2.5">
                  <Truck className="w-5 h-5" />
                  <span>Panel de Chofer</span>
                </div>
                <ChevronRight className="w-4 h-4 opacity-70" />
              </button>
            </div>
          )}

          {/* Sección de Aliado Comercial */}
          {currentUser?.tipo === "ALIADO" && (
            <div className="mb-6 p-3.5 bg-gradient-to-br from-[#105238]/10 to-[#105238]/5 rounded-2xl border-2 border-[#105238]/30 shadow-sm">
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#105238]">Modo Aliado</span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full uppercase bg-emerald-100 text-emerald-800">
                  Comercio
                </span>
              </div>
              <a
                href={useAppStore.getState().accessToken ? `https://palenquego.com/panel-aliados/sso/?token=${useAppStore.getState().accessToken}` : "https://palenquego.com/panel-aliados/"}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all font-bold text-sm bg-[#105238] text-white shadow-sm hover:bg-[#0c3e2b]"
              >
                <div className="flex items-center gap-2.5">
                  <Store className="w-5 h-5" />
                  <span>Panel de Negocios</span>
                </div>
                <ChevronRight className="w-4 h-4 opacity-70" />
              </a>
            </div>
          )}

          {/* Sección de Recepción (Dueños y Personal Autorizado) */}
          {currentUser?.tipo !== "CHOFER" && (currentUser?.es_recepcion || currentUser?.es_aliado || currentUser?.tipo === "ALIADO" || (currentUser?.reception_stores?.length ?? 0) > 0) && (
            <div className="mb-6 p-3.5 bg-[#eaf0e2]/70 dark:bg-[#105238]/15 rounded-2xl border border-[#aeb6a1]/60 shadow-2xs">
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#105238] dark:text-[#8ee01a]">
                  Recepción
                </span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full uppercase bg-[#105238] text-[#8ee01a]">
                  QR & Cobro
                </span>
              </div>
              <button
                onClick={() => handleNavigate("recepcion")}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all font-bold text-sm bg-[#105238] text-white shadow-sm hover:bg-[#0c3e2b]"
              >
                <div className="flex items-center gap-2.5">
                  <QrCode className="w-5 h-5 text-[#8ee01a]" />
                  <span>Validar QR / Recepción</span>
                </div>
                <ChevronRight className="w-4 h-4 opacity-70" />
              </button>
            </div>
          )}

          {/* Menu Items */}
          <div className="space-y-2 mb-6">
            {menuItems.map((item) => {
              const IconComponent = item.icon as any
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <IconComponent className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium text-foreground">{item.label}</span>
                  </div>
                  {item.id === "notificaciones" && unreadNotificationsCount > 0 ? (
                    <span className="bg-rose-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-xs">
                      {unreadNotificationsCount}
                    </span>
                  ) : (
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
                  )}
                </button>
              )
            })}
            <Link
              href="/hucha-palenque"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-[#eaf0e2]/70 dark:bg-[#105238]/25 hover:bg-[#eaf0e2] transition-colors group"
            >
              <div className="flex items-center gap-3">
                <Sprout className="w-4 h-4 text-[#105238] dark:text-[#8ee01a]" />
                <span className="text-sm font-bold text-[#105238] dark:text-[#eaf0e2]">Hucha Palenque</span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#105238]" />
            </Link>
          </div>

          {/* Sección Modo App / Descargar en Móvil (Nativo 1 clic en Android, Safari en iOS) */}
          <div className="mb-5 space-y-2">
            {canNativeInstall && !isAppInstalled ? (
              <button
                type="button"
                onClick={handleMobileInstall}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#105238] hover:bg-[#0c3e2b] text-white shadow-xs group cursor-pointer transition-all active:scale-98 text-left"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-white/15 text-[#8ee01a] flex items-center justify-center shrink-0">
                    <Download className="w-4 h-4 stroke-[2.2]" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-xs leading-tight truncate">
                      Descargar App
                    </span>
                    <span className="text-[10px] leading-tight truncate mt-0.5 text-[#eaf0e2]/90">
                      Instalar en tu móvil
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0 text-white/80" />
              </button>
            ) : platform === "ios" && !isAppInstalled ? (
              <>
                <button
                  type="button"
                  onClick={handleMobileInstall}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#105238] hover:bg-[#0c3e2b] text-white shadow-xs group cursor-pointer transition-all active:scale-98 text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-white/15 text-[#8ee01a] flex items-center justify-center shrink-0">
                      <Download className="w-4 h-4 stroke-[2.2]" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-bold text-xs leading-tight truncate">
                        Descargar App
                      </span>
                      <span className="text-[10px] leading-tight truncate mt-0.5 text-[#eaf0e2]/90">
                        Para tu iPhone / iPad
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0 text-white/80" />
                </button>
              </>
            ) : (
              <div className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#eaf0e2]/90 dark:bg-[#105238]/30 border border-[#aeb6a1]/70 dark:border-[#105238] text-[#105238] dark:text-[#eaf0e2] shadow-xs select-none">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-[#105238] text-[#8ee01a] flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-xs leading-tight truncate text-[#105238] dark:text-[#eaf0e2]">
                      App Instalada
                    </span>
                    <span className="text-[10px] leading-tight truncate mt-0.5 text-[#105238]/80 dark:text-[#8ee01a] font-semibold">
                      Modo App Activo
                    </span>
                  </div>
                </div>
                <div className="w-2 h-2 rounded-full bg-[#8ee01a] ring-2 ring-[#105238]/20 shrink-0" title="Activo" />
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="h-px bg-border mb-6" />

          {/* Logout */}
          <Button
            variant="outline"
            className="w-full h-10 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 bg-transparent"
            onClick={logout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Cerrar Sesión
          </Button>
        </div>
      </div>
      <IosInstallSpotlight open={showIosHint} onClose={() => setShowIosHint(false)} />
    </>
  )
}
