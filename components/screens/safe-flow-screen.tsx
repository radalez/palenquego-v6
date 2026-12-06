"use client"

import { useState, useEffect } from "react"
import { QrCode, Shield, Bell, CheckCircle2, AlertTriangle, Scan, Ticket, Share2, MessageCircle, MapPin, Navigation, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Scanner } from '@yudiel/react-qr-scanner'
import { HeaderWithMenu } from "@/components/header-with-menu"
import { useAppStore, fetchWithAuth } from "@/lib/store"
import { AddContactModal } from "@/components/add-contact-modal"
import QRCode from "react-qr-code"

interface Contact {
  id: number
  name: string
  phone: string
  avatar: string
  notifyOnArrival: boolean
}

interface SafeFlowScreenProps {
  onNavigate?: (tab: string) => void
}

export function SafeFlowScreen({ onNavigate }: SafeFlowScreenProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [scanResult, setScanResult] = useState<"success" | "error" | null>(null)
  const [showAddContact, setShowAddContact] = useState(false)
  const [editingContact, setEditingContact] = useState<{id: number, name: string, phone: string, email: string} | null>(null)
  const { guardians, fetchGuardians, currentUser, accessToken } = useAppStore()

  const handleShareTelegram = async (guardian: any) => {
    const link = guardian.telegram_link || `https://t.me/PalenqueGoSeguridadBot?start=guardian_${guardian.id}`;
    const message = `¡Hola! Te he agregado como mi contacto de emergencia en Palenque Go para mis viajes. Si ya tienes cuenta en PalenqueGo recibirás alertas directo en la app, y también puedes activar Telegram aquí:\n\n${link}`;
    
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Palenque Go - Alertas de Seguridad",
          text: message,
        });
      } else {
        await navigator.clipboard.writeText(message);
        alert("Enlace copiado al portapapeles. ¡Envíalo por WhatsApp!");
      }
    } catch (e) {
      console.log("Error sharing:", e);
    }
  };
  
  // Passenger & Live Tracking state
  const [myTicketId, setMyTicketId] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [liveTrip, setLiveTrip] = useState<any | null>(null)

  const isDriver = currentUser.tipo === 'CHOFER'

  const fetchLiveTrip = async () => {
    try {
      const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null
      const trackToken = params?.get("track")

      if (trackToken) {
        const res = await fetch(`/api-proxy/safeflow/track/${encodeURIComponent(trackToken)}/`, { cache: "no-store" })
        if (res.ok) {
          const tripData = await res.json()
          setLiveTrip(tripData)
          return
        }
      }

      if (!accessToken) return
      const res = await fetchWithAuth("/api-proxy/safeflow/trips/", { cache: "no-store" })
      if (res.ok) {
        const list = await res.json()
        const trips = Array.isArray(list) ? list : list?.results || []
        const active = trips.find((t: any) =>
          ["WAITING", "ON_ROUTE", "ARRIVED_DESTINATION", "ON_RETURN_ROUTE"].includes(t.status)
        ) || trips[0] || null
        setLiveTrip(active)
      }
    } catch {
      // Ignorar errores temporales de red durante el polling
    }
  }

  useEffect(() => {
    fetchGuardians()
    fetchLiveTrip()
    const poll = setInterval(fetchLiveTrip, 5000)
    return () => clearInterval(poll)
  }, [accessToken])

  const handleShareLiveTrip = async () => {
    if (!liveTrip?.token) return
    const url = `${window.location.origin}/?tab=safeflow&track=${liveTrip.token}`
    const msg = `Sigue mi viaje en tiempo real por PalenqueGo SafeFlow (${liveTrip.route_name || "Transporte"}): ${url}`
    try {
      if (navigator.share) {
        await navigator.share({ title: "PalenqueGo - Viaje en vivo", text: msg, url })
      } else {
        await navigator.clipboard.writeText(url)
        alert("Enlace de seguimiento en vivo copiado.")
      }
    } catch {}
  }

  const handleRealScan = () => {
    setIsScanning(true)
    setScanResult(null)
  }

  const fetchMyActiveTicket = async () => {
    setIsGenerating(true)
    try {
      const res = await fetch('/api-proxy/transport/tickets/', {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      })
      if (res.ok) {
        const data = await res.json()
        // Buscamos el primer boleto que no haya sido usado
        const activeTicket = data.find((t: any) => !t.is_used)
        if (activeTicket) {
          setMyTicketId(activeTicket.id.toString())
        } else {
          setMyTicketId(null)
        }
      }
    } catch (e) {
      console.error("Error al obtener boletos", e)
    } finally {
      setIsGenerating(false)
    }
  }

  // Cargar el boleto real al abrir la pantalla si es pasajero
  useEffect(() => {
    if (!isDriver && accessToken) {
      fetchMyActiveTicket()
    }
  }, [isDriver, accessToken])

  const handleQRScan = async (ticket_id: string) => {
    setIsScanning(false)
    try {
      const res = await fetch('/api-proxy/safeflow/trips/scan_passenger_ticket/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ ticket_id })
      })
      const data = await res.json()
      
      if (res.ok) {
        setScanResult("success")
        alert(data.message)
      } else {
        setScanResult("error")
        alert(data.error || "Boleto inválido o ya usado")
      }
    } catch (e) {
      setScanResult("error")
      alert("Error al comunicarse con el servidor")
    }
  }

  const resetScan = () => {
    setScanResult(null)
    setIsScanning(false)
  }

  return (
    <div className="flex flex-col pb-28">
      <HeaderWithMenu title="Safe-Flow" subtitle="Seguridad en tus viajes" onNavigate={onNavigate} />

      {/* QR Scanner Section */}
      <div className="px-4 pt-5 max-w-2xl mx-auto w-full">
        <div className="bg-card rounded-2xl p-5 shadow-lg border border-border">
          
          {/* VISTA CHOFER */}
          {isDriver && (
            <>
              {!isScanning && !scanResult && (
                <>
                  <div className="text-center mb-6">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
                      <Scan className="w-10 h-10 text-primary" />
                    </div>
                    <h2 className="font-semibold text-lg text-foreground mb-2">Escanear Pasajero</h2>
                    <p className="text-muted-foreground text-sm">
                      Escanea el código QR del boleto del pasajero para registrar su abordaje.
                    </p>
                  </div>

                  <Button
                    onClick={handleRealScan}
                    className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-lg font-semibold"
                  >
                    <Scan className="w-5 h-5 mr-2" />
                    Abrir cámara
                  </Button>
                </>
              )}

              {isScanning && (
                <div className="py-4">
                  <div className="relative w-full max-w-sm mx-auto overflow-hidden rounded-2xl mb-4 border-4 border-primary/30">
                    <Scanner 
                      onScan={(result) => {
                        if (result && result.length > 0) {
                          handleQRScan(result[0].rawValue)
                        }
                      }}
                      formats={['qr_code']}
                    />
                  </div>
                  <p className="text-center text-muted-foreground font-medium mb-4">Apunta la cámara al código QR del pasajero</p>
                  <Button onClick={resetScan} variant="outline" className="w-full">
                    Cancelar Escaneo
                  </Button>
                </div>
              )}
            </>
          )}

          {/* VIAJE EN VIVO (VISIBLE PARA PASAJERO A BORDO Y PARA CONTACTOS QUE ABRAN EL ENLACE) */}
          {liveTrip && (
            <div className="mb-6 rounded-2xl border border-[#aeb6a1] bg-[#eaf0e2]/45 p-4 text-left space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#105238] text-[#8ee01a] text-[11px] font-bold mb-1">
                    <span className="w-2 h-2 rounded-full bg-[#8ee01a] animate-pulse" />
                    {liveTrip.status_display || liveTrip.status}
                  </div>
                  <h3 className="font-extrabold text-sm text-[#105238] truncate">
                    {liveTrip.route_name || "Recorrido SafeFlow"}
                  </h3>
                  <p className="text-xs text-slate-600 truncate">
                    Viajero: <strong>{liveTrip.passenger_name}</strong>
                    {liveTrip.unit_name ? ` · ${liveTrip.unit_name}` : ""}
                    {liveTrip.unit_plate ? ` (${liveTrip.unit_plate})` : ""}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleShareLiveTrip}
                  className="rounded-xl bg-[#105238] hover:bg-[#0c3e2b] text-white text-xs font-bold shrink-0 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 mr-1" /> Compartir
                </Button>
              </div>

              {liveTrip.unit_lat && liveTrip.unit_lng ? (
                <div className="space-y-2">
                  <div className="rounded-xl overflow-hidden border border-[#aeb6a1]/70 bg-white h-48">
                    <iframe
                      title="Ubicación del vehículo en vivo"
                      className="w-full h-full border-0"
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${(liveTrip.unit_lng - 0.008).toFixed(5)},${(liveTrip.unit_lat - 0.008).toFixed(5)},${(liveTrip.unit_lng + 0.008).toFixed(5)},${(liveTrip.unit_lat + 0.008).toFixed(5)}&layer=mapnik&marker=${liveTrip.unit_lat},${liveTrip.unit_lng}`}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#105238] font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <Navigation className="w-3.5 h-3.5" />
                      GPS en vivo: {Number(liveTrip.unit_lat).toFixed(5)}, {Number(liveTrip.unit_lng).toFixed(5)}
                    </span>
                    <a
                      href={`https://www.google.com/maps?q=${liveTrip.unit_lat},${liveTrip.unit_lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-bold"
                    >
                      Abrir en Maps
                    </a>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-white/80 border border-[#aeb6a1]/50 text-xs text-slate-600 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#105238] shrink-0" />
                  <span>Esperando señal GPS activa del vehículo... (se actualiza automáticamente cada 5 s)</span>
                </div>
              )}

              {Array.isArray(liveTrip.events) && liveTrip.events.length > 0 && (
                <div className="pt-2 border-t border-[#aeb6a1]/50 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#105238]">
                    Puntos y avisos registrados
                  </p>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {[...liveTrip.events].reverse().map((ev: any) => (
                      <div key={ev.id} className="flex items-start gap-2 bg-white rounded-lg p-2 border border-[#eaf0e2] text-xs">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#105238] shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-slate-800">{ev.description}</p>
                          <p className="text-[10px] text-slate-500 inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {ev.timestamp ? new Date(ev.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VISTA PASAJERO */}
          {!isDriver && (
            <div className="text-center mb-2">
              <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
                <QrCode className="w-10 h-10 text-primary" />
              </div>
              <h2 className="font-semibold text-lg text-foreground mb-2">Tu Código de Abordaje</h2>
              
              {!myTicketId ? (
                <div className="py-4">
                  <p className="text-muted-foreground text-sm mb-6">
                    No tienes boletos activos en este momento. Compra un pasaje para generar tu código QR.
                  </p>
                  <Button
                    onClick={fetchMyActiveTicket}
                    disabled={isGenerating}
                    variant="outline"
                    className="w-full h-14 rounded-xl text-lg font-semibold"
                  >
                    <Ticket className="w-5 h-5 mr-2" />
                    {isGenerating ? "Buscando boletos..." : "Refrescar boletos"}
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center mt-4">
                  <div className="bg-white p-4 rounded-xl shadow-sm border border-border inline-block mb-4">
                    <QRCode value={myTicketId} size={200} />
                  </div>
                  <p className="text-primary font-bold text-xl mb-1">Boleto #{myTicketId}</p>
                  <p className="text-muted-foreground text-sm mb-4">Muéstrale este código al chofer</p>
                  
                  <Button onClick={() => setMyTicketId(null)} variant="outline" className="w-full h-12">
                    Cerrar Boleto
                  </Button>
                </div>
              )}
            </div>
          )}

          {isDriver && scanResult === "success" && (
            <div className="py-6 text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              </div>
              <h3 className="font-semibold text-lg text-foreground mb-2">¡Llegada confirmada!</h3>
              <p className="text-muted-foreground text-sm mb-4">Ubicación registrada exitosamente</p>

              {/* Notificación Dinámica */}
              <div className="bg-primary/10 rounded-xl p-4 mb-4">
                <div className="flex items-center gap-2 text-primary mb-2">
                  <Bell className="w-5 h-5" />
                  <span className="font-medium">Notificación enviada</span>
                </div>
                <p className="text-sm text-muted-foreground italic">
                  Los contactos de emergencia del pasajero han sido notificados.
                </p>
              </div>

              <div className="bg-secondary/10 rounded-xl p-4 mb-4">
                <div className="flex items-center gap-2 text-secondary mb-2">
                  <Shield className="w-5 h-5" />
                  <span className="font-medium">Seguridad Activa</span>
                </div>
                <p className="text-sm text-muted-foreground text-left">
                  ✓ Punto de control verificado.<br/>
                  ✓ Alerta de llegada procesada.<br/>
                  ✓ Tracking actualizado.
                </p>
              </div>

              <Button onClick={resetScan} variant="outline" className="w-full h-12 rounded-xl bg-transparent border-primary/30 text-foreground">
                Escanear otro código
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Security Notice */}
      <div className="px-4 py-6 max-w-2xl mx-auto w-full">
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-foreground mb-1">Aviso de seguridad</h3>
              <p className="text-sm text-muted-foreground">
                Siempre verifica que el código QR corresponda al lugar reservado. Nunca compartas tu ubicación con
                desconocidos.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Contacts */}
      <div className="px-4 pb-6 max-w-4xl mx-auto w-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg text-foreground">Contactos de emergencia</h2>
         <Button 
            variant="ghost" 
            size="sm" 
            className="text-primary"
            onClick={() => {
              setEditingContact(null)
              setShowAddContact(true)
            }}
          >
            + Añadir
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guardians.map((guardian) => (
            <div
              key={guardian.id}
              className="flex flex-col p-4 bg-card rounded-xl border border-border"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <span className="text-primary font-semibold">
                      {guardian.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{guardian.name}</p>
                    <p className="text-sm text-muted-foreground">{guardian.phone_number}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-end">
                    <span className="text-xs text-muted-foreground mb-1">Activo</span>
                    <Switch 
                      checked={guardian.is_active} 
                      onCheckedChange={(checked) => {
                        useAppStore.getState().toggleGuardianActive(guardian.id, checked)
                      }} 
                    />
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-muted-foreground hover:text-primary px-2"
                    onClick={() => {
                      setEditingContact({
                        id: guardian.id,
                        name: guardian.name,
                        phone: guardian.phone_number,
                        email: guardian.email || ''
                      })
                      setShowAddContact(true)
                    }}
                  >
                    Editar
                  </Button>
                </div>
              </div>

              {/* Telegram Connection Status */}
              <div className={`mt-2 p-3 rounded-lg flex items-center justify-between ${guardian.is_telegram_linked ? 'bg-emerald-500/10' : 'bg-amber-500/10 border border-amber-500/30'}`}>
                <div className="flex items-center gap-2">
                  <MessageCircle className={`w-5 h-5 ${guardian.is_telegram_linked ? 'text-emerald-500' : 'text-amber-500 animate-pulse'}`} />
                  <div>
                    <p className={`text-sm font-medium ${guardian.is_telegram_linked ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {guardian.is_telegram_linked ? 'Telegram Conectado' : '¡Falta vincular Telegram!'}
                    </p>
                    {!guardian.is_telegram_linked && (
                      <p className="text-xs text-amber-600/80">Obligatorio para recibir alertas.</p>
                    )}
                  </div>
                </div>
                {!guardian.is_telegram_linked && (
                  <Button 
                    size="sm" 
                    onClick={() => handleShareTelegram(guardian)}
                    className="bg-amber-500 hover:bg-amber-600 text-white shadow-sm"
                  >
                    <Share2 className="w-4 h-4 mr-1" />
                    Invitar
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* How Safe-Flow Works */}
      <div className="px-4 pb-24 max-w-4xl mx-auto w-full">
        <h2 className="font-semibold text-lg mb-4 text-foreground">¿Cómo funciona Safe-Flow?</h2>
        <div className="bg-muted rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <QrCode className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <p className="font-medium text-foreground">Escanea el QR al llegar</p>
              <p className="text-sm text-muted-foreground">El &quot;apretón de manos digital&quot; confirma tu llegada</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
              <Bell className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <p className="font-medium text-foreground">Tus familiares son notificados</p>
              <p className="text-sm text-muted-foreground">Reciben tu ubicación real automáticamente</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
              <Shield className="w-4 h-4 text-secondary-foreground" />
            </div>
            <div>
              <p className="font-medium text-foreground">Viaja tranquilo</p>
              <p className="text-sm text-muted-foreground">Seguridad en tiempo real durante todo el trayecto</p>
            </div>
          </div>
        </div>
      </div>

      {/* CSS for scan animation */}
      <style jsx>{`
        @keyframes scan {
          0% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(180px);
          }
          100% {
            transform: translateY(0);
          }
        }
        .animate-scan {
          animation: scan 2s ease-in-out infinite;
        }
      `}</style>
      {showAddContact && (
        <AddContactModal 
          onClose={() => {
            setShowAddContact(false)
            setEditingContact(null)
          }} 
          initialData={editingContact || undefined} 
        />
      )}
    </div>
  )
}
