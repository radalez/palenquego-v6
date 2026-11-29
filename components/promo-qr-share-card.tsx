"use client"

import { useEffect, useState, useCallback } from "react"
import { createPortal } from "react-dom"
import QRCode from "qrcode"
import { Download, Share2, Copy, Check, QrCode, X, Sparkles, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface PromoQRShareCardProps {
  shareUrl: string
  title: string
  subtitle?: string
  discount?: number
  couponCode?: string
  promoPrice?: number
  basePrice?: number
  isFlashOffer?: boolean
  badgeLabel?: string
  shareCaption?: string
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2,
): string[] {
  const words = (text || "").trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return [""]
  const lines: string[] = []
  let current = words[0]

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate
    } else {
      lines.push(current)
      current = words[i]
      if (lines.length === maxLines - 1) {
        for (let j = i + 1; j < words.length; j++) {
          const nextTry = `${current} ${words[j]}`
          if (ctx.measureText(`${nextTry}...`).width <= maxWidth) {
            current = nextTry
          } else {
            current = `${current}...`
            break
          }
        }
        break
      }
    }
  }
  lines.push(current)
  return lines.slice(0, maxLines)
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

export async function renderPromoQRPosterBlob(props: PromoQRShareCardProps): Promise<Blob> {
  const {
    shareUrl,
    title,
    subtitle,
    discount = 0,
    couponCode,
    promoPrice,
    basePrice,
    isFlashOffer,
    badgeLabel,
  } = props

  const qrDataUrl = await QRCode.toDataURL(shareUrl, {
    errorCorrectionLevel: "H",
    margin: 2,
    width: 560,
    color: {
      dark: "#105238",
      light: "#FFFFFF",
    },
  })

  const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = (err) => reject(err)
    img.src = qrDataUrl
  })

  const W = 900
  const H = 1220
  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas context unavailable")

  // Fondo corporativo #105238
  ctx.fillStyle = "#105238"
  ctx.fillRect(0, 0, W, H)

  // Franja decorativa superior #8ee01a
  ctx.fillStyle = "#8ee01a"
  ctx.fillRect(0, 0, W, 14)

  // Encabezado de marca
  ctx.fillStyle = "#8ee01a"
  ctx.font = "800 22px system-ui, -apple-system, Segoe UI, sans-serif"
  ctx.textAlign = "center"
  const topTag =
    badgeLabel ||
    (isFlashOffer
      ? `OFERTA FLASH${discount > 0 ? ` · -${discount}% OFF` : ""}`
      : discount > 0
      ? `PROMOCION EXCLUSIVA · -${discount}% OFF`
      : "ENLACE OFICIAL PALENQUE GO")
  ctx.fillText(topTag.toUpperCase(), W / 2, 74)

  ctx.fillStyle = "#FFFFFF"
  ctx.font = "900 44px system-ui, -apple-system, Segoe UI, sans-serif"
  ctx.fillText("PalenqueGo", W / 2, 130)

  // Tarjeta blanca principal
  const cardX = 64
  const cardY = 172
  const cardW = W - cardX * 2
  const cardH = 948
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 38)
  ctx.fillStyle = "#FFFFFF"
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = "#8ee01a"
  ctx.stroke()

  // Título de la promoción / servicio
  ctx.fillStyle = "#105238"
  ctx.font = "800 34px system-ui, -apple-system, Segoe UI, sans-serif"
  const titleLines = wrapCanvasText(ctx, title || "Experiencia PalenqueGo", cardW - 96, 2)
  let cursorY = cardY + 66
  for (const line of titleLines) {
    ctx.fillText(line, W / 2, cursorY)
    cursorY += 42
  }

  if (subtitle) {
    ctx.fillStyle = "#475569"
    ctx.font = "600 22px system-ui, -apple-system, Segoe UI, sans-serif"
    const subLines = wrapCanvasText(ctx, subtitle, cardW - 110, 1)
    ctx.fillText(subLines[0], W / 2, cursorY + 6)
    cursorY += 38
  }

  // Pastilla de descuento / precio /p
  if (discount > 0 || (promoPrice && promoPrice > 0)) {
    const pillW = 460
    const pillH = 56
    const pillX = (W - pillW) / 2
    const pillY = cursorY + 8
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 28)
    ctx.fillStyle = "#eaf0e2"
    ctx.fill()
    ctx.lineWidth = 2
    ctx.strokeStyle = "#aeb6a1"
    ctx.stroke()

    ctx.fillStyle = "#105238"
    ctx.font = "800 24px system-ui, -apple-system, Segoe UI, sans-serif"
    let priceLabel = ""
    if (promoPrice && promoPrice > 0) {
      priceLabel =
        basePrice && basePrice > promoPrice
          ? `$${promoPrice.toFixed(2)} /p  (antes $${basePrice.toFixed(2)})`
          : `$${promoPrice.toFixed(2)} /p`
      if (discount > 0) priceLabel += ` · -${discount}%`
    } else if (discount > 0) {
      priceLabel = `Beneficio activo: -${discount}% de descuento`
    }
    ctx.fillText(priceLabel, W / 2, pillY + 37)
    cursorY = pillY + pillH + 24
  } else {
    cursorY += 18
  }

  // Marco del Código QR centrado
  const qrBoxSize = 500
  const qrBoxX = (W - qrBoxSize) / 2
  const qrBoxY = Math.max(cursorY + 6, 395)
  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 28)
  ctx.fillStyle = "#FFFFFF"
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = "#eaf0e2"
  ctx.stroke()

  ctx.drawImage(qrImg, qrBoxX + 20, qrBoxY + 20, qrBoxSize - 40, qrBoxSize - 40)

  // Bloque inferior de llamado a la acción
  const ctaY = qrBoxY + qrBoxSize + 24
  const ctaW = cardW - 88
  const ctaH = 92
  const ctaX = (W - ctaW) / 2
  drawRoundedRect(ctx, ctaX, ctaY, ctaW, ctaH, 22)
  ctx.fillStyle = "#105238"
  ctx.fill()

  ctx.fillStyle = "#8ee01a"
  ctx.font = "800 23px system-ui, -apple-system, Segoe UI, sans-serif"
  ctx.fillText("ESCANEA CON TU CAMARA PARA ENTRAR", W / 2, ctaY + 38)

  ctx.fillStyle = "#eaf0e2"
  ctx.font = "600 18px ui-monospace, SFMono-Regular, Menlo, monospace"
  const shortUrl = shareUrl.replace(/^https?:\/\//, "")
  ctx.fillText(
    shortUrl.length > 48 ? `${shortUrl.slice(0, 45)}...` : shortUrl,
    W / 2,
    ctaY + 70,
  )

  if (couponCode) {
    ctx.fillStyle = "#eaf0e2"
    ctx.font = "700 20px system-ui, -apple-system, Segoe UI, sans-serif"
    ctx.fillText(`Codigo de referencia: ${couponCode}`, W / 2, H - 40)
  } else {
    ctx.fillStyle = "#aeb6a1"
    ctx.font = "600 19px system-ui, -apple-system, Segoe UI, sans-serif"
    ctx.fillText("Red de Turismo y Experiencias Verificadas · PalenqueGo", W / 2, H - 40)
  }

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error("Could not create PNG blob"))
    }, "image/png")
  })
}

export function PromoQRShareCard(props: PromoQRShareCardProps) {
  const {
    shareUrl,
    title,
    subtitle,
    discount = 0,
    couponCode,
    promoPrice,
    basePrice,
    isFlashOffer,
    badgeLabel,
    shareCaption,
  } = props

  const [qrDataUrl, setQrDataUrl] = useState<string>("")
  const [isBusy, setIsBusy] = useState(false)
  const [copiedUrl, setCopiedUrl] = useState(false)
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    if (!shareUrl) return
    QRCode.toDataURL(shareUrl, {
      errorCorrectionLevel: "H",
      margin: 2,
      width: 440,
      color: {
        dark: "#105238",
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url)
      })
      .catch((err) => console.error("Error generando QR:", err))
    return () => {
      active = false
    }
  }, [shareUrl])

  const cleanFileName = useCallback(() => {
    const slugPart =
      shareUrl.split("/").filter(Boolean).pop()?.replace(/[^a-zA-Z0-9_-]/g, "-") || "promo"
    return `QR-PalenqueGo-${slugPart.slice(0, 36)}.png`
  }, [shareUrl])

  const handleDownloadPoster = async () => {
    try {
      setIsBusy(true)
      const blob = await renderPromoQRPosterBlob(props)
      const objectUrl = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = objectUrl
      a.download = cleanFileName()
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(() => URL.revokeObjectURL(objectUrl), 3000)
      setStatusFeedback("Imagen QR descargada en alta calidad")
      setTimeout(() => setStatusFeedback(null), 2600)
    } catch (error) {
      console.error("Error descargando QR:", error)
    } finally {
      setIsBusy(false)
    }
  }

  const handleSharePoster = async () => {
    try {
      setIsBusy(true)
      const blob = await renderPromoQRPosterBlob(props)
      const file = new File([blob], cleanFileName(), { type: "image/png" })
      const caption =
        shareCaption ||
        `${title}${discount > 0 ? ` con -${discount}% de descuento` : ""} en PalenqueGo: ${shareUrl}`

      const nav = typeof navigator !== "undefined" ? (navigator as any) : null
      if (nav && typeof nav.canShare === "function" && nav.canShare({ files: [file] })) {
        await nav.share({
          title: `${title} · PalenqueGo`,
          text: caption,
          files: [file],
        })
        return
      }

      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof (window as any).ClipboardItem !== "undefined"
      ) {
        try {
          const item = new (window as any).ClipboardItem({ "image/png": blob })
          await navigator.clipboard.write([item])
          setStatusFeedback("Imagen QR copiada al portapapeles (pégala con Ctrl+V en WhatsApp o redes)")
          setTimeout(() => setStatusFeedback(null), 3500)
          return
        } catch {
          // Si el navegador no permite copiar imagen, descargamos directamente
        }
      }

      const objectUrl = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = objectUrl
      a.download = cleanFileName()
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(() => URL.revokeObjectURL(objectUrl), 3000)
      setStatusFeedback("Tarjeta QR descargada lista para publicar")
      setTimeout(() => setStatusFeedback(null), 3000)
    } catch (error) {
      // Ignorar cancelación del usuario en sheet nativo
    } finally {
      setIsBusy(false)
    }
  }

  const handleCopyUrl = () => {
    if (!shareUrl) return
    navigator.clipboard.writeText(shareUrl)
    setCopiedUrl(true)
    setTimeout(() => setCopiedUrl(false), 2000)
  }

  return (
    <div className="space-y-4">
      {/* Vista previa de la Tarjeta Promocional con QR */}
      <div className="rounded-2xl overflow-hidden border-2 border-[#105238] bg-[#105238] shadow-md">
        <div className="h-1.5 w-full bg-[#8ee01a]" />
        <div className="px-4 pt-3 pb-2.5 text-center">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#8ee01a] text-[#105238] text-[10px] font-black uppercase tracking-wider">
            {isFlashOffer ? <Zap className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
            {badgeLabel ||
              (isFlashOffer
                ? `Oferta Flash${discount > 0 ? ` · -${discount}% OFF` : ""}`
                : discount > 0
                ? `Promo -${discount}% OFF`
                : "Enlace Oficial")}
          </span>
          <h4 className="text-white font-extrabold text-sm mt-1.5 leading-snug line-clamp-2">
            {title}
          </h4>
          {subtitle && (
            <p className="text-[#eaf0e2] text-[11px] font-medium mt-0.5 truncate">{subtitle}</p>
          )}
        </div>

        <div className="bg-white mx-3 mb-3 rounded-xl p-4 flex flex-col items-center text-center">
          {(discount > 0 || (promoPrice && promoPrice > 0)) && (
            <div className="mb-2.5 px-3 py-1 rounded-full bg-[#eaf0e2] border border-[#aeb6a1]/60 text-[#105238] text-xs font-extrabold flex items-center gap-1.5">
              {promoPrice && promoPrice > 0 ? (
                <>
                  {basePrice && basePrice > promoPrice && (
                    <span className="text-neutral-500 line-through font-semibold">
                      ${basePrice.toFixed(2)}
                    </span>
                  )}
                  <span>${promoPrice.toFixed(2)} /p</span>
                </>
              ) : null}
              {discount > 0 && <span>-{discount}% OFF</span>}
            </div>
          )}

          <div className="p-2 rounded-xl border border-[#eaf0e2] bg-white shadow-2xs">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`Código QR para ${title}`}
                className="w-44 h-44 sm:w-48 sm:h-48 object-contain"
              />
            ) : (
              <div className="w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center bg-[#eaf0e2]/40 rounded-lg">
                <QrCode className="w-10 h-10 text-[#105238] animate-pulse" />
              </div>
            )}
          </div>

          <p className="text-[11px] font-bold text-[#105238] mt-2.5">
            Escanea con la cámara para entrar directo a la promoción
          </p>
          {couponCode && (
            <span className="mt-1 text-[10px] font-mono px-2 py-0.5 rounded bg-[#eaf0e2] text-[#105238] font-bold">
              Ref: {couponCode}
            </span>
          )}
        </div>
      </div>

      {statusFeedback && (
        <div className="px-3 py-2 rounded-xl bg-[#eaf0e2] border border-[#aeb6a1] text-[#105238] text-xs font-bold text-center">
          {statusFeedback}
        </div>
      )}

      {/* Botones de Acción QR */}
      <div className="grid grid-cols-2 gap-2.5">
        <Button
          type="button"
          disabled={isBusy || !qrDataUrl}
          onClick={handleSharePoster}
          className="bg-[#105238] hover:bg-[#0c3e2a] text-white rounded-xl h-11 font-bold text-xs gap-1.5 shadow-xs"
        >
          <Share2 className="w-4 h-4 text-[#8ee01a]" />
          Compartir QR
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={isBusy || !qrDataUrl}
          onClick={handleDownloadPoster}
          className="border-[#105238] text-[#105238] hover:bg-[#eaf0e2] rounded-xl h-11 font-bold text-xs gap-1.5"
        >
          <Download className="w-4 h-4" />
          Descargar PNG
        </Button>
      </div>

      {/* Enlace directo compacto */}
      <div className="flex items-center gap-2 pt-1">
        <input
          type="text"
          readOnly
          value={shareUrl}
          className="flex-1 px-3 py-2 rounded-xl bg-[#eaf0e2]/45 border border-[#aeb6a1]/60 text-xs font-mono text-foreground focus:outline-none"
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleCopyUrl}
          className="rounded-xl border-[#aeb6a1] text-[#105238] hover:bg-[#eaf0e2] h-9 px-3 gap-1.5 font-bold text-xs shrink-0"
        >
          {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copiedUrl ? "Copiado" : "Copiar"}
        </Button>
      </div>
    </div>
  )
}

export interface PromoQRModalProps extends PromoQRShareCardProps {
  onClose: () => void
}

export function PromoQRModal({ onClose, ...cardProps }: PromoQRModalProps) {
  const modalNode = (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-2xs flex items-center justify-center z-[100020] p-4"
      onClick={onClose}
    >
      <div
        className="bg-card rounded-3xl max-w-sm w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-border"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-card border-b border-border px-5 py-3.5 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#eaf0e2] flex items-center justify-center text-[#105238]">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-foreground leading-tight">
                Código QR para Compartir
              </h3>
              <p className="text-[11px] text-muted-foreground">
                Escaneo público directo en PalenqueGo
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-muted rounded-xl transition-colors"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        <div className="p-5">
          <PromoQRShareCard {...cardProps} />
        </div>
      </div>
    </div>
  )

  if (typeof document !== "undefined") {
    return createPortal(modalNode, document.body)
  }
  return modalNode
}
