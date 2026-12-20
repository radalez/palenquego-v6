"use client"

import { useState, useEffect, useRef, useMemo } from "react"
import { useRouter } from "next/navigation"
import {
  Search,
  MapPin,
  Star,
  LayoutGrid,
  Bed,
  Waves,
  Coffee,
  TreePine,
  Utensils,
  Ticket,
  MessageCircle,
  Phone,
  Share2,
  ExternalLink,
  Building2,
  Sparkles,
  CheckCircle2,
  Car,
  Bus,
  Store as StoreIcon,
  Compass,
  ArrowUpRight,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { cn, formatImageUrl, handleImageFallback, DEFAULT_FALLBACK_IMAGE } from "@/lib/utils"
import { useAppStore, type Business } from "@/lib/store"
import {
  MarketplaceCatalogShell,
  type MarketplaceCategoryOption,
  type MarketplaceQuickLink,
} from "@/components/marketplace-catalog-shell"

const baseCategories = [
  { id: "all", label: "Todos los comercios", icon: LayoutGrid },
  { id: "hotel", label: "Hoteles y Hospedaje", icon: Bed },
  { id: "food", label: "Gastronomía y Restaurantes", icon: Utensils },
  { id: "cafe", label: "Cafés y Repostería", icon: Coffee },
  { id: "eco", label: "Tours y Ecoturismo", icon: TreePine },
  { id: "transport", label: "Transporte y Traslados", icon: Bus },
  { id: "playa", label: "Playa y Surf", icon: Waves },
  { id: "events", label: "Eventos y Cultura", icon: Ticket },
]

function matchesBusinessCategory(business: Business, selectedCategory: string): boolean {
  if (selectedCategory === "all") return true
  const cat = `${business.category || ""} ${business.description || ""}`.toLowerCase()
  switch (selectedCategory) {
    case "hotel":
      return cat.includes("hotel") || cat.includes("hospedaj") || cat.includes("hostal") || cat.includes("estancia")
    case "cafe":
      return cat.includes("café") || cat.includes("cafe") || cat.includes("coffee")
    case "eco":
      return cat.includes("eco") || cat.includes("tour") || cat.includes("selva") || cat.includes("volc") || cat.includes("aventura")
    case "food":
      return cat.includes("gastro") || cat.includes("restauran") || cat.includes("comida") || cat.includes("asado") || cat.includes("parrilla")
    case "transport":
      return Boolean(business.esEmpresaTransporte) || cat.includes("transport") || cat.includes("traslad") || cat.includes("shuttle") || cat.includes("ruta") || cat.includes("movilidad")
    case "playa":
      return cat.includes("playa") || cat.includes("surf") || cat.includes("mar") || cat.includes("olas")
    case "events":
      return cat.includes("event") || cat.includes("cultur") || cat.includes("experiencia")
    default:
      return cat.includes(selectedCategory.toLowerCase())
  }
}

type SortOption = "featured" | "rating" | "services" | "name"

interface BusinessesScreenProps {
  onNavigate?: (tab: string) => void
}

export function BusinessesScreen({ onNavigate }: BusinessesScreenProps) {
  const router = useRouter()
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedLocation, setSelectedLocation] = useState("all")
  const [minRating, setMinRating] = useState<number>(0)
  const [sortBy, setSortBy] = useState<SortOption>("featured")
  const [searchQuery, setSearchQuery] = useState("")

  const { businesses, currentUser, userIntentions, accessToken, fetchBusinesses } = useAppStore()

  const [isB2BMode, setIsB2BMode] = useState(false)
  const [isPromoterMode, setIsPromoterMode] = useState(false)
  const [isDriverApplyMode, setIsDriverApplyMode] = useState(false)
  const [targetStore, setTargetStore] = useState<Business | null>(null)
  const [invitationCategory, setInvitationCategory] = useState<"PROMOTOR" | "ALIADO_B2B" | "CHOFER">("ALIADO_B2B")
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [applicantName, setApplicantName] = useState(currentUser?.name || "")
  const [contactPhone, setContactPhone] = useState(currentUser?.telefono || "")
  const [vehicleDetails, setVehicleDetails] = useState("")
  const [proposalMessage, setProposalMessage] = useState("")
  const [submittingProposal, setSubmittingProposal] = useState(false)
  const [proposalSuccess, setProposalSuccess] = useState<string | null>(null)
  const [proposalError, setProposalError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<number | null>(null)
  const isOpeningStoreDetailRef = useRef(false)

  const isAliadoUser =
    currentUser?.tipo === "ALIADO" ||
    Boolean((currentUser as any)?.is_aliado) ||
    Boolean(currentUser?.es_aliado) ||
    Boolean(userIntentions?.isBusinessOwner)

  const isDriverCandidate =
    Boolean(currentUser?.es_chofer) ||
    currentUser?.tipo === "CHOFER" ||
    Boolean(userIntentions?.wantsToDrive)

  useEffect(() => {
    fetchBusinesses?.()
  }, [fetchBusinesses])

  useEffect(() => {
    if (typeof window !== "undefined") {
      const b2bActive = sessionStorage.getItem("palenque_b2b_mode") === "true"
      const promoterActive = sessionStorage.getItem("palenque_promoter_mode") === "true"
      const driverActive = sessionStorage.getItem("palenque_driver_apply_mode") === "true"

      setIsB2BMode(Boolean(b2bActive && isAliadoUser))
      setIsPromoterMode(Boolean(promoterActive))
      setIsDriverApplyMode(Boolean(driverActive))
    }
  }, [currentUser, isAliadoUser])

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && !isOpeningStoreDetailRef.current) {
        sessionStorage.removeItem("palenque_b2b_mode")
        sessionStorage.removeItem("palenque_promoter_mode")
        sessionStorage.removeItem("palenque_driver_apply_mode")
      }
    }
  }, [])

  const activateMode = (mode: "ALL" | "B2B" | "PROMOTER" | "DRIVER") => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("palenque_b2b_mode")
      sessionStorage.removeItem("palenque_promoter_mode")
      sessionStorage.removeItem("palenque_driver_apply_mode")
      if (mode === "B2B") sessionStorage.setItem("palenque_b2b_mode", "true")
      if (mode === "PROMOTER") sessionStorage.setItem("palenque_promoter_mode", "true")
      if (mode === "DRIVER") sessionStorage.setItem("palenque_driver_apply_mode", "true")
    }
    setIsB2BMode(mode === "B2B")
    setIsPromoterMode(mode === "PROMOTER")
    setIsDriverApplyMode(mode === "DRIVER")
  }

  const handleNav = (tab: string) => {
    activateMode("ALL")
    onNavigate?.(tab)
  }

  const handleSendProposal = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!targetStore) return
    if (!contactPhone.trim()) {
      setProposalError("Por favor ingresa un teléfono o WhatsApp de contacto.")
      return
    }

    setSubmittingProposal(true)
    setProposalError(null)

    try {
      const token = accessToken || useAppStore.getState().accessToken

      if (invitationCategory === "CHOFER") {
        const res = await fetch("/api-proxy/transport/postular-chofer/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            tienda_id: targetStore.id,
            nombre: applicantName.trim() || currentUser?.name || "",
            telefono_whatsapp: contactPhone.trim(),
            vehiculo_propuesto: vehicleDetails.trim(),
            mensaje: proposalMessage.trim(),
          }),
        })
        const data = await res.json()
        if (res.ok) {
          setProposalSuccess(
            data.message ||
              `Tu postulación como chofer fue enviada a ${targetStore.name}. La empresa revisará tus datos y te contactará pronto.`,
          )
          if (typeof window !== "undefined") {
            sessionStorage.removeItem("palenque_driver_apply_mode")
          }
          useAppStore.getState().fetchCurrentUser()
        } else {
          setProposalError(data.error || data.detail || "No fue posible enviar tu postulación.")
        }
        return
      }

      const res = await fetch("/api-proxy/marketing/solicitar-promotor/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          tienda_id: targetStore.id,
          telefono_whatsapp: contactPhone.trim(),
          mensaje: proposalMessage.trim(),
          categoria: invitationCategory,
          es_lider_pool: invitationCategory === "PROMOTOR",
        }),
      })

      const data = await res.json()
      if (res.ok) {
        setProposalSuccess(data.message || `Solicitud enviada con éxito a ${targetStore.name}.`)
        if (typeof window !== "undefined") {
          sessionStorage.removeItem("palenque_b2b_mode")
          sessionStorage.removeItem("palenque_promoter_mode")
        }
      } else {
        setProposalError(data.error || data.detail || "No fue posible enviar la solicitud.")
      }
    } catch {
      setProposalError("Error de conexión al enviar la solicitud.")
    } finally {
      setSubmittingProposal(false)
    }
  }

  // Ubicaciones únicas extraídas del catálogo real
  const availableLocations = useMemo(() => {
    const locs = new Set<string>()
    for (const b of businesses) {
      const clean = (b.location || "").trim()
      if (clean && !/^-?\d+(\.\d+)?,\s*-?\d+/.test(clean)) {
        locs.add(clean)
      }
    }
    return Array.from(locs).sort((a, b) => a.localeCompare(b))
  }, [businesses])

  // Conteo de vacantes de chofer y embajadores activas
  const hiringDriversCount = useMemo(
    () => businesses.filter((b) => Boolean(b.buscandoChofer)).length,
    [businesses],
  )
  const hiringAmbassadorsCount = useMemo(
    () => businesses.filter((b) => Boolean(b.aceptaEmbajadores)).length,
    [businesses],
  )

  // Categorías con contador dinámico
  const categoriesWithCounts = useMemo<MarketplaceCategoryOption[]>(() => {
    const modePool = isDriverApplyMode
      ? businesses.filter((b) => Boolean(b.buscandoChofer))
      : isPromoterMode
      ? businesses.filter((b) => Boolean(b.aceptaEmbajadores))
      : businesses
    return baseCategories.map((cat) => ({
      ...cat,
      count:
        cat.id === "all"
          ? modePool.length
          : modePool.filter((b) => matchesBusinessCategory(b, cat.id)).length,
    }))
  }, [businesses, isDriverApplyMode, isPromoterMode])

  // Filtrado y ordenamiento final
  const filteredBusinesses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    const list = businesses.filter((business) => {
      if (isDriverApplyMode && !business.buscandoChofer) {
        return false
      }
      if (isPromoterMode && !business.aceptaEmbajadores) {
        return false
      }
      if (selectedCategory !== "all" && !matchesBusinessCategory(business, selectedCategory)) {
        return false
      }
      if (selectedLocation !== "all" && (business.location || "").trim() !== selectedLocation) {
        return false
      }
      if (minRating > 0 && (business.rating || 0) < minRating) {
        return false
      }
      if (q) {
        const haystack = [
          business.name,
          business.category,
          business.location,
          business.description,
          ...(business.services || []).map((s: any) => (typeof s === "object" && s ? s.name || "" : "")),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })

    const sorted = [...list]
    if (sortBy === "rating") {
      sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0))
    } else if (sortBy === "services") {
      sorted.sort((a, b) => (b.services?.length || 0) - (a.services?.length || 0))
    } else if (sortBy === "name") {
      sorted.sort((a, b) => (a.name || "").localeCompare(b.name || ""))
    }
    return sorted
  }, [businesses, isDriverApplyMode, selectedCategory, selectedLocation, minRating, searchQuery, sortBy])

  const quickLinks = useMemo<MarketplaceQuickLink[]>(() => {
    const items: MarketplaceQuickLink[] = [
      {
        id: "explore-all",
        label: "Explorar todo",
        sublabel: "Directorio completo de aliados",
        icon: StoreIcon,
        active: !isB2BMode && !isPromoterMode && !isDriverApplyMode,
        badge: businesses.length,
        onClick: () => activateMode("ALL"),
      },
    ]

    if (isAliadoUser || isB2BMode) {
      items.push({
        id: "b2b-mode",
        label: "Elegir Socio Comercial",
        sublabel: "Alianzas B2B entre negocios",
        icon: Building2,
        active: isB2BMode,
        onClick: () => activateMode(isB2BMode ? "ALL" : "B2B"),
      })
    }

    items.push({
      id: "promoter-mode",
      label: "Ser Embajador",
      sublabel: "Promociona y gana comisiones",
      icon: Sparkles,
      active: isPromoterMode,
      badge: hiringAmbassadorsCount > 0 ? hiringAmbassadorsCount : undefined,
      onClick: () => {
        fetchBusinesses?.()
        activateMode(isPromoterMode ? "ALL" : "PROMOTER")
      },
    })

    if (isDriverCandidate || isDriverApplyMode || hiringDriversCount > 0) {
      items.push({
        id: "driver-mode",
        label: "Empresas buscando Chofer",
        sublabel: "Postúlate con un clic",
        icon: Car,
        active: isDriverApplyMode,
        badge: hiringDriversCount > 0 ? hiringDriversCount : undefined,
        onClick: () => {
          fetchBusinesses?.()
          activateMode(isDriverApplyMode ? "ALL" : "DRIVER")
        },
      })
    }

    return items
  }, [
    businesses.length,
    isAliadoUser,
    isB2BMode,
    isPromoterMode,
    isDriverApplyMode,
    isDriverCandidate,
    hiringDriversCount,
  ])

  const hasActiveFilters =
    selectedCategory !== "all" ||
    selectedLocation !== "all" ||
    minRating > 0 ||
    Boolean(searchQuery.trim()) ||
    isB2BMode ||
    isPromoterMode ||
    isDriverApplyMode

  const resetAllFilters = () => {
    setSelectedCategory("all")
    setSelectedLocation("all")
    setMinRating(0)
    setSearchQuery("")
    activateMode("ALL")
  }

  const handleOpenStore = (businessId: number) => {
    isOpeningStoreDetailRef.current = true
    if (typeof window !== "undefined") {
      sessionStorage.setItem("palenque_return_tab", "businesses")
    }
    router.push(`/b/${businessId}?from=businesses`)
  }

  const handleWhatsApp = (phone: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const cleanPhone = phone.replace(/\D/g, "")
    window.open(`https://wa.me/${cleanPhone}`, "_blank")
  }

  const handleCall = (phone: string, e: React.MouseEvent) => {
    e.stopPropagation()
    window.location.href = `tel:${phone}`
  }

  const handleShare = (business: Business, e: React.MouseEvent) => {
    e.stopPropagation()
    const url = `${window.location.origin}/b/${business.id}`
    if (navigator.share) {
      navigator.share({
        title: business.name,
        text: business.description,
        url,
      }).catch(() => {})
    } else {
      navigator.clipboard.writeText(url)
      setCopiedId(business.id)
      setTimeout(() => setCopiedId(null), 2000)
    }
  }

  const openModalForBusiness = (
    business: Business,
    category: "CHOFER" | "ALIADO_B2B" | "PROMOTOR",
    e: React.MouseEvent,
  ) => {
    e.stopPropagation()
    setTargetStore(business)
    setInvitationCategory(category)
    setApplicantName(currentUser?.name || "")
    setContactPhone(currentUser?.telefono || "")
    setVehicleDetails("")
    setProposalMessage("")
    setProposalSuccess(null)
    setProposalError(null)
    setShowApplyModal(true)
  }

  const sectionHeading = isDriverApplyMode
    ? "Empresas que buscan Chofer hoy"
    : isB2BMode
      ? "Elige un negocio para Alianza Comercial B2B"
      : isPromoterMode
        ? "Comercios disponibles para Embajadores"
        : selectedCategory !== "all"
          ? baseCategories.find((c) => c.id === selectedCategory)?.label || "Comercios"
          : "Comercios destacados"

  const activeBanner = (
    <>
      {isB2BMode && (
        <div className="bg-[#eaf0e2] dark:bg-[#105238]/30 border border-[#91c44a]/60 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#105238] text-[#8ee01a] flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#105238] dark:text-[#eaf0e2]">
                Modo Selección de Socio Comercial (Alianza B2B)
              </p>
              <p className="text-xs text-[#105238]/80 dark:text-[#eaf0e2]/80">
                Explora el catálogo y pulsa &quot;Elegir como socio comercial&quot; en el negocio con el que quieras aliarte.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => activateMode("ALL")}
            className="text-[#105238] dark:text-[#eaf0e2] hover:bg-[#91c44a]/20 border border-[#91c44a]/50 text-xs font-bold h-8 px-3 rounded-xl shrink-0 cursor-pointer"
          >
            Salir del modo
          </Button>
        </div>
      )}

      {isPromoterMode && (
        <div className="bg-[#eaf0e2] dark:bg-[#105238]/30 border border-[#105238]/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#105238] text-[#8ee01a] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#105238] dark:text-[#eaf0e2]">
                Modo Embajador PalenqueGo Activo
              </p>
              <p className="text-xs text-[#105238]/80 dark:text-[#eaf0e2]/80">
                Pulsa &quot;Postular como Embajador&quot; sobre el comercio que deseas recomendar y ganar comisiones.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => activateMode("ALL")}
            className="text-[#105238] dark:text-[#eaf0e2] hover:bg-[#105238]/10 border border-[#105238]/30 text-xs font-bold h-8 px-3 rounded-xl shrink-0 cursor-pointer"
          >
            Salir del modo
          </Button>
        </div>
      )}

      {isDriverApplyMode && (
        <div className="bg-[#eaf0e2] dark:bg-[#105238]/30 border border-[#91c44a]/60 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#105238] text-[#8ee01a] flex items-center justify-center shrink-0">
              <Car className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#105238] dark:text-[#eaf0e2]">
                Empresas que Buscan Choferes Actualmente
              </p>
              <p className="text-xs text-[#105238]/80 dark:text-[#eaf0e2]/80">
                Pulsa &quot;Me postulo&quot; sobre la empresa de transporte para enviar tus datos y unidad directamente.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => activateMode("ALL")}
            className="text-[#105238] dark:text-[#eaf0e2] hover:bg-[#105238]/10 border border-[#105238]/30 text-xs font-bold h-8 px-3 rounded-xl shrink-0 cursor-pointer"
          >
            Ver todos los comercios
          </Button>
        </div>
      )}
    </>
  )

  return (
    <>
      <MarketplaceCatalogShell
        title="Comercios"
        subtitle="Directorio oficial de negocios aliados"
        searchPlaceholder="Buscar en Comercios..."
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        quickLinks={quickLinks}
        ctaAction={{
          label: "Mapa y Rutas en Vivo",
          icon: Compass,
          onClick: () => onNavigate?.("map-explorer"),
        }}
        locations={availableLocations}
        selectedLocation={selectedLocation}
        onSelectLocation={setSelectedLocation}
        categories={categoriesWithCounts}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        extraSidebarFilters={
          <div className="space-y-2">
            <p className="text-[13px] font-extrabold text-slate-900 dark:text-foreground px-1">
              Calificación mínima
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { val: 0, label: "Todas" },
                { val: 4, label: "4.0+" },
                { val: 4.5, label: "4.5+" },
              ].map((opt) => {
                const active = minRating === opt.val
                return (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => setMinRating(opt.val)}
                    className={cn(
                      "h-8 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer border",
                      active
                        ? "bg-[#105238] text-[#8ee01a] border-[#105238]"
                        : "bg-[#f0f2f5] dark:bg-muted/60 text-slate-700 dark:text-foreground border-transparent hover:bg-slate-200/80",
                    )}
                  >
                    {opt.val > 0 && <Star className="w-3 h-3 fill-current" />}
                    <span>{opt.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        }
        topBanner={activeBanner}
        sectionTitle={sectionHeading}
        totalCount={filteredBusinesses.length}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetAllFilters}
        onNavigate={handleNav}
        rightHeaderControl={
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Ordenar comercios"
            className="h-9 px-3 rounded-xl bg-white dark:bg-card border border-slate-200 dark:border-border text-xs font-bold text-slate-700 dark:text-foreground focus:outline-none focus:border-[#105238] cursor-pointer shadow-2xs"
          >
            <option value="featured">Ordenar: Destacados</option>
            <option value="rating">Mejor calificados</option>
            <option value="services">Más experiencias</option>
            <option value="name">Nombre (A - Z)</option>
          </select>
        }
      >
        {filteredBusinesses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
            {filteredBusinesses.map((business) => {
              const servicesCount = business.services?.length || 0
              return (
                <article
                  key={business.id}
                  onClick={() => handleOpenStore(business.id)}
                  className="bg-white dark:bg-card rounded-2xl overflow-hidden border border-slate-200/85 dark:border-border shadow-2xs hover:shadow-[0_14px_30px_rgba(16,82,56,0.10)] hover:border-[#105238]/35 transition-all duration-200 cursor-pointer flex flex-col group"
                >
                  {/* Imagen estilo tarjeta de Marketplace */}
                  <div className="relative aspect-[16/10] bg-slate-100 dark:bg-muted overflow-hidden">
                    <img
                      src={formatImageUrl(business.coverImage)}
                      alt={business.name}
                      onError={(e) => handleImageFallback(e, DEFAULT_FALLBACK_IMAGE)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15 pointer-events-none" />

                    {/* Categoría arriba a la izquierda */}
                    <span className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-xs text-[#105238] text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-xs">
                      {business.category || "Comercio Aliado"}
                    </span>

                    {/* Calificación arriba a la derecha */}
                    <span className="absolute top-2.5 right-2.5 bg-[#105238]/90 backdrop-blur-xs text-white text-[11px] font-extrabold px-2 py-0.5 rounded-full inline-flex items-center gap-1 shadow-xs">
                      <Star className="w-3 h-3 fill-[#8ee01a] text-[#8ee01a]" />
                      {business.rating}
                    </span>

                    {/* Badge si busca chofer */}
                    {business.buscandoChofer && (
                      <span className="absolute bottom-2.5 right-2.5 bg-[#105238] text-[#8ee01a] border border-[#8ee01a]/50 text-[10px] font-black px-2.5 py-1 rounded-full inline-flex items-center gap-1 shadow-md">
                        <Car className="w-3 h-3" />
                        Busca Chofer
                      </span>
                    )}

                    {/* Avatar del comercio sobre esquina inferior izquierda */}
                    <Avatar className="absolute bottom-2.5 left-2.5 h-11 w-11 rounded-xl bg-white border-2 border-white shadow-md">
                      <AvatarImage
                        src={formatImageUrl(business.logo)}
                        alt={business.name}
                        className="object-cover"
                      />
                      <AvatarFallback className="text-xs font-black bg-[#105238] text-[#8ee01a] uppercase rounded-xl">
                        {business.name?.substring(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                  </div>

                  {/* Cuerpo limpio estilo Marketplace */}
                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[15px] font-extrabold text-slate-900 dark:text-foreground group-hover:text-[#105238] dark:group-hover:text-[#8ee01a] transition-colors line-clamp-1">
                          {business.name}
                        </h3>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-muted-foreground">
                        <MapPin className="w-3.5 h-3.5 text-[#105238] dark:text-[#8ee01a] shrink-0" />
                        <span className="truncate">{business.location || "El Salvador"}</span>
                        <span className="text-slate-300 dark:text-border">•</span>
                        <span className="font-semibold text-[#105238] dark:text-[#8ee01a] shrink-0">
                          {servicesCount} {servicesCount === 1 ? "servicio" : "servicios"}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-muted-foreground line-clamp-2 leading-relaxed pt-0.5">
                        {business.description || "Negocio aliado verificado dentro de la red PalenqueGo."}
                      </p>
                    </div>

                    {/* Botonera inferior adaptable al modo activo (Chofer / B2B / Embajador / Normal) */}
                    <div className="pt-2.5 border-t border-slate-100 dark:border-border space-y-2">
                      {isDriverApplyMode && business.buscandoChofer ? (
                        <Button
                          size="sm"
                          onClick={(e) => openModalForBusiness(business, "CHOFER", e)}
                          className="w-full bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] font-extrabold text-xs h-9 rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Car className="w-4 h-4" />
                          <span>Me postulo</span>
                        </Button>
                      ) : isB2BMode && isAliadoUser ? (
                        <Button
                          size="sm"
                          onClick={(e) => openModalForBusiness(business, "ALIADO_B2B", e)}
                          className="w-full bg-[#91c44a] hover:bg-[#82b43e] text-[#105238] font-extrabold text-xs h-9 rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Building2 className="w-4 h-4" />
                          <span>Elegir como socio comercial</span>
                        </Button>
                      ) : isPromoterMode ? (
                        <Button
                          size="sm"
                          onClick={(e) => openModalForBusiness(business, "PROMOTOR", e)}
                          className="w-full bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] font-extrabold text-xs h-9 rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4" />
                          <span>Postular como Embajador</span>
                        </Button>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleOpenStore(business.id)
                            }}
                            className="flex-1 h-8 px-3 rounded-xl bg-[#eaf0e2] hover:bg-[#105238] text-[#105238] hover:text-white text-xs font-extrabold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                          >
                            <span>Ver comercio</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>

                          {business.socialLinks?.whatsapp && (
                            <button
                              type="button"
                              onClick={(e) => handleWhatsApp(business.socialLinks.whatsapp || "", e)}
                              title="Escribir por WhatsApp"
                              className="w-8 h-8 rounded-xl bg-[#f0f2f5] hover:bg-[#eaf0e2] text-slate-700 hover:text-[#105238] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </button>
                          )}

                          {business.socialLinks?.phone && (
                            <button
                              type="button"
                              onClick={(e) => handleCall(business.socialLinks.phone || "", e)}
                              title="Llamar al comercio"
                              className="w-8 h-8 rounded-xl bg-[#f0f2f5] hover:bg-[#eaf0e2] text-slate-700 hover:text-[#105238] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={(e) => handleShare(business, e)}
                            title={copiedId === business.id ? "Enlace copiado" : "Compartir comercio"}
                            className={cn(
                              "w-8 h-8 rounded-xl flex items-center justify-center transition-colors cursor-pointer shrink-0",
                              copiedId === business.id
                                ? "bg-[#105238] text-[#8ee01a]"
                                : "bg-[#f0f2f5] hover:bg-[#eaf0e2] text-slate-700 hover:text-[#105238]",
                            )}
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Redes sociales si existen y estamos en modo normal */}
                      {!isDriverApplyMode &&
                        !isB2BMode &&
                        !isPromoterMode &&
                        (business.socialLinks?.instagram || business.socialLinks?.facebook) && (
                          <div className="flex items-center gap-2 pt-1">
                            {business.socialLinks.instagram && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  window.open(
                                    `https://instagram.com/${business.socialLinks.instagram}`,
                                    "_blank",
                                  )
                                }}
                                className="text-[11px] font-semibold text-slate-500 hover:text-[#105238] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <ExternalLink className="w-3 h-3" />
                                Instagram
                              </button>
                            )}
                            {business.socialLinks.facebook && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  window.open(
                                    `https://facebook.com/${business.socialLinks.facebook}`,
                                    "_blank",
                                  )
                                }}
                                className="text-[11px] font-semibold text-slate-500 hover:text-[#105238] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <ExternalLink className="w-3 h-3" />
                                Facebook
                              </button>
                            )}
                          </div>
                        )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="bg-white dark:bg-card border border-slate-200/85 dark:border-border rounded-3xl p-10 text-center space-y-3 max-w-lg mx-auto my-8 shadow-2xs">
            <div className="w-12 h-12 rounded-2xl bg-[#eaf0e2] text-[#105238] flex items-center justify-center mx-auto">
              {isDriverApplyMode ? <Car className="w-6 h-6" /> : <Search className="w-6 h-6" />}
            </div>
            <h3 className="font-extrabold text-base text-slate-900 dark:text-foreground">
              {isDriverApplyMode
                ? "Por el momento no hay vacantes de chofer abiertas"
                : "No encontramos comercios con esos filtros"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-muted-foreground leading-relaxed">
              {isDriverApplyMode
                ? "Aquí aparecen únicamente las empresas de transporte y rutas que han activado 'Buscando Chofer' en su cuenta comercial. Vuelve pronto o explora todos los comercios."
                : "Prueba con otro término en el buscador o limpia los filtros del panel izquierdo."}
            </p>
            <Button
              type="button"
              onClick={resetAllFilters}
              className="h-9 px-4 rounded-full bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] font-black text-xs cursor-pointer"
            >
              {isDriverApplyMode ? "Ver todos los comercios" : "Restablecer filtros"}
            </Button>
          </div>
        )}
      </MarketplaceCatalogShell>

      {/* Modal Directo de Postulación: Chofer / Alianza B2B / Embajador */}
      {showApplyModal && targetStore && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card w-full max-w-md rounded-3xl p-6 border border-border shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowApplyModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-muted text-muted-foreground transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-2">
              <div
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center border",
                  invitationCategory === "CHOFER"
                    ? "bg-[#105238] text-[#8ee01a] border-[#105238]"
                    : invitationCategory === "ALIADO_B2B"
                      ? "bg-[#91c44a]/20 text-[#105238] dark:text-[#8ee01a] border-[#91c44a]/30"
                      : "bg-[#eaf0e2] text-[#105238] border-[#105238]/20",
                )}
              >
                {invitationCategory === "CHOFER" ? (
                  <Car className="w-5 h-5" />
                ) : invitationCategory === "ALIADO_B2B" ? (
                  <Building2 className="w-5 h-5" />
                ) : (
                  <Sparkles className="w-5 h-5" />
                )}
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">
                  {invitationCategory === "CHOFER"
                    ? "Postularme como Chofer"
                    : invitationCategory === "ALIADO_B2B"
                      ? "Proponer Alianza Comercial B2B"
                      : "Postular como Embajador"}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {invitationCategory === "CHOFER"
                    ? "Envía tus datos y unidad para trabajar con esta empresa"
                    : invitationCategory === "ALIADO_B2B"
                      ? "Alianzas estratégicas entre negocios de la red PalenqueGo"
                      : "Promociona este comercio a tus grupos y gana comisiones"}
                </p>
              </div>
            </div>

            {proposalSuccess ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#eaf0e2] text-[#105238] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-foreground text-sm">Postulación Enviada con Éxito</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed px-4">
                    {proposalSuccess}
                  </p>
                </div>
                {invitationCategory === "CHOFER" && (
                  <Button
                    onClick={() => {
                      setShowApplyModal(false)
                      setProposalSuccess(null)
                      activateMode("ALL")
                      onNavigate?.("kyc")
                    }}
                    className="w-full bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] font-bold h-10 rounded-xl cursor-pointer"
                  >
                    Subir mis Documentos KYC Ahora &rarr;
                  </Button>
                )}
                <Button
                  variant={invitationCategory === "CHOFER" ? "outline" : "default"}
                  onClick={() => {
                    setShowApplyModal(false)
                    setProposalSuccess(null)
                    activateMode("ALL")
                  }}
                  className={cn(
                    "w-full font-bold h-10 rounded-xl cursor-pointer",
                    invitationCategory === "CHOFER"
                      ? "border-border text-foreground"
                      : "bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a]"
                  )}
                >
                  {invitationCategory === "CHOFER" ? "Subir documentos después" : "Entendido"}
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSendProposal} className="space-y-3.5 mt-4">
                {proposalError && (
                  <div className="p-3 rounded-xl bg-muted border border-border text-foreground text-xs font-semibold">
                    {proposalError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    {invitationCategory === "CHOFER"
                      ? "Empresa de transporte a la que te postulas"
                      : invitationCategory === "ALIADO_B2B"
                        ? "Negocio Aliado al que deseas vincularte"
                        : "Comercio que deseas promocionar"}
                  </label>
                  <div
                    className={cn(
                      "p-3 rounded-2xl flex items-center gap-3 border",
                      invitationCategory === "ALIADO_B2B" || invitationCategory === "CHOFER"
                        ? "bg-[#eaf0e2] dark:bg-[#105238]/30 border-[#91c44a]/40"
                        : "bg-muted/40 border-border",
                    )}
                  >
                    <Avatar className="h-11 w-11 rounded-xl border border-border shadow-xs shrink-0">
                      <AvatarImage
                        src={formatImageUrl(targetStore.logo)}
                        alt={targetStore.name}
                        className="object-cover"
                      />
                      <AvatarFallback className="font-bold text-xs bg-[#105238] text-white uppercase">
                        {targetStore.name.substring(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-foreground truncate">{targetStore.name}</h4>
                      <p className="text-xs text-muted-foreground truncate">
                        {targetStore.category} • {targetStore.location}
                      </p>
                    </div>
                  </div>
                </div>

                {invitationCategory === "CHOFER" && (
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">
                      Tu Nombre Completo *
                    </label>
                    <input
                      type="text"
                      required
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="Nombre y apellido del conductor"
                      className="w-full px-3.5 py-2.5 bg-muted/50 border border-border rounded-xl text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#105238]"
                    />
                  </div>
                )}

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
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="ej: +503 7000 0000"
                    className="w-full px-3.5 py-2.5 bg-muted/50 border border-border rounded-xl text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#105238]"
                  />
                </div>

                {invitationCategory === "CHOFER" && (
                  <div>
                    <label className="block text-xs font-bold text-foreground mb-1">
                      Vehículo Propio o Tipo de Licencia *
                    </label>
                    <input
                      type="text"
                      required
                      value={vehicleDetails}
                      onChange={(e) => setVehicleDetails(e.target.value)}
                      placeholder="Ej: Microbús 15 pax / Sedán propio / Licencia Liviana o Pesada"
                      className="w-full px-3.5 py-2.5 bg-muted/50 border border-border rounded-xl text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#105238]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">
                    {invitationCategory === "CHOFER"
                      ? "Experiencia y Disponibilidad"
                      : invitationCategory === "ALIADO_B2B"
                        ? "Propuesta de Alianza / Paquetes Combinados"
                        : "Propuesta o Mensaje (Opcional)"}
                  </label>
                  <textarea
                    rows={3}
                    value={proposalMessage}
                    onChange={(e) => setProposalMessage(e.target.value)}
                    placeholder={
                      invitationCategory === "CHOFER"
                        ? "Cuéntale a la empresa tu experiencia en rutas o traslados turísticos, zonas donde operas y horarios disponibles..."
                        : invitationCategory === "ALIADO_B2B"
                          ? "Ej: Somos Hotel El Tunco y nos gustaría ofrecer sus tours a nuestros huéspedes y publicar sus paquetes en nuestra recepción para comisionar mutuamente..."
                          : "Hola, organizo grupos y viajo frecuentemente con amigos. Me gustaría ser embajador y compartir sus servicios..."
                    }
                    className="w-full px-3.5 py-2.5 bg-muted/50 border border-border rounded-xl text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#105238] resize-none"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowApplyModal(false)}
                    className="w-1/3 h-10 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    disabled={submittingProposal}
                    className={cn(
                      "w-2/3 h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-md",
                      invitationCategory === "CHOFER"
                        ? "bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a]"
                        : invitationCategory === "ALIADO_B2B"
                          ? "bg-[#91c44a] hover:bg-[#82b43e] text-[#105238]"
                          : "bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a]",
                    )}
                  >
                    {submittingProposal ? (
                      <span>Enviando...</span>
                    ) : (
                      <>
                        {invitationCategory === "CHOFER" ? (
                          <Car className="w-3.5 h-3.5" />
                        ) : invitationCategory === "ALIADO_B2B" ? (
                          <Building2 className="w-3.5 h-3.5" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {invitationCategory === "CHOFER"
                            ? "Enviar Postulación"
                            : invitationCategory === "ALIADO_B2B"
                              ? "Enviar Propuesta B2B"
                              : "Enviar Solicitud"}
                        </span>
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}
