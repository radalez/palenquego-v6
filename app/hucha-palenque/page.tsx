"use client"

import Link from "next/link"
import {
  ArrowLeft,
  Calendar,
  Coins,
  FileText,
  Hammer,
  Leaf,
  ShieldCheck,
  Sprout,
  Users,
  Wallet,
} from "lucide-react"
import {
  HuchaCounterCard,
  formatCurrencyDot,
  useActiveHuchaProject,
} from "@/components/hucha-counter-card"

const VISION_STEPS = [
  "Cultivo",
  "Tratamiento",
  "Transformación",
  "Prefabricación",
  "Comercialización",
]

export default function HuchaPalenquePage() {
  const { project } = useActiveHuchaProject()
  const s = project.secciones

  return (
    <div className="min-h-screen bg-[#f5f8f2] dark:bg-[#0f1714] text-[#105238] dark:text-[#eaf0e2]">
      {/* Barra superior */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#13201b]/90 backdrop-blur-md border-b border-[#aeb6a1]/40">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#105238] dark:text-[#eaf0e2] hover:opacity-80"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a PalenqueGo</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eaf0e2] dark:bg-[#105238]/50 border border-[#aeb6a1]/60 text-[11px] font-extrabold text-[#105238] dark:text-[#8ee01a]">
            <Sprout className="w-3.5 h-3.5" />
            Hucha Palenque · Fase 1
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 sm:py-8 space-y-6">
        {/* Hero + Contador en vivo */}
        <section className="rounded-3xl bg-white dark:bg-[#15241e] border border-[#aeb6a1]/50 p-5 sm:p-7 shadow-xs space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#105238]/70 dark:text-[#8ee01a]">
              PalenqueGo · Impacto &amp; Territorio
            </p>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#105238] dark:text-white">
              Hucha Palenque
            </h1>
            {project.subtitulo && (
              <p className="text-sm text-[#4b5d54] dark:text-[#eaf0e2]/75 font-medium">
                {project.subtitulo}
              </p>
            )}
          </div>

          {project.imagen_portada_url && (
            <div className="rounded-2xl overflow-hidden border border-[#aeb6a1]/40 max-h-72">
              <img
                src={project.imagen_portada_url}
                alt={project.titulo}
                className="w-full h-64 object-cover"
              />
            </div>
          )}

          <HuchaCounterCard projectOverride={project} hideCta />

          {project.es_borrador && s.nota_transparencia && (
            <div className="rounded-2xl bg-[#eaf0e2]/70 dark:bg-[#105238]/25 border border-[#aeb6a1]/60 px-4 py-3 text-xs text-[#3b4f45] dark:text-[#eaf0e2]/80">
              <strong>Nota de Fase 1:</strong> {s.nota_transparencia}
            </div>
          )}
        </section>

        {/* A. ¿Qué es la Hucha Palenque? */}
        <section className="rounded-3xl bg-white dark:bg-[#15241e] border border-[#aeb6a1]/50 p-5 sm:p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#eaf0e2] text-[#105238] flex items-center justify-center font-black text-sm">
              A
            </span>
            <h2 className="text-lg font-extrabold">¿Qué es la Hucha Palenque?</h2>
          </div>
          <p className="text-sm leading-relaxed text-[#3b4f45] dark:text-[#eaf0e2]/85 whitespace-pre-line">
            {s.que_es}
          </p>
        </section>

        {/* B. ¿A qué destinamos el dinero? */}
        <section className="rounded-3xl bg-white dark:bg-[#15241e] border border-[#aeb6a1]/50 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#eaf0e2] text-[#105238] flex items-center justify-center font-black text-sm">
              B
            </span>
            <h2 className="text-lg font-extrabold">¿A qué destinamos el dinero?</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="rounded-2xl bg-[#f8faf5] dark:bg-black/20 border border-[#aeb6a1]/40 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#105238] dark:text-[#8ee01a]">
                <Users className="w-4 h-4" />
                <span>Cooperativa y productores</span>
              </div>
              <p className="text-xs leading-relaxed text-[#3b4f45] dark:text-[#eaf0e2]/80">
                {s.cooperativa_productores}
              </p>
            </div>

            <div className="rounded-2xl bg-[#f8faf5] dark:bg-black/20 border border-[#aeb6a1]/40 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#105238] dark:text-[#8ee01a]">
                <Wallet className="w-4 h-4" />
                <span>Presupuesto</span>
              </div>
              <p className="text-xs leading-relaxed text-[#3b4f45] dark:text-[#eaf0e2]/80">
                {s.presupuesto_resumen}
              </p>
            </div>

            <div className="rounded-2xl bg-[#f8faf5] dark:bg-black/20 border border-[#aeb6a1]/40 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#105238] dark:text-[#8ee01a]">
                <Calendar className="w-4 h-4" />
                <span>Calendario</span>
              </div>
              <p className="text-xs leading-relaxed text-[#3b4f45] dark:text-[#eaf0e2]/80">
                {s.calendario}
              </p>
            </div>
          </div>

          <div className="pt-1 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#eaf0e2]/65 dark:bg-[#105238]/25 border border-[#aeb6a1]/50 px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-bold">
              <FileText className="w-4 h-4 text-[#105238] dark:text-[#8ee01a]" />
              <span>Contrato definitivo del proyecto</span>
            </div>
            {s.contrato_url ? (
              <a
                href={s.contrato_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-[#105238] text-white text-xs font-bold hover:bg-[#0c3e2b]"
              >
                Ver / Descargar contrato
              </a>
            ) : (
              <span className="px-3 py-1 rounded-full bg-white dark:bg-black/25 border border-[#aeb6a1]/60 text-[11px] font-bold text-[#4b5d54] dark:text-[#eaf0e2]/75">
                Disponible al completar la firma definitiva
              </span>
            )}
          </div>
        </section>

        {/* C. ¿Qué hacemos con la producción? */}
        <section className="rounded-3xl bg-white dark:bg-[#15241e] border border-[#aeb6a1]/50 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#eaf0e2] text-[#105238] flex items-center justify-center font-black text-sm">
              C
            </span>
            <h2 className="text-lg font-extrabold">¿Qué hacemos con la producción?</h2>
          </div>

          <p className="text-sm leading-relaxed text-[#3b4f45] dark:text-[#eaf0e2]/85">
            {s.produccion_reparto}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-[#eaf0e2]/55 dark:bg-[#105238]/25 border border-[#aeb6a1]/50 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#105238] dark:text-[#8ee01a]">
                  <Coins className="w-4 h-4" />
                  Monedas Palenque y Trueque
                </span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white dark:bg-black/30 border border-[#aeb6a1]/60">
                  Fase 2 · En preparación
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#3b4f45] dark:text-[#eaf0e2]/80">
                {s.monedas_y_trueque}
              </p>
            </div>

            <div className="rounded-2xl bg-[#f8faf5] dark:bg-black/20 border border-[#aeb6a1]/40 p-4 space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#105238] dark:text-[#8ee01a]">
                <Hammer className="w-4 h-4" />
                Taller Palenque
              </span>
              <p className="text-xs leading-relaxed text-[#3b4f45] dark:text-[#eaf0e2]/80">
                {s.taller_palenque}
              </p>
            </div>
          </div>
        </section>

        {/* D. Seguimiento y transparencia */}
        <section className="rounded-3xl bg-white dark:bg-[#15241e] border border-[#aeb6a1]/50 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#eaf0e2] text-[#105238] flex items-center justify-center font-black text-sm">
                D
              </span>
              <h2 className="text-lg font-extrabold">Seguimiento y transparencia</h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#105238] dark:text-[#8ee01a]">
              <ShieldCheck className="w-4 h-4" />
              Invertido reportado: {formatCurrencyDot(project.total_invertido)}
            </span>
          </div>

          {project.avances.length === 0 ? (
            <p className="text-xs text-[#4b5d54] dark:text-[#eaf0e2]/75">
              Los hitos fotográficos, comprobantes y avances financieros se publicarán aquí conforme inicien las etapas del proyecto.
            </p>
          ) : (
            <div className="space-y-3">
              {project.avances.map((av) => (
                <div
                  key={av.id}
                  className="rounded-2xl bg-[#f8faf5] dark:bg-black/20 border border-[#aeb6a1]/40 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold">{av.titulo}</span>
                    <div className="flex items-center gap-2 text-[11px] font-bold text-[#4b5d54] dark:text-[#eaf0e2]/70">
                      {av.fecha && <span>{av.fecha}</span>}
                      {av.monto_invertido > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-[#eaf0e2] text-[#105238]">
                          Invertido: {formatCurrencyDot(av.monto_invertido)}
                        </span>
                      )}
                    </div>
                  </div>
                  {av.descripcion && (
                    <p className="text-xs leading-relaxed text-[#3b4f45] dark:text-[#eaf0e2]/80">
                      {av.descripcion}
                    </p>
                  )}
                  {av.imagen_url && (
                    <img
                      src={av.imagen_url}
                      alt={av.titulo}
                      className="rounded-xl max-h-56 w-full object-cover border border-[#aeb6a1]/40"
                    />
                  )}
                  {av.documento_url && (
                    <a
                      href={av.documento_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#105238] dark:text-[#8ee01a] hover:underline"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Ver documento adjunto
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* E. Nuestra visión de futuro */}
        <section className="rounded-3xl bg-[#105238] text-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#8ee01a] text-[#105238] flex items-center justify-center font-black text-sm">
              E
            </span>
            <h2 className="text-lg font-extrabold">Nuestra visión de futuro</h2>
          </div>

          <p className="text-sm leading-relaxed text-[#eaf0e2]">{s.vision_futuro}</p>

          <div className="flex flex-wrap gap-2 pt-1">
            {VISION_STEPS.map((step, idx) => (
              <span
                key={step}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-bold"
              >
                <Leaf className="w-3.5 h-3.5 text-[#8ee01a]" />
                <span>
                  {idx + 1}. {step}
                </span>
              </span>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
