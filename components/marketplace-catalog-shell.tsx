"use client"

import React, { useState } from "react"
import {
  Search,
  MapPin,
  X,
  SlidersHorizontal,
  ChevronRight,
  Check,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { HeaderWithMenu } from "@/components/header-with-menu"

export interface MarketplaceQuickLink {
  id: string
  label: string
  sublabel?: string
  icon: React.ComponentType<{ className?: string }>
  active?: boolean
  badge?: string | number
  onClick: () => void
}

export interface MarketplaceCategoryOption {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  count?: number
}

export interface MarketplaceCtaBanner {
  label: string
  sublabel?: string
  icon: React.ComponentType<{ className?: string }>
  onClick: () => void
}

interface MarketplaceCatalogShellProps {
  /** Título principal del catálogo, ej. "Comercios" o "Productos" */
  title: string
  /** Subtítulo opcional en el panel izquierdo */
  subtitle?: string
  /** Placeholder del buscador */
  searchPlaceholder: string
  searchQuery: string
  onSearchChange: (value: string) => void
  /** Accesos rápidos / modos (ej. Explorar todo, Socios B2B, Embajador, Vacantes Chofer) */
  quickLinks?: MarketplaceQuickLink[]
  /** Botón destacado en el panel lateral (ej. Mapa en vivo o Publicar producto) */
  ctaAction?: MarketplaceCtaBanner
  /** Filtro de ubicaciones */
  locations?: string[]
  selectedLocation?: string
  onSelectLocation?: (location: string) => void
  /** Lista vertical de categorías estilo Facebook Marketplace */
  categories: MarketplaceCategoryOption[]
  selectedCategory: string
  onSelectCategory: (categoryId: string) => void
  /** Controles adicionales en el panel izquierdo (calificación mínima, rango de precio, etc.) */
  extraSidebarFilters?: React.ReactNode
  /** Banner superior contextual sobre la grilla (ej. Modo B2B / Modo Chofer) */
  topBanner?: React.ReactNode
  /** Encabezado sobre la grilla (ej. "Sugerencias de hoy" / "Comercios destacados") */
  sectionTitle: string
  /** Cantidad total de resultados mostrados */
  totalCount: number
  /** Selector de ordenamiento u opciones a la derecha del título de sección */
  rightHeaderControl?: React.ReactNode
  /** Limpiar todos los filtros activos */
  hasActiveFilters?: boolean
  onResetFilters?: () => void
  /** Navegación global para cabecera móvil */
  onNavigate?: (tab: string) => void
  /** Tarjetas del catálogo */
  children: React.ReactNode
}

/**
 * Layout reutilizable estilo Facebook Marketplace adaptado a PalenqueGo:
 * - En escritorio (`lg+`): Panel lateral izquierdo fijo/sticky colocado inmediatamente
 *   a la derecha del menú lateral de navegación de PalenqueGo (sin estorbarlo),
 *   y lienzo amplio a la derecha con grilla responsiva de tarjetas.
 * - En móvil (`< lg`): Cabecera PalenqueGo, buscador redondeado, chips rápidos
 *   y drawer deslizable para filtros detallados.
 * - Diseñado para usarse hoy en `Comercios` y replicarse directamente en `Productos`.
 */
export function MarketplaceCatalogShell({
  title,
  subtitle,
  searchPlaceholder,
  searchQuery,
  onSearchChange,
  quickLinks = [],
  ctaAction,
  locations = [],
  selectedLocation = "all",
  onSelectLocation,
  categories,
  selectedCategory,
  onSelectCategory,
  extraSidebarFilters,
  topBanner,
  sectionTitle,
  totalCount,
  rightHeaderControl,
  hasActiveFilters = false,
  onResetFilters,
  onNavigate,
  children,
}: MarketplaceCatalogShellProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [showLocationPicker, setShowLocationPicker] = useState(false)

  const CtaIcon = ctaAction?.icon

  const renderFilterSections = (isMobileDrawer = false) => (
    <div className="space-y-5">
      {/* Accesos rápidos / Modos */}
      {quickLinks.length > 0 && (
        <div className="space-y-1">
          {quickLinks.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  item.onClick()
                  if (isMobileDrawer) setMobileFiltersOpen(false)
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-left transition-all cursor-pointer group",
                  item.active
                    ? "bg-[#eaf0e2] dark:bg-[#105238]/35 text-[#105238] dark:text-[#eaf0e2]"
                    : "hover:bg-[#f0f2f5] dark:hover:bg-muted/60 text-slate-800 dark:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors",
                    item.active
                      ? "bg-[#105238] text-[#8ee01a] shadow-2xs"
                      : "bg-[#e4e6eb] dark:bg-muted text-slate-700 dark:text-foreground group-hover:bg-slate-300/70",
                  )}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-bold leading-snug truncate">{item.label}</p>
                  {item.sublabel && (
                    <p className="text-[11px] text-slate-500 dark:text-muted-foreground truncate">
                      {item.sublabel}
                    </p>
                  )}
                </div>
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "text-[10px] font-black px-2 py-0.5 rounded-full shrink-0",
                      item.active
                        ? "bg-[#105238] text-[#8ee01a]"
                        : "bg-slate-200/80 dark:bg-muted text-slate-700 dark:text-foreground",
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}

      {/* Botón CTA destacado estilo "+ Crear publicación" / Acción clave */}
      {ctaAction && CtaIcon && (
        <button
          type="button"
          onClick={() => {
            ctaAction.onClick()
            if (isMobileDrawer) setMobileFiltersOpen(false)
          }}
          className="w-full py-2.5 px-3.5 rounded-xl bg-[#eaf0e2] hover:bg-[#dfe9d3] dark:bg-[#105238]/30 dark:hover:bg-[#105238]/45 border border-[#91c44a]/40 text-[#105238] dark:text-[#8ee01a] font-extrabold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-2xs"
        >
          <CtaIcon className="w-4 h-4 shrink-0" />
          <span className="truncate">{ctaAction.label}</span>
        </button>
      )}

      {/* Separador y Ubicación */}
      {locations.length > 0 && onSelectLocation && (
        <div className="pt-3 border-t border-slate-200/80 dark:border-border space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[15px] font-extrabold text-slate-900 dark:text-foreground">
              Ubicación
            </h3>
            {selectedLocation !== "all" && (
              <button
                type="button"
                onClick={() => onSelectLocation("all")}
                className="text-[11px] font-bold text-[#105238] dark:text-[#8ee01a] hover:underline cursor-pointer"
              >
                Todas
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowLocationPicker((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#f0f2f5] hover:bg-[#e4e6eb] dark:bg-muted/60 text-left transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0 text-xs font-bold text-[#105238] dark:text-[#8ee01a]">
              <MapPin className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {selectedLocation === "all"
                  ? "Todas las ubicaciones"
                  : selectedLocation}
              </span>
            </span>
            <ChevronRight
              className={cn(
                "w-4 h-4 text-slate-500 transition-transform shrink-0",
                showLocationPicker && "rotate-90",
              )}
            />
          </button>

          {showLocationPicker && (
            <div className="max-h-44 overflow-y-auto space-y-1 pr-1 pt-1 custom-scrollbar">
              <button
                type="button"
                onClick={() => {
                  onSelectLocation("all")
                  setShowLocationPicker(false)
                }}
                className={cn(
                  "w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors",
                  selectedLocation === "all"
                    ? "bg-[#eaf0e2] text-[#105238] font-bold"
                    : "hover:bg-[#f0f2f5] text-slate-700 dark:text-foreground",
                )}
              >
                <span>Todas las ubicaciones</span>
                {selectedLocation === "all" && <Check className="w-3.5 h-3.5 text-[#105238]" />}
              </button>
              {locations.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => {
                    onSelectLocation(loc)
                    setShowLocationPicker(false)
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors",
                    selectedLocation === loc
                      ? "bg-[#eaf0e2] text-[#105238] font-bold"
                      : "hover:bg-[#f0f2f5] text-slate-700 dark:text-foreground",
                  )}
                >
                  <span className="truncate">{loc}</span>
                  {selectedLocation === loc && <Check className="w-3.5 h-3.5 text-[#105238]" />}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Filtros adicionales (calificación, precio, etc.) */}
      {extraSidebarFilters && (
        <div className="pt-3 border-t border-slate-200/80 dark:border-border">
          {extraSidebarFilters}
        </div>
      )}

      {/* Categorías estilo Facebook Marketplace */}
      <div className="pt-3 border-t border-slate-200/80 dark:border-border space-y-1.5">
        <div className="flex items-center justify-between px-1 mb-1">
          <h3 className="text-[15px] font-extrabold text-slate-900 dark:text-foreground">
            Categorías
          </h3>
          {hasActiveFilters && onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-[11px] font-bold text-[#105238] dark:text-[#8ee01a] hover:underline cursor-pointer"
            >
              Limpiar
            </button>
          )}
        </div>

        <div className="space-y-0.5">
          {categories.map((cat) => {
            const Icon = cat.icon
            const isActive = selectedCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  onSelectCategory(cat.id)
                  if (isMobileDrawer) setMobileFiltersOpen(false)
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-left transition-all cursor-pointer group",
                  isActive
                    ? "bg-[#eaf0e2] dark:bg-[#105238]/35 text-[#105238] dark:text-[#eaf0e2]"
                    : "hover:bg-[#f0f2f5] dark:hover:bg-muted/60 text-slate-800 dark:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors",
                    isActive
                      ? "bg-[#105238] text-[#8ee01a] shadow-2xs"
                      : "bg-[#e4e6eb] dark:bg-muted text-slate-700 dark:text-foreground group-hover:bg-slate-300/70",
                  )}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-[13.5px] font-semibold flex-1 truncate">
                  {cat.label}
                </span>
                {typeof cat.count === "number" && (
                  <span
                    className={cn(
                      "text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0",
                      isActive
                        ? "bg-[#105238]/15 text-[#105238] dark:text-[#8ee01a]"
                        : "text-slate-400",
                    )}
                  >
                    {cat.count}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f5f6f8] dark:bg-background w-full">
      {/* Cabecera superior solo en móvil / tablet (< lg) */}
      <div className="lg:hidden">
        <HeaderWithMenu title={title} subtitle={subtitle} onNavigate={onNavigate} />

        {/* Barra de búsqueda y chips rápidos en móvil */}
        <div className="bg-white dark:bg-card border-b border-slate-200/80 dark:border-border px-4 py-3 space-y-2.5 sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full h-10 pl-10 pr-9 rounded-full bg-[#f0f2f5] dark:bg-muted/70 text-sm text-slate-900 dark:text-foreground placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#105238]/35 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-300/80 hover:bg-slate-400/80 text-slate-700 flex items-center justify-center cursor-pointer"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className={cn(
                "h-10 px-3.5 rounded-full flex items-center gap-1.5 text-xs font-extrabold border transition-colors shrink-0 cursor-pointer",
                hasActiveFilters
                  ? "bg-[#105238] text-[#8ee01a] border-[#105238]"
                  : "bg-[#f0f2f5] dark:bg-muted text-slate-700 dark:text-foreground border-transparent",
              )}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filtros</span>
            </button>
          </div>

          {/* Carrusel horizontal de categorías en móvil */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
            {categories.map((cat) => {
              const Icon = cat.icon
              const isActive = selectedCategory === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer",
                    isActive
                      ? "bg-[#105238] text-[#8ee01a] shadow-2xs"
                      : "bg-[#f0f2f5] dark:bg-muted text-slate-700 dark:text-foreground hover:bg-slate-200/80",
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* PANEL LATERAL IZQUIERDO DE ESCRITORIO (Al costado derecho del menú de iconos de PalenqueGo, sin estorbarlo) */}
      <aside className="hidden lg:flex lg:flex-col w-[300px] xl:w-[320px] shrink-0 bg-white dark:bg-card border-r border-slate-200/85 dark:border-border lg:sticky lg:top-0 lg:h-screen lg:self-start">
        {/* Encabezado y Buscador redondeado estilo Facebook Marketplace */}
        <div className="p-4 pb-3 border-b border-slate-100 dark:border-border space-y-3 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-[22px] font-black tracking-tight text-slate-900 dark:text-foreground leading-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-slate-500 dark:text-muted-foreground mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
            {hasActiveFilters && onResetFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#eaf0e2] text-[#105238] hover:bg-[#dce6cf] transition-colors cursor-pointer"
              >
                Restablecer
              </button>
            )}
          </div>

          {/* Buscador redondo limpio */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full h-10 pl-10 pr-9 rounded-full bg-[#f0f2f5] hover:bg-[#e8eaed] focus:bg-white dark:bg-muted/70 text-sm text-slate-900 dark:text-foreground placeholder:text-slate-500 border border-transparent focus:border-[#105238]/40 focus:outline-none focus:ring-2 focus:ring-[#105238]/15 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-300 hover:bg-slate-400 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Cuerpo desplazable del filtro lateral */}
        <div className="flex-1 overflow-y-auto p-3.5 custom-scrollbar">
          {renderFilterSections(false)}
        </div>
      </aside>

      {/* LIENZO PRINCIPAL DE TARJETAS A LA DERECHA */}
      <div className="flex-1 min-w-0 px-4 py-4 sm:px-6 sm:py-5 lg:px-7 lg:py-6 pb-24 lg:pb-10 space-y-5">
        {topBanner}

        {/* Barra de título de sección + contador + controles */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-foreground tracking-tight">
              {sectionTitle}
            </h2>
            <span className="text-xs font-bold text-slate-500 dark:text-muted-foreground">
              ({totalCount})
            </span>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {selectedLocation && selectedLocation !== "all" && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#105238] bg-[#eaf0e2] px-3 py-1 rounded-full">
                <MapPin className="w-3.5 h-3.5" />
                {selectedLocation}
              </span>
            )}
            {rightHeaderControl}
          </div>
        </div>

        {children}
      </div>

      {/* Drawer móvil de filtros completos */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-xs bg-white dark:bg-card h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
            <div className="px-4 py-3.5 border-b border-slate-200 dark:border-border flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900 dark:text-foreground">
                Filtrar {title}
              </h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-muted flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              {renderFilterSections(true)}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
