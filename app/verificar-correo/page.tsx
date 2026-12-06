"use client"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { CheckCircle2, Mail, ShieldCheck, ArrowRight, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAppStore } from "@/lib/store"

function VerifyEmailContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token") || ""
  const initialEmail = searchParams.get("email") || ""

  const verifyEmailCode = useAppStore((s) => s.verifyEmailCode)
  const resendVerificationEmail = useAppStore((s) => s.resendVerificationEmail)

  const [status, setStatus] = useState<"verifying" | "manual" | "success" | "error">(
    token ? "verifying" : "manual"
  )
  const [email, setEmail] = useState(initialEmail)
  const [code, setCode] = useState("")
  const [message, setMessage] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (!token) return
    let active = true
    verifyEmailCode({ token }).then((res) => {
      if (!active) return
      if (res.ok) {
        setStatus("success")
        setTimeout(() => router.replace("/"), 1500)
      } else {
        setStatus("error")
        setMessage(res.error || "El enlace expiró o ya fue utilizado.")
      }
    })
    return () => {
      active = false
    }
  }, [token, verifyEmailCode, router])

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  const handleManualVerify = async () => {
    if (!email.trim() || code.trim().length !== 6) {
      setMessage("Ingresa tu correo y el código de 6 dígitos.")
      return
    }
    setSubmitting(true)
    setMessage("")
    const res = await verifyEmailCode({ email: email.trim(), code: code.trim() })
    setSubmitting(false)
    if (res.ok) {
      setStatus("success")
      setTimeout(() => router.replace("/"), 1200)
    } else {
      setMessage(res.error || "Código inválido o expirado.")
    }
  }

  const handleResend = async () => {
    if (!email.trim() || cooldown > 0) return
    const res = await resendVerificationEmail(email.trim())
    if (res.ok) {
      setMessage(res.message || "Enviamos un nuevo código a tu correo.")
      setCooldown(60)
    } else {
      setMessage(res.error || "No pudimos reenviar el código.")
      if (res.retryAfter) setCooldown(res.retryAfter)
    }
  }

  return (
    <div className="min-h-screen bg-[#105238] flex flex-col items-center justify-center p-6">
      <div className="flex flex-col items-center mb-6">
        <div className="w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-3 shadow-lg">
          <img src="/logo-white.png" alt="PalenqueGo" className="w-12 h-12 object-contain" />
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">
          Palenque<span className="text-[#8ee01a]">Go</span>
        </h1>
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl p-7 shadow-2xl space-y-5">
        {status === "verifying" && (
          <div className="py-8 flex flex-col items-center text-center space-y-4">
            <div className="w-12 h-12 rounded-full border-4 border-[#eaf0e2] border-t-[#105238] animate-spin" />
            <h2 className="text-lg font-extrabold text-[#105238]">Verificando tu correo...</h2>
            <p className="text-sm text-slate-500">Un momento, estamos activando tu cuenta.</p>
          </div>
        )}

        {status === "success" && (
          <div className="py-6 flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#eaf0e2] flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9 text-[#105238]" />
            </div>
            <h2 className="text-xl font-extrabold text-[#105238]">¡Correo verificado!</h2>
            <p className="text-sm text-slate-600">
              Tu cuenta ya está activa y tu sesión iniciada. Redirigiendo a PalenqueGo...
            </p>
            <Button
              onClick={() => router.replace("/")}
              className="w-full h-12 rounded-full bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold"
            >
              Entrar a PalenqueGo <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}

        {(status === "manual" || status === "error") && (
          <>
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-[#eaf0e2] flex items-center justify-center">
                <ShieldCheck className="w-7 h-7 text-[#105238]" />
              </div>
              <h2 className="text-xl font-extrabold text-[#105238]">Verifica tu correo</h2>
              <p className="text-xs text-slate-500">
                Ingresa el código de 6 dígitos que te enviamos por correo electrónico.
              </p>
            </div>

            <div className="space-y-3">
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#105238]" />
                <Input
                  type="email"
                  placeholder="Tu correo electrónico"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-12 rounded-xl bg-[#f8faf7] border-slate-200"
                />
              </div>

              <Input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                onKeyDown={(e) => e.key === "Enter" && handleManualVerify()}
                className="h-14 text-center text-2xl font-black tracking-[0.5em] rounded-xl bg-[#eaf0e2]/60 border-[#aeb6a1] text-[#105238]"
              />

              {message && (
                <div className="p-3 rounded-xl bg-[#eaf0e2] border border-[#105238]/25 text-xs font-semibold text-[#105238] text-center">
                  {message}
                </div>
              )}

              <Button
                onClick={handleManualVerify}
                disabled={submitting || code.length !== 6 || !email}
                className="w-full h-12 rounded-full bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold"
              >
                {submitting ? "Verificando..." : "Verificar y entrar"}
              </Button>

              <button
                type="button"
                onClick={handleResend}
                disabled={cooldown > 0 || !email}
                className="w-full py-2 text-xs font-bold text-[#105238] hover:underline disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {cooldown > 0 ? `Reenviar código en ${cooldown}s` : "Reenviar código de verificación"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#105238]" />}>
      <VerifyEmailContent />
    </Suspense>
  )
}
