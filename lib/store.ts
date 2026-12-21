export interface InAppNotification {

  id: number;

  tipo: "PLAN" | "SAFEFLOW" | "RESERVA" | "CHOFER" | "POOL" | "REMATE" | "COMISION" | "PROMOCION" | "SISTEMA";

  titulo: string;

  mensaje: string;

  enlace_accion?: string;

  icono: string;

  prioridad: "INFO" | "SUCCESS" | "WARNING" | "DANGER";

  leido: boolean;

  silenciosa?: boolean;

  creado_el: string;

}



export interface UserNotificationPreferences {

  canal_email: boolean;

  canal_sms: boolean;

  canal_push: boolean;

  alert_reservas: boolean;

  alert_pool: boolean;

  alert_remates: boolean;

  alert_safeflow: boolean;

  alert_recomendaciones: boolean;

  alert_promociones: boolean;

  quiet_hours_enabled: boolean;

  quiet_start: string;

  quiet_end: string;

  actualizado_el?: string;

}



import { create } from "zustand"

import { persist } from "zustand/middleware"

import { playNotificationSound } from "@/lib/utils"



export const API_BASE = "/api-proxy";

const MEDIA_BASE = "/media-proxy";

export const DEFAULT_STORE_COVER = "https://res.cloudinary.com/dacanh1gn/image/upload/v1791135831/palenque_banners/slide_3_tours_costa.webp";



// --- ESTA ES LA FUNCIÓN QUE LIMPIA TODO DE UN SOLO GOLPE ---

export const getProxyImage = (url: string) => {

  if (!url) return "";

  let cleanUrl = url.trim();



  // 1. Si viene URL-encoded (ej: https%3A/res.cloudinary.com...)

  if (cleanUrl.includes("%3A") || cleanUrl.includes("%2F")) {

    try {

      cleanUrl = decodeURIComponent(cleanUrl);

    } catch (e) {}

  }



  // 2. Si contiene res.cloudinary.com, reconstruir SIEMPRE la URL con https:// (eliminando prefijos y arreglando un solo slash)

  if (cleanUrl.includes("res.cloudinary.com")) {

    const idx = cleanUrl.indexOf("res.cloudinary.com");

    const path = cleanUrl.substring(idx + "res.cloudinary.com".length);

    return `https://res.cloudinary.com${path}`;

  }



  // 3. Corregir cualquier URL que tenga un solo slash después de http: o https:

  cleanUrl = cleanUrl.replace(/^(https?):\/([^\/])/, "$1://$2");



  // Siempre forzar https para el dominio de producción

  cleanUrl = cleanUrl.replace("http://palenquego.com", "https://palenquego.com");



  // Si viene una ruta relativa como stores/ o /stores/

  if (cleanUrl.startsWith("stores/") || cleanUrl.startsWith("/stores/")) {

    const p = cleanUrl.startsWith("/") ? cleanUrl : `/${cleanUrl}`;

    return `https://palenquego.com/media${p}`;

  }



  // REGLA DE ORO: Si ya tiene el proxy o es una URL externa segura, NO LA TOQUES

  if (cleanUrl.includes(MEDIA_BASE) || (cleanUrl.startsWith('https://') && !cleanUrl.includes('209.97.146.210'))) {

    return cleanUrl;

  }



  // Si viene con la IP prohibida, la cambiamos por el túnel

  return cleanUrl

    .replace("http://209.97.146.210/media", MEDIA_BASE)

    .replace("/media/", `${MEDIA_BASE}/`);

};



export interface Rating {

  userId: string

  userName: string

  stars: number

  date: Date

}



export interface Service {

  id: number

  name: string

  nombre?: string // <-- AÑADIR ESTO

  category: string

  categoria?: { id: number; nombre: string; permite_rango_fechas?: boolean; unidad_singular?: string; unidad_plural?: string }

  location: string

  rating: number

  reviews: number

  price: number

  precio_base?: string // <-- AÑADIR ESTO

  image: string

  imagen_cloudinary_url?: string

  imagen_principal?: string

  portada?: string

  ubicacion?: string

  isRemate?: boolean

  discount?: number

  poolDiscount?: number

  allowsPool: boolean

  hasActivePool?: boolean

  spotsLeft: number

  description?: string

  descripcion?: string // <-- AÑADIR ESTO

  capacityMin?: number

  capacityMax?: number

  extras?: { id?: number; name: string; nombre?: string; description?: string; descripcion?: string; price: number; precio_adicional?: number | string; image?: string; imagen_url?: string }[]

  blocked_dates?: string[]

  stock_unidades?: number

  oferta_flash?: {

    id: number

    titulo_promocional?: string

    descuento_porcentaje: number

    cupos_totales: number

    cupos_disponibles: number

    precio_promocional: number

    fecha_inicio?: string

    fecha_fin: string

  } | null

  ratings?: Rating[]

  recent_reviews?: Array<{
    id: number
    servicio?: number
    servicio_nombre?: string
    autor_nombre: string
    calificacion: number
    comentario: string
    creado_el: string
  }>

  reactions_summary?: {
    counts: Record<string, number>
    user_reaction: string | null
  }

  routes?: { id: number; name: string }[]

  linkTypes?: ("oferta" | "descuento" | "feriado")[]

  businessId?: number

  businessName?: string

  businessAvatar?: string

  businessRating?: number

  businessReviews?: number

  galleryImages?: string[]

  features?: string[]

  relatedServices?: number[]

  socialLinks?: {

    whatsapp?: string

    instagram?: string

    facebook?: string

  }

  chatbotScript?: string

}



export interface PoolMember {

  name: string

  avatar: string

  paid: boolean

}



export interface PoolPayment {

  memberId: string

  name: string

  amount: number

  status: "PENDIENTE" | "PAGADO"

  paymentDate?: Date

}



export interface Pool {

  id: number

  serviceName?: string      // Mapeado desde servicio_detalle.nombre

  serviceId?: number        // Mapeado desde servicio (ID)

  category?: string

  location?: string

  image?: string

  leader?: { 

    name: string; 

    avatar: string 

  }

  currentMembers?: number    // Mapeado desde miembros_count

  targetMembers?: number     // Mapeado desde meta_personas

  totalPrice?: number        // Mapeado desde precio_total_servicio

  pricePerMember?: number    // Mapeado desde precio_persona

  deadline?: string

  status?: "ABIERTO" | "LLENO" | "PAGADO" | "FINALIZADO"

  members?: PoolMember[]

  payments?: PoolPayment[]

  qrCodes?: { [key: string]: string }

  createdAt?: string | Date

}



export interface Route {

  id: number;

  name: string;

  colorHex: string; 

  pathSvg?: string;

  unit_name?: string;       // Opcional con ?

  unit_license_plate?: string;

  unit_color?: string;

  unit_capacity?: number;

  driver_name?: string;

  driver_avatar?: string;

  price_one_way?: string;   // Opcional con ?

  price_round_trip?: string;// Opcional con ?

  is_active?: boolean;      // Opcional con ?

  imagen_portada?: string;

  imagenes?: string[];

  stops_images?: string[];

  image?: string;

  descripcion?: string;

  duracion?: string;

  descuento_pool?: number;

  stops: {

    id?: number;

    name?: string;

    latitude: number;

    longitude: number;

    order: number;

    minutes_from_start?: number;

    price_one_way?: string;

    price_round_trip?: string;

    effective_price_one_way?: string;

    effective_price_round_trip?: string;

  }[];

  creador?: number | null;

  driver?: number | null;

  driver_phone?: string;

  is_mine?: boolean;

  estado_viaje?: "BORRADOR" | "SOLICITADO" | "ACEPTADO" | "EN_CURSO" | "FINALIZADO" | "CANCELADO";

  calificacion?: number | null;

  comentario_calificacion?: string;

  route_type?: "INTERURBANO" | "URBANO" | "TOUR";

  tipo_viaje?: "SOLO_IDA" | "IDA_Y_VUELTA";

  precio_ofertado?: string | number;

  precio_contraoferta?: string | number | null;

  estado_oferta?: "PENDIENTE" | "CONTRAOFERTADO" | "ACEPTADO" | "RECHAZADO";

  category?: {

    id: number;

    name: string;

    slug: string;

    icon?: string;

    color?: string;

  };

}



export interface HomeBannerSlide {

  id: number | string;

  title: string;

  subtitle: string;

  category: "INTERURBANO" | "URBANO" | "TOUR";

  link?: string;

  image: string;

  order?: number;

}



export interface Transportation {

  id: number

  route: Route

  drivers: string[]

  currentLocation: { latitude: number; longitude: number }

  status: "EN_RUTA" | "TALLER" | "ESPERA"

}



export interface Booking {

  id: number

  userId?: number | string

  userEmail?: string

  service: Service

  date: string

  time: string

  guests: number

  extras: string[]

  totalPrice: number

  status: "PENDIENTE" | "CONFIRMADO" | "COMPLETADO" | "PAGADO"

  qrCode: string

  poolId?: number

}



export interface UserFavorite {

  serviceId: number

  preference: "me_gusta" | "me_gusta_mas"

  selectedForTrip: boolean

  addedAt: Date

}





export interface Guardian {

  id: number;

  name: string;

  phone_number: string;

  email?: string;

  is_active: boolean;

  is_telegram_linked?: boolean;

}



export interface RecommendationStats {

  clicks: number

  purchases: number

  totalEarned: number

  paymentStatus: "PENDIENTE" | "PAGADO"

  lastPaymentDate?: Date

}



export interface Recommendation {

  // --- CAMPOS DEL FRONTEND ---

  id: string;

  name: string;

  link: string;

  type: "oferta" | "descuento" | "feriado" | string;

  serviceId: number;

  createdAt: Date;

  stats: RecommendationStats;



  // --- CAMPOS DE LA API ---

  tipo?: string;

  id_destino?: number;

  nombre?: string;

  descuento?: number;

  cupon?: string;

  codigo_embajador?: string;

  slug?: string; // <--- Â¡AÃ‘ADE ESTO! Es vital para construir el enlace

}



export interface Business {

  id: number

  name: string

  category: string

  logo: string

  coverImage: string

  rating: number

  reviews: number

  description: string

  location: string

  services: number[]

  galleryImages?: string[]

  image?: string

  buscandoChofer?: boolean

  aceptaEmbajadores?: boolean

  esEmpresaTransporte?: boolean

  socialLinks: {

    whatsapp?: string

    instagram?: string

    facebook?: string

    phone?: string

  }

}



interface AppState {

  services: Service[]

  businesses: Business[]

  pools: Pool[]

  bookings: Booking[]

  favorites: number[]

  userFavorites: UserFavorite[]

  recommendations: Recommendation[]

  routes: Route[]

  activeTickets: any[]

  currentUser: { 

    id: number; 

    name: string; 

    avatar: string;

    email?: string;    // El ? significa que es opcional

    telefono?: string; 

    tipo?: string;

    is_ambassador?: boolean;

    kyc_status?: string;

    plan?: string;

    es_aliado?: boolean;

    es_chofer?: boolean;

    es_recepcion?: boolean;

    reception_stores?: Array<{
      id: number;
      nombre_comercial: string;
      puede_confirmar_pago: boolean;
      is_owner: boolean;
    }>;

    es_viajero?: boolean;

  }

  accessToken: string | null

  refreshToken: string | null

  signup: (userData: any) => Promise<boolean>
  lastAuthError: string | null
  pendingVerificationEmail: string | null
  verifyEmailCode: (payload: { email?: string; code?: string; token?: string }) => Promise<{ ok: boolean; error?: string }>
  resendVerificationEmail: (email: string) => Promise<{ ok: boolean; message?: string; error?: string; retryAfter?: number }>
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; message?: string; error?: string; retryAfter?: number }>
  confirmPasswordReset: (payload: { email?: string; code?: string; token?: string; new_password: string }) => Promise<{ ok: boolean; message?: string; error?: string }>

  isAuthenticated: boolean

  hasCompletedOnboarding: boolean

  userPlan: "FREE" | "ORO" | "PLATINO" | "PRO"

  hasChosenIntentions: boolean

  setHasChosenIntentions: (chosen: boolean) => void

  userIntentions: {

    isTraveler: boolean;

    wantsToLeadPools: boolean;

    wantsToDrive: boolean;

    isBusinessOwner: boolean;

  }

  setUserIntentions: (intentions: Partial<{

    isTraveler: boolean;

    wantsToLeadPools: boolean;

    wantsToDrive: boolean;

    isBusinessOwner: boolean;

  }>) => void

  registeredRouteInterests: number[]

  registerRouteInterest: (routeId: number) => Promise<boolean>

  registeredPoolInterests: number[]

  registerPoolInterest: (serviceId: number) => Promise<boolean>

  removePoolInterest: (serviceId: number) => void

  fetchMyPoolInterests: () => Promise<void>

  paymentMethods: Array<{ id: string; type: string; last4: string; isDefault: boolean }>

  notifications: { email: boolean; sms: boolean; push: boolean }

  inboxNotifications: InAppNotification[];

  unreadNotificationsCount: number;

  fetchNotifications: () => Promise<void>;

  markNotificationAsRead: (id: number) => Promise<void>;

  markAllNotificationsAsRead: () => Promise<void>;

  notificationPreferences: UserNotificationPreferences;

  fetchNotificationPreferences: () => Promise<void>;

  updateNotificationPreferences: (prefs: Partial<UserNotificationPreferences>) => Promise<void>;

  poolPaymentPending: { poolId: number; options: "FULL" | "PERSONAL" }[]

  isLoading: boolean



  routeSearchQuery: string

  setRouteSearchQuery: (query: string) => void

  activeTrackingRouteId: number | null

  setActiveTrackingRouteId: (id: number | null) => void

  returnToMapRoute: string | null

  setReturnToMapRoute: (route: string | null) => void



  lastMapCategory: string | null

  lastMapSuperCategory: string | null

  lastMapDestination: string | null

  setLastMapInteraction: (category: string | null, superCategory?: string | null, destination?: string | null) => void

  resetMapInteraction: () => void



  isMobileMenuOpen: boolean

  setMobileMenuOpen: (open: boolean) => void



  kycRequirements: any[]

  fetchKycRequirements: () => Promise<void>

  fetchCurrentUser: () => Promise<void>



  catalogNextUrl: string | null

  catalogHasMore: boolean

  isFetchingMoreCatalog: boolean

  fetchServices: (query?: string, merge?: boolean) => Promise<void>

  fetchMoreServices: () => Promise<void>

  fetchServiceById: (id: number) => Promise<Service | null>

  fetchBusinesses: () => Promise<void>

  toggleFavorite: (id: number) => void

  addPool: (pool: Omit<Pool, "id" | "createdAt">) => Pool

  joinPool: (poolId: number) => Promise<boolean>

  addBooking: (booking: Omit<Booking, "id" | "qrCode">) => Booking

  updateBookingStatus: (bookingId: number, status: "PENDIENTE" | "CONFIRMADO" | "COMPLETADO") => void

  updatePoolStatus: (poolId: number, status: Pool["status"]) => void  

  login: (username: string, password: string) => Promise<boolean>   

  loginWithGoogle: (token: string) => Promise<boolean>

  completeOnboarding: () => void

  logout: () => void

  setTokens: (access: string, refresh: string) => void

  upgradePlan: (planId: number) => Promise<{ activated: boolean; isFreePlan?: boolean; isMobile?: boolean; panelUrl?: string; planName?: string } | void>

  payService: (serviceId: number, amount: number) => Promise<void>

  createServiceBooking: (serviceId: number, bookingData: any) => Promise<{ success: boolean; reserva_id?: string; tienda_nombre?: string; tienda_telefono?: string; crm_synced?: boolean; error?: string }>

  payServiceWompi: (serviceId: number, amount: number, reservaId?: string, redirectUrl?: string) => Promise<string | null>

  sendNotification: (title: string, message: string) => void

  addPaymentMethod: (method: { type: string; last4: string }) => void

  updateNotifications: (settings: { email?: boolean; sms?: boolean; push?: boolean }) => void

  rateService: (serviceId: number, stars: number) => void

  toggleFavoritePreference: (serviceId: number) => void
  fetchUserLikes: () => Promise<void>

  removeFavoriteLike: (serviceId: number) => void

  setFavoritePreference: (serviceId: number, preference: "me_gusta" | "me_gusta_mas") => void

  addSwipeLike: (serviceId: number) => void

  addBusinessSwipeLike: (business: Business) => void

  selectTripFavorite: (serviceId: number) => void

  addRecommendation: (recommendation: Omit<Recommendation, "id"> | Recommendation) => Promise<Recommendation>

  updateRecommendationStats: (recommendationId: string, stats: Partial<RecommendationStats>) => void

  markRecommendationAsPaid: (recommendationId: string) => void

  payPool: (poolId: number, paymentType: "FULL" | "PERSONAL") => void

  clearAuth: () => void

  addActiveTicket: (ticket: any) => void

  fetchActiveTickets: () => Promise<void>

  buyTicket: (routeId: number, startStopId: number, endStopId: number, ticketType: "ONE_WAY" | "ROUND_TRIP") => Promise<boolean>

  buyTicketWompi: (routeId: number, startStopId: number, endStopId: number, ticketType: "ONE_WAY" | "ROUND_TRIP", redirectUrl: string) => Promise<string | null>

  confirmTicketWompi: (ticketId: number, idTransaccion: string, esAprobada: boolean, wompiMeta?: { identificadorEnlaceComercio?: string; idEnlace?: string; monto?: string; hash?: string }) => Promise<boolean>

  fetchData: () => Promise<void>

  fetchRoutes: () => Promise<void>

  fetchPools: () => Promise<void>

  fetchMyBookings: () => Promise<void>

  fetchRecommendations: () => Promise<void>

  plans: any[]

  fetchPlans: () => Promise<void>

  createPool: (serviceId: number, targetMembers: number, date: string, totalPrice: number) => Promise<boolean>

  guardians: Guardian[]

  fetchGuardians: () => Promise<void>

  addGuardian: (name: string, phone: string, email: string) => Promise<boolean>

  updateGuardian: (guardianId: number, name: string, phone: string, email: string) => Promise<boolean>

  deleteGuardian: (guardianId: number) => Promise<boolean>

  toggleGuardianActive: (guardianId: number, isActive: boolean) => Promise<boolean>

  scanQRCode: (token: string) => Promise<any>

  scanCheckpoint: (tripId: number, stopId: string, lat: number, lng: number) => Promise<any>

  changePassword: (oldPassword: string, newPassword: string) => Promise<{success: boolean, error?: string}>



  // --- DRIVER GPS LOGIC ---

  isDriverTracking: boolean

  driverGpsError: string | null

  driverGpsCount: number

  driverCurrentPos: { lat: number; lng: number } | null

  startDriverTracking: (unitId: number) => void

  stopDriverTracking: () => void

  passStop: (unitId: number, stopId: number) => Promise<{ok: boolean, data?: any, error?: string}>



  // --- USER ROUTES & ON-DEMAND TRIPS ---

  myUserRoutes: any[]

  requestedTrips: any[]

  fetchMyUserRoutes: () => Promise<void>

  createUserRoute: (data: { 

    name?: string; 

    origin: { name: string; lat: number; lng: number }; 

    destination: { name: string; lat: number; lng: number }; 

    solicitar_servicio?: boolean;

    precio_estimado?: number;

    tipo_viaje?: "SOLO_IDA" | "IDA_Y_VUELTA";

    precio_ofertado?: number;

  }) => Promise<{ success: boolean; data?: any; error?: string }>

  deleteUserRoute: (routeId: number) => Promise<boolean>

  fetchRequestedTrips: () => Promise<void>

  acceptTrip: (routeId: number) => Promise<{ success: boolean; data?: any; error?: string }>

  startTrip: (routeId: number) => Promise<{ success: boolean; data?: any; error?: string }>

  finishTrip: (routeId: number) => Promise<{ success: boolean; data?: any; error?: string }>

  rateTrip: (routeId: number, calificacion: number, comentario?: string) => Promise<{ success: boolean; data?: any; error?: string }>

  contraofertarTrip: (routeId: number, precio: number) => Promise<{ success: boolean; data?: any; error?: string }>

  aceptarContraoferta: (routeId: number) => Promise<{ success: boolean; data?: any; error?: string }>

  rechazarContraoferta: (routeId: number) => Promise<{ success: boolean; data?: any; error?: string }>

  homeSlides: HomeBannerSlide[]

  fetchHomeSlides: () => Promise<void>

}



let driverGpsInterval: NodeJS.Timeout | null = null;
let driverGpsWatchId: number | null = null;
let driverWakeLock: any = null;
let driverLastSendTs = 0;



// --- REFRESH TOKEN INTERCEPTOR (Single-Flight Mutex) ---

let inFlightRefreshPromise: Promise<string | null> | null = null;

const refreshAccessTokenSingleFlight = async (failedAccessToken: string): Promise<string | null> => {
  const latest = useAppStore.getState();

  // Si otra petición paralela ya renovó el accessToken mientras esta volaba, reutilizarlo sin refrescar de nuevo
  if (latest.accessToken && latest.accessToken !== failedAccessToken) {
    return latest.accessToken;
  }

  if (inFlightRefreshPromise) {
    return inFlightRefreshPromise;
  }

  inFlightRefreshPromise = (async () => {
    const { refreshToken: currentRefresh, logout } = useAppStore.getState();
    if (!currentRefresh) {
      return null;
    }

    try {
      const refreshRes = await fetch(`${API_BASE}/auth/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: currentRefresh }),
      });

      if (refreshRes.ok) {
        const data = await refreshRes.json();
        if (data?.access) {
          useAppStore.setState({
            accessToken: data.access,
            refreshToken: data.refresh || currentRefresh,
          });
          return data.access as string;
        }
      } else if (refreshRes.status === 401 || refreshRes.status === 403) {
        // Solo cerrar sesión si el refreshToken realmente expiró o fue revocado
        logout();
      }
    } catch (e) {
      // Error de red/señal temporal (ej. cambio Wi-Fi a 4G): no cerrar sesión
      console.error("Error refreshing token:", e);
    }
    return null;
  })().finally(() => {
    inFlightRefreshPromise = null;
  });

  return inFlightRefreshPromise;
};

export const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  const state = useAppStore.getState();
  const { accessToken } = state;

  if (!accessToken) {
    return fetch(url, options);
  }

  const headers = new Headers(options.headers || {});
  if (!headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  let response = await fetch(url, { ...options, headers });

  if (response.status === 401) {
    const newAccessToken = await refreshAccessTokenSingleFlight(accessToken);
    if (newAccessToken) {
      const retryHeaders = new Headers(options.headers || {});
      retryHeaders.set('Authorization', `Bearer ${newAccessToken}`);
      response = await fetch(url, { ...options, headers: retryHeaders });
    }
  }

  return response;
};



const initialServices: Service[] = []

const initialBusinesses: Business[] = []

const initialPools: Pool[] = []

const initialRoutes: Route[] = []



export const useAppStore = create<AppState>()(

  persist(

    (set, get) => ({

      // ESTADO INICIAL (Combinamos los tuyos con el estado de carga)

      services: initialServices,

      businesses: initialBusinesses,

      pools: [],

      bookings: [],

      favorites: [],

      userFavorites: [],

      recommendations: [],

      plans: [],

      routes: initialRoutes,

      activeTickets: [],

      routeSearchQuery: "",

      setRouteSearchQuery: (query: string) => set({ routeSearchQuery: query }),

      activeTrackingRouteId: null,

      setActiveTrackingRouteId: (id: number | null) => set({ activeTrackingRouteId: id }),

      returnToMapRoute: null,

      setReturnToMapRoute: (route: string | null) => set({ returnToMapRoute: route }),

      lastMapCategory: typeof window !== "undefined" ? (() => {

        try {

          const item = localStorage.getItem("palenque_last_map_cat")

          return item ? JSON.parse(item).category : null

        } catch (e) { return null }

      })() : null,

      lastMapSuperCategory: typeof window !== "undefined" ? (() => {

        try {

          const item = localStorage.getItem("palenque_last_map_cat")

          return item ? JSON.parse(item).superCategory : null

        } catch (e) { return null }

      })() : null,

      lastMapDestination: typeof window !== "undefined" ? (() => {

        try {

          const item = localStorage.getItem("palenque_last_map_cat")

          return item ? JSON.parse(item).destination : null

        } catch (e) { return null }

      })() : null,

      setLastMapInteraction: (category: string | null, superCategory: string | null = null, destination: string | null = null) => {

        set({

          lastMapCategory: category,

          lastMapSuperCategory: superCategory,

          lastMapDestination: destination,

        });

        if (typeof window !== "undefined") {

          try {

            localStorage.setItem("palenque_last_map_cat", JSON.stringify({ category, superCategory, destination }));

          } catch (e) {}

        }

      },

      resetMapInteraction: () => {

        set({

          lastMapCategory: null,

          lastMapSuperCategory: null,

          lastMapDestination: null,

        });

        if (typeof window !== "undefined") {

          try {

            localStorage.removeItem("palenque_last_map_cat");

          } catch (e) {}

        }

      },

      kycRequirements: [],

      catalogNextUrl: null,

      catalogHasMore: true,

      isFetchingMoreCatalog: false,

      currentUser: { id: 0, name: "", avatar: "", is_ambassador: false },

      isAuthenticated: false,      

      accessToken: null,

      refreshToken: null,

      lastAuthError: null,

      pendingVerificationEmail: null,

      hasCompletedOnboarding: false,

      hasChosenIntentions: false,

      userPlan: "FREE",

      userIntentions: typeof window !== "undefined" ? (() => {

        try {

          const saved = localStorage.getItem("palenque_user_intentions")

          if (saved) return JSON.parse(saved)

        } catch (e) {}

        return {

          isTraveler: true,

          wantsToLeadPools: false,

          wantsToDrive: false,

          isBusinessOwner: false,

        }

      })() : {

        isTraveler: true,

        wantsToLeadPools: false,

        wantsToDrive: false,

        isBusinessOwner: false,

      },

      registeredRouteInterests: [],

      registeredPoolInterests: typeof window !== "undefined" ? (() => {

        try {

          return JSON.parse(localStorage.getItem("palenque_registered_pool_interests") || "[]")

        } catch (e) {

          return []

        }

      })() : [],

      paymentMethods: [

        { id: "1", type: "Visa", last4: "4242", isDefault: true },

        { id: "2", type: "Mastercard", last4: "5555", isDefault: false },

      ],

      notifications: { email: true, sms: true, push: true },

      inboxNotifications: [],

      unreadNotificationsCount: 0,

      notificationPreferences: {

        canal_email: true,

        canal_sms: true,

        canal_push: true,

        alert_reservas: true,

        alert_pool: true,

        alert_remates: true,

        alert_safeflow: true,

        alert_recomendaciones: true,

        alert_promociones: false,

        quiet_hours_enabled: true,

        quiet_start: "22:00",

        quiet_end: "07:00",

      },

      poolPaymentPending: [],

      guardians: [],

      isLoading: false,



      isMobileMenuOpen: false,

      setMobileMenuOpen: (open: boolean) => set({ isMobileMenuOpen: open }),



      // --- USER ROUTES & ON-DEMAND TRIPS STATE ---

      myUserRoutes: [],

      requestedTrips: [],



      // --- HOME BANNER SLIDES STATE (CLOUDINARY) ---

      homeSlides: [

        {

          id: 1,

          title: "Rutas Interurbanas & Montañas",

          subtitle: "Viaja cómodo y seguro entre departamentos y miradores.",

          category: "INTERURBANO",

          image: "https://res.cloudinary.com/dacanh1gn/image/upload/v1791135828/palenque_banners/slide_1_interurbano_montanas.webp",

          order: 0

        },

        {

          id: 2,

          title: "Taxi & Rutas Urbanas",

          subtitle: "Muévete por la ciudad a tu propio precio con choferes cercanos.",

          category: "URBANO",

          image: "https://res.cloudinary.com/dacanh1gn/image/upload/v1791135830/palenque_banners/slide_2_urbano_ciudad.webp",

          order: 1

        },

        {

          id: 3,

          title: "Costa del Bálsamo & Tours",

          subtitle: "Disfruta de playas, surf, gastronomía y experiencias inolvidables.",

          category: "TOUR",

          image: "https://res.cloudinary.com/dacanh1gn/image/upload/v1791135831/palenque_banners/slide_3_tours_costa.webp",

          order: 2

        }

      ],



      // --- GPS INITIAL STATE ---

      isDriverTracking: false,

      driverGpsError: null,

      driverGpsCount: 0,

      driverCurrentPos: null,



      startDriverTracking: (unitId: number) => {
        const { accessToken } = get();
        if (!navigator.geolocation || !accessToken) {
          set({ driverGpsError: "GPS no soportado o sin sesión." })
          return
        }

        // Limpiar cualquier tracker anterior
        if (driverGpsInterval) { clearInterval(driverGpsInterval); driverGpsInterval = null; }
        if (driverGpsWatchId !== null) { navigator.geolocation.clearWatch(driverGpsWatchId); driverGpsWatchId = null; }

        set({ isDriverTracking: true, driverGpsError: null, driverGpsCount: 0 });
        sessionStorage.setItem('chofer-gps-active', 'true');
        driverLastSendTs = 0;

        // Mantener pantalla activa (Screen Wake Lock) para evitar que el celular suspenda el GPS
        const acquireWakeLock = async () => {
          try {
            if (typeof navigator !== "undefined" && "wakeLock" in navigator) {
              driverWakeLock = await (navigator as any).wakeLock.request("screen");
            }
          } catch {
            // Ignorar si el navegador no permite WakeLock
          }
        };
        acquireWakeLock();

        const sendLocation = async (lat: number, lng: number, force = false) => {
          const now = Date.now();
          if (!force && now - driverLastSendTs < 4000) return;
          driverLastSendTs = now;
          try {
            const res = await fetchWithAuth(`${API_BASE}/transport/units/${unitId}/update_location/`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ lat, lng }),
            });
            if (res.ok) {
              const data = await res.json();
              set((state) => ({ driverGpsCount: state.driverGpsCount + 1, driverGpsError: null }));
              if (data.is_trip_finished) {
                get().stopDriverTracking();
              }
            } else {
              set({ driverGpsError: `Error GPS: ${res.status}` });
            }
          } catch {
            set({ driverGpsError: "Sin conexión (reintentando...)" });
          }
        };

        const onPos = (pos: GeolocationPosition, force = false) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          set({ driverCurrentPos: { lat, lng } });
          sendLocation(lat, lng, force);
        };

        const onErr = (err: GeolocationPositionError) => set({ driverGpsError: "GPS: " + err.message });

        // 1. Envío inmediato inicial
        navigator.geolocation.getCurrentPosition((p) => onPos(p, true), onErr, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 2000,
        });

        // 2. Flujo continuo watchPosition (imperdible en movimiento)
        driverGpsWatchId = navigator.geolocation.watchPosition(
          (p) => onPos(p, false),
          onErr,
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 2000 }
        );

        // 3. Latido de respaldo cada 12s (si el vehículo está detenido o watchPosition se duerme)
        driverGpsInterval = setInterval(() => {
          if (document.visibilityState === "visible" && !driverWakeLock) {
            acquireWakeLock();
          }
          navigator.geolocation.getCurrentPosition((p) => onPos(p, false), onErr, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 3000,
          });
        }, 12000);
      },

      stopDriverTracking: () => {
        if (driverGpsInterval) { clearInterval(driverGpsInterval); driverGpsInterval = null; }
        if (driverGpsWatchId !== null && typeof navigator !== "undefined" && navigator.geolocation) {
          navigator.geolocation.clearWatch(driverGpsWatchId);
          driverGpsWatchId = null;
        }
        if (driverWakeLock) {
          try { driverWakeLock.release(); } catch {}
          driverWakeLock = null;
        }
        sessionStorage.removeItem('chofer-gps-active');
        set({ isDriverTracking: false, driverCurrentPos: null, driverGpsCount: 0 });
      },



      passStop: async (unitId: number, stopId: number) => {

        const { accessToken } = get();

        if (!accessToken) return { ok: false, error: "No hay sesión activa" };

        try {

          const res = await fetch(`${API_BASE}/transport/units/${unitId}/pass_stop/`, {

            method: 'POST',

            headers: { 

              'Content-Type': 'application/json',

              'Authorization': `Bearer ${accessToken}`

            },

            body: JSON.stringify({ stop_id: stopId })

          });

          if (res.ok) {

            const data = await res.json();

            return { ok: true, data };

          } else {

            return { ok: false, error: `Status ${res.status}` };

          }

        } catch (e: any) {

          return { ok: false, error: e.message || "Error de red" };

        }

      },



      // --- ACCIONES DE API ---

      fetchKycRequirements: async () => {

        const { accessToken } = get();

        if (!accessToken) return;

        set({ isLoading: true });

        try {

          const res = await fetch(`${API_BASE}/accounts/kyc-requirements/`, {

            headers: { 'Authorization': `Bearer ${accessToken}` }

          });

          if (res.ok) {

            const data = await res.json();

            set({ kycRequirements: data });

          } else {

            console.warn("No se pudieron cargar los requisitos de KYC");

          }

        } catch (e) {

          console.error(e);

        } finally {

          set({ isLoading: false });

        }

      },



      fetchCurrentUser: async () => {

        const { accessToken } = get();

        if (!accessToken) return;

        try {

          const res = await fetch(`${API_BASE}/accounts/me/`, {

            headers: { 'Authorization': `Bearer ${accessToken}` }

          });

          if (res.ok) {

            const data = await res.json();

            const prevUser = get().currentUser;

            const isDifferentUser = Boolean(prevUser?.id && Number(prevUser.id) !== Number(data.id));



            const isChofer = data.tipo === 'CHOFER';

            const isAliado = Boolean(!isChofer && data.tipo === 'ALIADO' && data.plan);

            const resolvedPlan = (!isChofer && data.plan) ? data.plan : undefined;

            if (!isChofer && get().isDriverTracking) {
              get().stopDriverTracking();
            }

            let baseIntentions = isDifferentUser
              ? { isTraveler: true, wantsToLeadPools: false, isBusinessOwner: false, wantsToDrive: false }
              : get().userIntentions;

            if (!isDifferentUser && typeof window !== "undefined") {

              try {

                const saved = localStorage.getItem("palenque_user_intentions");

                if (saved) baseIntentions = { ...baseIntentions, ...JSON.parse(saved) };

              } catch (e) {}

            }

            const updatedIntentions = {

              ...baseIntentions,

              isTraveler: baseIntentions.isTraveler !== undefined ? baseIntentions.isTraveler : true,

              isBusinessOwner: isChofer ? false : (isAliado ? true : Boolean(baseIntentions.isBusinessOwner)),

              wantsToDrive: isAliado ? false : (isChofer ? true : Boolean(baseIntentions.wantsToDrive)),

            };



            if (typeof window !== "undefined") {

              try {

                localStorage.setItem("palenque_user_intentions", JSON.stringify(updatedIntentions));

            get().fetchUserLikes();

              } catch (e) {}

            }



            set(state => ({

              isAuthenticated: true,

              userIntentions: updatedIntentions,

              currentUser: {

                ...state.currentUser,

                id: data.id || state.currentUser?.id,

                name: data.name || state.currentUser?.name,

                email: data.email || state.currentUser?.email,

                telefono: data.telefono || state.currentUser?.telefono,

                kyc_status: data.kyc_status || state.currentUser?.kyc_status,

                avatar: data.avatar || state.currentUser?.avatar,

                is_ambassador: Boolean(data.is_ambassador),

                is_b2b_partner: Boolean(data.is_b2b_partner),

                tipo: data.tipo || 'VIAJERO',

                es_aliado: isAliado,

                es_chofer: isChofer,

                es_recepcion: Boolean(data.es_recepcion),

                reception_stores: Array.isArray(data.reception_stores) ? data.reception_stores : [],

                es_viajero: true,

                plan: resolvedPlan,

                has_service_or_route: Boolean(data.has_service_or_route),

                has_b2b_partner: Boolean(data.has_b2b_partner),

              },

              userPlan: (resolvedPlan || "Plan Gratis") as any,

              requestedTrips: isChofer ? state.requestedTrips : [],

              bookings: isDifferentUser ? [] : state.bookings.filter(b => b.userId === data.id || (!b.userId && b.userEmail === data.email)),

              favorites: isDifferentUser ? [] : state.favorites,

              userFavorites: isDifferentUser ? [] : state.userFavorites,

              activeTickets: isDifferentUser ? [] : state.activeTickets,

            }));

          } else if (res.status === 404 || ((res.status === 401 || res.status === 403) && !get().accessToken)) {

            // Usuario borrado de la BD o sesión definitivamente expirada: PURGA TOTAL INMEDIATA

            console.warn("Usuario no encontrado en el servidor. Purgando sesión fantasma.");

            get().logout();

          }

        } catch (e) {

          console.error("Error refreshing current user:", e);

        }

      },



     fetchServices: async (query = "", merge = false) => {

        if (!merge) {
          set({ isLoading: true });
        }

        try {

          const cleanQuery = query.startsWith("?") ? query : (query ? `/${query}` : "");

          const response = await fetch(`${API_BASE}/catalog/${cleanQuery}`);

          if (!response.ok) {

            set({ isLoading: false });

            return;

          }

          

          const contentType = response.headers.get("content-type");

          if (!contentType || !contentType.includes("application/json")) {

            set({ isLoading: false });

            return;

          }

          

          const data = await response.json();

          const rawList = Array.isArray(data) ? data : (data.results || []);

          const formatted = rawList.map((s: any) => ({

            ...s,

            id: s.id,

            name: s.nombre || s.name || "Servicio sin nombre",

            description: s.descripcion || s.description || "Sin descripción disponible",

            location: s.ubicacion || s.location || "Palenque, El Salvador",

            price: parseFloat(s.precio_base) || parseFloat(s.price) || 0,

            image: getProxyImage(s.imagen_principal || s.imagen_url || s.image || ""),

            allowsPool: s.permite_pool || s.allows_pool || s.allowsPool || true,

            rating: parseFloat(s.calificacion) || s.rating || 5.0,

            reviews: parseInt(s.numero_resenas) || s.reviews || 0,

            recent_reviews: s.recent_reviews || [],

            reactions_summary: s.reactions_summary || undefined,

            businessId: s.tienda?.id || s.businessId,

            businessName: s.tienda?.nombre_comercial || s.businessName,

            businessAvatar: s.tienda?.logo ? getProxyImage(s.tienda.logo) : s.businessAvatar,

            category: s.categoria?.nombre || s.category || "General",

            spotsLeft: s.oferta_flash ? s.oferta_flash.cupos_disponibles : (s.cupos_disponibles || s.spotsLeft || 0),

            isRemate: Boolean(s.oferta_flash || s.en_oferta || s.isRemate),

            discount: s.oferta_flash ? s.oferta_flash.descuento_porcentaje : (s.descuento || s.discount || 0),

            oferta_flash: s.oferta_flash || null,

            capacityMin: s.capacidad_min || s.capacityMin,

            capacityMax: s.capacidad_max || s.capacityMax,

            galleryImages: s.images && s.images.length > 0

              ? s.images.map((img: any) => getProxyImage(img.imagen || img.url || img.cloudinary_url || ""))

              : s.galleryImages || [],

            features: s.features && s.features.length > 0

              ? s.features.map((f: any) => typeof f === "string" ? f : (f.nombre || f.name || ""))

              : [],

            extras: Array.isArray(s.extras)
              ? s.extras.map((ex: any) => ({
                  ...ex,
                  id: ex.id,
                  name: ex.nombre || ex.name || "Extra",
                  description: ex.descripcion || ex.description || "",
                  price: parseFloat(ex.precio_adicional) || parseFloat(ex.price) || 0,
                  image: getProxyImage(ex.imagen_url || ex.imagen_cloudinary_url || ex.imagen || ex.image || ""),
                }))
              : [],

            linkTypes: s.link_types || s.linkTypes || [],

            chatbotScript: s.chatbot_script || null,

          }));



          if (merge) {
            const prev = get().services;
            const mergedMap = new Map<number, Service>();
            for (const s of prev) mergedMap.set(s.id, s);
            for (const s of formatted) mergedMap.set(s.id, s);
            set({
              services: Array.from(mergedMap.values()),
              catalogNextUrl: data.next || null,
              catalogHasMore: Boolean(data.next),
              isLoading: false,
            });
          } else {
            set({
              services: formatted,
              catalogNextUrl: data.next || null,
              catalogHasMore: Boolean(data.next),
              isLoading: false,
            });
          }

        } catch (error) {

          set({ isLoading: false });

        }

      },



      fetchMoreServices: async () => {

        const { catalogNextUrl, isFetchingMoreCatalog, services } = get();

        if (!catalogNextUrl || isFetchingMoreCatalog) return;



        set({ isFetchingMoreCatalog: true });

        try {

          let url = catalogNextUrl;

          if (url.includes("/api/v1/catalog/")) {

            const queryPart = url.split("/api/v1/catalog/")[1] || "";

            url = `${API_BASE}/catalog/${queryPart}`;

          }



          const response = await fetch(url);

          if (!response.ok) {

            set({ isFetchingMoreCatalog: false, catalogHasMore: false, catalogNextUrl: null });

            return;

          }

          const data = await response.json();

          const rawList = Array.isArray(data) ? data : (data.results || []);

          const formatted = rawList.map((s: any) => ({

            ...s,

            id: s.id,

            name: s.nombre || s.name || "Servicio sin nombre",

            description: s.descripcion || s.description || "Sin descripción disponible",

            location: s.ubicacion || s.location || "Palenque, El Salvador",

            price: parseFloat(s.precio_base) || parseFloat(s.price) || 0,

            image: getProxyImage(s.imagen_principal || s.imagen_url || s.image || ""),

            allowsPool: s.permite_pool || s.allows_pool || s.allowsPool || true,

            rating: parseFloat(s.calificacion) || s.rating || 5.0,

            reviews: parseInt(s.numero_resenas) || s.reviews || 0,

            recent_reviews: s.recent_reviews || [],

            reactions_summary: s.reactions_summary || undefined,

            businessId: s.tienda?.id || s.businessId,

            businessName: s.tienda?.nombre_comercial || s.businessName,

            businessAvatar: s.tienda?.logo ? getProxyImage(s.tienda.logo) : s.businessAvatar,

            category: s.categoria?.nombre || s.category || "General",

            spotsLeft: s.oferta_flash ? s.oferta_flash.cupos_disponibles : (s.cupos_disponibles || s.spotsLeft || 0),

            isRemate: Boolean(s.oferta_flash || s.en_oferta || s.isRemate),

            discount: s.oferta_flash ? s.oferta_flash.descuento_porcentaje : (s.descuento || s.discount || 0),

            oferta_flash: s.oferta_flash || null,

            capacityMin: s.capacidad_min || s.capacityMin,

            capacityMax: s.capacidad_max || s.capacityMax,

            galleryImages: s.images && s.images.length > 0

              ? s.images.map((img: any) => getProxyImage(img.imagen || img.url || img.cloudinary_url || ""))

              : s.galleryImages || [],

            features: s.features && s.features.length > 0

              ? s.features.map((f: any) => typeof f === "string" ? f : (f.nombre || f.name || ""))

              : [],

            extras: Array.isArray(s.extras)
              ? s.extras.map((ex: any) => ({
                  ...ex,
                  id: ex.id,
                  name: ex.nombre || ex.name || "Extra",
                  description: ex.descripcion || ex.description || "",
                  price: parseFloat(ex.precio_adicional) || parseFloat(ex.price) || 0,
                  image: getProxyImage(ex.imagen_url || ex.imagen_cloudinary_url || ex.imagen || ex.image || ""),
                }))
              : [],

            linkTypes: s.link_types || s.linkTypes || [],

            chatbotScript: s.chatbot_script || null,

          }));



          const existingIds = new Set(services.map((s: any) => s.id));

          const newUnique = formatted.filter((s: any) => !existingIds.has(s.id));



          set({

            services: [...services, ...newUnique],

            catalogNextUrl: data.next || null,

            catalogHasMore: Boolean(data.next),

            isFetchingMoreCatalog: false,

          });

        } catch (e) {

          set({ isFetchingMoreCatalog: false });

        }

      },

      fetchServiceById: async (id: number) => {
        const existing = get().services.find((s) => s.id === id);
        if (existing) return existing;
        try {
          const response = await fetch(`${API_BASE}/catalog/${id}/`);
          if (!response.ok) return null;
          const s = await response.json();
          if (!s || !s.id) return null;
          const formatted: Service = {
            ...s,
            id: s.id,
            name: s.nombre || s.name || "Servicio sin nombre",
            description: s.descripcion || s.description || "Sin descripción disponible",
            location: s.ubicacion || s.location || "Palenque, El Salvador",
            price: parseFloat(s.precio_base) || parseFloat(s.price) || 0,
            image: getProxyImage(s.imagen_principal || s.imagen_url || s.image || ""),
            allowsPool: s.permite_pool || s.allows_pool || s.allowsPool || true,
            rating: parseFloat(s.calificacion) || s.rating || 5.0,
            reviews: parseInt(s.numero_resenas) || s.reviews || 0,
            recent_reviews: s.recent_reviews || [],
            reactions_summary: s.reactions_summary || undefined,
            businessId: s.tienda?.id || s.businessId,
            businessName: s.tienda?.nombre_comercial || s.businessName,
            businessAvatar: s.tienda?.logo ? getProxyImage(s.tienda.logo) : s.businessAvatar,
            category: s.categoria?.nombre || s.category || "General",
            spotsLeft: s.oferta_flash ? s.oferta_flash.cupos_disponibles : (s.cupos_disponibles || s.spotsLeft || 0),
            isRemate: Boolean(s.oferta_flash || s.en_oferta || s.isRemate),
            discount: s.oferta_flash ? s.oferta_flash.descuento_porcentaje : (s.descuento || s.discount || 0),
            oferta_flash: s.oferta_flash || null,
            capacityMin: s.capacidad_min || s.capacityMin,
            capacityMax: s.capacidad_max || s.capacityMax,
            galleryImages: s.images && s.images.length > 0
              ? s.images.map((img: any) => getProxyImage(img.imagen || img.url || img.cloudinary_url || ""))
              : s.galleryImages || [],
            features: s.features && s.features.length > 0
              ? s.features.map((f: any) => typeof f === "string" ? f : (f.nombre || f.name || ""))
              : [],
            extras: Array.isArray(s.extras)
              ? s.extras.map((ex: any) => ({
                  ...ex,
                  id: ex.id,
                  name: ex.nombre || ex.name || "Extra",
                  description: ex.descripcion || ex.description || "",
                  price: parseFloat(ex.precio_adicional) || parseFloat(ex.price) || 0,
                  image: getProxyImage(ex.imagen_url || ex.imagen_cloudinary_url || ex.imagen || ex.image || ""),
                }))
              : [],
            linkTypes: s.link_types || s.linkTypes || [],
            chatbotScript: s.chatbot_script || null,
          };
          set((state) => ({
            services: state.services.some((item) => item.id === formatted.id)
              ? state.services
              : [...state.services, formatted],
          }));
          return formatted;
        } catch {
          return null;
        }
      },



      fetchBusinesses: async () => {

        try {
          const token = get().accessToken;
          const headers: Record<string, string> = {};
          if (token) {
            headers["Authorization"] = `Bearer ${token}`;
          }

          const response = await fetch(`${API_BASE}/stores/list/`, { headers, cache: 'no-store' })

          if (!response.ok) {

            console.warn(`Tiendas no disponibles (status: ${response.status}). Usando datos de prueba.`);

            return;

          }

          

          const contentType = response.headers.get("content-type")

          if (!contentType || !contentType.includes("application/json")) {

            throw new Error("No JSON response from server")

          }



          const data = await response.json()

          

          const currentServices = get().services || [];

          const formattedBusinesses = data.map((b: any) => {

            let cover = b.portada || b.coverImage || "";

            // Si la portada viene vacía, intentamos rescatar la imagen del servicio

            if (!cover || cover.includes("placeholder")) {

              const svcImg = currentServices.find((s: any) => s.businessId === b.id && s.image && !s.image.includes("placeholder"))?.image;

              if (svcImg) cover = svcImg;

            }

            if (!cover || cover.includes("placeholder")) {

              cover = DEFAULT_STORE_COVER;

            }



            return {

              ...b,

              name: b.nombre_comercial || b.name,

              description: b.biografia || b.description || "",

              location: b.direccion || b.ubicacion_gps || b.location || "El Salvador",

              logo: getProxyImage(b.logo || ""),

              coverImage: getProxyImage(cover),

              rating: b.rating || 5.0,

              reviews: b.reviews || 0,

              category: b.category || "General",

              services: b.services || [],

              products: Array.isArray(b.products) ? b.products : [],

              promo_stories: Array.isArray(b.promo_stories) ? b.promo_stories : [],

              followers_count: b.followers_count || 0,

              is_following: Boolean(b.is_following),

              cloudinary_cloud_name: b.cloudinary_cloud_name || "",

              cloudinary_upload_preset: b.cloudinary_upload_preset || "",

              aliado_id: b.aliado_id || null,

              buscandoChofer: Boolean(b.buscando_chofer ?? b.buscandoChofer),

              aceptaEmbajadores: Boolean(b.acepta_embajadores ?? b.aceptaEmbajadores),

              esEmpresaTransporte: Boolean(b.es_empresa_transporte ?? b.esEmpresaTransporte),

              socialLinks: b.socialLinks || {
                whatsapp: b.telefono_contacto || "",
                phone: b.telefono_contacto || "",
              },

            };

          });



          set({ businesses: formattedBusinesses })

        } catch (error) {

          console.error("Error tiendas:", error)

        }

      },

      // --- TUS FUNCIONES ORIGINALES (SIN TOCAR NADA) ---

      toggleFavorite: (id) => {

        get().toggleFavoritePreference(id)

      },



      addPool: (poolData) => {

        const newPool: Pool = {

          ...poolData,

          id: Date.now(),

          createdAt: new Date(),

        }

        set((state) => ({ pools: [...state.pools, newPool] }))

        return newPool

      },



      joinPool: async (poolId: number) => {

        const { accessToken } = get(); // Traemos el token

        set({ isLoading: true });

        try {

          

          const response = await fetch(`${API_BASE}/pools/${poolId}/join/`, {

            method: 'POST',

            headers: { 

              'Content-Type': 'application/json',

              'Authorization': `Bearer ${accessToken}` // <-- Esto es vital

            },

          });



          if (response.ok) {

            const { fetchPools } = get();

            await fetchPools(); // Refrescamos la lista para ver el nuevo miembro y el progreso real

            set({ isLoading: false });

            return true;

          }

          

          set({ isLoading: false });

          return false;

        } catch (error) {

          console.error("Error al unirse al pool:", error);

          set({ isLoading: false });

          return false;

        }

      },



      addBooking: (bookingData) => {

        const { currentUser } = get();

        const newBooking: Booking = {

          ...bookingData,

          id: Date.now(),

          userId: currentUser?.id,

          userEmail: currentUser?.email,

          qrCode: `PGO-${Date.now().toString(36).toUpperCase()}`,

        }

        set((state) => ({ bookings: [...state.bookings, newBooking] }))

        return newBooking

      },



      updateBookingStatus: (bookingId, status) =>

        set((state) => ({

          bookings: state.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),

        })),



      updatePoolStatus: (poolId, status) =>

        set((state) => ({

          pools: state.pools.map((pool) => (pool.id === poolId ? { ...pool, status } : pool)),

        })),



      signup: async (userData) => {
        set({ isLoading: true, lastAuthError: null, pendingVerificationEmail: null });
        try {
          const response = await fetch(`${API_BASE}/auth/register/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData),
          });
          const data = await response.json().catch(() => ({}));
          if (response.ok) {
            set({
              isLoading: false,
              pendingVerificationEmail: data.email || userData.email || null,
              lastAuthError: null,
            });
            return true;
          }
          const firstErr =
            data.error ||
            data.detail ||
            (Array.isArray(data.email) ? data.email[0] : null) ||
            (Array.isArray(data.password) ? data.password[0] : null) ||
            (Array.isArray(data.username) ? data.username[0] : null) ||
            "No pudimos crear la cuenta. Revisa tus datos.";
          set({ isLoading: false, lastAuthError: String(firstErr) });
          return false;
        } catch (error) {
          set({ isLoading: false, lastAuthError: "Error de conexión. Intenta de nuevo." });
          return false;
        }
      },

      verifyEmailCode: async (payload) => {
        set({ isLoading: true, lastAuthError: null });
        try {
          const response = await fetch(`${API_BASE}/auth/verify-email/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          const data = await response.json().catch(() => ({}));
          if (response.ok && data.access && data.user) {
            const prevUser = get().currentUser;
            const isDifferentUser = Boolean(prevUser?.id && Number(prevUser.id) !== Number(data.user.id));
            const isAliadoLogin = Boolean(data.user.es_aliado || data.user.tipo === 'ALIADO' || data.user.plan);
            const isChoferLogin = Boolean(data.user.es_chofer || data.user.tipo === 'CHOFER');
            const resolvedPlanLogin = data.user.plan || (isAliadoLogin ? "Bronce" : undefined);

            set((state) => ({
              isAuthenticated: true,
              accessToken: data.access,
              refreshToken: data.refresh,
              pendingVerificationEmail: null,
              lastAuthError: null,
              userPlan: (resolvedPlanLogin || "Plan Gratis") as any,
              currentUser: {
                id: data.user.id,
                name: data.user.name,
                avatar: data.user.avatar ? getProxyImage(data.user.avatar) : "",
                email: data.user.email || "",
                telefono: data.user.telefono || "",
                tipo: data.user.tipo || "",
                is_ambassador: Boolean(data.user.is_ambassador),
                kyc_status: data.user.kyc_status || "UNVERIFIED",
                es_aliado: isAliadoLogin,
                es_chofer: isChoferLogin,
                es_viajero: true,
                plan: resolvedPlanLogin,
              },
              bookings: isDifferentUser ? [] : state.bookings.filter((b) => b.userId === data.user.id || (!b.userId && b.userEmail === data.user.email)),
              favorites: isDifferentUser ? [] : state.favorites,
              userFavorites: isDifferentUser ? [] : state.userFavorites,
              activeTickets: isDifferentUser ? [] : state.activeTickets,
              isLoading: false,
            }));
            get().fetchUserLikes();
            return { ok: true };
          }
          set({ isLoading: false, lastAuthError: data.error || "Código inválido o expirado." });
          return { ok: false, error: data.error || "Código inválido o expirado." };
        } catch {
          set({ isLoading: false });
          return { ok: false, error: "Error de conexión. Intenta nuevamente." };
        }
      },

      resendVerificationEmail: async (email) => {
        try {
          const response = await fetch(`${API_BASE}/auth/resend-verification/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
          });
          const data = await response.json().catch(() => ({}));
          if (response.ok) {
            return { ok: true, message: data.message || "Código reenviado a tu correo." };
          }
          return { ok: false, error: data.error || "No pudimos reenviar el código.", retryAfter: data.retry_after };
        } catch {
          return { ok: false, error: "Error de conexión." };
        }
      },

      requestPasswordReset: async (email) => {
        try {
          const response = await fetch(`${API_BASE}/auth/password-reset/request/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
          });
          const data = await response.json().catch(() => ({}));
          if (response.ok) {
            return { ok: true, message: data.message || "Te enviamos un código de 6 dígitos a tu correo." };
          }
          return { ok: false, error: data.error || "No pudimos enviar el código.", retryAfter: data.retry_after };
        } catch {
          return { ok: false, error: "Error de conexión." };
        }
      },

      confirmPasswordReset: async (payload) => {
        try {
          const response = await fetch(`${API_BASE}/auth/password-reset/confirm/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          const data = await response.json().catch(() => ({}));
          if (response.ok) {
            return { ok: true, message: data.message || "Contraseña actualizada exitosamente." };
          }
          return { ok: false, error: data.error || "Código inválido o expirado." };
        } catch {
          return { ok: false, error: "Error de conexión." };
        }
      },



      login: async (username, password) => {

        set({ isLoading: true });

        try {

          const response = await fetch(`${API_BASE}/auth/login/`, {

            method: 'POST',

            headers: { 'Content-Type': 'application/json' },

            body: JSON.stringify({ username, password }),

          });



          if (response.ok) {

            const data = await response.json();

            const prevUser = get().currentUser;

            const isDifferentUser = Boolean(prevUser?.id && Number(prevUser.id) !== Number(data.user.id));



            const isChoferLogin = data.user.tipo === 'CHOFER';
            const isAliadoLogin = Boolean(!isChoferLogin && data.user.tipo === 'ALIADO' && data.user.plan);
            const resolvedPlanLogin = (!isChoferLogin && data.user.plan) ? data.user.plan : undefined;
            if (!isChoferLogin && get().isDriverTracking) {
              get().stopDriverTracking();
            }
            const loginIntentions = {
              isTraveler: true,
              wantsToLeadPools: isDifferentUser ? false : Boolean(get().userIntentions?.wantsToLeadPools),
              isBusinessOwner: isChoferLogin ? false : isAliadoLogin,
              wantsToDrive: isAliadoLogin ? false : isChoferLogin,
            };
            if (typeof window !== "undefined") {
              try {
                localStorage.setItem("palenque_user_intentions", JSON.stringify(loginIntentions));
              } catch (e) {}
            }

            set(state => ({ 

              isAuthenticated: true, 

              accessToken: data.access, 

              refreshToken: data.refresh,

              userPlan: (resolvedPlanLogin || "Plan Gratis") as any,

              userIntentions: loginIntentions,

              requestedTrips: isChoferLogin ? state.requestedTrips : [],

              currentUser: {

                id: data.user.id,

                name: data.user.name,

                avatar: data.user.avatar ? getProxyImage(data.user.avatar) : "",

                email: data.user.email || "",

                telefono: data.user.telefono || "",

                tipo: data.user.tipo || "",

                is_ambassador: Boolean(data.user.is_ambassador),

                kyc_status: data.user.kyc_status || "UNVERIFIED",

                es_aliado: isAliadoLogin,

                es_chofer: isChoferLogin,

                es_viajero: true,

                plan: resolvedPlanLogin

              },

              bookings: isDifferentUser ? [] : state.bookings.filter(b => b.userId === data.user.id || (!b.userId && b.userEmail === data.user.email)),

              favorites: isDifferentUser ? [] : state.favorites,

              userFavorites: isDifferentUser ? [] : state.userFavorites,

              activeTickets: isDifferentUser ? [] : state.activeTickets,

              isLoading: false 

            }));

            get().fetchUserLikes();

            return true;

          }

          const errData = await response.json().catch(() => ({}));
          if (errData?.code === 'email_not_verified') {
            set({
              isLoading: false,
              pendingVerificationEmail: errData.email || username,
              lastAuthError: errData.detail || "Tu correo aún no está verificado.",
            });
          } else {
            set({
              isLoading: false,
              pendingVerificationEmail: null,
              lastAuthError: errData?.detail || "Usuario o contraseña incorrectos. Verifica tus datos.",
            });
          }

          return false;

        } catch (error) {

          console.error("Error en login:", error);

          set({ isLoading: false });

          return false;

        }

      },



      loginWithGoogle: async (token) => {

        set({ isLoading: true });

        try {

          const response = await fetch(`${API_BASE}/auth/google/`, {

            method: 'POST',

            headers: { 'Content-Type': 'application/json' },

            body: JSON.stringify({ id_token: token }),

          });



          if (response.ok) {

            const data = await response.json();

            const prevUser = get().currentUser;

            const isDifferentUser = Boolean(prevUser?.id && Number(prevUser.id) !== Number(data.user.id));



            const isChoferLogin = data.user.tipo === 'CHOFER';
            const isAliadoLogin = Boolean(!isChoferLogin && data.user.tipo === 'ALIADO' && data.user.plan);
            const resolvedPlanLogin = (!isChoferLogin && data.user.plan) ? data.user.plan : undefined;
            if (!isChoferLogin && get().isDriverTracking) {
              get().stopDriverTracking();
            }
            const loginIntentions = {
              isTraveler: true,
              wantsToLeadPools: isDifferentUser ? false : Boolean(get().userIntentions?.wantsToLeadPools),
              isBusinessOwner: isChoferLogin ? false : isAliadoLogin,
              wantsToDrive: isAliadoLogin ? false : isChoferLogin,
            };
            if (typeof window !== "undefined") {
              try {
                localStorage.setItem("palenque_user_intentions", JSON.stringify(loginIntentions));
              } catch (e) {}
            }

            set(state => ({ 

              isAuthenticated: true, 

              accessToken: data.access, 

              refreshToken: data.refresh,

              userPlan: (resolvedPlanLogin || "Plan Gratis") as any,

              userIntentions: loginIntentions,

              requestedTrips: isChoferLogin ? state.requestedTrips : [],

              currentUser: {

                id: data.user.id,

                name: data.user.name,

                avatar: data.user.avatar ? getProxyImage(data.user.avatar) : "",

                email: data.user.email || "",

                telefono: data.user.telefono || "",

                tipo: data.user.tipo || "",

                is_ambassador: Boolean(data.user.is_ambassador),

                kyc_status: data.user.kyc_status || "UNVERIFIED",

                es_aliado: isAliadoLogin,

                es_chofer: isChoferLogin,

                es_viajero: true,

                plan: resolvedPlanLogin

              },

              bookings: isDifferentUser ? [] : state.bookings.filter(b => b.userId === data.user.id || (!b.userId && b.userEmail === data.user.email)),

              favorites: isDifferentUser ? [] : state.favorites,

              userFavorites: isDifferentUser ? [] : state.userFavorites,

              activeTickets: isDifferentUser ? [] : state.activeTickets,

              isLoading: false 

            }));

            get().fetchUserLikes();

            return true;

          }

          set({ isLoading: false });

          return false;

        } catch (error) {

          console.error("Error en login con Google:", error);

          set({ isLoading: false });

          return false;

        }

      },



      changePassword: async (oldPassword, newPassword) => {

        const { accessToken } = get();

        set({ isLoading: true });

        try {

          const response = await fetch(`${API_BASE}/auth/change-password/`, {

            method: 'POST',

            headers: { 

              'Content-Type': 'application/json',

              'Authorization': `Bearer ${accessToken}`

            },

            body: JSON.stringify({ old_password: oldPassword, new_password: newPassword }),

          });



          set({ isLoading: false });

          

          if (response.ok) {

            return { success: true };

          } else {

            const data = await response.json();

            return { success: false, error: data.error || "Error al cambiar contraseña" };

          }

        } catch (error) {

          set({ isLoading: false });

          return { success: false, error: "Fallo de conexión" };

        }

      },



      completeOnboarding: () => set({ hasCompletedOnboarding: true }),

      setHasChosenIntentions: (chosen: boolean) => set({ hasChosenIntentions: chosen }),

      setUserIntentions: (newIntentions) =>

        set((state) => {

          const updated = {

            ...state.userIntentions,

            ...newIntentions,

          };

          if (typeof window !== "undefined") {

            try {

              localStorage.setItem("palenque_user_intentions", JSON.stringify(updated));

            } catch (e) {}

          }

          return {

            hasChosenIntentions: true,

            userIntentions: updated,

          };

        }),

      registerRouteInterest: async (routeId: number) => {

        const state = get();

        if (!state.registeredRouteInterests.includes(routeId)) {

          set({

            registeredRouteInterests: [...state.registeredRouteInterests, routeId],

          });

        }

        try {

          if (state.accessToken) {

            await fetch(`${API_BASE}/transport/routes/${routeId}/interest/`, {

              method: "POST",

              headers: {

                "Content-Type": "application/json",

                Authorization: `Bearer ${state.accessToken}`,

              },

              body: JSON.stringify({ interest: true }),

            });

          }

          return true;

        } catch (e) {

          console.error("Error al registrar intención de ruta:", e);

          return true;

        }

      },

      logout: () => {

        try {
          get().stopDriverTracking();
        } catch (e) {}

        try {

          if (typeof window !== "undefined") {

            localStorage.removeItem("palenquego-storage");
            localStorage.removeItem("palenque_user_intentions");

            sessionStorage.clear();

          }

        } catch (e) {

          console.error("Error clearing storage on logout:", e);

        }

        set({ 

          isAuthenticated: false, 

          hasCompletedOnboarding: false,

          accessToken: null,

          refreshToken: null,

          userPlan: "Plan Gratis" as any,

          userIntentions: {
            isTraveler: true,
            wantsToLeadPools: false,
            wantsToDrive: false,
            isBusinessOwner: false,
          },

          requestedTrips: [],

          isDriverTracking: false,

          driverCurrentPos: null,

          driverGpsCount: 0,

          driverGpsError: null,

          currentUser: { 

            id: 0, 

            name: "", 

            avatar: "",

            email: "",

            telefono: "",

            tipo: "",

            is_ambassador: false,

            kyc_status: "UNVERIFIED"

          },

          bookings: [],

          favorites: [],

          userFavorites: [],

          recommendations: [],

          activeTickets: [],

          isLoading: false

        });

      },

      setTokens: (access: string, refresh: string) => {

        set({ accessToken: access, refreshToken: refresh });

      },

      clearAuth: () => {

        try {
          get().stopDriverTracking();
        } catch (e) {}

        try {

          if (typeof window !== "undefined") {

            localStorage.removeItem("palenquego-storage");
            localStorage.removeItem("palenque_user_intentions");

            sessionStorage.clear();

          }

        } catch (e) {}

        set({ 

          accessToken: null, 

          refreshToken: null,

          isAuthenticated: false,

          userPlan: "Plan Gratis" as any,

          userIntentions: {
            isTraveler: true,
            wantsToLeadPools: false,
            wantsToDrive: false,
            isBusinessOwner: false,
          },

          requestedTrips: [],

          isDriverTracking: false,

          driverCurrentPos: null,

          driverGpsCount: 0,

          driverGpsError: null,

          currentUser: { 

            id: 0, 

            name: "", 

            avatar: "", 

            email: "", 

            telefono: "", 

            tipo: "", 

            is_ambassador: false, 

            kyc_status: "UNVERIFIED" 

          },

          bookings: [],

          favorites: [],

          userFavorites: [],

          recommendations: [],

          activeTickets: [],

          isLoading: false

        });

      },

      addActiveTicket: (ticket: any) => set((state) => ({ activeTickets: [...state.activeTickets, ticket] })),

      fetchActiveTickets: async () => {

        try {

          const token = get().accessToken;

          if (!token) return;

          const response = await fetch(`${API_BASE}/transport/tickets/`, {

            headers: {

              'Authorization': `Bearer ${token}`,

              'Content-Type': 'application/json'

            }

          });

          if (response.ok) {

            const data = await response.json();

            // Filter only unused tickets

            const active = data.filter((t: any) => !t.is_used);

            set({ activeTickets: active });

          }

        } catch (error) {

          console.error("Error fetching active tickets:", error);

        }

      },

      buyTicket: async (routeId: number, startStopId: number, endStopId: number, ticketType: "ONE_WAY" | "ROUND_TRIP") => {

        // Fallback or deprecated direct buy

        return false;

      },

      buyTicketWompi: async (routeId: number, startStopId: number, endStopId: number, ticketType: "ONE_WAY" | "ROUND_TRIP", redirectUrl: string) => {

        const token = get().accessToken;

        if (!token) return null;

        try {

          const response = await fetch(`${API_BASE}/transport/tickets/buy_wompi/`, {

            method: 'POST',

            headers: {

              'Authorization': `Bearer ${token}`,

              'Content-Type': 'application/json'

            },

            body: JSON.stringify({

              route: routeId,

              start_stop: startStopId,

              end_stop: endStopId,

              ticket_type: ticketType,

              redirect_url: redirectUrl

            })

          });

          if (response.ok) {

            const data = await response.json();

            return data.url; // The wompi URL to redirect to

          }

          const errData = await response.json();

          console.error("Error init wompi:", errData);

          return null;

        } catch (error) {

          console.error("Error init wompi:", error);

          return null;

        }

      },

      confirmTicketWompi: async (ticketId: number, idTransaccion: string, esAprobada: boolean, wompiMeta?: { identificadorEnlaceComercio?: string; idEnlace?: string; monto?: string; hash?: string }) => {

        const token = get().accessToken;

        if (!token) return false;

        try {

          const response = await fetch(`${API_BASE}/transport/tickets/confirm_wompi/`, {

            method: 'POST',

            headers: {

              'Authorization': `Bearer ${token}`,

              'Content-Type': 'application/json'

            },

            body: JSON.stringify({

              ticket_id: ticketId,

              idTransaccion: idTransaccion,

              esAprobada: esAprobada,

              ...(wompiMeta || {}),

            })

          });

          if (response.ok) {

            get().fetchActiveTickets();

            return true;

          }

          return false;

        } catch (error) {

          console.error("Error confirm wompi:", error);

          return false;

        }

      },

      fetchData: async () => {

        get().fetchRoutes();

        get().fetchPools();

        get().fetchRecommendations();

        get().fetchPlans();

        get().fetchGuardians();

        get().fetchActiveTickets();

      },

      upgradePlan: async (planId: number) => {

        const state = get();

        const token = state.accessToken;

        

        if (!token) {

          alert("Por favor inicia sesión con tu cuenta antes de elegir un plan.");

          return;

        }



        set({ isLoading: true });



        try {

          const response = await fetch(`${API_BASE}/auth/create-checkout-session/`, {

            method: 'POST',

            headers: {

              'Content-Type': 'application/json',

              'Authorization': `Bearer ${token}`

            },

            body: JSON.stringify({ plan_id: planId }),

          });



          if (response.status === 401 || response.status === 403) {

            set({ isLoading: false });

            alert("Tu sesión ha caducado. Por favor, vuelve a iniciar sesión en tu cuenta.");

            get().logout();

            return;

          }



          const data = await response.json();



          if (data.url) {

            const planObj = get().plans.find(p => p.id === planId);

            const planName = planObj ? planObj.nombre : "Bronce";

            set(state => ({

              isLoading: false,

              userPlan: planName as any,

              currentUser: {

                ...state.currentUser,

                tipo: 'ALIADO',

                plan: planName

              }

            }));

            const isFreePlan = Boolean((planObj && Number(planObj.precio_mensual) <= 0) || String(data.url).includes('/panel-aliados/'));
            const isDesktop = typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches;
            if (!isFreePlan || isDesktop) {
              window.open(data.url, "_blank");
            }
            return {
              activated: true,
              isFreePlan,
              isMobile: !isDesktop,
              panelUrl: data.url,
              planName,
            };

          } else {

            const msg = data.error || data.detail || "Error al procesar el plan seleccionado";

            console.error("Error en plan:", msg);

            set({ isLoading: false });

            alert(`Atención: ${msg}`);

          }

        } catch (error) {

          console.error("Fallo de red en plan:", error);

          set({ isLoading: false });

          alert("Error de conexión. Verifica tu internet e intenta nuevamente.");

        }

      },

      payService: async (serviceId: number, amount: number) => {

        const { accessToken, sendNotification } = get();

        set({ isLoading: true });



        try {

          // Llamamos al endpoint de servicios enviando el ID y el MONTO REAL

          const response = await fetch(`${API_BASE}/auth/pay-service/`, {

            method: 'POST',

            headers: {

              'Content-Type': 'application/json',

              'Authorization': `Bearer ${accessToken}`

            },

            body: JSON.stringify({ 

              service_id: serviceId,

              amount: amount // AquÃ­ mandamos el total con extras y personas

            }),

          });



          const data = await response.json();

          

          if (data.url) {

            // NotificaciÃ³n visual antes de salir de la app

            sendNotification(

              "Procesando Pago", 

              `Hola, mi estimado. Redirigiendo para el pago de $${amount.toLocaleString()}.`

            );

            

            // RedirecciÃ³n inmediata a la pasarela segura de Stripe

            window.location.href = data.url;

          } else {

            const errorMsg = data.error || data.detail || "No se pudo iniciar el pago";

            alert("Error: " + errorMsg);

            set({ isLoading: false });

          }

        } catch (error) {

          console.error("Error de conexiÃ³n con Stripe:", error);

          set({ isLoading: false });

          alert("Fallo de conexión. Revisa tu internet o el estado del servidor.");

        }

      },



      createServiceBooking: async (serviceId: number, bookingData: any) => {

        const { accessToken, currentUser } = get();

        set({ isLoading: true });

        try {

          const phone = bookingData.telefono || currentUser.telefono || "";

          const refCode = bookingData.codigo_ref || (typeof window !== "undefined" ? localStorage.getItem("palenque_ref") : "") || "";

          const response = await fetch(`${API_BASE}/catalog/${serviceId}/reservar/`, {

            method: 'POST',

            headers: {

              'Content-Type': 'application/json',

              ...(accessToken ? { 'Authorization': `Bearer ${accessToken}` } : {})

            },

            body: JSON.stringify({

              ...bookingData,

              telefono: phone,

              codigo_ref: refCode,

            }),

          });

          const data = await response.json();

          set({ isLoading: false });



          if (response.ok) {

            if (phone && (!currentUser.telefono || currentUser.telefono !== phone)) {

              set((state) => ({

                currentUser: { ...state.currentUser, telefono: phone }

              }));

            }

            const newBooking: Booking = {
              id: Date.now(),
              userId: currentUser?.id,
              userEmail: currentUser?.email,
              service: get().services.find((s) => s.id === serviceId) || {
                id: serviceId,
                name: bookingData.serviceName || "Servicio Tur?stico",
                price: bookingData.totalPrice || 0,
                businessName: data.tienda_nombre || "Comercio Aliado",
                image: bookingData.serviceImage || "",
                category: "General",
                description: "",
                rating: 5,
                reviewsCount: 0,
                images: [],
                features: [],
                location: "Palenque, El Salvador",
                lat: 0,
                lng: 0,
              } as unknown as Service,
              date: bookingData.date || "Hoy",
              time: bookingData.time || "10:00",
              guests: bookingData.guests || 1,
              extras: bookingData.extras || [],
              totalPrice: bookingData.totalPrice || bookingData.amount || 0,
              status: "PENDIENTE",
              qrCode: data.reserva_id || `RES-${serviceId}`,
            }

            set((state) => ({
              bookings: [newBooking, ...state.bookings.filter((b) => b.qrCode !== newBooking.qrCode)]
            }))

            get().fetchMyBookings?.()

            return {

              success: true,

              reserva_id: data.reserva_id,

              tienda_nombre: data.tienda_nombre,

              tienda_telefono: data.tienda_telefono,

              crm_synced: data.crm_synced,

            };

          } else {

            return {

              success: false,

              error: data.error || data.detail || "No se pudo procesar la reserva",

            };

          }

        } catch (err: any) {

          set({ isLoading: false });

          return { success: false, error: err.message || "Error de red" };

        }

      },



      payServiceWompi: async (serviceId: number, amount: number, reservaId?: string, redirectUrl?: string) => {

        const { accessToken } = get();

        set({ isLoading: true });

        try {

          const targetUrl = redirectUrl || (typeof window !== "undefined" ? `${window.location.origin}/dashboard?payment=success&reserva_id=${reservaId || ''}` : '');

          const refCode = (typeof window !== "undefined" ? localStorage.getItem("palenque_ref") : "") || "";

          const response = await fetch(`${API_BASE}/catalog/${serviceId}/pagar_wompi/`, {

            method: 'POST',

            headers: {

              'Content-Type': 'application/json',

              ...(accessToken ? { 'Authorization': `Bearer ${accessToken}` } : {})

            },

            body: JSON.stringify({

              amount,

              reserva_id: reservaId,

              redirect_url: targetUrl,

              codigo_ref: refCode,

            }),

          });

          set({ isLoading: false });

          if (response.ok) {

            const data = await response.json();

            return data.url || null;

          }

          return null;

        } catch (err) {

          set({ isLoading: false });

          return null;

        }

      },



      sendNotification: (title: string, message: string) => {

        const { notifications } = get();

        

        // Sonido suave de notificación (chime) y vibración en móvil

        playNotificationSound();



        // Notificación Push si hay permiso en el navegador

        if (notifications.push && typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {

          new Notification(title, { body: message });

        }



        // Logs de respaldo para Email y SMS

        if (notifications.email) console.log(`[EMAIL] ${title}: ${message}`);

        if (notifications.sms) console.log(`[SMS] ${title}: ${message}`);

      },



      addPaymentMethod: (method) =>

        set((state) => ({

          paymentMethods: [

            ...state.paymentMethods.map((m) => ({ ...m, isDefault: false })),

            { id: Date.now().toString(), ...method, isDefault: true },

          ],

        })),



      fetchNotifications: async () => {
        const { accessToken } = get();
        if (!accessToken) return;
        try {
          const res = await fetchWithAuth(`${API_BASE}/accounts/notifications/`, { cache: 'no-store' });
          if (res.ok) {
            const data = await res.json();
            const list = Array.isArray(data) ? data : (data.results || []);
            const prevIds = new Set((get().inboxNotifications || []).map((n: InAppNotification) => n.id));
            const hasNewRoleNotif = list.some((n: InAppNotification) => {
              if (prevIds.has(n.id) || n.leido) return false;
              const t = (n.titulo || "").toLowerCase();
              return t.includes("chofer") || t.includes("conductor") || t.includes("desvinculaci") || t.includes("kyc");
            });
            const unread = list.filter((n: InAppNotification) => !n.leido).length;
            const paidCodes = new Set<string>();
            list.forEach((n: InAppNotification) => {
              const title = (n.titulo || "").toLowerCase();
              if (title.includes("pago recibido") || title.includes("reserva pagada")) {
                const matches = (n.mensaje || "").match(/#([A-Za-z0-9_-]+)/g);
                matches?.forEach((m) => paidCodes.add(m.slice(1).toUpperCase()));
              }
            });
            if (paidCodes.size > 0) {
              const currentBookings = get().bookings || [];
              const updatedBookings: Booking[] = currentBookings.map((b) =>
                b.qrCode && paidCodes.has(String(b.qrCode).toUpperCase()) && b.status === "PENDIENTE"
                  ? { ...b, status: "PAGADO" as const }
                  : b
              );
              set({ inboxNotifications: list, unreadNotificationsCount: unread, bookings: updatedBookings });
            } else {
              set({ inboxNotifications: list, unreadNotificationsCount: unread });
            }
            if (hasNewRoleNotif) {
              get().fetchCurrentUser().catch(() => {});
            }
          }
        } catch (e) {
          console.error("Error fetching notifications:", e);
        }
      },



      markNotificationAsRead: async (id: number) => {

        const { accessToken } = get();

        if (!accessToken) return;

        try {

          await fetch(`${API_BASE}/accounts/notifications/${id}/mark-read/`, {

            method: 'POST',

            headers: { 'Authorization': `Bearer ${accessToken}` }

          });

          set(state => {

            const updated = state.inboxNotifications.map(n => n.id === id ? { ...n, leido: true } : n);

            const unread = updated.filter(n => !n.leido).length;

            return { inboxNotifications: updated, unreadNotificationsCount: unread };

          });

        } catch (e) {

          console.error("Error marking notification as read:", e);

        }

      },



      markAllNotificationsAsRead: async () => {

        const { accessToken } = get();

        if (!accessToken) return;

        try {

          await fetch(`${API_BASE}/accounts/notifications/mark-all-read/`, {

            method: 'POST',

            headers: { 'Authorization': `Bearer ${accessToken}` }

          });

          set(state => ({

            inboxNotifications: state.inboxNotifications.map(n => ({ ...n, leido: true })),

            unreadNotificationsCount: 0

          }));

        } catch (e) {

          console.error("Error marking all notifications as read:", e);

        }

      },



      updateNotifications: (settings) =>

        set((state) => ({

          notifications: { ...state.notifications, ...settings },

        })),



      fetchNotificationPreferences: async () => {

        const { accessToken } = get();

        if (!accessToken) return;

        try {

          const res = await fetch(`${API_BASE}/accounts/notifications/preferences/`, {

            headers: { 'Authorization': `Bearer ${accessToken}` }

          });

          if (res.ok) {

            const data = await res.json();

            set({ notificationPreferences: data });

          }

        } catch (e) {

          console.error("Error fetching notification preferences:", e);

        }

      },



      updateNotificationPreferences: async (partial) => {

        const prev = get().notificationPreferences;

        const updated = { ...prev, ...partial };

        set({ notificationPreferences: updated });



        const { accessToken } = get();

        if (!accessToken) return;

        try {

          const res = await fetch(`${API_BASE}/accounts/notifications/preferences/`, {

            method: 'PATCH',

            headers: {

              'Content-Type': 'application/json',

              'Authorization': `Bearer ${accessToken}`

            },

            body: JSON.stringify(partial)

          });

          if (res.ok) {

            const data = await res.json();

            set({ notificationPreferences: data });

          } else {

            set({ notificationPreferences: prev });

          }

        } catch (e) {

          console.error("Error updating notification preferences:", e);

          set({ notificationPreferences: prev });

        }

      },



      rateService: (serviceId, stars) =>

        set((state) => ({

          services: state.services.map((service) => {

            if (service.id === serviceId) {

              const currentRatings = service.ratings || []

              const newRating: Rating = {

                userId: "user-" + Date.now(),

                userName: state.currentUser.name,

                stars,

                date: new Date(),

              }

              const allRatings = [...currentRatings, newRating]

              const totalStars = allRatings.reduce((sum, r) => sum + r.stars, 0)

              const averageRating = totalStars / allRatings.length

              return {

                ...service,

                rating: parseFloat(averageRating.toFixed(1)),

                reviews: allRatings.length,

                ratings: allRatings,

              }

            }

            return service

          }),

        })),



            fetchUserLikes: async () => {
        const token = get().accessToken || (typeof window !== "undefined" && localStorage.getItem("app-storage") ? JSON.parse(localStorage.getItem("app-storage") as string)?.state?.accessToken : "");
        if (!token) return;

        try {

          const res = await fetchWithAuth(`${API_BASE}/catalog/my-likes/`);

          if (res.ok) {

            const data = await res.json();

            const likedIds: number[] = Array.isArray(data.liked_service_ids) ? data.liked_service_ids : [];

            const userFavs = likedIds.map((id) => ({

              serviceId: id,

              preference: "me_gusta" as const,

              selectedForTrip: false,

              addedAt: new Date(),

            }));

            set({

              userFavorites: userFavs,

              favorites: likedIds,

            });

          }

        } catch (e) {

          console.error("Error al obtener likes del usuario:", e);

        }

      },

toggleFavoritePreference: (serviceId) =>

        set((state) => {

          const existingFavorite = state.userFavorites.find((f) => f.serviceId === serviceId)

          const isSynthetic = serviceId < 0

          const backendId = isSynthetic ? Math.abs(serviceId) : serviceId



          if (existingFavorite) {

            // Eliminar de favoritos y sincronizar al backend

            fetchWithAuth(`/api-proxy/catalog/${backendId}/swipe/`, {

              method: 'POST',

              headers: { 'Content-Type': 'application/json' },

              body: JSON.stringify({ es_like: false })

            }).catch((e) => console.error('Error al quitar like en backend:', e))



            return {

              userFavorites: state.userFavorites.filter((f) => f.serviceId !== serviceId),

              favorites: state.favorites.filter((f) => f !== serviceId),

              services: isSynthetic

                ? state.services.filter((s) => s.id !== serviceId)

                : state.services,

            }

          } else {

            // Agregar a favoritos y persistir en la base de datos (UserSwipe)

            fetchWithAuth(`/api-proxy/catalog/${backendId}/swipe/`, {

              method: 'POST',

              headers: { 'Content-Type': 'application/json' },

              body: JSON.stringify({ es_like: true })

            }).catch((e) => console.error('Error al guardar like en backend:', e))



            return {

              userFavorites: [

                ...state.userFavorites,

                { serviceId, preference: "me_gusta", selectedForTrip: false, addedAt: new Date() },

              ],

              favorites: state.favorites.includes(serviceId) ? state.favorites : [...state.favorites, serviceId],

            }

          }

        }),



      // Elimina un favorito del swipe y llama al backend para sincronizar

      removeFavoriteLike: (serviceId) =>

        set((state) => {

          const isSynthetic = serviceId < 0

          // El businessId real es el valor absoluto del syntheticId

          const backendId = isSynthetic ? Math.abs(serviceId) : serviceId

          

          // Llamada al backend para marcar como nope

          const token = localStorage.getItem('access_token')

          fetch(`/api-proxy/catalog/${backendId}/swipe/`, {

            method: 'POST',

            headers: {

              'Content-Type': 'application/json',

              ...(token ? { 'Authorization': `Bearer ${token}` } : {})

            },

            body: JSON.stringify({ es_like: false })

          }).catch(e => console.error('Remove swipe error:', e))



          return {

            userFavorites: state.userFavorites.filter((f) => f.serviceId !== serviceId),

            services: isSynthetic

              ? state.services.filter((s) => s.id !== serviceId)

              : state.services,

          }

        }),



      setFavoritePreference: (serviceId, preference) =>

        set((state) => {

          const exists = state.userFavorites.some((f) => f.serviceId === serviceId)

          if (exists) {

            // Si ya existe, solo actualiza la preferencia

            return {

              userFavorites: state.userFavorites.map((f) =>

                f.serviceId === serviceId ? { ...f, preference } : f,

              ),

            }

          } else {

            // Si NO existe, agregar el nuevo favorito

            return {

              userFavorites: [

                ...state.userFavorites,

                { serviceId, preference, selectedForTrip: false, addedAt: new Date() },

              ],

            }

          }

        }),



      addSwipeLike: (serviceId) =>

        set((state) => {

          const exists = state.userFavorites.some((f) => f.serviceId === serviceId)

          if (exists) return state

          return {

            userFavorites: [

              ...state.userFavorites,

              { serviceId, preference: "me_gusta" as const, selectedForTrip: false, addedAt: new Date() },

            ],

          }

        }),



      registerPoolInterest: async (serviceId: number) => {

        const state = get();

        // 1. Agregar localmente a favoritos si no estaba

        const exists = state.userFavorites.some((f) => f.serviceId === serviceId)

        if (!exists) {

          set({

            userFavorites: [

              ...state.userFavorites,

              { serviceId, preference: "me_gusta" as const, selectedForTrip: false, addedAt: new Date() },

            ],

          });

        }



        // 2. Agregar a registeredPoolInterests y persistir en localStorage

        const currentInterests = state.registeredPoolInterests || [];

        if (!currentInterests.includes(serviceId)) {

          const updated = [...currentInterests, serviceId];

          set({ registeredPoolInterests: updated });

          if (typeof window !== "undefined") {

            try {

              localStorage.setItem("palenque_registered_pool_interests", JSON.stringify(updated));

            } catch (e) {}

          }

        }



        // 3. Sonido chime Web Audio API y vibración háptica

        playNotificationSound();



        // 4. Enviar notificación visual / in-app

        const targetService = state.services.find((s) => s.id === serviceId);

        const serviceName = targetService ? (targetService.nombre || targetService.name) : "el servicio seleccionado";

        state.sendNotification(

          "¡Te anotamos al Pool grupal!",

          `Te avisaremos cuando se sumen más viajeros para "${serviceName}" y activar tu 20% de descuento.`

        );



        // 5. Enviar al backend (UserSwipe con es_pool=True, que envía el correo Brevo)

        try {

          if (state.accessToken) {

            await fetch(`${API_BASE}/services/services/${serviceId}/swipe/`, {

              method: "POST",

              headers: {

                "Content-Type": "application/json",

                Authorization: `Bearer ${state.accessToken}`,

              },

              body: JSON.stringify({ es_like: true, es_pool: true }),

            });

          }

          return true;

        } catch (e) {

          console.error("Error al registrar intencion de pool:", e);

          return false;

        }

      },



      removePoolInterest: (serviceId: number) => {

        const state = get();

        const updated = (state.registeredPoolInterests || []).filter(id => id !== serviceId);

        set({ registeredPoolInterests: updated });

        if (typeof window !== "undefined") {

          try {

            localStorage.setItem("palenque_registered_pool_interests", JSON.stringify(updated));

          } catch (e) {}

        }

      },



      fetchMyPoolInterests: async () => {

        const state = get();

        if (!state.accessToken) return;

        try {

          const res = await fetch(`${API_BASE}/services/services/my_interests/`, {

            headers: {

              Authorization: `Bearer ${state.accessToken}`,

            },

          });

          if (res.ok) {

            const data = await res.json();

            if (Array.isArray(data)) {

              const backendIds = data.map((item: any) => item.id);

              const currentInterests = state.registeredPoolInterests || [];

              const merged = Array.from(new Set([...currentInterests, ...backendIds]));

              set({ registeredPoolInterests: merged });

              if (typeof window !== "undefined") {

                try {

                  localStorage.setItem("palenque_registered_pool_interests", JSON.stringify(merged));

                } catch (e) {}

              }

            }

          }

        } catch (e) {

          console.error("Error fetching my pool interests:", e);

        }

      },



      addBusinessSwipeLike: (business) =>

        set((state) => {

          // Determinar quÃ© serviceId usar

          // Primero intentamos encontrar un servicio real del negocio

          const existingServiceId = business.services && business.services.length > 0

            ? business.services.find(sid => state.services.some(s => s.id === sid)) ?? null

            : null



          if (existingServiceId) {

            // Ya existe un servicio real - solo agregar a favoritos

            const alreadyFav = state.userFavorites.some(f => f.serviceId === existingServiceId)

            if (alreadyFav) return state

            return {

              userFavorites: [

                ...state.userFavorites,

                { serviceId: existingServiceId, preference: "me_gusta" as const, selectedForTrip: false, addedAt: new Date() },

              ],

            }

          }



          // No existe servicio real - creamos uno sintÃ©tico con ID Ãºnico negativo para no colisionar

          const syntheticId = -(business.id)

          const alreadyFav = state.userFavorites.some(f => f.serviceId === syntheticId)

          if (alreadyFav) return state



          const syntheticService: Service = {

            id: syntheticId,

            name: business.name,

            category: business.category || "general",

            location: business.location,

            rating: business.rating,

            reviews: business.reviews,

            price: 0,

            image: business.coverImage || business.image || DEFAULT_STORE_COVER,

            isRemate: false,

            allowsPool: false,

            spotsLeft: 0,

            description: business.description,

            galleryImages: business.galleryImages,

          }



          return {

            services: [...state.services, syntheticService],

            userFavorites: [

              ...state.userFavorites,

              { serviceId: syntheticId, preference: "me_gusta" as const, selectedForTrip: false, addedAt: new Date() },

            ],

          }

        }),



      selectTripFavorite: (serviceId) =>

        set((state) => ({

          userFavorites: state.userFavorites.map((f) => ({

            ...f,

            selectedForTrip: f.serviceId === serviceId,

          })),

        })),



      addRecommendation: async (recommendationData) => {

        const { accessToken } = get();

        set({ isLoading: true });

        

        try {

          const response = await fetch(`${API_BASE}/marketing/generate-link/`, {

            method: 'POST',

            headers: { 

              'Content-Type': 'application/json',

              'Authorization': `Bearer ${accessToken || localStorage.getItem('access_token')}`

            },

            body: JSON.stringify({

              service_id: recommendationData.serviceId,

              type: recommendationData.type,

              name: recommendationData.name

            }),

          });



          if (response.ok) {

            const data = await response.json();

            // El link real usa el slug generado por Django: /ref/del-tano...

            const newRecommendation: Recommendation = {

              ...recommendationData,

              id: String(data.id),

              link: `${window.location.origin}/ref/${data.slug}`,

              createdAt: new Date(),

            };

            

            set((state) => ({ 

              recommendations: [newRecommendation, ...state.recommendations],

              isLoading: false 

            }));

            return newRecommendation;

          }

          throw new Error("Error al crear link en Django");

        } catch (error) {

          console.error("Fallo creaciÃ³n de recomendaciÃ³n:", error);

          set({ isLoading: false });

          // Fallback por si falla el servidor

          const fallback: Recommendation = { ...recommendationData, id: "temp-" + Date.now(), createdAt: new Date() };

          return fallback;

        }

      },



      updateRecommendationStats: (recommendationId, stats) =>

        set((state) => ({

          recommendations: state.recommendations.map((rec) =>

            rec.id === recommendationId ? { ...rec, stats: { ...rec.stats, ...stats } } : rec,

          ),

        })),



      markRecommendationAsPaid: (recommendationId) =>

        set((state) => ({

          recommendations: state.recommendations.map((rec) =>

            rec.id === recommendationId

              ? { ...rec, stats: { ...rec.stats, paymentStatus: "PAGADO", lastPaymentDate: new Date() } }

              : rec,

          ),

        })),



        payPool: (poolId, paymentType) => {

        // Aquí puedes meter la lógica real después. 

        // Con solo declarar esto, TypeScript dejará de chillar.

      },



     fetchRoutes: async () => {

        set({ isLoading: true });

        try {

          const response = await fetchWithAuth(`${API_BASE}/transport/routes/`, {

            headers: {

              'Content-Type': 'application/json'

            }

          });



          // Si el servidor dice 401/403, salimos limpio sin explotar

          if (!response.ok) {

            console.warn(`Rutas: servidor respondió ${response.status}.`);

            set({ routes: [], isLoading: false });

            return;

          }



          const data = await response.json();



          // Protección: si no es array (error de Django), salimos

          if (!Array.isArray(data)) {

            set({ routes: [], isLoading: false });

            return;

          }

          

          const formatted: Route[] = data.map((r: any) => ({

              id: r.id,

              name: r.name,

              colorHex: r.color_hex || '#10b981',

              unit_id: r.unit_id ?? null,

              unit_name: r.unit_name || undefined,

              unit_license_plate: r.unit_license_plate || undefined,

              unit_color: r.unit_color || undefined,

              unit_capacity: r.unit_capacity !== undefined ? r.unit_capacity : undefined,

              driver_name: r.driver_name || undefined,

              driver_avatar: r.driver_avatar ? getProxyImage(r.driver_avatar) : undefined,

              // --- GPS VIVO ---

              unit_lat: r.unit_lat ?? null, 

              unit_lng: r.unit_lng ?? null, 

              price_one_way: String(r.price_one_way || '0'),

              price_round_trip: String(r.price_round_trip || '0'),

              is_active: r.is_active,

              route_type: r.route_type,

              category: r.category,

              imagen_portada: r.imagen_portada,

              imagenes: Array.isArray(r.imagenes) ? r.imagenes : undefined,

              stops_images: Array.isArray(r.stops_images) ? r.stops_images : undefined,

              image: r.image,

              descripcion: r.descripcion,

              duracion: r.duracion,

              descuento_pool: r.descuento_pool,

              // Viene del backend: true si el usuario tiene boleto activo para esta ruta

              user_has_ticket: r.user_has_ticket ?? false,

              stops: (r.stops || []).map((s: any) => ({

                id: s.id,

                name: s.name,

                latitude: parseFloat(s.latitude),

                longitude: parseFloat(s.longitude),

                order: s.order,

                minutes_from_start: s.minutes_from_start,

                effective_price_one_way: s.effective_price_one_way,

                effective_price_round_trip: s.effective_price_round_trip,

                imagen: s.imagen || s.image || undefined

              }))

            }));

          

          set({ routes: formatted, isLoading: false });

        } catch (error) {

          console.error("Error API Rutas:", error);

          set({ isLoading: false });

        }

      },





      fetchPools: async () => {

        set({ isLoading: true });

        try {

          const response = await fetch(`${API_BASE}/pools/`);

          if (!response.ok) throw new Error("Error al obtener pools");

          const data = await response.json();

          

          const formatted: Pool[] = data.map((p: any) => ({

            id: p.id,

            serviceId: p.servicio,

            serviceName: p.servicio_detalle?.nombre || "Servicio Palenque",

            category: p.servicio_detalle?.categoria?.nombre || p.servicio_detalle?.categoria_nombre || p.servicio_detalle?.category || "Tours & Experiencias",

            status: p.estado,

            targetMembers: p.meta_personas,

            currentMembers: p.miembros_actuales,

            totalPrice: parseFloat(p.precio_total_servicio),

            pricePerMember: parseFloat(p.precio_persona),

            leader: {

              name: p.lider_nombre,

              avatar: "/avatars/default.png"

            },

            location: p.servicio_detalle?.ubicacion || "El Salvador",

            image: getProxyImage(p.servicio_detalle?.imagen_principal || p.servicio_detalle?.imagen_url || p.servicio_detalle?.imagen || DEFAULT_STORE_COVER),

            deadline: "24h restantes",

            createdAt: p.creado_el,

            members: [],

            payments: [],

            qrCodes: {}

          }));



          set({ pools: formatted, isLoading: false });

        } catch (error) {

          console.error("Error cargando Pools:", error);

          set({ isLoading: false });

        }

      },



      fetchMyBookings: async () => {
        const { accessToken } = get();
        const token = accessToken || (typeof window !== "undefined" && localStorage.getItem("app-storage") ? JSON.parse(localStorage.getItem("app-storage") as string)?.state?.accessToken : "");
        if (!token) return;

        try {
          const response = await fetchWithAuth(`${API_BASE}/catalog/my-bookings/`, {
            cache: 'no-store',
          });

          if (response.ok) {
            const data = await response.json();
            const paidCodes = new Set<string>();
            (get().inboxNotifications || []).forEach((n: InAppNotification) => {
              const title = (n.titulo || "").toLowerCase();
              if (title.includes("pago recibido") || title.includes("reserva pagada")) {
                const matches = (n.mensaje || "").match(/#([A-Za-z0-9_-]+)/g);
                matches?.forEach((m) => paidCodes.add(m.slice(1).toUpperCase()));
              }
            });

            const formattedBookings: Booking[] = data.map((b: any) => {
              const qr = String(b.qrCode || b.reserva_id || "");
              const isPaidFromNotif = qr && paidCodes.has(qr.toUpperCase());
              const resolvedStatus: Booking["status"] =
                b.status === "PAGADO" || b.estado_pago === "PAGADO" || isPaidFromNotif
                  ? "PAGADO"
                  : b.status === "CONFIRMADO"
                    ? "CONFIRMADO"
                    : "PENDIENTE";
              return {
              id: b.id,
              userId: get().currentUser?.id,
              userEmail: get().currentUser?.email,
              service: {
                id: b.service?.id || b.serviceId,
                name: b.service?.name || "Servicio Turístico",
                price: b.service?.price || 0,
                businessName: b.service?.businessName || "Comercio Aliado",
                image: b.service?.image || "",
                category: "General",
                description: "",
                rating: 5,
                reviewsCount: 0,
                images: b.service?.image ? [b.service.image] : [],
                features: [],
                location: "Palenque, El Salvador",
                lat: 0,
                lng: 0,
              } as unknown as Service,
              date: b.date || "Hoy",
              time: b.time || "10:00",
              guests: b.guests || 1,
              extras: b.extras || [],
              totalPrice: b.totalPrice || 0,
              status: resolvedStatus,
              qrCode: b.qrCode || b.reserva_id,
              };
            });

            set({ bookings: formattedBookings });
          }
        } catch (err) {
          console.error("Error fetching bookings:", err);
        }
      },

      fetchRecommendations: async () => {

        set({ isLoading: true });

        try {

          // AHORA LE PEGAMOS A LA RUTA NUEVA CON EL TOKEN DE AUTENTICACIÃ“N (PASE VIP)

         // Sacamos el token a la fuerza, directo de la bÃ³veda secreta de Zustand

          const token = get().accessToken || (typeof window !== "undefined" && localStorage.getItem("app-storage") ? JSON.parse(localStorage.getItem("app-storage") as string)?.state?.accessToken : "");

          const response = await fetch(`${API_BASE}/marketing/my-links/`, {

            headers: {

              'Content-Type': 'application/json',

              'Authorization': `Bearer ${token}`

            }

          });

          

          if (response.ok) {

            const data = await response.json();

            

            const formattedRecommendations = data.map((camp: any) => ({

              id: camp.slug_unico || camp.codigo_embajador || `rec-${Date.now()}`,

              name: camp.nombre || "Campaña",

              link: `${typeof window !== "undefined" ? window.location.origin : ""}/ref/${camp.slug_unico}`,

              type: camp.es_oferta_flash ? "oferta" : "descuento", 

              serviceId: camp.id_destino || 0,

              createdAt: camp.creado_el ? new Date(camp.creado_el) : new Date(),

              stats: {
                clicks: camp.clics ?? camp.vistas ?? 0,
                purchases: camp.ventas ?? 0,
                totalEarned: camp.ganancia ?? 0,
                paymentStatus: "PENDIENTE",
              },
              clics: camp.clics ?? camp.vistas ?? 0,
              vistas: camp.vistas ?? camp.clics ?? 0,
              ventas: camp.ventas ?? 0,
              ganancia: camp.ganancia ?? 0,

              tipo: camp.tipo,

              id_destino: camp.id_destino,

              nombre: camp.nombre,

              descuento: camp.descuento,

              cupon: camp.cupon,

              codigo_embajador: camp.codigo_embajador,

              slug: camp.slug_unico,

              tienda_nombre: camp.tienda_nombre,

              aliado_nombre: camp.aliado_nombre,

              es_mi_aliado: camp.es_mi_aliado,

              relacion_label: camp.relacion_label,

              precio_base: camp.precio_base,

              precio_promocional: camp.precio_promocional,

              cupos_disponibles: camp.cupos_disponibles,

              es_oferta_flash: camp.es_oferta_flash,

              tipo_campana: camp.tipo_campana,
              esta_expirado: camp.esta_expirado,
              estado_campana: camp.estado_campana,

              enlace_completo: camp.enlace_completo || `${typeof window !== "undefined" ? window.location.origin : ""}/ref/${camp.slug_unico}`,

            }));



            set({ recommendations: formattedRecommendations, isLoading: false });

          } else {

            set({ isLoading: false });

          }

        } catch (error) {

          console.error("Error trayendo las campaÃ±as del embajador:", error);

          set({ isLoading: false });

        }

      },

      fetchPlans: async () => {

        set({ isLoading: true });

        try {

          // Apuntamos a /auth/plans/ porque asÃ­ estÃ¡ en tu urls.py

          const response = await fetch(`${API_BASE}/auth/plans/`);

          if (response.ok) {

            const data = await response.json();

            set({ plans: data, isLoading: false });

          } else {

            set({ isLoading: false });

          }

        } catch (error) {

          console.error("Error cargando planes desde la API de Django:", error);

          set({ isLoading: false });

        }

      },



      generateAmbassadorLink: async (templateId: number) => {

        const state = get() as any;

        const token = state.currentUser?.access || state.currentUser?.token || state.accessToken;



        if (!token) return;



        try {

          const response = await fetch(`/api-proxy/marketing/generate-link/`, {

            method: 'POST',

            headers: {

              'Authorization': `Bearer ${token}`,

              'Content-Type': 'application/json'

            },

            body: JSON.stringify({ template_id: templateId })

          });



          if (response.ok) {

            const newLink = await response.json();

            

            // Actualizamos la recomendaciÃ³n especÃ­fica con el link real

            const currentRecs = get().recommendations;

            const updatedRecs = currentRecs.map(rec => 

              rec.id === String(templateId) 

                ? { ...rec, link: `${window.location.origin}/ref/${newLink.slug_unico}` }

                : rec

            );



            set({ recommendations: updatedRecs });

            return newLink.slug_unico;

          }

        } catch (error) {

          console.error("Error generando el link:", error);

        }

      },



      createPool: async (serviceId: number, targetMembers: number, dateStr: string, totalPrice: number) => {

        const { currentUser, accessToken } = get();

        set({ isLoading: true });



        const formatForDjango = (str: string) => {

          const months: { [key: string]: string } = {

            'Ene': '01', 'Feb': '02', 'Mar': '03', 'Abr': '04', 'May': '05', 'Jun': '06',

            'Jul': '07', 'Ago': '08', 'Sep': '09', 'Oct': '10', 'Nov': '11', 'Dic': '12'

          };

          const parts = str.split(' ');

          if (parts.length < 2) return "2026-03-15";

          return `2026-${months[parts[1]]}-${parts[0].padStart(2, '0')}`;

        };



        try {

          const response = await fetch(`${API_BASE}/pools/`, {

            method: 'POST',

            headers: { 

              'Content-Type': 'application/json',

              'Authorization': accessToken ? `Bearer ${accessToken}` : '' 

            },

            body: JSON.stringify({

              servicio: serviceId,

              meta_personas: targetMembers,

              fecha_servicio: formatForDjango(dateStr),

              lider: currentUser.id,

              precio_total_servicio: totalPrice,

              estado: "ABIERTO"

            }),

          });

          

          if (response.ok) {

            await get().fetchPools();

            set({ isLoading: false });

            get().fetchUserLikes();

            return true;

          }

          set({ isLoading: false });

          return false;

        } catch (error) {

          set({ isLoading: false });

          return false;

        }

      },



      fetchGuardians: async () => {

        const { accessToken } = get();

        if (!accessToken) {

          // Usamos console.warn en vez de error para no disparar el overlay de Next.js

          console.warn("No hay token en el store, no se pueden obtener guardianes");

          return;

        }

        try {

          const response = await fetch(`${API_BASE}/safeflow/guardians/`, {

            headers: { 'Authorization': `Bearer ${accessToken}` }

          });

          if (response.ok) {

            const data = await response.json();

            set({ guardians: data });

          }

        } catch (error) {

          console.error("Error fetching guardians:", error);

        }

      },



      addGuardian: async (name: string, phone: string, email: string) => {

        const { accessToken } = get();

        try {

          const response = await fetch(`${API_BASE}/safeflow/guardians/`, {

            method: 'POST',

            headers: { 

              'Content-Type': 'application/json',

              'Authorization': `Bearer ${accessToken}` 

            },

            body: JSON.stringify({ name: name, phone_number: phone, email: email })

          });

          if (response.ok) {

            await get().fetchGuardians(); 

            return true;

          }

          return false;

        } catch (error) {

          return false;

        }

      },



      toggleGuardianActive: async (guardianId: number, isActive: boolean) => {

        const { accessToken } = get();

        try {

          const response = await fetch(`${API_BASE}/safeflow/guardians/${guardianId}/`, {

            method: 'PATCH', // Usamos PATCH para actualizar solo un campo

            headers: { 

              'Content-Type': 'application/json',

              'Authorization': `Bearer ${accessToken}` 

            },

            body: JSON.stringify({ is_active: isActive })

          });

          if (response.ok) {

            await get().fetchGuardians();

            return true;

          }

          return false;

        } catch (error) {

          return false;

        }

      },



      updateGuardian: async (guardianId: number, name: string, phone: string, email: string) => {

        const { accessToken } = get();

        try {

          const response = await fetch(`${API_BASE}/safeflow/guardians/${guardianId}/`, {

            method: 'PUT',

            headers: { 

              'Content-Type': 'application/json',

              'Authorization': `Bearer ${accessToken}` 

            },

            body: JSON.stringify({ name: name, phone_number: phone, email: email })

          });

          if (response.ok) {

            await get().fetchGuardians();

            return true;

          }

          return false;

        } catch (error) {

          return false;

        }

      },



      deleteGuardian: async (guardianId: number) => {

        const { accessToken } = get();

        try {

          const response = await fetch(`${API_BASE}/safeflow/guardians/${guardianId}/`, {

            method: 'DELETE',

            headers: { 

              'Authorization': `Bearer ${accessToken}` 

            }

          });

          if (response.ok) {

            await get().fetchGuardians();

            return true;

          }

          return false;

        } catch (error) {

          return false;

        }

      },



      scanQRCode: async (token: string) => {

        const { accessToken } = get();

        try {

          const response = await fetch(`${API_BASE}/safeflow/trips/scan_qr/`, {

            method: 'POST',

            headers: { 

              'Content-Type': 'application/json',

              'Authorization': `Bearer ${accessToken}` 

            },

            body: JSON.stringify({ token })

          });

          return await response.json();

        } catch (error) {

          console.error("Error al escanear QR:", error);

          return null;

        }

      },



      scanCheckpoint: async (tripId: number, stopId: string, lat: number, lng: number) => {

        const { accessToken } = get();

        try {

          const response = await fetch(`${API_BASE}/safeflow/trips/${tripId}/scan_checkpoint/`, {

            method: 'POST',

            headers: { 

              'Content-Type': 'application/json',

              'Authorization': `Bearer ${accessToken}` 

            },

            body: JSON.stringify({ 

              stop_id: stopId,

              lat: lat,

              lng: lng

            })

          });

          return await response.json();

        } catch (error) {

          console.error("Error al escanear:", error);

          return null;

        }

      },



      // --- USER ROUTES & ON-DEMAND TRIPS IMPLEMENTATION ---

      fetchMyUserRoutes: async () => {

        try {

          const response = await fetchWithAuth(`${API_BASE}/transport/routes/mis-rutas/`);

          if (response.ok) {

            const data = await response.json();

            set({ myUserRoutes: Array.isArray(data) ? data : [] });

          }

        } catch (e) {

          console.error("Error fetching my routes:", e);

        }

      },



      createUserRoute: async (payload) => {

        try {

          const response = await fetchWithAuth(`${API_BASE}/transport/routes/crear-ruta-usuario/`, {

            method: 'POST',

            headers: { 'Content-Type': 'application/json' },

            body: JSON.stringify(payload)

          });

          if (response.ok) {

            const data = await response.json();

            set((state) => ({ myUserRoutes: [data, ...state.myUserRoutes] }));

            return { success: true, data };

          }

          const err = await response.json().catch(() => ({}));

          return { success: false, error: err.error || "No se pudo crear la ruta" };

        } catch (e: any) {

          return { success: false, error: e.message || "Error de conexión" };

        }

      },



      deleteUserRoute: async (routeId: number) => {

        try {

          const response = await fetchWithAuth(`${API_BASE}/transport/routes/${routeId}/eliminar-ruta/`, {

            method: 'DELETE'

          });

          if (response.ok) {

            set((state) => ({

              myUserRoutes: state.myUserRoutes.filter((r) => r.id !== routeId)

            }));

            return true;

          }

          return false;

        } catch (e) {

          console.error("Error deleting route:", e);

          return false;

        }

      },



      fetchRequestedTrips: async () => {
        if (get().currentUser?.tipo !== 'CHOFER') {
          set({ requestedTrips: [] });
          return;
        }
        try {

          const response = await fetchWithAuth(`${API_BASE}/transport/routes/viajes-solicitados/`);

          if (response.ok) {

            const data = await response.json();

            set({ requestedTrips: Array.isArray(data) ? data : [] });

          } else {
            set({ requestedTrips: [] });
          }

        } catch (e) {

          console.error("Error fetching requested trips:", e);

        }

      },



      acceptTrip: async (routeId: number) => {

        try {

          const response = await fetchWithAuth(`${API_BASE}/transport/routes/${routeId}/aceptar-viaje/`, {

            method: 'POST'

          });

          if (response.ok) {

            const data = await response.json();

            set((state) => ({

              requestedTrips: state.requestedTrips.filter((r) => r.id !== routeId)

            }));

            return { success: true, data };

          }

          const err = await response.json().catch(() => ({}));

          return { success: false, error: err.error || "No se pudo aceptar el viaje" };

        } catch (e: any) {

          return { success: false, error: e.message || "Error al aceptar el viaje" };

        }

      },



      startTrip: async (routeId: number) => {

        try {

          const response = await fetchWithAuth(`${API_BASE}/transport/routes/${routeId}/iniciar-viaje/`, {

            method: 'POST'

          });

          if (response.ok) {

            const data = await response.json();

            return { success: true, data };

          }

          const err = await response.json().catch(() => ({}));

          return { success: false, error: err.error || "No se pudo iniciar el viaje" };

        } catch (e: any) {

          return { success: false, error: e.message || "Error al iniciar el viaje" };

        }

      },



      finishTrip: async (routeId: number) => {

        try {

          const response = await fetchWithAuth(`${API_BASE}/transport/routes/${routeId}/finalizar-viaje/`, {

            method: 'POST'

          });

          if (response.ok) {

            const data = await response.json();

            return { success: true, data };

          }

          const err = await response.json().catch(() => ({}));

          return { success: false, error: err.error || "No se pudo finalizar el viaje" };

        } catch (e: any) {

          return { success: false, error: e.message || "Error al finalizar el viaje" };

        }

      },



      rateTrip: async (routeId: number, calificacion: number, comentario?: string) => {

        try {

          const response = await fetchWithAuth(`${API_BASE}/transport/routes/${routeId}/calificar-viaje/`, {

            method: 'POST',

            headers: { 'Content-Type': 'application/json' },

            body: JSON.stringify({ calificacion, comentario: comentario || "" })

          });

          if (response.ok) {

            const data = await response.json();

            set((state) => ({

              myUserRoutes: state.myUserRoutes.map((r) => r.id === routeId ? { ...r, calificacion, comentario_calificacion: comentario } : r)

            }));

            return { success: true, data };

          }

          const err = await response.json().catch(() => ({}));

          return { success: false, error: err.error || "No se pudo registrar la calificación" };

        } catch (e: any) {

          return { success: false, error: e.message || "Error al calificar el viaje" };

        }

      },

      

      contraofertarTrip: async (routeId: number, precio: number) => {

        try {

          const response = await fetchWithAuth(`${API_BASE}/transport/routes/${routeId}/contraofertar-viaje/`, {

            method: 'POST',

            headers: { 'Content-Type': 'application/json' },

            body: JSON.stringify({ precio })

          });

          if (response.ok) {

            const data = await response.json();

            set((state) => ({

              requestedTrips: state.requestedTrips.map((r) => r.id === routeId ? data : r),

              myUserRoutes: state.myUserRoutes.map((r) => r.id === routeId ? data : r)

            }));

            return { success: true, data };

          }

          const err = await response.json().catch(() => ({}));

          return { success: false, error: err.error || "No se pudo enviar la contraoferta" };

        } catch (e: any) {

          return { success: false, error: e.message || "Error al enviar la contraoferta" };

        }

      },



      aceptarContraoferta: async (routeId: number) => {

        try {

          const response = await fetchWithAuth(`${API_BASE}/transport/routes/${routeId}/aceptar-contraoferta/`, {

            method: 'POST',

            headers: { 'Content-Type': 'application/json' },

          });

          if (response.ok) {

            const data = await response.json();

            set((state) => ({

              myUserRoutes: state.myUserRoutes.map((r) => r.id === routeId ? data : r)

            }));

            return { success: true, data };

          }

          const err = await response.json().catch(() => ({}));

          return { success: false, error: err.error || "No se pudo aceptar la contraoferta" };

        } catch (e: any) {

          return { success: false, error: e.message || "Error al aceptar la contraoferta" };

        }

      },



      rechazarContraoferta: async (routeId: number) => {

        try {

          const response = await fetchWithAuth(`${API_BASE}/transport/routes/${routeId}/rechazar-contraoferta/`, {

            method: 'POST',

            headers: { 'Content-Type': 'application/json' },

          });

          if (response.ok) {

            const data = await response.json();

            set((state) => ({

              myUserRoutes: state.myUserRoutes.map((r) => r.id === routeId ? data : r)

            }));

            return { success: true, data };

          }

          const err = await response.json().catch(() => ({}));

          return { success: false, error: err.error || "No se pudo rechazar la contraoferta" };

        } catch (e: any) {

          return { success: false, error: e.message || "Error al rechazar la contraoferta" };

        }

      },



      fetchHomeSlides: async () => {

        try {

          const response = await fetch(`${API_BASE}/accounts/home-banner-slides/`);

          if (response.ok) {

            const data = await response.json();

            if (Array.isArray(data) && data.length > 0) {

              set({ homeSlides: data });

            }

          }

        } catch (e) {

          console.warn("Error fetching home slides:", e);

        }

      },

    }),

    {

      name: "app-storage",

      version: 3,

      migrate: (persistedState: any, version: number) => {

        if (version < 3) {

          // v3: Eliminar TODOS los datos falsos hardcodeados

          // Solo datos reales del API deben existir

          return {

            ...persistedState,

            services: [],

            businesses: [],

            userFavorites: [],

          }

        }

        return persistedState as AppState

      },

    }

  )

);

