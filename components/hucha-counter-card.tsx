"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ChevronRight, Sprout } from "lucide-react"
import { API_BASE } from "@/lib/store"
import { cn } from "@/lib/utils"

export interface HuchaMilestone {
  id: number
  fecha: string | null
  titulo: string
  descripcion: string
  monto_invertido: number
  imagen_url: string
  documento_url: string
}

export interface HuchaProjectData {
  id: number
  codigo: string
  titulo: string
  subtitulo: string
  imagen_portada_url: string
  objetivo_monto: number
  recaudado_total: number
  porcentaje_alcanzado: number
  aporte_automatico_activo: boolean
  porcentaje_aporte: number
  es_borrador: boolean
  total_invertido: number
  secciones: {
    que_es: string
    cooperativa_productores: string
    presupuesto_resumen: string
    calendario: string
    contrato_url: string
    produccion_reparto: string
    monedas_y_trueque: string
    taller_palenque: string
    vision_futuro: string
    nota_transparencia: string
  }
  avances: HuchaMilestone[]
}

const FALLBACK_PROJECT: HuchaProjectData = {
  id: 0,
  codigo: "Proyecto 001",
  titulo: "Plantación de bambú en Guaymango",
  subtitulo: "Ahuachapán · Fase 1 de preparación comunitaria",
  imagen_portada_url: "",
  objetivo_monto: 10000,
  recaudado_total: 1000,
  porcentaje_alcanzado: 10,
  aporte_automatico_activo: false,
  porcentaje_aporte: 0,
  es_borrador: true,
  total_invertido: 0,
  secciones: {
    que_es:
      "La Hucha Palenque es el fondo comunitario de PalenqueGo orientado a impulsar proyectos regenerativos y productivos vinculados al territorio.",
    cooperativa_productores:
      "Trabajo articulado con productores locales y cooperativa aliada en Guaymango para el establecimiento y manejo sostenible de bambú.",
    presupuesto_resumen:
      "Los fondos recaudados se destinan a plántulas, preparación de terreno, asistencia técnica y documentación abierta del proyecto.",
    calendario:
      "Etapa 1: Acuerdo y firma de contrato · Etapa 2: Preparación y siembra · Etapa 3: Seguimiento público de avances.",
    contrato_url: "",
    produccion_reparto:
      "Esquema de reparto del bambú entre el productor y la Hucha según las condiciones acordadas en el contrato definitivo.",
    monedas_y_trueque:
      "Fase 2 (próximamente): sistema de Monedas Palenque, intercambios comunitarios y canje por bambú.",
    taller_palenque:
      "Uso libre del material según las condiciones acordadas, con opción de contratar al Taller Palenque.",
    vision_futuro:
      "Cultivo, tratamiento, transformación, prefabricación y comercialización del bambú.",
    nota_transparencia:
      "Importes ficticios orientativos de Fase 1. El monedero, el canje y el Trueque Palenque permanecen desactivados en esta etapa.",
  },
  avances: [],
}

export function formatCurrencyDot(amount: number): string {
  const rounded = Math.round(Number(amount) || 0)
  return "$" + rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")
}

export function useActiveHuchaProject() {
  const [project, setProject] = useState<HuchaProjectData>(FALLBACK_PROJECT)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    let active = true
    fetch(`${API_BASE}/hucha/active/`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return
        if (data.active && data.project) {
          setProject(data.project)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoaded(true)
      })
    return () => {
      active = false
    }
  }, [])

  return { project, isLoaded }
}

export function HuchaCounterCard({
  className,
  hideCta = false,
  projectOverride,
}: {
  className?: string
  hideCta?: boolean
  projectOverride?: HuchaProjectData
}) {
  const { project: fetchedProject } = useActiveHuchaProject()
  const project = projectOverride || fetchedProject
  const pct = Math.max(0, Math.min(100, Number(project.porcentaje_alcanzado) || 0))

  return (
    <div
      className={cn(
        "rounded-3xl bg-[#eaf0e2] dark:bg-[#162921] border border-[#aeb6a1]/70 dark:border-[#105238]/60 p-4 sm:p-5 shadow-xs transition-all",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-xl bg-[#105238] text-[#8ee01a] flex items-center justify-center shrink-0">
            <Sprout className="w-4 h-4" />
          </span>
          <p className="text-xs sm:text-sm font-extrabold text-[#105238] dark:text-[#eaf0e2] leading-snug truncate">
            {project.codigo} · {project.titulo}
          </p>
        </div>
        {project.es_borrador && (
          <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/80 dark:bg-black/25 text-[#105238] dark:text-[#8ee01a] border border-[#aeb6a1]/60">
            Fase 1
          </span>
        )}
      </div>

      <div className="flex items-baseline justify-between gap-3 mb-2">
        <span className="text-2xl sm:text-[28px] font-black tracking-tight text-[#105238] dark:text-[#8ee01a]">
          {formatCurrencyDot(project.recaudado_total)}
        </span>
        <span className="text-xs sm:text-sm font-semibold text-[#105238]/75 dark:text-[#eaf0e2]/80">
          Objetivo: {formatCurrencyDot(project.objetivo_monto)}
        </span>
      </div>

      <div className="w-full h-3 rounded-full bg-[#aeb6a1]/45 dark:bg-black/30 overflow-hidden mb-2.5">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#105238] to-[#91c44a] transition-all duration-700"
          style={{ width: `${Math.max(pct, 3)}%` }}
        />
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[#105238]/80 dark:text-[#eaf0e2]/80">
          {pct} % alcanzado
        </span>

        {!hideCta && (
          <Link
            href="/hucha-palenque"
            className="inline-flex items-center gap-1 font-extrabold text-[#105238] dark:text-[#8ee01a] hover:underline"
          >
            <span>Conoce la Hucha Palenque</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        )}
      </div>
    </div>
  )
}
