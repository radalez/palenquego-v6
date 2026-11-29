"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { useRouter } from "next/navigation"
import { motion, useMotionValue, useTransform, AnimatePresence } from "framer-motion"
import {
  X,
  Heart,
  Info,
  MapPin,
  Users,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Compass,
  Check,
  SlidersHorizontal,
  Settings,
  Flame,
  Bed,
  Waves,
  Utensils,
  Coffee,
  TreePine,
  Ticket,
  Bus,
  Play,
  Search,
  Navigation,
  Car,
  History,
  Bell,
  User,
  LogOut,
  Layers,
  ArrowUpRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn, formatImageUrl, getRouteImageUrl, handleImageFallback } from "@/lib/utils"
import { useAppStore, type Service, type Pool } from "@/lib/store"
import { HeaderWithMenu } from "@/components/header-with-menu"
import { CreatePoolModal } from "@/components/create-pool-modal"

interface SwipeGoScreenProps {
  onNavigate?: (tab: string) => void
  onBack?: () => void
}

export const OFFICIAL_CATEGORIES = [
  { id: "all", label: "Todo", icon: Flame, iconColor: "text-[#105238]" },
  { id: "hotel", label: "Hoteles", icon: Bed, iconColor: "text-[#105238]" },
  { id: "playa", label: "Playa", icon: Waves, iconColor: "text-[#105238]" },
  { id: "surf", label: "Surf", icon: Waves, iconColor: "text-[#105238]" },
  { id: "food", label: "Gastronomía", icon: Utensils, iconColor: "text-[#105238]" },
  { id: "cafe", label: "Café", icon: Coffee, iconColor: "text-[#105238]" },
  { id: "eco", label: "Ecoturismo", icon: TreePine, iconColor: "text-[#105238]" },
  { id: "aventura", label: "Aventura", icon: Ticket, iconColor: "text-[#105238]" },
  { id: "transporte", label: "Rutas & Transporte", icon: Bus, iconColor: "text-[#105238]" },
]

export function normalizeCategoryKey(cat: string): string {
  const c = (cat || "").toLowerCase().trim()
  if (c === "hotel" || c.includes("hotel") || c.includes("hospedaj") || c.includes("posada") || c.includes("resort") || c.includes("hostal")) return "hotel"
  if (c === "playa" || c.includes("playa")) return "playa"
  if (c === "surf" || c.includes("surf")) return "surf"
  if (c === "cafe" || c.includes("café") || c.includes("cafe")) return "cafe"
  if (c === "food" || c.includes("gastro") || c.includes("restauran") || c.includes("comida")) return "food"
  if (c === "eco" || c.includes("eco") || c.includes("naturaleza") || c.includes("tour")) return "eco"
  if (c === "aventura" || c.includes("aventura") || c.includes("caminata") || c.includes("volcan") || c.includes("volcán")) return "aventura"
  if (c === "transporte" || c.includes("transporte") || c.includes("ruta") || c.includes("bus")) return "transporte"
  return c
}

export function matchesCategory(service: Service, selectedCategory: string): boolean {
  if (!selectedCategory || selectedCategory === "all") return true

  const normKey = normalizeCategoryKey(selectedCategory)
  const catName = (service.category || (service as any).categoria?.nombre || (service as any).categoria_nombre || "").toLowerCase()
  const sName = (service.name || "").toLowerCase()
  const sDesc = (service.description || (service as any).descripcion || "").toLowerCase()
  const sLoc = (service.location || "").toLowerCase()
  const catId = (service as any).categoria?.id

  switch (normKey) {
    case "hotel":
      return catName.includes("hotel") || catName.includes("hospedaj") || catName.includes("posada") || catName.includes("resort") || catName.includes("hostal") || sName.includes("hotel") || sDesc.includes("hotel") || sName.includes("resort") || sName.includes("hostal") || catId === 5
    case "surf":
      return catName.includes("surf") || sName.includes("surf") || sDesc.includes("surf") || catId === 7
    case "cafe":
      return catName.includes("café") || catName.includes("cafe") || sName.includes("café") || sDesc.includes("cafe") || catId === 10
    case "eco":
      return catName.includes("eco") || catName.includes("tour") || catName.includes("naturaleza") || sName.includes("tour") || sDesc.includes("tour") || catId === 4 || catId === 3
    case "food":
      return catName.includes("gastro") || catName.includes("restauran") || catName.includes("comida") || sName.includes("restauran") || sDesc.includes("comida") || sName.includes("asado") || sName.includes("pizza") || sName.includes("hamburguesa") || catId === 6 || catId === 1
    case "playa":
      return catName.includes("playa") || sName.includes("playa") || sLoc.includes("playa") || sLoc.includes("tunco") || sLoc.includes("sunzal") || sDesc.includes("playa") || sName.includes("tunco") || sName.includes("costa del sol") || catId === 8
    case "aventura":
      return catName.includes("aventura") || sName.includes("aventura") || sDesc.includes("aventura") || sName.includes("caminata") || sName.includes("volcán") || sName.includes("volcan") || catId === 9
    case "transporte":
      return catName.includes("transporte") || catName.includes("ruta") || catName.includes("interurbano") || catName.includes("urbano") || (service as any).id >= 100000 || (service as any).price_one_way !== undefined
    default:
      return catName.includes(normKey) || sName.includes(normKey) || sDesc.includes(normKey) || sLoc.includes(normKey)
  }
}

export function getRouteContext(routeName: string = ""): {
  isPlaya: boolean
  isMontana: boolean
  isPueblo: boolean
  isCiudad: boolean
  keywords: string[]
} {
  const text = routeName.toLowerCase()
  const isPlaya = /playa|costa|tunco|sunzal|libertad|zonte|majahual|cuco|taquillo|balsamo|san diego|costa del sol|surf|102/.test(text)
  const isMontana = /monta[ñn]a|volc[aá]n|cr[aá]ter|crater|flores|cerro|ilamatepec|izalco|apaneca|ataco|juayua|senderismo|pinar/.test(text)
  const isPueblo = /suchitoto|colonial|centro hist[oó]rico|joya de ceren|ruinas|pueblo/.test(text)
  const isCiudad = /san salvador|santa tecla|metrocentro|escal[oó]n|zona rosa|antiguo cuscatl[aá]n|aeropuerto|urbano/.test(text)

  const keywords: string[] = []
  if (isPlaya) keywords.push("playa", "costa", "tunco", "sunzal", "libertad", "surf", "zonte")
  if (isMontana) keywords.push("montaña", "volcan", "volcán", "flores", "apaneca", "ataco", "cráter", "crater", "caminata")
  if (isPueblo) keywords.push("suchitoto", "pueblo", "historia", "colonial")
  if (isCiudad) keywords.push("san salvador", "ciudad", "centro", "tecla")

  return { isPlaya, isMontana, isPueblo, isCiudad, keywords }
}

const PRICE_OPTIONS: { id: "ALL" | "ECO" | "MID" | "PREMIUM"; label: string; desc: string }[] = [
  { id: "ALL", label: "Cualquiera", desc: "Todos los precios" },
  { id: "ECO", label: "Económico", desc: "Hasta $20 /p" },
  { id: "MID", label: "Estándar", desc: "$20 a $65 /p" },
  { id: "PREMIUM", label: "Premium", desc: "Más de $65 /p" },
]

const QUICK_DESTINATIONS = [
  { id: "ALL", label: "Todo El Salvador" },
  { id: "La Libertad", label: "El Tunco / La Libertad" },
  { id: "San Salvador", label: "San Salvador" },
  { id: "Ataco", label: "Ruta de las Flores" },
  { id: "Suchitoto", label: "Suchitoto" },
  { id: "Santa Ana", label: "Santa Ana / Coatepeque" },
  { id: "Las Flores", label: "Oriente / El Cuco" },
]

export type GoContentMode = "SERVICES_ONLY" | "WITH_ROUTES" | "ROUTES_ONLY"

function diversifyDeckByBusiness(items: Service[]): Service[] {
  if (items.length <= 2) return items
  const result: Service[] = []
  const pool = [...items]

  while (pool.length > 0) {
    const prev = result[result.length - 1]
    const prevBiz = prev ? String(prev.businessId || prev.businessName || "") : ""
    const prevCat = prev ? String(prev.category || "") : ""

    let pickIdx = pool.findIndex((candidate, idx) => {
      if (idx > 8) return false
      const candBiz = String(candidate.businessId || candidate.businessName || "")
      const candCat = String(candidate.category || "")
      if (prevBiz && candBiz && prevBiz === candBiz) return false
      if (prevCat && candCat && prevCat === candCat && pool.length > 4) return false
      return true
    })

    if (pickIdx === -1) {
      pickIdx = pool.findIndex((candidate, idx) => {
        if (idx > 10) return false
        const candBiz = String(candidate.businessId || candidate.businessName || "")
        return !prevBiz || !candBiz || prevBiz !== candBiz
      })
    }

    if (pickIdx === -1) pickIdx = 0
    result.push(pool.splice(pickIdx, 1)[0])
  }

  return result
}

export function SwipeGoScreen({ onNavigate, onBack }: SwipeGoScreenProps) {
  const router = useRouter()
  const [deckSeed, setDeckSeed] = useState(1)
  const [desktopSidebarTab, setDesktopSidebarTab] = useState<"likes" | "config">("likes")
  const [isProfilePopoverOpen, setIsProfilePopoverOpen] = useState(false)

  const {
    services,
    pools,
    addSwipeLike,
    registerPoolInterest,
    accessToken,
    fetchServices,
    fetchPools,
    registeredPoolInterests = [],
    fetchMyPoolInterests,
    routes,
    fetchRoutes,
    lastMapCategory,
    lastMapSuperCategory,
    lastMapDestination,
    setLastMapInteraction,
    resetMapInteraction,
    userIntentions,
    favorites = [],
    userFavorites = [],
    currentUser,
    unreadNotificationsCount = 0,
    logout,
  } = useAppStore()

  // Maintain deck state — con servicios y experiencias del mapa
  const [deck, setDeck] = useState<Service[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const registeredPools = useMemo(() => new Set(registeredPoolInterests), [registeredPoolInterests])
  const [deckFilter, setDeckFilter] = useState<"MAP_MATCH" | "ALL">("MAP_MATCH")
  const [poolModalService, setPoolModalService] = useState<Service | null>(null)

  // Modales
  const [showPoolInfoModal, setShowPoolInfoModal] = useState(false)

  // Estados de Onboarding / Cuestionario interactivo
  const [hasConfirmedPreference, setHasConfirmedPreference] = useState(() => {
    if (typeof window !== "undefined") {
      return (
        localStorage.getItem("palenque_go_preferences_confirmed") === "true" ||
        Boolean(localStorage.getItem("palenque_go_selected_category"))
      )
    }
    return false
  })
  const [showPreferenceModal, setShowPreferenceModal] = useState(false)
  const [showPriorInteractionPrompt, setShowPriorInteractionPrompt] = useState(false)

  // Modo de contenido en Go: por defecto SOLO SERVICIOS (las rutas solo entran si el usuario lo activa)
  const [contentMode, setContentMode] = useState<GoContentMode>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("palenque_go_content_mode")
      if (saved === "SERVICES_ONLY" || saved === "WITH_ROUTES" || saved === "ROUTES_ONLY") {
        return saved
      }
    }
    return "SERVICES_ONLY"
  })

  // Filtros interactivos de usuario (categoría oficial, ruta/destino y precio)
  const [selectedPrefCategory, setSelectedPrefCategory] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("palenque_go_selected_category")
      if (saved) return saved
    }
    if (lastMapCategory) {
      const norm = normalizeCategoryKey(lastMapCategory)
      if (norm && norm !== "all" && norm !== "transporte") return norm
    }
    return "all"
  })
  const [selectedPrefRoute, setSelectedPrefRoute] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("palenque_go_selected_route")
      if (saved) return saved
    }
    return "ALL"
  })
  const [selectedPriceRange, setSelectedPriceRange] = useState<"ALL" | "ECO" | "MID" | "PREMIUM">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("palenque_go_selected_price")
      if (saved && (saved === "ALL" || saved === "ECO" || saved === "MID" || saved === "PREMIUM")) {
        return saved as "ALL" | "ECO" | "MID" | "PREMIUM"
      }
    }
    return "ALL"
  })

  // Cargar un lote amplio y variado de servicios reales (merge=true para no pisar el feed), pools y rutas
  useEffect(() => {
    fetchServices("?random=1&page_size=100", true)
    fetchPools()
    fetchMyPoolInterests()
    if (fetchRoutes) fetchRoutes()
  }, [fetchServices, fetchPools, fetchRoutes, fetchMyPoolInterests])

  // Si el usuario elige una categoría específica de servicios, enriquecer el catálogo de esa categoría sin sobrescribir
  useEffect(() => {
    if (selectedPrefCategory && selectedPrefCategory !== "all" && selectedPrefCategory !== "transporte") {
      fetchServices(`?cat=${encodeURIComponent(selectedPrefCategory)}&random=1&page_size=100`, true)
    }
  }, [selectedPrefCategory, fetchServices])

  // Servicios de rutas sintéticos (solo se usan cuando el usuario activa Incluir Rutas o Solo Rutas)
  const routePlayableItems: Service[] = useMemo(() => {
    return (routes || [])
      .filter((r) => r.route_type === "TOUR" || r.price_one_way)
      .map((r) => ({
        id: 100000 + r.id,
        name: r.name,
        category: r.category?.name || (r.route_type === "TOUR" ? "Tours & Experiencias" : "Rutas Interurbanas"),
        location: "El Salvador",
        price: Number(r.price_one_way) || 20,
        image: getRouteImageUrl(r),
        rating: 4.8,
        reviews: 12,
        allowsPool: true,
        spotsLeft: 14,
        poolDiscount: (r as any).descuento_pool || 20,
        description: (r as any).descripcion || r.name,
        features: ["Transporte Seguro", "Grupo Pool", "Ruta Verificada"],
      } as Service))
  }, [routes])

  // Catálogo activo según la elección del usuario (por defecto 100% Servicios reales)
  const allPlayableItems: Service[] = useMemo(() => {
    if (contentMode === "ROUTES_ONLY") {
      return routePlayableItems
    }
    if (contentMode === "WITH_ROUTES" || selectedPrefCategory === "transporte") {
      return [...services, ...routePlayableItems]
    }
    return services
  }, [services, routePlayableItems, contentMode, selectedPrefCategory])

  // Colección completa para Mis Likes (incluye cualquier servicio o ruta a la que haya dado Like)
  const allKnownItemsForLikes: Service[] = useMemo(
    () => [...services, ...routePlayableItems],
    [services, routePlayableItems],
  )

  // Lista visual de experiencias con Like para el panel estilo Tinder en Escritorio
  const likedServicesForSidebar = useMemo(() => {
    const likedIds = new Set<number>()
    for (const fav of userFavorites || []) {
      const id = typeof fav === "number" ? fav : Number((fav as any)?.serviceId || (fav as any)?.id)
      if (!isNaN(id) && id > 0) likedIds.add(id)
    }
    for (const id of favorites || []) {
      if (typeof id === "number") likedIds.add(id)
    }
    return allKnownItemsForLikes.filter((s) => likedIds.has(s.id))
  }, [userFavorites, favorites, allKnownItemsForLikes])

  // Detectar al inicio si tiene interacción previa en el mapa o abrir el cuestionario (en escritorio abrimos el tab Configurar sin modal invasivo)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const isConfirmed =
        localStorage.getItem("palenque_go_preferences_confirmed") === "true" ||
        Boolean(localStorage.getItem("palenque_go_selected_category"))
      if (isConfirmed) {
        setHasConfirmedPreference(true)
        const savedIdx = localStorage.getItem("palenque_go_card_index")
        if (savedIdx) {
          const num = parseInt(savedIdx, 10)
          if (!isNaN(num)) setCurrentIndex(num)
        }
        return
      }
      if (window.innerWidth >= 1024) {
        setDesktopSidebarTab("config")
        setHasConfirmedPreference(true)
        return
      }
    }

    if (hasConfirmedPreference) return

    const hasPrior = Boolean(lastMapCategory || lastMapSuperCategory || lastMapDestination)
    if (hasPrior) {
      setShowPriorInteractionPrompt(true)
    } else {
      setShowPreferenceModal(true)
    }
  }, [])

  // Estados para el buscador interactivo y filtro por modalidad de rutas en el cuestionario
  const [routeSearchTerm, setRouteSearchTerm] = useState("")
  const [routeTypeFilter, setRouteTypeFilter] = useState<"ALL" | "INTERURBANO" | "URBANO" | "TOUR">("ALL")
  const [recentMapRoutes, setRecentMapRoutes] = useState<string[]>([])

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("palenque_recent_map_routes")
        const arr: string[] = raw ? JSON.parse(raw) : []
        if (lastMapDestination && !arr.includes(lastMapDestination)) {
          arr.unshift(lastMapDestination)
        }
        setRecentMapRoutes(arr.slice(0, 6))
      } catch {}
    }
  }, [lastMapDestination])

  const filteredRoutes = useMemo(() => {
    const list = routes || []
    return list.filter((r) => {
      if (routeTypeFilter !== "ALL") {
        if (routeTypeFilter === "TOUR") {
          const isTour =
            r.route_type === "TOUR" ||
            (r.category?.name || "").toLowerCase().includes("tour") ||
            (r.name || "").toLowerCase().includes("tour")
          if (!isTour) return false
        } else if (r.route_type !== routeTypeFilter) {
          return false
        }
      }

      if (routeSearchTerm.trim()) {
        const term = routeSearchTerm.toLowerCase().trim()
        const nameMatch = (r.name || "").toLowerCase().includes(term)
        const catMatch = (r.category?.name || "").toLowerCase().includes(term)
        const stopMatch = (r.stops || []).some((s) => (s.name || "").toLowerCase().includes(term))
        return nameMatch || catMatch || stopMatch
      }

      return true
    })
  }, [routes, routeTypeFilter, routeSearchTerm])

  // Generar mazo dinámico según modo: "Para ti" (algoritmo de gustos + variedad) o configuración manual / "Todos"
  const dynamicDeck = useMemo(() => {
    let list = [...allPlayableItems]

    // Conjunto de IDs ya con Like para priorizar primero experiencias NUEVAS no vistas
    const likedSet = new Set<number>()
    for (const fav of userFavorites || []) {
      const id = typeof fav === "number" ? fav : Number((fav as any)?.serviceId || (fav as any)?.id)
      if (!isNaN(id) && id > 0) likedSet.add(id)
    }
    for (const id of favorites || []) {
      if (typeof id === "number") likedSet.add(id)
    }

    // Extraer afinidad real según los Likes previos y las Intenciones del usuario en PalenqueGo
    const preferredCategoryKeys = new Set<string>()
    for (const likedSvc of likedServicesForSidebar) {
      const k = normalizeCategoryKey(likedSvc.category || "")
      if (k && k !== "all" && k !== "transporte") preferredCategoryKeys.add(k)
    }
    const rawIntentions = Array.isArray(userIntentions)
      ? userIntentions.map((x: any) => String(typeof x === "string" ? x : x?.id || x?.label || "").toLowerCase())
      : []
    for (const intent of rawIntentions) {
      if (intent.includes("hotel") || intent.includes("hosped") || intent.includes("aloj")) preferredCategoryKeys.add("hotel")
      if (intent.includes("gastro") || intent.includes("comid") || intent.includes("restaur")) preferredCategoryKeys.add("food")
      if (intent.includes("surf")) preferredCategoryKeys.add("surf")
      if (intent.includes("playa") || intent.includes("costa")) preferredCategoryKeys.add("playa")
      if (intent.includes("aventur") || intent.includes("volcan")) preferredCategoryKeys.add("aventura")
      if (intent.includes("eco") || intent.includes("natur") || intent.includes("relax")) preferredCategoryKeys.add("eco")
      if (intent.includes("cafe") || intent.includes("café")) preferredCategoryKeys.add("cafe")
    }

    // Filtro de presupuesto (común si el usuario lo eligió)
    const applyPriceFilter = (arr: Service[]) => {
      if (selectedPriceRange === "ECO") return arr.filter((s) => (s.price || 0) <= 20)
      if (selectedPriceRange === "MID") return arr.filter((s) => (s.price || 0) > 20 && (s.price || 0) <= 65)
      if (selectedPriceRange === "PREMIUM") return arr.filter((s) => (s.price || 0) > 65)
      return arr
    }

    if (deckFilter === "ALL") {
      list = applyPriceFilter(list)
      if (routeSearchTerm.trim()) {
        const term = routeSearchTerm.toLowerCase().trim()
        list = list.filter(
          (s) =>
            (s.name || "").toLowerCase().includes(term) ||
            (s.location || "").toLowerCase().includes(term) ||
            (s.businessName || "").toLowerCase().includes(term) ||
            (s.category || "").toLowerCase().includes(term),
        )
      }

      const scoredAll = list.map((s) => {
        let score = (s.rating || 4.5) * 4
        if (s.id < 100000) score += 25 // Prioridad natural a servicios reales
        if (likedSet.has(s.id)) score -= 450 // Mostrar primero los que aún no ha visto/dado like
        const hashKey = `${s.id}-${s.name}-${deckSeed}`
        let hash = 0
        for (let i = 0; i < hashKey.length; i++) {
          hash = (hash << 5) - hash + hashKey.charCodeAt(i)
          hash |= 0
        }
        score += Math.abs(hash % 120)
        return { service: s, score }
      })

      scoredAll.sort((a, b) => b.score - a.score)
      return diversifyDeckByBusiness(scoredAll.map((item) => item.service))
    }

    // MODO "PARA TI" + CONFIGURACIÓN A LA MEDIDA DEL USUARIO:
    // 1. Si el usuario eligió una categoría explícita en Configurar Mazo, respetarla estrictamente
    if (selectedPrefCategory && selectedPrefCategory !== "all") {
      list = list.filter((s) => matchesCategory(s, selectedPrefCategory))
    }

    // 2. Respetar filtro de presupuesto
    list = applyPriceFilter(list)

    // 3. Respetar búsqueda por texto libre (servicio, negocio o zona) si escribió algo en el buscador
    if (routeSearchTerm.trim() && contentMode === "SERVICES_ONLY") {
      const term = routeSearchTerm.toLowerCase().trim()
      list = list.filter(
        (s) =>
          (s.name || "").toLowerCase().includes(term) ||
          (s.location || "").toLowerCase().includes(term) ||
          (s.businessName || "").toLowerCase().includes(term) ||
          (s.description || "").toLowerCase().includes(term) ||
          (s.category || "").toLowerCase().includes(term),
      )
    }

    // 4. Respetar Zona / Destino / Ruta seleccionada explícitamente
    const hasRouteSelected = selectedPrefRoute && selectedPrefRoute !== "ALL"
    const rCtx = hasRouteSelected ? getRouteContext(selectedPrefRoute) : null

    if (hasRouteSelected) {
      const target = selectedPrefRoute.toLowerCase()
      const zoneMatches = list.filter((s) => {
        const sLoc = (s.location || "").toLowerCase()
        const sCat = (s.category || "").toLowerCase()
        const sName = (s.name || "").toLowerCase()
        const sDesc = (s.description || (s as any).descripcion || "").toLowerCase()

        if (sName.includes(target) || sLoc.includes(target) || sDesc.includes(target)) return true
        if (rCtx?.isPlaya) {
          return (
            sLoc.includes("playa") ||
            sLoc.includes("tunco") ||
            sLoc.includes("sunzal") ||
            sLoc.includes("libertad") ||
            sLoc.includes("costa") ||
            sLoc.includes("zonte") ||
            sCat.includes("surf") ||
            sCat.includes("playa") ||
            sName.includes("surf") ||
            sName.includes("playa")
          )
        }
        if (rCtx?.isMontana) {
          return (
            sLoc.includes("montaña") ||
            sLoc.includes("volcan") ||
            sLoc.includes("volcán") ||
            sLoc.includes("flores") ||
            sLoc.includes("ataco") ||
            sLoc.includes("apaneca") ||
            sCat.includes("eco") ||
            sCat.includes("aventura")
          )
        }
        return false
      })
      if (zoneMatches.length > 0) {
        list = zoneMatches
      }
    }

    // 5. Algoritmo inteligente de afinidad según gustos del usuario + rotación fresca
    const scoredList = list.map((s) => {
      let score = 0
      const sName = (s.name || "").toLowerCase()
      const sLoc = (s.location || "").toLowerCase()
      const sCat = (s.category || "").toLowerCase()
      const sDesc = (s.description || (s as any).descripcion || "").toLowerCase()
      const normSvcCat = normalizeCategoryKey(sCat)

      // Afinidad por intenciones y gustos aprendidos de sus Likes previos
      if (preferredCategoryKeys.has(normSvcCat)) {
        score += 145
      } else {
        for (const prefKey of preferredCategoryKeys) {
          if (matchesCategory(s, prefKey)) {
            score += 110
            break
          }
        }
      }

      // Impulso si hay Oferta Flash activa
      if (s.oferta_flash || s.isRemate) {
        score += 85
      }

      // Impulso suave por contexto previo del mapa (sin descartar servicios reales)
      if (lastMapDestination) {
        const dest = lastMapDestination.toLowerCase()
        if (sLoc.includes(dest) || sName.includes(dest) || sDesc.includes(dest)) score += 130
      }
      if (lastMapCategory && selectedPrefCategory === "all") {
        const cat = lastMapCategory.toLowerCase()
        if (sCat.includes(cat) || sName.includes(cat)) score += 90
      }

      // En modo mixto (Servicios + Rutas), priorizar servicios reales para que las rutas acompañen sin acaparar
      if (s.id < 100000) {
        score += 65
      }

      // Enviar al final las tarjetas que ya tienen Like para que siempre salgan servicios nuevos primero
      if (likedSet.has(s.id)) {
        score -= 600
      }

      score += (s.rating || 4.5) * 5

      const hashKey = `${s.id}-${s.name}-${deckSeed}`
      let hash = 0
      for (let i = 0; i < hashKey.length; i++) {
        hash = (hash << 5) - hash + hashKey.charCodeAt(i)
        hash |= 0
      }
      score += Math.abs(hash % 130)

      return { service: s, score }
    })

    scoredList.sort((a, b) => b.score - a.score)
    return diversifyDeckByBusiness(scoredList.map((item) => item.service))
  }, [
    allPlayableItems,
    lastMapCategory,
    lastMapDestination,
    deckFilter,
    selectedPrefCategory,
    selectedPrefRoute,
    selectedPriceRange,
    routeSearchTerm,
    contentMode,
    favorites,
    userFavorites,
    likedServicesForSidebar,
    userIntentions,
    deckSeed,
  ])

  useEffect(() => {
    if (dynamicDeck.length > 0) {
      setDeck(dynamicDeck)
      if (typeof window !== "undefined") {
        const savedIdx = localStorage.getItem("palenque_go_card_index")
        if (savedIdx) {
          const num = parseInt(savedIdx, 10)
          if (!isNaN(num) && num < dynamicDeck.length) {
            setCurrentIndex(num)
            return
          }
        }
      }
      setCurrentIndex(0)
    } else {
      setDeck([])
      setCurrentIndex(0)
    }
  }, [dynamicDeck])

  const handleChangeContentMode = (mode: GoContentMode) => {
    setContentMode(mode)
    setDeckSeed((prev) => prev + 1)
    setCurrentIndex(0)
    if (mode === "SERVICES_ONLY" && selectedPrefCategory === "transporte") {
      setSelectedPrefCategory("all")
      if (typeof window !== "undefined") {
        localStorage.setItem("palenque_go_selected_category", "all")
      }
    }
    if (typeof window !== "undefined") {
      localStorage.setItem("palenque_go_content_mode", mode)
      localStorage.setItem("palenque_go_card_index", "0")
    }
    if (mode !== "ROUTES_ONLY") {
      fetchServices("?random=1&page_size=100", true)
    }
  }

  const handleApplyPreferences = () => {
    setShowPreferenceModal(false)
    setHasConfirmedPreference(true)
    setDeckFilter("MAP_MATCH")
    setDeckSeed((prev) => prev + 1)
    setCurrentIndex(0)

    if (contentMode !== "ROUTES_ONLY") {
      const catQuery =
        selectedPrefCategory && selectedPrefCategory !== "all" && selectedPrefCategory !== "transporte"
          ? `?cat=${encodeURIComponent(selectedPrefCategory)}&random=1&page_size=100`
          : "?random=1&page_size=100"
      fetchServices(catQuery, true)
    }

    if (typeof window !== "undefined") {
      localStorage.setItem("palenque_go_preferences_confirmed", "true")
      localStorage.setItem("palenque_go_selected_category", selectedPrefCategory)
      localStorage.setItem("palenque_go_selected_route", selectedPrefRoute)
      localStorage.setItem("palenque_go_selected_price", selectedPriceRange)
      localStorage.setItem("palenque_go_content_mode", contentMode)
      localStorage.setItem("palenque_go_deck_filter", "MAP_MATCH")
      localStorage.setItem("palenque_go_card_index", "0")
    }

    const activeCat = OFFICIAL_CATEGORIES.find((c) => c.id === selectedPrefCategory)
    const catToSave = selectedPrefCategory !== "all" && activeCat ? activeCat.label : null
    const routeToSave = selectedPrefRoute !== "ALL" ? selectedPrefRoute : null
    setLastMapInteraction(catToSave, null, routeToSave)
  }

  const handleToggleDeckFilter = (mode: "MAP_MATCH" | "ALL") => {
    setDeckFilter(mode)
    setDeckSeed((prev) => prev + 1)
    setCurrentIndex(0)
    if (typeof window !== "undefined") {
      localStorage.setItem("palenque_go_deck_filter", mode)
      localStorage.setItem("palenque_go_card_index", "0")
    }
  }

  const handleResetPreferences = () => {
    setDeckSeed((prev) => prev + 1)
    resetMapInteraction()
    setContentMode("SERVICES_ONLY")
    setSelectedPrefCategory("all")
    setSelectedPrefRoute("ALL")
    setSelectedPriceRange("ALL")
    setRouteSearchTerm("")
    setRouteTypeFilter("ALL")
    setDeckFilter("MAP_MATCH")
    setCurrentIndex(0)
    setHasConfirmedPreference(false)
    setShowPriorInteractionPrompt(false)
    fetchServices("?random=1&page_size=100", true)
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setShowPreferenceModal(true)
    } else {
      setDesktopSidebarTab("config")
    }
    if (typeof window !== "undefined") {
      localStorage.removeItem("palenque_go_preferences_confirmed")
      localStorage.removeItem("palenque_go_selected_category")
      localStorage.removeItem("palenque_go_selected_route")
      localStorage.removeItem("palenque_go_selected_price")
      localStorage.setItem("palenque_go_content_mode", "SERVICES_ONLY")
      localStorage.removeItem("palenque_go_deck_filter")
      localStorage.setItem("palenque_go_card_index", "0")
    }
  }

  const openCardDetail = (svc: Service) => {
    if (svc.id >= 100000) {
      setLastMapInteraction(null, null, svc.name)
      onNavigate?.("explorar")
      return
    }
    if (typeof window !== "undefined") {
      sessionStorage.setItem("palenque_return_tab", "rutas")
    }
    router.push(`/s/${svc.id}?from=rutas`)
  }

  // Swipe logic
  const handleSwipe = (direction: "left" | "right") => {
    if (currentIndex >= deck.length) return

    const currentService = deck[currentIndex]

    if (direction === "right") {
      addSwipeLike(currentService.id)

      if (currentService.id < 100000) {
        const token = accessToken || localStorage.getItem("access_token")
        fetch(`/api-proxy/catalog/${currentService.id}/swipe/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ es_like: true }),
        }).catch(() => {})
      }
    } else if (currentService.id < 100000) {
      const token = accessToken || localStorage.getItem("access_token")
      fetch(`/api-proxy/catalog/${currentService.id}/swipe/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ es_like: false }),
      }).catch(() => {})
    }

    // Si se acerca al final del mazo de servicios, pedir otro lote aleatorio sin pisar el estado
    if (contentMode !== "ROUTES_ONLY" && currentIndex + 8 >= deck.length) {
      fetchServices("?random=1&page_size=100", true)
    }

    setTimeout(() => {
      const nextIdx = currentIndex + 1
      setCurrentIndex(nextIdx)
      if (typeof window !== "undefined") {
        localStorage.setItem("palenque_go_card_index", String(nextIdx))
      }
    }, 200)
  }

  // Atajos de teclado en escritorio (como en Tinder Web: ← Pasar, → Like, ↑ Detalle)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (typeof window === "undefined" || window.innerWidth < 1024) return
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return
      if (showPreferenceModal || showPoolInfoModal || poolModalService) return
      if (currentIndex >= deck.length) return

      if (e.key === "ArrowLeft") {
        e.preventDefault()
        handleSwipe("left")
      } else if (e.key === "ArrowRight") {
        e.preventDefault()
        handleSwipe("right")
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        openCardDetail(deck[currentIndex])
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [currentIndex, deck, showPreferenceModal, showPoolInfoModal, poolModalService])

  const getAvatarUrl = (url: string | null | undefined) => {
    if (!url || url.length < 2) return null
    if (url.startsWith("http")) return url
    if (url.startsWith("/")) return `https://palenquego.com${url}`
    return `https://palenquego.com/${url}`
  }

  const avatarUrl = getAvatarUrl(currentUser?.avatar)
  const totalLikesCount = Math.max(userFavorites?.length || 0, likedServicesForSidebar.length)

  const activeFilterSummary = (() => {
    const modeTag =
      contentMode === "ROUTES_ONLY"
        ? "Solo Rutas"
        : contentMode === "WITH_ROUTES"
          ? "Servicios + Rutas"
          : "Servicios"

    if (deckFilter === "ALL") {
      return `Todos: ${modeTag} (${deck.length})`
    }
    const activeCat = OFFICIAL_CATEGORIES.find((c) => c.id === selectedPrefCategory)
    const catLabel = selectedPrefCategory !== "all" && activeCat ? activeCat.label : null
    if (catLabel || selectedPrefRoute !== "ALL" || selectedPriceRange !== "ALL" || contentMode !== "SERVICES_ONLY") {
      const parts = []
      if (contentMode !== "SERVICES_ONLY") parts.push(modeTag)
      if (catLabel) parts.push(catLabel)
      if (selectedPrefRoute !== "ALL") parts.push(selectedPrefRoute)
      if (selectedPriceRange !== "ALL") {
        parts.push(selectedPriceRange === "ECO" ? "≤$20" : selectedPriceRange === "MID" ? "$20-$65" : ">$65")
      }
      return `Para ti: ${parts.join(" · ")}`
    }
    return "Para ti: Servicios recomendados"
  })()

  // Renderizador reutilizable del formulario de Configuración (usado en el tab izquierdo de Escritorio y en el Modal Móvil)
  const renderPreferencesControls = (isSidebarMode: boolean) => (
    <div className={cn("space-y-4", isSidebarMode ? "text-xs" : "")}>
      {/* Selector rápido Para ti / Todos en el panel lateral */}
      {isSidebarMode && (
        <div className="p-1 bg-[#f0f2f5] rounded-2xl grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => handleToggleDeckFilter("MAP_MATCH")}
            className={cn(
              "py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer",
              deckFilter === "MAP_MATCH"
                ? "bg-[#105238] text-[#8ee01a] shadow-2xs"
                : "text-slate-600 hover:text-slate-900",
            )}
          >
            Para ti ({deckFilter === "MAP_MATCH" ? deck.length : "..."})
          </button>
          <button
            type="button"
            onClick={() => handleToggleDeckFilter("ALL")}
            className={cn(
              "py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer",
              deckFilter === "ALL"
                ? "bg-[#105238] text-[#8ee01a] shadow-2xs"
                : "text-slate-600 hover:text-slate-900",
            )}
          >
            Todos ({allPlayableItems.length})
          </button>
        </div>
      )}

      {/* Selector clave pedido por el usuario: ¿Mostrar solo Servicios o incluir Rutas? */}
      <div className="p-3 rounded-2xl bg-[#eaf0e2]/65 border border-[#aeb6a1]/60 space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-extrabold text-[#105238] uppercase tracking-wider">
            Tipo de resultados en Go
          </label>
          <span className="text-[10px] font-bold text-[#105238]/80">
            {contentMode === "SERVICES_ONLY"
              ? `${services.length} servicios`
              : contentMode === "WITH_ROUTES"
                ? `${services.length} serv. + ${routePlayableItems.length} rutas`
                : `${routePlayableItems.length} rutas`}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: "SERVICES_ONLY" as GoContentMode, label: "Solo Servicios" },
            { id: "WITH_ROUTES" as GoContentMode, label: "+ Rutas" },
            { id: "ROUTES_ONLY" as GoContentMode, label: "Solo Rutas" },
          ].map((opt) => {
            const active = contentMode === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleChangeContentMode(opt.id)}
                className={cn(
                  "py-2 px-2 rounded-xl text-[11px] font-extrabold transition-all border cursor-pointer text-center",
                  active
                    ? "bg-[#105238] text-[#8ee01a] border-[#105238] shadow-2xs"
                    : "bg-white text-[#105238] border-[#aeb6a1]/60 hover:bg-[#eaf0e2]",
                )}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Paso 1: Categorías */}
      {contentMode !== "ROUTES_ONLY" && (
        <div>
          <label className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wider block mb-2">
            1. Categoría o experiencia
          </label>
          <div
            className={cn(
              "grid gap-2",
              isSidebarMode
                ? "grid-cols-2"
                : "grid-cols-2 sm:grid-cols-3 max-h-[290px] overflow-y-auto pr-1 custom-scrollbar",
            )}
          >
            {OFFICIAL_CATEGORIES.filter(
              (cat) => contentMode !== "SERVICES_ONLY" || cat.id !== "transporte",
            ).map((cat) => {
              const isSelected = selectedPrefCategory === cat.id
              const IconComp = cat.icon
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedPrefCategory(cat.id)
                    if (cat.id === "transporte" && contentMode === "SERVICES_ONLY") {
                      setContentMode("WITH_ROUTES")
                      if (typeof window !== "undefined") {
                        localStorage.setItem("palenque_go_content_mode", "WITH_ROUTES")
                      }
                    }
                    if (isSidebarMode) {
                      setDeckFilter("MAP_MATCH")
                      setCurrentIndex(0)
                    }
                    if (typeof window !== "undefined") {
                      localStorage.setItem("palenque_go_selected_category", cat.id)
                      if (isSidebarMode) localStorage.setItem("palenque_go_card_index", "0")
                    }
                  }}
                  className={cn(
                    "p-2.5 rounded-2xl border text-left transition-all active:scale-95 flex items-center gap-2.5 relative overflow-hidden group cursor-pointer",
                    isSelected
                      ? "bg-[#eaf0e2] border-[#105238] shadow-2xs"
                      : "bg-white border-slate-200 hover:border-[#105238]/40 hover:bg-slate-50/80",
                  )}
                >
                  <div
                    className={cn(
                      "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105",
                      isSelected ? "bg-[#105238] text-[#8ee01a]" : "bg-[#f0f2f5] text-[#105238]",
                    )}
                  >
                    <IconComp className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "text-xs font-extrabold block leading-tight truncate",
                        isSelected ? "text-[#105238]" : "text-slate-800",
                      )}
                    >
                      {cat.label}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium block">
                      {isSelected ? "Activo" : "Explorar"}
                    </span>
                  </div>
                  {isSelected && (
                    <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#105238] text-[#8ee01a] flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Paso 2: Si está en SOLO SERVICIOS mostramos Zonas y Buscador de Servicios; si incluye Rutas mostramos el selector completo de Rutas */}
      {contentMode === "SERVICES_ONLY" ? (
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wider block">
              2. Zona o búsqueda (Opcional)
            </label>
            {(selectedPrefRoute !== "ALL" || routeSearchTerm) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedPrefRoute("ALL")
                  setRouteSearchTerm("")
                  if (typeof window !== "undefined") {
                    localStorage.setItem("palenque_go_selected_route", "ALL")
                  }
                }}
                className="text-[11px] font-bold text-[#105238] hover:underline cursor-pointer"
              >
                Limpiar
              </button>
            )}
          </div>

          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={routeSearchTerm}
              onChange={(e) => {
                setRouteSearchTerm(e.target.value)
                setCurrentIndex(0)
              }}
              placeholder="Buscar servicio, comercio o lugar..."
              className="w-full pl-8 pr-7 py-2 text-xs rounded-xl bg-[#f0f2f5] border border-transparent focus:bg-white focus:outline-none focus:border-[#105238]/40 font-medium text-slate-800 placeholder:text-slate-500 transition-all"
            />
            {routeSearchTerm && (
              <button
                type="button"
                onClick={() => setRouteSearchTerm("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_DESTINATIONS.map((dest) => {
              const isSelected = selectedPrefRoute === dest.id
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => {
                    setSelectedPrefRoute(dest.id)
                    if (isSidebarMode) {
                      setDeckFilter("MAP_MATCH")
                      setCurrentIndex(0)
                    }
                    if (typeof window !== "undefined") {
                      localStorage.setItem("palenque_go_selected_route", dest.id)
                    }
                  }}
                  className={cn(
                    "px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1 border cursor-pointer",
                    isSelected
                      ? "bg-[#105238] text-[#8ee01a] border-[#105238]"
                      : "bg-white text-slate-700 border-slate-200 hover:border-[#105238]/40",
                  )}
                >
                  {isSelected ? (
                    <Check className="w-3 h-3 shrink-0" />
                  ) : (
                    <MapPin className="w-3 h-3 shrink-0 text-[#105238]" />
                  )}
                  <span>{dest.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wider block">
              2. Ruta o destino
            </label>
            {selectedPrefRoute !== "ALL" && (
              <button
                type="button"
                onClick={() => {
                  setSelectedPrefRoute("ALL")
                  if (typeof window !== "undefined") {
                    localStorage.setItem("palenque_go_selected_route", "ALL")
                  }
                }}
                className="text-[11px] font-bold text-[#105238] hover:underline cursor-pointer"
              >
                Quitar ruta
              </button>
            )}
          </div>

          {recentMapRoutes.length > 0 && (
            <div className="mb-2.5 p-2.5 bg-[#eaf0e2]/70 border border-[#91c44a]/40 rounded-2xl">
              <span className="text-[11px] font-bold text-[#105238] flex items-center gap-1.5 mb-1.5">
                <History className="w-3.5 h-3.5 text-[#105238] shrink-0" />
                <span>Tus rutas exploradas:</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {recentMapRoutes.map((routeName) => {
                  const isSelected = selectedPrefRoute === routeName
                  return (
                    <button
                      key={`recent-${routeName}`}
                      type="button"
                      onClick={() => {
                        setSelectedPrefRoute(routeName)
                        if (isSidebarMode) setDeckFilter("MAP_MATCH")
                        if (typeof window !== "undefined") {
                          localStorage.setItem("palenque_go_selected_route", routeName)
                        }
                      }}
                      className={cn(
                        "px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1 border cursor-pointer",
                        isSelected
                          ? "bg-[#105238] text-[#8ee01a] border-[#105238]"
                          : "bg-white text-[#105238] border-[#105238]/20 hover:bg-[#eaf0e2]",
                      )}
                    >
                      {isSelected ? (
                        <Check className="w-3 h-3 shrink-0" />
                      ) : (
                        <MapPin className="w-3 h-3 shrink-0" />
                      )}
                      <span className="truncate max-w-[160px]">{routeName}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="flex items-center gap-1.5 mb-2 overflow-x-auto pb-1 scrollbar-hide">
            {[
              { id: "ALL", label: "Todas", icon: Navigation },
              { id: "INTERURBANO", label: "Interurbanas", icon: Bus },
              { id: "URBANO", label: "Urbanas", icon: Car },
              { id: "TOUR", label: "Tours & Playas", icon: Compass },
            ].map((mode) => {
              const isSelected = routeTypeFilter === mode.id
              const IconComp = mode.icon
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setRouteTypeFilter(mode.id as any)}
                  className={cn(
                    "px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all shrink-0 flex items-center gap-1 border cursor-pointer",
                    isSelected
                      ? "bg-[#105238] text-white border-[#105238]"
                      : "bg-[#f0f2f5] text-slate-700 border-transparent hover:bg-slate-200/80",
                  )}
                >
                  <IconComp className="w-3 h-3" />
                  <span>{mode.label}</span>
                </button>
              )
            })}
          </div>

          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={routeSearchTerm}
              onChange={(e) => setRouteSearchTerm(e.target.value)}
              placeholder="Buscar ruta o destino... ej. Tunco, Suchitoto"
              className="w-full pl-8 pr-7 py-2 text-xs rounded-xl bg-[#f0f2f5] border border-transparent focus:bg-white focus:outline-none focus:border-[#105238]/40 font-medium text-slate-800 placeholder:text-slate-500 transition-all"
            />
            {routeSearchTerm && (
              <button
                type="button"
                onClick={() => setRouteSearchTerm("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1.5 bg-slate-50 rounded-2xl border border-slate-200/70 custom-scrollbar">
            <button
              type="button"
              onClick={() => {
                setSelectedPrefRoute("ALL")
                if (typeof window !== "undefined") {
                  localStorage.setItem("palenque_go_selected_route", "ALL")
                }
              }}
              className={cn(
                "px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1.5 border cursor-pointer",
                selectedPrefRoute === "ALL"
                  ? "bg-[#105238] text-[#8ee01a] border-[#105238]"
                  : "bg-white text-slate-700 border-slate-200 hover:border-[#105238]/40",
              )}
            >
              {selectedPrefRoute === "ALL" ? (
                <Check className="w-3 h-3 shrink-0" />
              ) : (
                <Navigation className="w-3 h-3 text-slate-400 shrink-0" />
              )}
              <span>Cualquier ruta (Todas)</span>
            </button>

            {filteredRoutes.slice(0, 25).map((r) => {
              const isSelected = selectedPrefRoute === r.name
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setSelectedPrefRoute(r.name)
                    if (isSidebarMode) setDeckFilter("MAP_MATCH")
                    if (typeof window !== "undefined") {
                      localStorage.setItem("palenque_go_selected_route", r.name)
                    }
                  }}
                  className={cn(
                    "px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition-all text-left truncate max-w-full flex items-center gap-1.5 border cursor-pointer",
                    isSelected
                      ? "bg-[#105238] text-[#8ee01a] font-bold border-[#105238]"
                      : "bg-white text-slate-700 border-slate-200 hover:border-[#105238]/40",
                  )}
                >
                  {isSelected ? (
                    <Check className="w-3 h-3 shrink-0" />
                  ) : (
                    <MapPin className="w-3 h-3 shrink-0 text-[#105238]" />
                  )}
                  <span className="truncate">{r.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Paso 3: Presupuesto */}
      <div>
        <label className="text-[11px] font-extrabold text-slate-800 uppercase tracking-wider block mb-2">
          3. Presupuesto estimado
        </label>
        <div className="grid grid-cols-2 gap-2">
          {PRICE_OPTIONS.map((p) => {
            const isSelected = selectedPriceRange === p.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedPriceRange(p.id)
                  if (typeof window !== "undefined") {
                    localStorage.setItem("palenque_go_selected_price", p.id)
                  }
                }}
                className={cn(
                  "p-2.5 rounded-2xl text-left border transition-all flex flex-col justify-between cursor-pointer",
                  isSelected
                    ? "bg-[#eaf0e2] border-[#105238] shadow-2xs"
                    : "bg-white border-slate-200 hover:border-[#105238]/40",
                )}
              >
                <div className="flex items-center justify-between w-full mb-0.5">
                  <span className={cn("text-xs font-extrabold", isSelected ? "text-[#105238]" : "text-slate-800")}>
                    {p.label}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#105238]" />}
                </div>
                <span className="text-[10px] text-slate-500 line-clamp-1">{p.desc}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Acciones */}
      <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
        <Button
          type="button"
          variant="outline"
          onClick={handleResetPreferences}
          className="rounded-2xl border-slate-200 text-slate-600 hover:bg-slate-50 text-xs px-3 font-bold cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1" />
          Reiniciar
        </Button>
        <Button
          type="button"
          onClick={handleApplyPreferences}
          className="flex-1 bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] font-extrabold rounded-2xl py-2.5 text-xs shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>{isSidebarMode ? "Actualizar mazo" : "¡Empezar a explorar en Go!"}</span>
        </Button>
      </div>
    </div>
  )

  // PANEL LATERAL IZQUIERDO ESTILO TINDER (SOLO EN ESCRITORIO lg+)
  const renderDesktopTinderSidebar = () => (
    <aside className="hidden lg:flex lg:flex-col w-[350px] xl:w-[378px] h-screen shrink-0 bg-white border-r border-slate-200/90 z-30 select-none">
      {/* Franja Superior Corporativa (Flecha Atrás + Avatar "Tú" + Corazón Likes + Campanita + Perfil) */}
      <div className="bg-[#105238] px-3.5 py-3 flex items-center justify-between gap-2 text-white shrink-0 relative">
        <div className="flex items-center gap-2 min-w-0">
          {/* Botón Circular Echar Atrás (solo ícono, devuelve a donde estaba anteriormente) */}
          <button
            type="button"
            onClick={() => (onBack ? onBack() : onNavigate?.("marketplace"))}
            title="Volver a la sección anterior"
            aria-label="Volver"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 flex items-center justify-center text-white transition-all cursor-pointer shrink-0 border border-white/15"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          </button>

          {/* Avatar + Nombre ("Tú" estilo Tinder) */}
          <button
            type="button"
            onClick={() => onNavigate?.("profile")}
            className="flex items-center gap-2 py-1 pr-2.5 pl-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer min-w-0"
            title="Ir a Mi Perfil"
          >
            <div className="w-8 h-8 rounded-full bg-white/20 border border-[#8ee01a]/70 overflow-hidden flex items-center justify-center text-xs font-black uppercase shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt={currentUser?.name || "Perfil"} className="w-full h-full object-cover" />
              ) : (
                <span>{currentUser?.name?.[0] || "U"}</span>
              )}
            </div>
            <span className="text-xs font-extrabold text-white truncate max-w-[92px]">
              {currentUser?.name ? currentUser.name.split(" ")[0] : "Tú"}
            </span>
          </button>
        </div>

        {/* Acciones rápidas trasladadas desde la barra superior: Likes, Notificaciones, Mapa y Menú Perfil */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate?.("map-explorer")}
            title="Explorar Mapa en Vivo"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer border border-white/15"
          >
            <Compass className="w-4 h-4 text-[#8ee01a]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.("favoritos")}
            title="Ver todos Mis Likes"
            className="relative h-9 px-2.5 rounded-full bg-white/10 hover:bg-white/20 flex items-center gap-1 text-white transition-colors cursor-pointer border border-white/15"
          >
            <Heart className="w-4 h-4 fill-white text-white" />
            <span className="text-xs font-black">{totalLikesCount}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.("notificaciones")}
            title="Centro de Notificaciones"
            className="relative w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer border border-white/15"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#8ee01a] text-[#105238] text-[10px] font-black flex items-center justify-center ring-2 ring-[#105238]">
                {unreadNotificationsCount > 9 ? "9+" : unreadNotificationsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsProfilePopoverOpen((v) => !v)}
            title="Opciones de cuenta"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer border border-white/15"
          >
            <User className="w-4 h-4" />
          </button>
        </div>

        {/* Popover compacto de Mi Perfil */}
        {isProfilePopoverOpen && (
          <div className="absolute right-3 top-14 w-52 bg-white text-slate-900 rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
            <div className="px-3.5 py-2.5 bg-[#eaf0e2]/70 border-b border-slate-200/70">
              <p className="text-xs font-extrabold text-[#105238] truncate">{currentUser?.name || "Usuario"}</p>
              <p className="text-[10px] text-slate-500 truncate">{currentUser?.email}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsProfilePopoverOpen(false)
                onNavigate?.("profile")
              }}
              className="w-full px-3.5 py-2.5 text-left text-xs font-bold hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 text-[#105238]" />
              <span>Mi Perfil</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsProfilePopoverOpen(false)
                onNavigate?.("planes")
              }}
              className="w-full px-3.5 py-2.5 text-left text-xs font-bold hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5 text-[#105238]" />
              <span>Planes y Membresías</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsProfilePopoverOpen(false)
                logout()
              }}
              className="w-full px-3.5 py-2.5 text-left text-xs font-bold hover:bg-slate-100 text-slate-700 border-t border-slate-100 flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        )}
      </div>

      {/* Pestañas estilo Tinder: Mis Likes | Configurar */}
      <div className="px-4 pt-2.5 border-b border-slate-200/80 flex items-center gap-5 shrink-0 bg-white">
        <button
          type="button"
          onClick={() => setDesktopSidebarTab("likes")}
          className={cn(
            "pb-2.5 text-xs font-extrabold relative transition-colors cursor-pointer flex items-center gap-1.5",
            desktopSidebarTab === "likes"
              ? "text-[#105238]"
              : "text-slate-500 hover:text-slate-800",
          )}
        >
          <span>Mis Likes</span>
          <span
            className={cn(
              "px-1.5 py-0.5 rounded-full text-[10px] font-black",
              desktopSidebarTab === "likes"
                ? "bg-[#eaf0e2] text-[#105238]"
                : "bg-slate-100 text-slate-600",
            )}
          >
            {totalLikesCount}
          </span>
          {desktopSidebarTab === "likes" && (
            <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#105238]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setDesktopSidebarTab("config")}
          className={cn(
            "pb-2.5 text-xs font-extrabold relative transition-colors cursor-pointer flex items-center gap-1.5",
            desktopSidebarTab === "config"
              ? "text-[#105238]"
              : "text-slate-500 hover:text-slate-800",
          )}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Configurar Mazo</span>
          {desktopSidebarTab === "config" && (
            <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#105238]" />
          )}
        </button>
      </div>

      {/* Contenido desplazable de la pestaña activa */}
      <div className="flex-1 overflow-y-auto p-3.5 custom-scrollbar">
        {desktopSidebarTab === "likes" ? (
          <div className="space-y-3">
            {/* Filtro rápido Para ti / Todos arriba también en Mis Likes */}
            <div className="flex items-center justify-between gap-2 bg-[#f5f7f4] border border-slate-200/80 rounded-2xl p-2">
              <span className="text-[11px] font-bold text-slate-700 truncate pl-1.5">
                {activeFilterSummary}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleDeckFilter("MAP_MATCH")}
                  className={cn(
                    "px-2.5 py-1 rounded-xl text-[11px] font-extrabold cursor-pointer transition-colors",
                    deckFilter === "MAP_MATCH"
                      ? "bg-[#105238] text-[#8ee01a]"
                      : "bg-white text-slate-600 hover:text-slate-900",
                  )}
                >
                  Para ti
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleDeckFilter("ALL")}
                  className={cn(
                    "px-2.5 py-1 rounded-xl text-[11px] font-extrabold cursor-pointer transition-colors",
                    deckFilter === "ALL"
                      ? "bg-[#105238] text-[#8ee01a]"
                      : "bg-white text-slate-600 hover:text-slate-900",
                  )}
                >
                  Todos
                </button>
              </div>
            </div>

            {likedServicesForSidebar.length > 0 ? (
              <div className="grid grid-cols-2 gap-2.5">
                {/* Primera tarjeta resumen estilo Tinder Gold/Verde PalenqueGo */}
                <button
                  type="button"
                  onClick={() => onNavigate?.("favoritos")}
                  className="aspect-[3/4] rounded-2xl p-3 bg-gradient-to-br from-[#105238] to-[#082c1d] border-2 border-[#8ee01a] text-white flex flex-col items-center justify-center gap-2 shadow-sm hover:scale-[1.02] transition-transform cursor-pointer text-center"
                >
                  <div className="w-11 h-11 rounded-full bg-[#8ee01a] text-[#105238] font-black text-sm flex items-center justify-center shadow-md">
                    {totalLikesCount}
                  </div>
                  <div>
                    <p className="text-xs font-black text-white">Tus Likes</p>
                    <p className="text-[10px] text-[#eaf0e2]/85 mt-0.5">Ver colección completa</p>
                  </div>
                </button>

                {likedServicesForSidebar.slice(0, 15).map((item) => (
                  <button
                    key={`liked-${item.id}`}
                    type="button"
                    onClick={() => {
                      sessionStorage.setItem("palenque_return_tab", "rutas")
                      router.push(`/s/${item.id}?from=rutas`)
                    }}
                    className="aspect-[3/4] rounded-2xl overflow-hidden relative group border border-slate-200 shadow-2xs cursor-pointer text-left"
                  >
                    <img
                      src={formatImageUrl(item.image || "/placeholder.svg")}
                      alt={item.name}
                      onError={handleImageFallback}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                    <span className="absolute top-2 right-2 bg-[#105238]/90 text-[#8ee01a] text-[10px] font-black px-2 py-0.5 rounded-full">
                      ${item.price}
                    </span>
                    <div className="absolute bottom-2.5 left-2.5 right-2.5">
                      <p className="text-xs font-extrabold text-white leading-tight line-clamp-2">
                        {item.name}
                      </p>
                      <p className="text-[10px] text-white/75 truncate mt-0.5">{item.location}</p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center space-y-2 mt-2">
                <div className="w-11 h-11 rounded-full bg-[#eaf0e2] text-[#105238] flex items-center justify-center mx-auto">
                  <Heart className="w-5 h-5" />
                </div>
                <p className="text-xs font-extrabold text-slate-800">
                  Tus experiencias favoritas aparecerán aquí
                </p>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Desliza a la derecha o toca el corazón en cualquier tarjeta de Go para guardarla en tu radar.
                </p>
              </div>
            )}
          </div>
        ) : (
          renderPreferencesControls(true)
        )}
      </div>
    </aside>
  )

  // Estado de carga inicial
  if (services.length === 0 && (!routes || routes.length === 0)) {
    return (
      <div className="flex flex-col lg:flex-row h-full lg:h-screen bg-[#f4f6f3]">
        {renderDesktopTinderSidebar()}
        <div className="lg:hidden">
          <HeaderWithMenu title="Go" onNavigate={onNavigate} />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-4 border-[#105238] border-t-transparent animate-spin" />
          <p className="text-sm font-semibold text-slate-600">Cargando experiencias en El Salvador...</p>
        </div>
      </div>
    )
  }

  // Estado de fin del mazo / sin resultados
  if (currentIndex >= deck.length || deck.length === 0) {
    return (
      <div className="flex flex-col lg:flex-row h-full lg:h-screen bg-[#f4f6f3]">
        {renderDesktopTinderSidebar()}
        <div className="lg:hidden">
          <HeaderWithMenu title="Palenque Go" onNavigate={onNavigate} />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <div className="w-20 h-20 bg-[#eaf0e2] rounded-full flex items-center justify-center mb-2 text-[#105238]">
            <Compass className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">
            {deck.length === 0 ? "No hay servicios con estos filtros" : "¡Has visto todo en esta selección!"}
          </h2>
          <p className="text-muted-foreground text-sm max-w-xs">
            {deck.length === 0
              ? "Prueba cambiando de categoría, ruta o rango de precios en el panel izquierdo para ver más opciones."
              : "Puedes cambiar a Todos, elegir otra categoría en Configurar Mazo o volver a recorrer la selección."}
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            <Button
              onClick={handleResetPreferences}
              className="bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] font-bold rounded-2xl flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reiniciar y Elegir Nuevos Filtros</span>
            </Button>
            {deckFilter === "MAP_MATCH" && (
              <Button variant="outline" onClick={() => setDeckFilter("ALL")} className="cursor-pointer">
                Ver Todos los Servicios
              </Button>
            )}
            {deck.length > 0 && (
              <Button variant="ghost" onClick={() => setCurrentIndex(0)} className="cursor-pointer">
                Volver a ver
              </Button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col lg:flex-row h-full lg:h-screen bg-[#f4f6f3] overflow-hidden relative">
      {/* 1. PANEL LATERAL IZQUIERDO ESTILO TINDER (SOLO ESCRITORIO lg+) */}
      {renderDesktopTinderSidebar()}

      {/* 2. CABECERA Y BARRA DE FILTROS SUPERIOR (SOLO MÓVIL / TABLET < lg — INTACTO) */}
      <div className="lg:hidden shrink-0">
        <HeaderWithMenu title="Go" onNavigate={onNavigate} />

        <div className="px-4 pt-4 pb-3 flex items-center justify-between z-20 shrink-0 gap-2.5 mb-1.5 bg-white/70 backdrop-blur-xs border-b border-gray-100">
          <div className="flex items-center gap-1.5 bg-emerald-50/95 border border-emerald-200 px-3 py-1.5 rounded-full text-xs text-emerald-950 font-semibold shadow-2xs min-w-0">
            <Compass className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">{activeFilterSummary}</span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] shrink-0">
            <button
              type="button"
              onClick={() => setShowPreferenceModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold bg-white border border-gray-200 text-gray-700 hover:bg-emerald-50 hover:border-emerald-300 transition-all shadow-2xs active:scale-95"
              title="Configurar qué te gustaría ver"
            >
              <Settings className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">Configurar</span>
            </button>

            <button
              type="button"
              onClick={() => handleToggleDeckFilter("MAP_MATCH")}
              className={`px-3.5 py-1.5 rounded-full font-bold transition-all text-xs flex items-center gap-1 active:scale-95 ${
                deckFilter === "MAP_MATCH"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              Para ti
            </button>
            <button
              type="button"
              onClick={() => handleToggleDeckFilter("ALL")}
              className={`px-3.5 py-1.5 rounded-full font-bold transition-all text-xs flex items-center gap-1 active:scale-95 ${
                deckFilter === "ALL"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              Todos
            </button>
          </div>
        </div>
      </div>

      {/* 3. ESCENARIO CENTRAL AMPLIO DE PALENQUE GO (Aprovecha el alto y ancho total en escritorio) */}
      <div className="flex-1 h-full flex flex-col relative overflow-hidden">
        {/* Área de cartas */}
        <div className="flex-1 relative flex items-center justify-center p-2 sm:p-4 lg:pt-4 lg:pb-2 lg:px-6 overflow-hidden">
          <AnimatePresence>
            {deck.slice(currentIndex, currentIndex + 2).map((service, index) => {
              const isFront = index === 0
              return (
                <SwipeableServiceCard
                  key={service.id}
                  service={service}
                  isFront={isFront}
                  onSwipe={handleSwipe}
                  onInfoClick={() => openCardDetail(service)}
                  onOpenPoolInfo={() => setShowPoolInfoModal(true)}
                  pools={pools}
                  onNavigate={onNavigate}
                  registerPoolInterest={registerPoolInterest}
                  registeredPools={registeredPools}
                  onOpenCreatePool={(svc) => setPoolModalService(svc)}
                  userIntentions={userIntentions}
                />
              )
            })}
          </AnimatePresence>
        </div>

        {/* Botones de Acción Inferiores en Escritorio + Guía sutil de atajos estilo Tinder */}
        {currentIndex < deck.length && (
          <div className="hidden sm:flex flex-col items-center justify-center gap-2 pb-3.5 pt-1 px-4 shrink-0 z-20">
            <div className="flex items-center justify-center gap-5">
              <button
                onClick={() => handleSwipe("left")}
                title="Pasar (Flecha izquierda)"
                className="w-14 h-14 lg:w-15 lg:h-15 rounded-full bg-white shadow-lg flex items-center justify-center border-2 border-[#aeb6a1]/70 hover:scale-105 active:scale-95 transition-all group cursor-pointer"
              >
                <X className="w-7 h-7 text-[#5c6b57] group-hover:text-[#105238]" />
              </button>

              <button
                onClick={() => openCardDetail(deck[currentIndex])}
                className="w-11 h-11 lg:w-12 lg:h-12 rounded-full bg-[#eaf0e2] shadow-md flex items-center justify-center border border-[#105238]/30 hover:scale-105 active:scale-95 transition-all text-[#105238] cursor-pointer"
                title="Ver detalles completos (Flecha arriba)"
              >
                <HelpCircle className="w-5 h-5 lg:w-6 lg:h-6" />
              </button>

              <button
                onClick={() => handleSwipe("right")}
                title="Me gusta (Flecha derecha)"
                className="w-14 h-14 lg:w-15 lg:h-15 rounded-full bg-white shadow-lg flex items-center justify-center border-2 border-[#8ee01a] hover:scale-105 active:scale-95 transition-all group cursor-pointer"
              >
                <Heart className="w-7 h-7 text-[#105238] fill-[#eaf0e2] group-hover:fill-[#8ee01a]/50" />
              </button>
            </div>

            <div className="hidden lg:flex items-center gap-3 text-[11px] text-slate-500 font-semibold select-none">
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-300 text-[10px] font-bold text-slate-700">←</kbd>
                Pasar
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-300 text-[10px] font-bold text-slate-700">→</kbd>
                Like
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-300 text-[10px] font-bold text-slate-700">↑</kbd>
                Ver ficha
              </span>
              <span className="text-slate-400">• Pasa el cursor sobre el título para ver más detalles</span>
            </div>
          </div>
        )}
      </div>

      {/* Modal de Creación de Pool para el Servicio jugado */}
      {poolModalService && (
        <CreatePoolModal
          service={poolModalService}
          onClose={() => setPoolModalService(null)}
          onSuccess={() => setPoolModalService(null)}
        />
      )}

      {/* Modal / Diálogo: Preguntar si desea continuar con la interacción previa del mapa */}
      <AnimatePresence>
        {showPriorInteractionPrompt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-emerald-100 text-center relative overflow-hidden"
            >
              <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-[#eaf0e2] flex items-center justify-center text-[#105238] shadow-inner">
                <Compass className="w-7 h-7" />
              </div>

              <span className="px-2.5 py-0.5 rounded-full bg-[#eaf0e2] text-[#105238] text-[11px] font-extrabold uppercase tracking-wider inline-block mb-1.5">
                ¡Bienvenido a Go!
              </span>

              <h3 className="text-lg font-extrabold text-gray-900 leading-snug mb-2">
                ¿Deseas continuar explorando tu búsqueda?
              </h3>

              <p className="text-xs text-gray-600 leading-relaxed mb-4">
                Detectamos que antes estuviste interactuando en el mapa con:
              </p>

              <div className="bg-[#eaf0e2]/60 border border-[#91c44a]/50 rounded-2xl p-3 mb-5 text-left flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-[#105238] animate-pulse shrink-0" />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-[#105238] uppercase tracking-wide block">
                    Interacción previa
                  </span>
                  <span className="text-sm font-extrabold text-slate-900 truncate block">
                    {lastMapCategory || lastMapDestination || "Rutas & Experiencias"}
                  </span>
                  {lastMapDestination && lastMapCategory && (
                    <span className="text-[11px] text-[#105238] flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{lastMapDestination}</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Button
                  type="button"
                  onClick={() => {
                    setShowPriorInteractionPrompt(false)
                    setHasConfirmedPreference(true)
                    setDeckFilter("MAP_MATCH")
                    setCurrentIndex(0)
                    if (typeof window !== "undefined") {
                      localStorage.setItem("palenque_go_preferences_confirmed", "true")
                      localStorage.setItem("palenque_go_card_index", "0")
                    }
                  }}
                  className="w-full bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] font-extrabold rounded-2xl py-3 text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Sí, ver lo relacionado</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowPriorInteractionPrompt(false)
                    setShowPreferenceModal(true)
                  }}
                  className="w-full border-gray-200 text-gray-700 hover:bg-gray-50 font-bold rounded-2xl py-2.5 text-xs cursor-pointer"
                >
                  No, elegir qué me gustaría ver
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Informativo: ¿Qué es un Pool? */}
      <AnimatePresence>
        {showPoolInfoModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            onClick={() => setShowPoolInfoModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-emerald-100 text-left relative"
            >
              <button
                type="button"
                onClick={() => setShowPoolInfoModal(false)}
                className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-12 h-12 rounded-2xl bg-[#eaf0e2] flex items-center justify-center text-[#105238] mb-3 shadow-inner">
                <Users className="w-6 h-6" />
              </div>

              <h3 className="text-lg font-black text-gray-900 mb-1">
                ¿Qué es un Pool en Palenque Go?
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                Ahorra hasta un 20% compartiendo gastos de transporte y tours.
              </p>

              <div className="space-y-3 text-xs text-gray-700">
                <div className="p-3 rounded-2xl bg-[#eaf0e2]/60 border border-[#91c44a]/40 flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#105238] text-[#8ee01a] flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">1</span>
                  <p><strong>Presiona &ldquo;Me interesa&rdquo;:</strong> Te avisamos en cuanto otros usuarios quieran viajar al mismo destino o ruta.</p>
                </div>
                <div className="p-3 rounded-2xl bg-[#eaf0e2]/60 border border-[#91c44a]/40 flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#105238] text-[#8ee01a] flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">2</span>
                  <p><strong>División Justa:</strong> Los costos del traslado o entrada se reparten equitativamente entre los miembros del grupo.</p>
                </div>
                <div className="p-3 rounded-2xl bg-[#eaf0e2]/60 border border-[#91c44a]/40 flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#105238] text-[#8ee01a] flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">3</span>
                  <p><strong>Líderes de Grupo:</strong> Si tú creas y completas el grupo, ganas una comisión del 7% sobre el total.</p>
                </div>
              </div>

              <Button
                type="button"
                onClick={() => setShowPoolInfoModal(false)}
                className="w-full mt-5 bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] font-extrabold rounded-2xl py-3 text-sm shadow-md cursor-pointer"
              >
                Entendido
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Móvil: ¿Qué te gustaría descubrir hoy en Palenque Go? */}
      <AnimatePresence>
        {showPreferenceModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-3xl p-5 sm:p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-emerald-100 relative"
            >
              <button
                type="button"
                onClick={() => {
                  setShowPreferenceModal(false)
                  setHasConfirmedPreference(true)
                  if (typeof window !== "undefined") {
                    localStorage.setItem("palenque_go_preferences_confirmed", "true")
                    localStorage.setItem("palenque_go_selected_category", selectedPrefCategory)
                    localStorage.setItem("palenque_go_selected_route", selectedPrefRoute)
                    localStorage.setItem("palenque_go_selected_price", selectedPriceRange)
                  }
                }}
                className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-[#eaf0e2] flex items-center justify-center text-[#105238] shadow-inner shrink-0">
                  <Compass className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-gray-900 leading-tight">
                    ¿Qué te gustaría descubrir hoy?
                  </h3>
                  <p className="text-xs text-gray-500">
                    Personaliza tu mazo de cartas antes de empezar a jugar
                  </p>
                </div>
              </div>

              {renderPreferencesControls(false)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

interface SwipeableServiceCardProps {
  service: Service
  isFront: boolean
  onSwipe: (direction: "left" | "right") => void
  onInfoClick: () => void
  onOpenPoolInfo?: () => void
  pools: Pool[]
  onNavigate?: (tab: string) => void
  registerPoolInterest: (serviceId: number) => Promise<boolean>
  registeredPools: Set<number>
  onOpenCreatePool?: (service: Service) => void
  userIntentions?: any
}

function SwipeableServiceCard({
  service,
  isFront,
  onSwipe,
  onInfoClick,
  onOpenPoolInfo,
  pools,
  onNavigate,
  registerPoolInterest,
  registeredPools,
  onOpenCreatePool,
  userIntentions,
}: SwipeableServiceCardProps) {
  const x = useMotionValue(0)
  const [showDesktopHoverDetail, setShowDesktopHoverDetail] = useState(false)
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const openDetailHover = () => {
    if (!isFront) return
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current)
      hoverTimerRef.current = null
    }
    setShowDesktopHoverDetail(true)
  }

  const closeDetailHover = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)
    hoverTimerRef.current = setTimeout(() => setShowDesktopHoverDetail(false), 220)
  }

  useEffect(() => {
    setShowDesktopHoverDetail(false)
  }, [service.id])

  const displayCapacity = service.capacityMax || 10
  const displayPrice = service.price || 0
  const discountPct = service.poolDiscount || service.discount || 20

  const activePool = service.allowsPool
    ? pools.find((p) => p.serviceId === service.id && p.status === "ABIERTO")
    : undefined

  const spotsRemaining = activePool
    ? (activePool.targetMembers || 0) - (activePool.currentMembers || 0)
    : 0

  const rotate = useTransform(x, [-200, 200], [-12, 12])
  const opacity = useTransform(x, [-220, -150, 0, 150, 220], [0, 1, 1, 1, 0])

  const likeOpacity = useTransform(x, [20, 100], [0, 1])
  const nopeOpacity = useTransform(x, [-20, -100], [0, 1])

  const handleDragEnd = (_event: any, info: any) => {
    const threshold = 100
    if (info.offset.x > threshold) {
      onSwipe("right")
    } else if (info.offset.x < -threshold) {
      onSwipe("left")
    }
  }

  const gallery =
    service.galleryImages && service.galleryImages.length > 0
      ? service.galleryImages
      : [service.image || "/placeholder.svg"]
  const [photoIndex, setPhotoIndex] = useState(0)

  const nextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation()
    setPhotoIndex((prev) => (prev + 1) % gallery.length)
  }
  const prevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation()
    setPhotoIndex((prev) => (prev - 1 + gallery.length) % gallery.length)
  }

  // Botonera funcional de Pool reutilizable (idéntica y 100% funcional tanto en la tarjeta como en el panel derecho)
  const renderPoolActionButtons = (fullWidth = false) => (
    <div className={cn("flex items-center gap-1.5", fullWidth ? "w-full flex-wrap" : "shrink-0")}>
      {activePool && spotsRemaining > 0 ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onNavigate?.("pool")
          }}
          className={cn(
            "px-3.5 py-2 bg-[#105238] hover:bg-[#0c3e2b] text-[#8ee01a] text-xs font-black rounded-xl transition-all shadow-xs active:scale-95 cursor-pointer",
            fullWidth && "flex-1 text-center",
          )}
        >
          Únete aquí
        </button>
      ) : null}

      {userIntentions?.wantsToLeadPools ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onOpenCreatePool?.(service)
          }}
          className={cn(
            "px-3.5 py-2 bg-[#105238] hover:bg-[#0c3e2b] text-white text-xs font-black rounded-xl transition-all shadow-xs active:scale-95 flex items-center justify-center gap-1 cursor-pointer",
            fullWidth && "flex-1",
          )}
        >
          <Users className="w-3.5 h-3.5 text-[#8ee01a]" />
          <span>Armar Pool</span>
        </button>
      ) : null}

      {(!activePool || spotsRemaining <= 0) && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            if (service) {
              registerPoolInterest(service.id)
            }
          }}
          className={cn(
            "px-3.5 py-2 text-xs font-black rounded-xl transition-all shadow-xs active:scale-95 flex items-center justify-center gap-1 cursor-pointer",
            fullWidth ? "flex-1 h-10 bg-[#105238] hover:bg-[#0c3e2b] text-white" : "",
            !fullWidth &&
              (service && registeredPools.has(service.id)
                ? "bg-[#105238] text-[#8ee01a]"
                : "bg-white border-2 border-[#105238] text-[#105238] hover:bg-[#eaf0e2]"),
          )}
        >
          {service && registeredPools.has(service.id) ? "✓ Te avisaremos" : "Me interesa"}
        </button>
      )}

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onOpenPoolInfo?.()
        }}
        className="w-8 h-8 rounded-full bg-[#eaf0e2] hover:bg-[#dce6cf] text-[#105238] flex items-center justify-center transition-all shrink-0 active:scale-95 cursor-pointer"
        title="¿Qué es un Pool?"
      >
        <HelpCircle className="w-4 h-4 stroke-[2.5]" />
      </button>
    </div>
  )

  return (
    <motion.div
      style={{ x, rotate, opacity: isFront ? 1 : 0.82, scale: isFront ? 1 : 0.96 }}
      drag={isFront ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      animate={{ scale: isFront ? 1 : 0.96 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className={cn(
        "absolute h-full flex items-stretch justify-center",
        isFront ? "z-20" : "z-10 pointer-events-none",
        // En móvil ancho máximo 420px; en escritorio ocupa el alto disponible y permite desplegar el panel derecho al hacer hover
        "w-full max-w-[420px] sm:max-h-[620px] lg:max-w-none lg:w-auto lg:h-[calc(100vh-118px)] lg:max-h-[680px]",
      )}
    >
      {/* TARJETA PRINCIPAL DE LA EXPERIENCIA */}
      <div className="w-full lg:w-[445px] xl:w-[485px] h-full bg-white rounded-3xl shadow-[0_20px_50px_rgba(15,23,42,0.16)] overflow-hidden cursor-grab active:cursor-grabbing border border-slate-200/80 flex flex-col">
        {/* Área de Galería de Fotos (En escritorio crece a ~82% del alto total de la carta como en Tinder / captura 5; en móvil conserva su 50% intacto) */}
        <div
          className="relative w-full h-[50%] sm:h-[48%] lg:h-auto lg:flex-1 bg-zinc-900 group overflow-hidden"
          onClick={onInfoClick}
        >
          <img
            src={formatImageUrl(gallery[photoIndex])}
            alt={service.name}
            className="w-full h-full object-cover select-none pointer-events-none group-hover:scale-[1.02] transition-transform duration-500"
            onError={handleImageFallback}
          />

          {/* Zonas táctiles e indicadores de galería */}
          <div className="absolute top-0 left-0 w-1/2 h-full z-10 lg:hidden" onClick={prevPhoto} />
          <div className="absolute top-0 right-0 w-1/2 h-full z-10 lg:hidden" onClick={nextPhoto} />

          {/* Flechas visibles laterales en escritorio cuando hay varias fotos o para navegar */}
          {gallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevPhoto}
                className="hidden lg:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-slate-900 items-center justify-center shadow-md transition-all cursor-pointer"
                aria-label="Foto anterior"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={nextPhoto}
                className="hidden lg:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-slate-900 items-center justify-center shadow-md transition-all cursor-pointer"
                aria-label="Siguiente foto"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Barras superiores de fotos */}
          <div className="absolute top-3 left-0 right-0 flex gap-1 px-3.5 z-20 pointer-events-none">
            {gallery.map((_, idx) => (
              <div
                key={idx}
                className={`h-1 flex-1 rounded-full bg-white transition-opacity ${
                  idx === photoIndex ? "opacity-100 shadow-xs" : "opacity-40"
                }`}
              />
            ))}
          </div>

          {/* Badges superiores: Ubicación y Categoría */}
          <div className="absolute top-6 left-3.5 right-3.5 flex justify-between items-center z-20 pointer-events-none gap-2">
            <div className="bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-semibold flex items-center gap-1 border border-white/20 truncate">
              <MapPin className="w-3 h-3 shrink-0 text-[#8ee01a]" />
              <span className="truncate max-w-[160px]">{service.location}</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="bg-[#105238]/90 backdrop-blur-md px-3 py-1 rounded-full text-[#8ee01a] text-[11px] font-extrabold border border-[#8ee01a]/40 truncate max-w-[140px]">
                {service.category || "Experiencia"}
              </div>
              {service.isRemate && service.discount && (
                <div className="bg-[#8ee01a] px-2.5 py-1 rounded-full text-[#105238] text-[11px] font-black shadow-xs">
                  -{service.discount}%
                </div>
              )}
            </div>
          </div>

          {/* Sellos de Swipe */}
          <motion.div
            style={{ opacity: likeOpacity }}
            className="absolute top-12 left-6 z-30 pointer-events-none rotate-[-15deg]"
          >
            <div className="border-4 border-[#8ee01a] text-[#8ee01a] font-black text-4xl px-4 py-1 rounded-xl uppercase tracking-widest shadow-sm bg-[#105238]/60 backdrop-blur-sm">
              LIKE
            </div>
          </motion.div>
          <motion.div
            style={{ opacity: nopeOpacity }}
            className="absolute top-12 right-6 z-30 pointer-events-none rotate-[15deg]"
          >
            <div className="border-4 border-white/85 text-white font-black text-4xl px-4 py-1 rounded-xl uppercase tracking-widest shadow-sm bg-black/50 backdrop-blur-sm">
              PASAR
            </div>
          </motion.div>

          {/* Degradado inferior sobre la imagen */}
          <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />

          {/* Zona del Título sobre la imagen (EN ESCRITORIO: al hacer hover aquí se abre a la derecha "Sobre la experiencia") */}
          <div
            onMouseEnter={openDetailHover}
            onMouseLeave={closeDetailHover}
            onClick={(e) => {
              e.stopPropagation()
              onInfoClick()
            }}
            className="absolute bottom-3.5 left-4 right-4 text-white z-20 cursor-pointer group/title"
          >
            <div className="flex justify-between items-end gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl lg:text-2xl font-black leading-tight drop-shadow-md line-clamp-2 group-hover/title:text-[#8ee01a] transition-colors">
                    {service.name}
                  </h2>
                  <Info className="hidden lg:inline-block w-4 h-4 text-[#8ee01a] shrink-0 opacity-85 group-hover/title:scale-110 transition-transform" />
                </div>
                <div className="flex items-center gap-1.5 mt-1 text-xs">
                  <p className="text-white/95 font-semibold drop-shadow-sm flex items-center gap-1 shrink-0">
                    <Users className="w-3.5 h-3.5 text-[#8ee01a]" /> Ideal para {displayCapacity} pers.
                  </p>
                  {service.businessName && (
                    <span className="text-white/80 drop-shadow-sm truncate">
                      • {service.businessName}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex-shrink-0">
                <span className="bg-[#105238] text-[#8ee01a] px-3.5 py-1.5 rounded-xl text-sm lg:text-base font-black shadow-lg border border-[#8ee01a]/40 inline-flex items-baseline gap-0.5">
                  <span>${displayPrice}</span>
                  <span className="text-[10px] text-white/80 font-bold">/p</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Barra Inferior en Escritorio: Conserva 100% los botones funcionales de Pool en la tarjeta sin robar alto */}
        <div
          className="hidden lg:block p-3 bg-white border-t border-slate-100 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2.5 bg-[#eaf0e2]/80 border border-[#91c44a]/50 px-3 py-2 rounded-2xl">
            <div className="w-2 h-2 rounded-full bg-[#105238] animate-pulse shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="text-xs font-extrabold text-[#105238] block leading-tight truncate">
                {activePool && spotsRemaining > 0
                  ? spotsRemaining === 1 || spotsRemaining === 2
                    ? `¡Falta${spotsRemaining === 1 ? "" : "n"} ${spotsRemaining}! Únete ya`
                    : `Pool Activo (${activePool.currentMembers}/${activePool.targetMembers})`
                  : `Ahorra hasta -${discountPct}% en grupo`}
              </span>
              <span className="text-[11px] text-[#105238]/75 block truncate">
                {activePool ? "Viaje grupal confirmado" : "Comparte gastos o arma tu grupo"}
              </span>
            </div>
            {renderPoolActionButtons(false)}
          </div>
        </div>

        {/* Cuerpo Inferior Completo en Móvil / Tablet (< lg — 100% IDÉNTICO AL ORIGINAL) */}
        <div className="lg:hidden p-3 sm:p-3.5 h-[50%] sm:h-[52%] flex flex-col justify-between overflow-hidden">
          <div className="relative z-30 shrink-0 mb-1.5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 bg-emerald-50/90 border border-emerald-300/80 p-2 sm:p-2.5 rounded-2xl relative overflow-visible shadow-2xs">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="text-[11px] font-extrabold text-emerald-950 block leading-tight truncate">
                  {activePool && spotsRemaining > 0
                    ? spotsRemaining === 1 || spotsRemaining === 2
                      ? `¡Falta${spotsRemaining === 1 ? "" : "n"} ${spotsRemaining}! Únete ya`
                      : `Pool Activo (${activePool.currentMembers}/${activePool.targetMembers})`
                    : `Ahorra hasta -${discountPct}% en grupo`}
                </span>
                <span className="text-[10px] text-emerald-700 block truncate">
                  {activePool ? "Viaje grupal confirmado" : "Comparte gastos o arma tu grupo"}
                </span>
              </div>
              {renderPoolActionButtons(false)}
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto px-1.5 py-1.5 my-1 custom-scrollbar space-y-2 overscroll-contain">
            <p className="text-[14px] sm:text-[15px] text-gray-800 font-medium leading-relaxed">
              {service.description || (service as any).descripcion || "Sin descripción disponible"}
            </p>
            {service.features && service.features.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {service.features.map((f, i) => (
                  <span
                    key={i}
                    className="text-[11px] bg-emerald-50 text-emerald-900 border border-emerald-200/80 px-2.5 py-1 rounded-full font-bold"
                  >
                    {f}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex sm:hidden items-center justify-center gap-7 pt-2.5 pb-2 border-t border-gray-100 shrink-0 mt-auto">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onSwipe("left")
              }}
              title="Descartar"
              className="w-[72px] h-[72px] rounded-full bg-white shadow-2xl border-2 border-[#aeb6a1]/70 flex items-center justify-center text-[#5c6b57] hover:bg-[#eaf0e2]/50 active:scale-95 transition-all group shrink-0"
            >
              <X className="w-9 h-9 stroke-[2.5] text-[#5c6b57] group-hover:text-[#105238]" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onInfoClick()
              }}
              title="Ver detalles"
              className="w-14 h-14 rounded-full bg-[#eaf0e2] shadow-lg border border-[#105238]/30 flex items-center justify-center text-[#105238] hover:bg-[#eaf0e2]/80 active:scale-95 transition-all shrink-0"
            >
              <HelpCircle className="w-8 h-8 stroke-[2.5]" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onSwipe("right")
              }}
              title="Me gusta"
              className="w-[72px] h-[72px] rounded-full bg-white shadow-2xl border-2 border-[#8ee01a] flex items-center justify-center text-[#105238] hover:bg-[#eaf0e2]/40 active:scale-95 transition-all group shrink-0"
            >
              <Heart className="w-9 h-9 fill-[#eaf0e2] stroke-[2.5] text-[#105238] group-hover:fill-[#8ee01a]/40" />
            </button>
          </div>
        </div>
      </div>

      {/* PANEL DERECHO EMERGENTE "SOBRE LA EXPERIENCIA" AL HACER HOVER EN EL TÍTULO (SOLO ESCRITORIO lg+ — Captura 5) */}
      {isFront && showDesktopHoverDetail && (
        <div
          onMouseEnter={openDetailHover}
          onMouseLeave={closeDetailHover}
          onClick={(e) => e.stopPropagation()}
          className="hidden lg:flex lg:flex-col w-[305px] xl:w-[335px] h-full ml-4 bg-white rounded-3xl p-5 shadow-[0_20px_50px_rgba(16,82,56,0.15)] border border-[#105238]/15 justify-between animate-in fade-in slide-in-from-left-3 duration-200 cursor-default"
        >
          <div className="flex-1 min-h-0 overflow-y-auto pr-1 custom-scrollbar space-y-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-lg font-black text-[#105238] leading-snug">
                Sobre la experiencia
              </h3>
              <button
                type="button"
                onClick={onInfoClick}
                title="Abrir ficha completa"
                className="text-xs font-extrabold text-[#105238] hover:underline inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
              >
                <span>Ficha</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">
              {service.description || (service as any).descripcion || "Recorre este destino con anfitriones verificados en la red PalenqueGo."}
            </p>

            <div className="space-y-2.5 pt-1 text-xs font-semibold text-slate-700">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#105238] shrink-0" />
                <span>{service.location || "El Salvador"}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-[#105238] shrink-0" />
                <span>Hasta {displayCapacity} personas</span>
              </div>
            </div>

            <div className="pt-1">
              <span className="text-2xl font-black text-[#105238]">
                ${displayPrice}
              </span>
              <span className="text-xs font-bold text-slate-500 ml-1">/p</span>
            </div>

            {service.features && service.features.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {service.features.map((f, i) => (
                  <span
                    key={i}
                    className="text-[11px] bg-[#eaf0e2] text-[#105238] px-2.5 py-1 rounded-full font-bold"
                  >
                    {f}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Tarjeta inferior verde "Salida en grupo" idéntica al mockup 5 con los mismos botones funcionales */}
          <div className="mt-4 p-4 rounded-2xl bg-[#eaf0e2] border border-[#91c44a]/45 space-y-2.5 shrink-0">
            <div>
              <h4 className="text-sm font-black text-[#105238]">Salida en grupo</h4>
              <p className="text-xs text-[#105238]/80 mt-0.5">
                {activePool && spotsRemaining > 0
                  ? `Pool activo con ${spotsRemaining} cupos libres`
                  : `Ahorra hasta ${discountPct}% en grupo`}
              </p>
            </div>
            {renderPoolActionButtons(true)}
          </div>
        </div>
      )}
    </motion.div>
  )
}
