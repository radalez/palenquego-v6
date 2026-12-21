"use client"

import { useState, useEffect, useRef } from "react"
import { MobileNav } from "@/components/mobile-nav"
import { SidebarMenu } from "@/components/sidebar-menu"
import { MarketplaceScreen } from "@/components/screens/marketplace-screen"
import { BusinessesScreen } from "@/components/screens/businesses-screen"
import { PoolScreen } from "@/components/screens/pool-screen"
import { SafeFlowScreen } from "@/components/screens/safe-flow-screen"
import { ProfileScreen } from "@/components/screens/profile-screen"
import { BillingScreen } from "@/components/screens/billing-screen"
import { PlansScreen } from "@/components/screens/plans-screen"
import { PaymentsScreen } from "@/components/screens/payments-screen"
import { PaymentsExtendedScreen } from "@/components/screens/payments-extended-screen"
import { NotificationsScreen } from "@/components/screens/notifications-screen"
import { NotificationsExtendedScreen } from "@/components/screens/notifications-extended-screen"
import { PrivacyScreen } from "@/components/screens/privacy-screen"
import { PrivacyExtendedScreen } from "@/components/screens/privacy-extended-screen"
import { SupportScreen } from "@/components/screens/support-screen"
import { SupportExtendedScreen } from "@/components/screens/support-extended-screen"
import { RoutesScreen } from "@/components/screens/routes-screen"
import { SwipeGoScreen } from "@/components/screens/swipe-go-screen"
import { ExploreMapScreen } from "@/components/screens/explore-map-screen"
import { LoginScreen } from "@/components/screens/login-screen"
import { RegisterScreen } from "@/components/screens/register-screen"
import { OnboardingScreen } from "@/components/screens/onboarding-screen"
import { FavoritesScreen } from "@/components/screens/favorites-screen"
import { RecommendationsScreen } from "@/components/screens/recommendations-screen"
import { DriverGPSWidget } from "@/components/driver-gps-widget"
import { DriverScreen } from "@/components/screens/driver-screen"
import { DriverKycScreen } from "@/components/screens/driver-kyc-screen"
import { ReceptionScreen } from "@/components/screens/reception-screen"
import { ShareInviteModal } from "@/components/share-invite-modal"
import { PoolPaymentModal } from "@/components/pool-payment-modal"
import { InstallPWABanner } from "@/components/install-pwa-banner"
import { DesktopSidebar, DesktopFloatingIconRail } from "@/components/desktop-sidebar"
import { useAppStore, API_BASE } from "@/lib/store"
import { Truck, X, ChevronRight, Store, Monitor, Check, ShieldCheck, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"

type ActiveTab =
  | "marketplace"
  | "servicios"
  | "businesses"
  | "pool"
  | "safeflow"
  | "profile"
  | "rutas"
  | "rutas-classic"
  | "conductor"
  | "recepcion"
  | "reception"
  | "kyc"
  | "billing"
  | "planes"
  | "pagos"
  | "pagos-extended"
  | "notificaciones"
  | "notificaciones-extended"
  | "privacidad"
  | "privacidad-extended"
  | "soporte"
  | "soporte-extended"
  | "favoritos"
  | "recomendaciones"
  | "map-explorer"

export default function Home() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("marketplace")
  const previousTabBeforeGoRef = useRef<ActiveTab>("marketplace")
  const prevUserIdRef = useRef<number | null>(null)
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    if (activeTab !== "rutas") {
      previousTabBeforeGoRef.current = activeTab
    }
  }, [activeTab])

  const isAuthenticated = useAppStore((state) => state.isAuthenticated)
  const hasCompletedOnboarding = useAppStore((state) => state.hasCompletedOnboarding)
  const hasChosenIntentions = useAppStore((state) => state.hasChosenIntentions)
  const completeOnboarding = useAppStore((state) => state.completeOnboarding)
  const currentUser = useAppStore((state) => state.currentUser)
  const userIntentions = useAppStore((state) => state.userIntentions)
  const fetchCurrentUser = useAppStore((state) => state.fetchCurrentUser)

  // Hidratación segura para evitar parpadeos de la pantalla de inicio de sesión
  useEffect(() => {
    setIsHydrated(true)
  }, [])

  // Refrescar perfil y estado KYC en tiempo real desde el backend
  useEffect(() => {
    fetchCurrentUser().then(() => {
      useAppStore.getState().fetchNotifications();
      useAppStore.getState().fetchUserLikes();
    })
  }, [fetchCurrentUser])

  // Refresco periódico de notificaciones para recibir recordatorios o alertas push en vivo
  useEffect(() => {
    if (!isAuthenticated) return
    const timer = setInterval(() => {
      useAppStore.getState().fetchNotifications()
    }, 60000)
    return () => clearInterval(timer)
  }, [isAuthenticated])

  // Intercepción y cambio infalible de sesión cuando se llega con tokens en la URL (?auth_token=...&refresh_token=...)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const urlParams = new URLSearchParams(window.location.search);
    const authToken = urlParams.get("auth_token");
    const refreshToken = urlParams.get("refresh_token");

    if (authToken) {
      // 1. Purgar completamente la sesión anterior para evitar mezclar usuarios, reservas o estados de chofer
      useAppStore.getState().logout();

      // 2. Establecer nuevos tokens
      useAppStore.getState().setTokens(authToken, refreshToken || "");

      // 3. Obtener el perfil del nuevo usuario, sus favoritos, notificaciones y recomendaciones
      useAppStore.getState().fetchCurrentUser().then(() => {
        useAppStore.getState().fetchNotifications();
        useAppStore.getState().fetchUserLikes();
        useAppStore.getState().fetchRecommendations();
        const url = new URL(window.location.href);
        url.searchParams.delete("auth_token");
        url.searchParams.delete("refresh_token");
        window.history.replaceState({}, document.title, url.pathname + (url.search ? url.search : ""));
      });
    }
  }, []);

  // Soporte para regresar a la pestaña de origen (?tab=marketplace o retorno desde detalle/sessionStorage)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const urlParams = new URLSearchParams(window.location.search);
    const tabParam = urlParams.get("tab") as ActiveTab;
    const modeParam = urlParams.get("mode");
    if (modeParam === "b2b") {
      sessionStorage.setItem("palenque_b2b_mode", "true");
      sessionStorage.removeItem("palenque_promoter_mode");
      sessionStorage.removeItem("palenque_driver_apply_mode");
    } else if (modeParam === "promoter") {
      sessionStorage.setItem("palenque_promoter_mode", "true");
      sessionStorage.removeItem("palenque_b2b_mode");
    } else if (modeParam === "driver") {
      sessionStorage.setItem("palenque_driver_apply_mode", "true");
      sessionStorage.removeItem("palenque_b2b_mode");
    }
    const authParam = urlParams.get("auth");
    if (authParam === "register" || authParam === "login") {
      setAuthView(authParam);
    }
    const returnTab = sessionStorage.getItem("palenque_return_tab") as ActiveTab;
    const currentTipo = useAppStore.getState().currentUser?.tipo;
    const isRestrictedDriverTab = (t: string | null) =>
      (t === "conductor" || t === "kyc") && Boolean(currentTipo && currentTipo !== "CHOFER");

    if (tabParam) {
      const safeTab: ActiveTab = isRestrictedDriverTab(tabParam) ? "marketplace" : tabParam;
      setActiveTab(safeTab);
      sessionStorage.setItem("palenque-active-tab", safeTab);
      sessionStorage.removeItem("palenque_return_tab");
      const url = new URL(window.location.href);
      url.searchParams.delete("tab");
      window.history.replaceState({}, document.title, url.pathname + (url.search ? url.search : ""));
    } else if (returnTab) {
      const safeReturn: ActiveTab = isRestrictedDriverTab(returnTab) ? "marketplace" : returnTab;
      setActiveTab(safeReturn);
      sessionStorage.setItem("palenque-active-tab", safeReturn);
      sessionStorage.removeItem("palenque_return_tab");
    }
  }, []);

  const [showOnboarding, setShowOnboarding] = useState(false)
  const [authView, setAuthView] = useState<"login" | "register">("login")
  const [showShareModal, setShowShareModal] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showChoferModal, setShowChoferModal] = useState(false)
  const [showBusinessBronceModal, setShowBusinessBronceModal] = useState(false)
  const [showDriverPromptModal, setShowDriverPromptModal] = useState(false)
  const [showAmbassadorPromptModal, setShowAmbassadorPromptModal] = useState(false)
  const [showB2BPromptModal, setShowB2BPromptModal] = useState(false)
  const [isDesktopSidebarCollapsed, setIsDesktopSidebarCollapsed] = useState(true)
  const bronceReminderTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [prefsClosedTick, setPrefsClosedTick] = useState(0)

  useEffect(() => {
    if (typeof window === "undefined") return
    const onPrefsClosed = () => setPrefsClosedTick((t) => t + 1)
    window.addEventListener("palenque:prefs_closed", onPrefsClosed)
    return () => {
      window.removeEventListener("palenque:prefs_closed", onPrefsClosed)
      if (bronceReminderTimerRef.current) {
        clearTimeout(bronceReminderTimerRef.current)
      }
    }
  }, [])

  const dismissAndScheduleBronceReminder = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("palenque_business_bronce_prompt_dismissed", "true")
    }
    setShowBusinessBronceModal(false)

    const state = useAppStore.getState()
    const token =
      state.accessToken || (typeof window !== "undefined" ? localStorage.getItem("access_token") : null)
    if (!token) return
    if (typeof window !== "undefined" && sessionStorage.getItem("palenque_bronce_reminder_scheduled") === "true") {
      return
    }
    if (typeof window !== "undefined") {
      sessionStorage.setItem("palenque_bronce_reminder_scheduled", "true")
    }

    fetch(`${API_BASE}/accounts/business-bronce-reminder/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({}),
    }).catch(() => {})

    if (bronceReminderTimerRef.current) {
      clearTimeout(bronceReminderTimerRef.current)
    }
    bronceReminderTimerRef.current = setTimeout(() => {
      const latest = useAppStore.getState()
      const userNow = latest.currentUser
      if (
        latest.isAuthenticated &&
        userNow &&
        userNow.tipo !== "ALIADO" &&
        userNow.tipo !== "CHOFER" &&
        !userNow.es_aliado &&
        !userNow.plan
      ) {
        latest.fetchNotifications()
        latest.sendNotification(
          "Activa tu Negocio gratis con Plan Bronce",
          "Aún tienes pendiente habilitar tu tienda. Toca la campana para ir a Planes y activar Bronce ($0/mes)."
        )
      }
    }, 182000)
  }

  useEffect(() => {
    if (typeof window === "undefined") return
    const needsBronceActivation = Boolean(
      isHydrated &&
        isAuthenticated &&
        hasCompletedOnboarding &&
        hasChosenIntentions &&
        !showOnboarding &&
        userIntentions?.isBusinessOwner &&
        currentUser?.tipo !== "CHOFER" &&
        currentUser?.tipo !== "ALIADO" &&
        !currentUser?.es_aliado &&
        !currentUser?.plan &&
        activeTab !== "planes"
    )
    if (!needsBronceActivation) {
      setShowBusinessBronceModal(false)
      return
    }
    const hasPrefsConfigured = Boolean(localStorage.getItem("palenque_experiencias_prefs"))
    if (activeTab === "marketplace" && !hasPrefsConfigured) {
      setShowBusinessBronceModal(false)
      return
    }
    const dismissed = sessionStorage.getItem("palenque_business_bronce_prompt_dismissed") === "true"
    if (!dismissed) {
      setShowBusinessBronceModal(true)
    }
  }, [
    isHydrated,
    isAuthenticated,
    hasCompletedOnboarding,
    hasChosenIntentions,
    showOnboarding,
    userIntentions?.isBusinessOwner,
    currentUser?.tipo,
    currentUser?.es_aliado,
    currentUser?.plan,
    activeTab,
    prefsClosedTick,
  ])

  const dismissDriverPrompt = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("palenque_driver_prompt_dismissed", "true")
    }
    setShowDriverPromptModal(false)

    const state = useAppStore.getState()
    const token =
      state.accessToken || (typeof window !== "undefined" ? localStorage.getItem("access_token") : null)
    if (!token) return
    if (typeof window !== "undefined" && sessionStorage.getItem("palenque_driver_reminder_scheduled") === "true") {
      return
    }
    if (typeof window !== "undefined") {
      sessionStorage.setItem("palenque_driver_reminder_scheduled", "true")
    }

    fetch(`${API_BASE}/accounts/business-bronce-reminder/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ kind: "driver" }),
    }).catch(() => {})

    setTimeout(() => {
      const latest = useAppStore.getState()
      const userNow = latest.currentUser
      if (latest.isAuthenticated && userNow && userNow.tipo !== "ALIADO" && userNow.tipo !== "CHOFER") {
        latest.fetchNotifications()
        latest.sendNotification(
          "Postúlate como Chofer en PalenqueGo",
          "Aún tienes pendiente postularte a una flota. Toca la campana para ver empresas buscando choferes."
        )
      }
    }, 182000)
  }

  useEffect(() => {
    if (typeof window === "undefined") return
    const needsDriverPrompt = Boolean(
      isHydrated &&
        isAuthenticated &&
        hasCompletedOnboarding &&
        hasChosenIntentions &&
        !showOnboarding &&
        userIntentions?.wantsToDrive &&
        !userIntentions?.isBusinessOwner &&
        currentUser?.tipo !== "CHOFER" &&
        currentUser?.tipo !== "ALIADO" &&
        !currentUser?.es_aliado &&
        !currentUser?.es_chofer &&
        activeTab !== "businesses"
    )
    if (!needsDriverPrompt) {
      setShowDriverPromptModal(false)
      return
    }
    const hasPrefsConfigured = Boolean(localStorage.getItem("palenque_experiencias_prefs"))
    if (activeTab === "marketplace" && !hasPrefsConfigured) {
      setShowDriverPromptModal(false)
      return
    }
    const dismissed = sessionStorage.getItem("palenque_driver_prompt_dismissed") === "true"
    if (!dismissed) {
      setShowDriverPromptModal(true)
    }
  }, [
    isHydrated,
    isAuthenticated,
    hasCompletedOnboarding,
    hasChosenIntentions,
    showOnboarding,
    userIntentions?.wantsToDrive,
    userIntentions?.isBusinessOwner,
    currentUser?.tipo,
    currentUser?.es_aliado,
    currentUser?.es_chofer,
    activeTab,
    prefsClosedTick,
  ])

  const dismissAmbassadorPrompt = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("palenque_ambassador_prompt_dismissed", "true")
    }
    setShowAmbassadorPromptModal(false)

    const state = useAppStore.getState()
    const token =
      state.accessToken || (typeof window !== "undefined" ? localStorage.getItem("access_token") : null)
    if (!token) return
    if (typeof window !== "undefined" && sessionStorage.getItem("palenque_ambassador_reminder_scheduled") === "true") {
      return
    }
    if (typeof window !== "undefined") {
      sessionStorage.setItem("palenque_ambassador_reminder_scheduled", "true")
    }

    fetch(`${API_BASE}/accounts/business-bronce-reminder/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ kind: "ambassador" }),
    }).catch(() => {})

    setTimeout(() => {
      const latest = useAppStore.getState()
      const userNow = latest.currentUser
      if (latest.isAuthenticated && userNow && userNow.tipo !== "ALIADO") {
        latest.fetchNotifications()
        latest.sendNotification(
          "Gana comisiones como Embajador",
          "Aún tienes pendiente postularte como Embajador. Toca la campana para elegir comercios y ganar comisiones."
        )
      }
    }, 182000)
  }

  useEffect(() => {
    if (typeof window === "undefined") return
    const needsAmbassadorPrompt = Boolean(
      isHydrated &&
        isAuthenticated &&
        hasCompletedOnboarding &&
        hasChosenIntentions &&
        !showOnboarding &&
        userIntentions?.wantsToLeadPools &&
        !userIntentions?.isBusinessOwner &&
        !userIntentions?.wantsToDrive &&
        activeTab !== "businesses"
    )
    if (!needsAmbassadorPrompt) {
      setShowAmbassadorPromptModal(false)
      return
    }
    const hasPrefsConfigured = Boolean(localStorage.getItem("palenque_experiencias_prefs"))
    if (activeTab === "marketplace" && !hasPrefsConfigured) {
      setShowAmbassadorPromptModal(false)
      return
    }
    const dismissed = sessionStorage.getItem("palenque_ambassador_prompt_dismissed") === "true"
    if (!dismissed) {
      setShowAmbassadorPromptModal(true)
    }
  }, [
    isHydrated,
    isAuthenticated,
    hasCompletedOnboarding,
    hasChosenIntentions,
    showOnboarding,
    userIntentions?.wantsToLeadPools,
    userIntentions?.isBusinessOwner,
    userIntentions?.wantsToDrive,
    activeTab,
    prefsClosedTick,
  ])

  const dismissB2BPrompt = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("palenque_b2b_prompt_dismissed", "true")
    }
    setShowB2BPromptModal(false)
  }

  useEffect(() => {
    if (typeof window === "undefined") return
    const isAliado = Boolean(currentUser?.es_aliado || currentUser?.tipo === "ALIADO")
    const isBroncePlan = Boolean(currentUser?.plan && currentUser.plan.toLowerCase().includes("bronce"))
    const hasServiceOrRoute = Boolean((currentUser as any)?.has_service_or_route)
    const hasB2BPartner = Boolean((currentUser as any)?.has_b2b_partner)

    const needsB2BPrompt = Boolean(
      isHydrated &&
        isAuthenticated &&
        hasCompletedOnboarding &&
        hasChosenIntentions &&
        !showOnboarding &&
        isAliado &&
        isBroncePlan &&
        hasServiceOrRoute &&
        !hasB2BPartner &&
        activeTab !== "businesses"
    )
    if (!needsB2BPrompt) {
      setShowB2BPromptModal(false)
      return
    }
    const hasPrefsConfigured = Boolean(localStorage.getItem("palenque_experiencias_prefs"))
    if (activeTab === "marketplace" && !hasPrefsConfigured) {
      setShowB2BPromptModal(false)
      return
    }
    const dismissed = sessionStorage.getItem("palenque_b2b_prompt_dismissed") === "true"
    if (!dismissed) {
      setShowB2BPromptModal(true)
    }
  }, [
    isHydrated,
    isAuthenticated,
    hasCompletedOnboarding,
    hasChosenIntentions,
    showOnboarding,
    currentUser?.es_aliado,
    currentUser?.tipo,
    currentUser?.plan,
    (currentUser as any)?.has_service_or_route,
    (currentUser as any)?.has_b2b_partner,
    activeTab,
    prefsClosedTick,
  ])

  // Purga automática de pestañas y GPS fantasma al cerrar sesión, cambiar de cuenta o cambiar de rol
  useEffect(() => {
    if (!isAuthenticated) {
      prevUserIdRef.current = null
      if (activeTab !== "marketplace") {
        setActiveTab("marketplace")
      }
      setShowChoferModal(false)
      useAppStore.getState().stopDriverTracking()
      return
    }

    const uid = currentUser?.id ? Number(currentUser.id) : null
    if (uid && prevUserIdRef.current !== null && prevUserIdRef.current !== uid) {
      prevUserIdRef.current = uid
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("palenque-active-tab")
        sessionStorage.removeItem("palenque_return_tab")
      }
      if (currentUser?.tipo !== "CHOFER") {
        useAppStore.getState().stopDriverTracking()
        setActiveTab("marketplace")
      }
      return
    }
    if (uid) {
      prevUserIdRef.current = uid
    }

    // Guardia estricta por rol sobre la pestaña activa
    if ((activeTab === "conductor" || activeTab === "kyc") && uid && currentUser?.tipo !== "CHOFER") {
      useAppStore.getState().stopDriverTracking()
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("palenque-active-tab")
      }
      setActiveTab("marketplace")
      return
    }

    if (
      (activeTab === "recepcion" || activeTab === "reception") &&
      uid &&
      (currentUser?.tipo === "CHOFER" ||
        !(currentUser?.es_recepcion || currentUser?.es_aliado || currentUser?.tipo === "ALIADO"))
    ) {
      setActiveTab("marketplace")
    }
  }, [
    isAuthenticated,
    activeTab,
    currentUser?.id,
    currentUser?.tipo,
    currentUser?.es_recepcion,
    currentUser?.es_aliado,
    activeTab,
  ])

  // Mostrar modal de bienvenida explicativo únicamente a choferes con KYC sin verificar (UNVERIFIED)
  useEffect(() => {
    if (currentUser?.tipo !== 'CHOFER') {
      setShowChoferModal(false)
      return
    }
    if (currentUser?.kyc_status === 'UNVERIFIED' || !currentUser?.kyc_status) {
      const dismissed = sessionStorage.getItem('chofer-modal-dismissed')
      if (!dismissed) {
        setShowChoferModal(true)
      }
    }
  }, [currentUser])

  // Mantener al chofer en su panel únicamente en inicio de sesión limpio si no hay otra pestaña solicitada
  useEffect(() => {
    if (currentUser?.tipo === 'CHOFER' && typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const tabParam = urlParams.get("tab");
      const returnTab = sessionStorage.getItem("palenque_return_tab");
      const activeTabSaved = sessionStorage.getItem("palenque-active-tab");

      // Si el usuario viene navegando en otra pestaña (ej. Servicios/marketplace), NUNCA redirigir a chofer
      if (tabParam || returnTab || (activeTabSaved && activeTabSaved !== 'conductor')) {
        return;
      }

      const gpsActive = sessionStorage.getItem('chofer-gps-active');
      if (!gpsActive && !activeTabSaved) {
        setActiveTab('conductor' as ActiveTab);
        return;
      }
    }
  }, [currentUser]);

  // Guardar la pestaña activa actual en sessionStorage solo para chofer
  useEffect(() => {
    if (currentUser?.tipo === 'CHOFER') {
      sessionStorage.setItem("palenque-active-tab", activeTab);
    }
  }, [activeTab, currentUser]);
  const [selectedPoolForShare, setSelectedPoolForShare] = useState<any>(null)
  const [selectedPoolForPayment, setSelectedPoolForPayment] = useState<any>(null)
  
  // Para soporte de queries en URL (si se necesita)
  const [, setQueryParams] = useState<Record<string, string>>({})

  const handleLoginSuccess = () => {
    if (typeof window !== "undefined") {
      const pendingRedirect = sessionStorage.getItem("palenque_post_auth_redirect")
      if (pendingRedirect && hasCompletedOnboarding && hasChosenIntentions) {
        sessionStorage.removeItem("palenque_post_auth_redirect")
        window.location.href = pendingRedirect
        return
      }
    }
    setShowOnboarding(true)
  }

  const handleOnboardingComplete = () => {
    completeOnboarding()
    setShowOnboarding(false)
    if (typeof window !== "undefined") {
      const pendingRedirect = sessionStorage.getItem("palenque_post_auth_redirect")
      if (pendingRedirect) {
        sessionStorage.removeItem("palenque_post_auth_redirect")
        window.location.href = pendingRedirect
      }
    }
  }

  const handleNavigateToBilling = () => {
    setActiveTab("billing")
  }

  const handleBack = () => {
    setActiveTab("profile")
  }

  const handleOpenShare = (pool: any) => {
    setSelectedPoolForShare(pool)
    setShowShareModal(true)
  }

  const handleOpenPayment = (pool: any) => {
    setSelectedPoolForPayment(pool)
    setShowPaymentModal(true)
  }

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-[#105238] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return authView === "register" ? (
      <RegisterScreen 
        onRegisterSuccess={() => setAuthView("login")} 
        onBackToLogin={() => setAuthView("login")} 
      />
    ) : (
      <LoginScreen 
        onLoginSuccess={handleLoginSuccess} 
        onShowRegister={() => setAuthView("register")} 
      />
    )
  }

  if (showOnboarding || !hasCompletedOnboarding || !hasChosenIntentions) {
    return <OnboardingScreen onComplete={handleOnboardingComplete} />
  }

  const isMapExplorer = activeTab === "map-explorer"
  const isSwipeGo = activeTab === "rutas"

  const isMainTab =
    activeTab === "map-explorer" ||
    activeTab === "marketplace" ||
    activeTab === "businesses" ||
    activeTab === "pool" ||
    activeTab === "safeflow" ||
    activeTab === "profile" ||
    activeTab === "rutas" ||
    activeTab === "rutas-classic"

  return (
    <div className="min-h-screen bg-background flex w-full overflow-hidden">
      {/* Desktop Sidebar (se oculta en modo escritorio dentro de Go / rutas, que usa su propio panel lateral estilo Tinder) */}
      {!isSwipeGo && !isDesktopSidebarCollapsed && (
        <div className="hidden lg:block h-screen flex-shrink-0 relative z-20 transition-all duration-300">
          <DesktopSidebar 
            activeTab={activeTab} 
            onNavigate={(tab) => {
              setActiveTab(tab as ActiveTab)
              setIsDesktopSidebarCollapsed(true)
            }} 
            onToggleCollapse={() => setIsDesktopSidebarCollapsed(true)}
          />
        </div>
      )}

      {/* Barra Flotante de Iconos en Escritorio cuando el menú lateral está colapsado / al hacer scroll */}
      {!isSwipeGo && isDesktopSidebarCollapsed && (
        <DesktopFloatingIconRail
          activeTab={activeTab}
          onNavigate={(tab) => setActiveTab(tab as ActiveTab)}
          onExpand={() => setIsDesktopSidebarCollapsed(false)}
        />
      )}

      {/* Main Content Area */}
      <main className={`explore-main-shell flex-1 flex flex-col relative h-screen overflow-hidden w-full ${isMapExplorer || isSwipeGo ? 'max-w-none' : 'lg:max-w-none max-w-md'} ${!isSwipeGo && isDesktopSidebarCollapsed ? 'lg:pl-16' : ''} mx-auto shadow-2xl lg:shadow-none bg-background transition-all duration-200`}>
        <InstallPWABanner />

        {/* Widget GPS flotante para choferes (solo cuando NO están en su panel) */}
        {currentUser?.tipo === 'CHOFER' && activeTab !== 'conductor' && <DriverGPSWidget onNavigate={(tab) => setActiveTab(tab as ActiveTab)} />}
        {/* Mobile Sidebar Menu Drawer (controlled globally via isMobileMenuOpen) */}
        <div className="lg:hidden">
          <SidebarMenu activeTab={activeTab} onNavigate={(tab) => setActiveTab(tab as ActiveTab)} />
        </div>

        {/* Screen Content */}
        <div id="main-scroll-container" className={`flex-1 ${isMapExplorer ? 'h-full overflow-hidden' : isSwipeGo ? 'h-full overflow-y-auto lg:overflow-hidden custom-scrollbar pb-16 lg:pb-0' : 'overflow-y-auto custom-scrollbar pb-16 lg:pb-0'}`}>
        {(activeTab === "marketplace" || activeTab === "servicios") && (
          <MarketplaceScreen
            onNavigate={(tab) => setActiveTab(tab as ActiveTab)}
          />
        )}
        {activeTab === "businesses" && (
          <BusinessesScreen onNavigate={(tab) => setActiveTab(tab as ActiveTab)} />
        )}
        {activeTab === "pool" && <PoolScreen onOpenShare={handleOpenShare} onOpenPayment={handleOpenPayment} onNavigate={(tab) => setActiveTab(tab as ActiveTab)} />}
        {activeTab === "safeflow" && <SafeFlowScreen onNavigate={(tab) => setActiveTab(tab as ActiveTab)} />}
        
        {/* Nueva vista Tinder-Style para "Go" (rutas) */}
        {activeTab === "rutas" && (
          <SwipeGoScreen
            onNavigate={(tab) => setActiveTab(tab as ActiveTab)}
            onBack={() => setActiveTab(previousTabBeforeGoRef.current || "marketplace")}
          />
        )}

        {/* Vista Exploración Mapa Rutas */}
        {activeTab === "map-explorer" && (
          <ExploreMapScreen
             onBack={() => setActiveTab("marketplace")}
             onNavigate={(tab) => setActiveTab(tab as ActiveTab)}
             onToggleDesktopSidebar={() => setIsDesktopSidebarCollapsed(prev => !prev)}
             isDesktopSidebarCollapsed={isDesktopSidebarCollapsed}
          />
        )}

        {/* Panel del Conductor (exclusivo para CHOFER) */}
        {activeTab === "conductor" && currentUser?.tipo === "CHOFER" && <DriverScreen onNavigate={(tab) => setActiveTab(tab as ActiveTab)} />}

        {/* Panel de Recepción (Comercios y Personal Autorizado, nunca CHOFER) */}
        {(activeTab === "recepcion" || activeTab === "reception") &&
          currentUser?.tipo !== "CHOFER" &&
          (currentUser?.es_recepcion || currentUser?.es_aliado || currentUser?.tipo === "ALIADO") && (
          <ReceptionScreen onNavigate={(tab) => setActiveTab(tab as ActiveTab)} />
        )}
        
        {/* Vista Clásica de Rutas */}
        {activeTab === "rutas-classic" && (
          <div className="w-full h-full relative">
            <RoutesScreen onNavigate={(tab) => setActiveTab(tab as ActiveTab)} />
          </div>
        )}
        {activeTab === "profile" && <ProfileScreen onNavigateToBilling={handleNavigateToBilling} onNavigateToSettings={(tab) => setActiveTab(tab as ActiveTab)} />}
        {activeTab === "kyc" && currentUser?.tipo === "CHOFER" && <DriverKycScreen user={currentUser} onNavigate={(tab) => setActiveTab(tab as ActiveTab)} />}
        {activeTab === "favoritos" && <FavoritesScreen onBack={() => setActiveTab("profile")} />}
        {activeTab === "recomendaciones" && <RecommendationsScreen onBack={() => setActiveTab("profile")} />}
        {activeTab === "billing" && <BillingScreen onBack={handleBack} />}
        {activeTab === "planes" && <PlansScreen onBack={handleBack} />}
        {activeTab === "pagos" && <PaymentsScreen onBack={handleBack} />}
        {activeTab === "pagos-extended" && <PaymentsExtendedScreen onBack={() => setActiveTab("pagos")} />}
        {activeTab === "notificaciones" && <NotificationsScreen onBack={handleBack} onNavigate={(tab) => setActiveTab(tab as ActiveTab)} />}
        {activeTab === "notificaciones-extended" && <NotificationsScreen onBack={handleBack} onNavigate={(tab) => setActiveTab(tab as ActiveTab)} />}
        {activeTab === "privacidad" && <PrivacyScreen onBack={handleBack} />}
        {activeTab === "privacidad-extended" && <PrivacyExtendedScreen onBack={() => setActiveTab("privacidad")} />}
        {activeTab === "soporte" && <SupportScreen onBack={handleBack} />}
        {activeTab === "soporte-extended" && <SupportExtendedScreen onBack={() => setActiveTab("soporte")} />}
      </div>

      {/* Modals */}
      {showShareModal && selectedPoolForShare && (
        <ShareInviteModal
          poolId={selectedPoolForShare.id}
          poolName={selectedPoolForShare.serviceName}
          spotPrice={selectedPoolForShare.totalPrice / selectedPoolForShare.targetMembers}
          spotsLeft={selectedPoolForShare.targetMembers - selectedPoolForShare.currentMembers}
          onClose={() => setShowShareModal(false)}
        />
      )}

      {showPaymentModal && selectedPoolForPayment && (
        <PoolPaymentModal
          poolId={selectedPoolForPayment.id}
          poolName={selectedPoolForPayment.serviceName}
          totalPrice={selectedPoolForPayment.totalPrice}
          targetMembers={selectedPoolForPayment.targetMembers}
          currentMembers={selectedPoolForPayment.currentMembers}
          onClose={() => {
            setShowPaymentModal(false)
            setActiveTab("pool")
          }}
          onSuccess={() => {
            console.log("[v0] Pool payment successful")
          }}
        />
      )}

      {/* Modal de Bienvenida para Choferes */}
      {showChoferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card border-2 border-[#105238]/30 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
            <button 
              onClick={() => {
                sessionStorage.setItem('chofer-modal-dismissed', 'true');
                setShowChoferModal(false);
              }}
              className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#105238]/10 text-[#105238] rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Truck className="w-8 h-8" />
              </div>

              <span className="inline-block px-3 py-1 bg-[#105238]/10 text-[#105238] text-[11px] font-black rounded-full uppercase tracking-wider mb-2">
                Equipo Oficial de Transporte
              </span>
              
              <h3 className="text-xl font-black text-foreground mb-2">¡Bienvenido a PalenqueGo!</h3>
              <p className="text-muted-foreground text-xs leading-relaxed mb-6">
                Has sido registrado como conductor de transporte. Para comenzar a recibir rutas asignadas y operar el GPS de tu vehículo, necesitamos que completes tu <strong>verificación de identidad (KYC)</strong> subiendo las fotos de tu licencia y documento de identidad.
              </p>

              <div className="space-y-3">
                <Button
                  onClick={() => {
                    sessionStorage.setItem('chofer-modal-dismissed', 'true');
                    setShowChoferModal(false);
                    setActiveTab('conductor');
                  }}
                  className="w-full h-12 bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold rounded-xl shadow-md text-sm"
                >
                  Subir Mis Documentos Ahora &rarr;
                </Button>
                <div>
                  <button
                    onClick={() => {
                      sessionStorage.setItem('chofer-modal-dismissed', 'true');
                      setShowChoferModal(false);
                    }}
                    className="text-xs text-muted-foreground hover:text-foreground font-semibold py-1.5 transition-colors"
                  >
                    Lo haré más tarde
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de activación de Plan Bronce para cuentas nuevas con intención de Negocio */}
      {showBusinessBronceModal && (
        <div
          onClick={dismissAndScheduleBronceReminder}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-3xl p-6 max-w-md w-full shadow-2xl relative animate-in zoom-in-95 duration-200 space-y-4"
          >
            <button
              type="button"
              onClick={dismissAndScheduleBronceReminder}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-muted flex items-center justify-center text-slate-500 cursor-pointer transition-colors"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center pt-1">
              <img
                src="/images/palenquego-negocio.webp"
                alt="Activa tu negocio en PalenqueGo"
                className="w-64 h-40 object-contain mb-2 select-none"
              />
              <h3 className="text-xl font-black text-slate-900 dark:text-foreground leading-tight">
                Activa tu negocio en PalenqueGo
              </h3>
              <p className="text-sm font-extrabold text-[#105238] dark:text-[#8ee01a] mt-1">
                Plan Bronce gratuito ($0/mes)
              </p>
            </div>

            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 px-1">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0" />
                <span>Publica tus servicios, tours y experiencias</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0" />
                <span>Crea rutas de transporte y gestiona reservas</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0" />
                <span>Promociona tu negocio con otros aliados</span>
              </li>
            </ul>

            <div className="rounded-2xl bg-slate-50 dark:bg-muted/50 border border-slate-200/80 dark:border-border p-3 flex items-start gap-2.5">
              <Monitor className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0 mt-0.5" />
              <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                <strong className="text-slate-900 dark:text-foreground">Tip de uso:</strong> Para administrar tu negocio y aprovechar mejor todos los recursos, te recomendamos usar el <strong>Panel de Negocios en modo escritorio (PC)</strong>.
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={dismissAndScheduleBronceReminder}
                className="flex-1 h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-muted dark:hover:bg-muted/80 text-slate-700 dark:text-foreground font-bold text-xs cursor-pointer transition-colors"
              >
                Mejor luego
              </button>
              <Button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    sessionStorage.setItem("palenque_business_bronce_prompt_dismissed", "true")
                    sessionStorage.setItem("palenque_highlight_bronce", "true")
                  }
                  setShowBusinessBronceModal(false)
                  setActiveTab("planes")
                }}
                className="flex-[1.5] h-11 rounded-2xl bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold text-xs cursor-pointer shadow-sm"
              >
                Activar gratis
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de postulación para cuentas nuevas con intención de Chofer */}
      {showDriverPromptModal && (
        <div
          onClick={dismissDriverPrompt}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-3xl p-6 max-w-md w-full shadow-2xl relative animate-in zoom-in-95 duration-200 space-y-4"
          >
            <button
              type="button"
              onClick={dismissDriverPrompt}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-muted flex items-center justify-center text-slate-500 cursor-pointer transition-colors"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center pt-1">
              <img
                src="/images/palenquego-chofer.webp"
                alt="Postúlate como chofer en PalenqueGo"
                className="w-64 h-40 object-contain mb-2 select-none"
              />
              <h3 className="text-xl font-black text-slate-900 dark:text-foreground leading-tight">
                Conduce y genera ingresos en PalenqueGo
              </h3>
              <p className="text-sm font-extrabold text-[#105238] dark:text-[#8ee01a] mt-1">
                Postúlate con empresas oficiales de la red
              </p>
            </div>

            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 px-1">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0" />
                <span>Postúlate a flotas activas o recibe invitación directa</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0" />
                <span>Rutas vigiladas en vivo con GPS Safe-Flow</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0" />
                <span>Control de pasajeros que suben, bajan y boletos</span>
              </li>
            </ul>

            <div className="rounded-2xl bg-slate-50 dark:bg-muted/50 border border-slate-200/80 dark:border-border p-3 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0 mt-0.5" />
              <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                <strong className="text-slate-900 dark:text-foreground">Tip de uso:</strong> Ten a mano tu licencia e identidad (KYC) para que la empresa apruebe tu perfil rápido.
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={dismissDriverPrompt}
                className="flex-1 h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-muted dark:hover:bg-muted/80 text-slate-700 dark:text-foreground font-bold text-xs cursor-pointer transition-colors"
              >
                Mejor luego
              </button>
              <Button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    sessionStorage.setItem("palenque_driver_prompt_dismissed", "true")
                    sessionStorage.setItem("palenque_driver_apply_mode", "true")
                  }
                  setShowDriverPromptModal(false)
                  setActiveTab("businesses")
                }}
                className="flex-[1.5] h-11 rounded-2xl bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold text-xs cursor-pointer shadow-sm"
              >
                Postularme
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de postulación para Embajador de Marca / Líder de Pool */}
      {showAmbassadorPromptModal && (
        <div
          onClick={dismissAmbassadorPrompt}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-3xl p-6 max-w-md w-full shadow-2xl relative animate-in zoom-in-95 duration-200 space-y-4"
          >
            <button
              type="button"
              onClick={dismissAmbassadorPrompt}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-muted flex items-center justify-center text-slate-500 cursor-pointer transition-colors"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center pt-1">
              <img
                src="/images/palenquego-embajador.webp"
                alt="Embajador de Marca PalenqueGo"
                className="w-64 h-40 object-contain mb-2 select-none"
              />
              <h3 className="text-xl font-black text-slate-900 dark:text-foreground leading-tight">
                Gana comisiones como Embajador
              </h3>
              <p className="text-sm font-extrabold text-[#105238] dark:text-[#8ee01a] mt-1">
                Promociona ofertas flash y servicios
              </p>
            </div>

            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 px-1">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0" />
                <span>Accede a enlaces con videos de ofertas flash y servicios</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0" />
                <span>Comparte tus enlaces con viajeros y grupos en Pool</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0" />
                <span>Gana la comisión pactada por el negocio en cada venta</span>
              </li>
            </ul>

            <div className="rounded-2xl bg-slate-50 dark:bg-muted/50 border border-slate-200/80 dark:border-border p-3 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0 mt-0.5" />
              <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                <strong className="text-slate-900 dark:text-foreground">Tip de uso:</strong> Postúlate a los comercios que te gusten y comparte tus enlaces desde <strong>Ser Embajador</strong>.
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={dismissAmbassadorPrompt}
                className="flex-1 h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-muted dark:hover:bg-muted/80 text-slate-700 dark:text-foreground font-bold text-xs cursor-pointer transition-colors"
              >
                Mejor luego
              </button>
              <Button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    sessionStorage.setItem("palenque_ambassador_prompt_dismissed", "true")
                    sessionStorage.setItem("palenque_promoter_mode", "true")
                  }
                  setShowAmbassadorPromptModal(false)
                  setActiveTab("businesses")
                }}
                className="flex-[1.5] h-11 rounded-2xl bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold text-xs cursor-pointer shadow-sm"
              >
                Postularme
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Alianza Comercial B2B para empresas Bronce con servicio/transporte activo y sin socio comercial */}
      {showB2BPromptModal && (
        <div
          onClick={dismissB2BPrompt}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-3xl p-6 max-w-md w-full shadow-2xl relative animate-in zoom-in-95 duration-200 space-y-4"
          >
            <button
              type="button"
              onClick={dismissB2BPrompt}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-muted flex items-center justify-center text-slate-500 cursor-pointer transition-colors"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center pt-1">
              <img
                src="/images/palenquego-socio-b2b.webp"
                alt="Alianza Comercial B2B PalenqueGo"
                className="w-64 h-40 object-contain mb-2 select-none"
              />
              <h3 className="text-xl font-black text-slate-900 dark:text-foreground leading-tight">
                ¡Forma una Alianza Comercial B2B!
              </h3>
              <p className="text-sm font-extrabold text-[#105238] dark:text-[#8ee01a] mt-1">
                Conecta con otro negocio y ganen juntos
              </p>
            </div>

            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 px-1">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0" />
                <span>Alíate con hoteles, tours, restaurantes o transporte</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0" />
                <span>Comparte enlaces oficiales y gana comisión por referido</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#105238] dark:text-[#8ee01a] shrink-0" />
                <span>Otros comercios también promocionan tu negocio</span>
              </li>
            </ul>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={dismissB2BPrompt}
                className="flex-1 h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-muted dark:hover:bg-muted/80 text-slate-700 dark:text-foreground font-bold text-xs cursor-pointer transition-colors"
              >
                Mejor luego
              </button>
              <Button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    sessionStorage.setItem("palenque_b2b_prompt_dismissed", "true")
                    sessionStorage.setItem("palenque_b2b_mode", "true")
                    sessionStorage.removeItem("palenque_promoter_mode")
                    sessionStorage.removeItem("palenque_driver_apply_mode")
                  }
                  setShowB2BPromptModal(false)
                  setActiveTab("businesses")
                }}
                className="flex-[1.5] h-11 rounded-2xl bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold text-xs cursor-pointer shadow-sm"
              >
                Elegir Socio Comercial
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation - only show on main tabs for mobile */}
      {isMainTab && (
        <div className="lg:hidden">
          <MobileNav activeTab={activeTab} setActiveTab={(tab) => setActiveTab(tab as any)} />
        </div>
      )}
      </main>
    </div>
  )
}
