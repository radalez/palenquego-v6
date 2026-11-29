"use client"

import { useState } from "react"
import {
  X,
  Facebook,
  Twitter,
  Linkedin,
  Mail,
  MessageCircle,
  Contact,
  Copy,
  Check,
  Link as LinkIcon,
  QrCode,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { PromoQRShareCard } from "@/components/promo-qr-share-card"

interface ShareRecommendationModalProps {
  recommendation: any
  onClose: () => void
  initialTab?: "link" | "qr"
}

export function ShareRecommendationModal({
  recommendation,
  onClose,
  initialTab = "link",
}: ShareRecommendationModalProps) {
  const [activeTab, setActiveTab] = useState<"link" | "qr">(initialTab)
  const [copiedLink, setCopiedLink] = useState(false)
  const [showContacts, setShowContacts] = useState(false)

  const nombreCampana =
    recommendation.nombre || recommendation.nombre_servicio || recommendation.name || "Servicio PalenqueGo"
  const tiendaNombre = recommendation.tienda_nombre || ""
  const descuento = Number(recommendation.descuento || recommendation.discount || 0)
  const cupon = recommendation.cupon || recommendation.codigo_embajador || ""
  const precioPromo = Number(recommendation.precio_promocional || 0)
  const precioBase = Number(recommendation.precio_base || 0)
  const esFlash = Boolean(recommendation.es_oferta_flash || recommendation.type === "oferta")

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "https://palenquego.com"
  const slugReal = recommendation.slug || recommendation.slug_unico
  const shareLink =
    recommendation.enlace_completo ||
    (slugReal ? `${baseUrl}/ref/${slugReal}` : recommendation.link || baseUrl)

  const descuentoText = descuento > 0 ? ` con un ${descuento}% de descuento` : ""
  const cuponText = cupon ? `\nCódigo exclusivo: *${cupon}*` : ""
  const shareText = `Te recomiendo ${nombreCampana}${descuentoText}.${cuponText}\nReserva aquí:`

  const shareMethods = [
    {
      id: "whatsapp",
      name: "WhatsApp",
      icon: MessageCircle,
      color: "bg-[#105238] hover:bg-[#0c3e2a]",
      url: `https://wa.me/?text=${encodeURIComponent(shareText + " " + shareLink)}`,
    },
    {
      id: "facebook",
      name: "Facebook",
      icon: Facebook,
      color: "bg-[#105238]/90 hover:bg-[#105238]",
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareLink)}&quote=${encodeURIComponent(shareText)}`,
    },
    {
      id: "twitter",
      name: "X (Twitter)",
      icon: Twitter,
      color: "bg-neutral-900 hover:bg-black",
      url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareLink)}`,
    },
    {
      id: "linkedin",
      name: "LinkedIn",
      icon: Linkedin,
      color: "bg-[#105238]/85 hover:bg-[#105238]",
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareLink)}`,
    },
    {
      id: "email",
      name: "Email",
      icon: Mail,
      color: "bg-neutral-700 hover:bg-neutral-800",
      url: `mailto:?subject=${encodeURIComponent(`Recomendación en PalenqueGo: ${nombreCampana}`)}&body=${encodeURIComponent(shareText + "\n\n" + shareLink)}`,
    },
    {
      id: "contacts",
      name: "Mis Contactos",
      icon: Contact,
      color: "bg-[#91c44a] hover:bg-[#7fb13b]",
      action: () => setShowContacts(true),
    },
  ]

  const mockContacts = [
    { id: 1, name: "María García", phone: "+503 7123-4567" },
    { id: 2, name: "Carlos López", phone: "+503 7234-5678" },
    { id: 3, name: "Ana Martínez", phone: "+503 7345-6789" },
    { id: 4, name: "Roberto Sánchez", phone: "+503 7456-7890" },
    { id: 5, name: "Elena Rodríguez", phone: "+503 7567-8901" },
  ]

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareLink)
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 2000)
  }

  const handleShare = (method: any) => {
    if (method.action) {
      method.action()
    } else if (method.url) {
      window.open(method.url, "_blank", "width=600,height=400")
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/55 backdrop-blur-2xs flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-card rounded-3xl max-w-sm w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-border"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border px-5 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-lg font-extrabold text-foreground leading-tight">
              Compartir Promoción
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Enlace directo o Código QR con tu comisión activa
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-muted rounded-xl transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Selector Pestañas: Enlace vs Código QR */}
        {!showContacts && (
          <div className="px-5 pt-3.5">
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#eaf0e2]/70 border border-[#aeb6a1]/50">
              <button
                type="button"
                onClick={() => setActiveTab("link")}
                className={cn(
                  "flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-extrabold transition-all",
                  activeTab === "link"
                    ? "bg-[#105238] text-white shadow-2xs"
                    : "text-[#105238]/80 hover:text-[#105238]",
                )}
              >
                <LinkIcon className="w-3.5 h-3.5" />
                Enlace y Redes
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("qr")}
                className={cn(
                  "flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-extrabold transition-all",
                  activeTab === "qr"
                    ? "bg-[#105238] text-[#8ee01a] shadow-2xs"
                    : "text-[#105238]/80 hover:text-[#105238]",
                )}
              >
                <QrCode className="w-3.5 h-3.5" />
                Código QR
              </button>
            </div>
          </div>
        )}

        {activeTab === "qr" && !showContacts ? (
          <div className="p-5">
            <PromoQRShareCard
              shareUrl={shareLink}
              title={nombreCampana}
              subtitle={tiendaNombre || undefined}
              discount={descuento}
              couponCode={cupon || undefined}
              promoPrice={precioPromo > 0 ? precioPromo : undefined}
              basePrice={precioBase > 0 ? precioBase : undefined}
              isFlashOffer={esFlash}
              shareCaption={`${shareText} ${shareLink}`}
            />
          </div>
        ) : !showContacts ? (
          <div className="p-5 space-y-4">
            <div className="bg-[#eaf0e2]/65 border border-[#aeb6a1]/60 p-4 rounded-2xl">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#105238]/75">
                Campaña seleccionada
              </p>
              <p className="font-extrabold text-foreground mt-0.5 leading-snug">{nombreCampana}</p>

              {descuento > 0 && (
                <p className="text-xs text-[#105238] font-extrabold mt-1">
                  Aplica -{descuento}% de descuento
                </p>
              )}

              {cupon && (
                <p className="text-xs font-mono bg-white px-2.5 py-1 rounded-lg border border-[#aeb6a1]/60 mt-2 inline-block text-[#105238] font-bold">
                  Código: {cupon}
                </p>
              )}
            </div>

            {/* Copy Link */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-foreground">Copiar enlace directo</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={shareLink}
                  readOnly
                  className="flex-1 px-3 py-2 bg-muted rounded-xl text-xs font-mono border border-border focus:outline-none"
                />
                <Button
                  size="sm"
                  variant={copiedLink ? "default" : "outline"}
                  onClick={handleCopyLink}
                  className={cn(
                    "gap-1.5 rounded-xl h-9 px-3 font-bold",
                    copiedLink
                      ? "bg-[#105238] text-white"
                      : "border-[#105238] text-[#105238] hover:bg-[#eaf0e2]",
                  )}
                >
                  {copiedLink ? <Check size={15} /> : <Copy size={15} />}
                </Button>
              </div>
            </div>

            {/* Acceso rápido a ver QR */}
            <button
              type="button"
              onClick={() => setActiveTab("qr")}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#eaf0e2] hover:bg-[#dfead3] border border-[#aeb6a1]/70 transition-colors"
            >
              <div className="flex items-center gap-2.5 text-left">
                <div className="w-8 h-8 rounded-xl bg-[#105238] text-[#8ee01a] flex items-center justify-center shrink-0">
                  <QrCode className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-[#105238]">Generar QR de este enlace</p>
                  <p className="text-[11px] text-[#105238]/75">
                    Descarga o publica el QR en estados, flyers o mostrador
                  </p>
                </div>
              </div>
              <span className="text-xs font-extrabold text-[#105238]">Ver QR</span>
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 my-2">
              <div className="flex-1 h-px bg-border" />
              <span className="text-[11px] text-muted-foreground font-semibold">O comparte en</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            {/* Redes */}
            <div className="grid grid-cols-3 gap-2.5">
              {shareMethods.map((method) => {
                const Icon = method.icon
                return (
                  <button
                    key={method.id}
                    onClick={() => handleShare(method)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 rounded-2xl transition hover:scale-[1.02] active:scale-95 text-white",
                      method.color,
                    )}
                  >
                    <Icon size={20} />
                    <span className="text-[11px] font-bold text-center">{method.name}</span>
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="p-5 space-y-4">
            <div className="flex items-center gap-3 mb-2">
              <button
                onClick={() => setShowContacts(false)}
                className="p-1.5 hover:bg-muted rounded-xl transition"
              >
                <X size={18} />
              </button>
              <h3 className="text-base font-extrabold">Selecciona contactos</h3>
            </div>

            <div className="space-y-2">
              {mockContacts.map((contact) => (
                <button
                  key={contact.id}
                  onClick={() => {
                    const whatsappUrl = `https://wa.me/${contact.phone.replace(/\D/g, "")}?text=${encodeURIComponent(shareText + " " + shareLink)}`
                    window.open(whatsappUrl, "_blank")
                  }}
                  className="w-full flex items-center justify-between p-3 hover:bg-muted rounded-2xl transition border border-border"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#eaf0e2] rounded-full flex items-center justify-center font-bold text-[#105238]">
                      {contact.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-sm">{contact.name}</p>
                      <p className="text-xs text-muted-foreground">{contact.phone}</p>
                    </div>
                  </div>
                  <MessageCircle size={18} className="text-[#105238]" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
