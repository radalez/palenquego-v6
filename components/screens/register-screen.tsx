"use client"

import { useEffect, useState } from "react"
import { Lock, Mail, AlertCircle, ArrowLeft, Eye, EyeOff, Phone, ShieldCheck, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAppStore } from "@/lib/store"
import { GoogleLogin } from "@react-oauth/google"

interface RegisterScreenProps {
  onRegisterSuccess: () => void
  onBackToLogin: () => void
}

export function RegisterScreen({ onRegisterSuccess, onBackToLogin }: RegisterScreenProps) {
  const [formData, setFormData] = useState({ password: "", email: "", first_name: "", telefono: "", website_url: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [step, setStep] = useState<"form" | "verify">("form")
  const [otpCode, setOtpCode] = useState("")
  const [infoMsg, setInfoMsg] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  const signup = useAppStore((state) => state.signup)
  const verifyEmailCode = useAppStore((state) => state.verifyEmailCode)
  const resendVerificationEmail = useAppStore((state) => state.resendVerificationEmail)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  const handleRegister = async () => {
    setError("")
    setInfoMsg("")
    if (!formData.password || !formData.first_name || !formData.email) {
      setError("Nombre, correo y contraseña son obligatorios.")
      return
    }
    if (formData.password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.")
      return
    }
    setIsLoading(true)
    const success = await signup(formData)
    setIsLoading(false)
    if (success) {
      setStep("verify")
      setCooldown(60)
      setInfoMsg("Te enviamos un código de 6 dígitos y un enlace de verificación a tu correo.")
    } else {
      const storeErr = useAppStore.getState().lastAuthError
      setError(storeErr || "No pudimos crear la cuenta. Revisa tus datos.")
    }
  }

  const handleVerifyCode = async () => {
    setError("")
    setInfoMsg("")
    if (otpCode.length !== 6) {
      setError("Ingresa el código completo de 6 dígitos.")
      return
    }
    setIsLoading(true)
    const res = await verifyEmailCode({ email: formData.email.trim(), code: otpCode })
    setIsLoading(false)
    if (res.ok) {
      onRegisterSuccess()
    } else {
      setError(res.error || "Código incorrecto o expirado.")
    }
  }

  const handleResend = async () => {
    if (cooldown > 0) return
    setError("")
    const res = await resendVerificationEmail(formData.email.trim())
    if (res.ok) {
      setInfoMsg(res.message || "Te enviamos un nuevo código a tu correo.")
      setCooldown(60)
    } else {
      setError(res.error || "Espera unos segundos antes de reenviar.")
      if (res.retryAfter) setCooldown(res.retryAfter)
    }
  }

  return (
    <div className="min-h-screen bg-[#105238] flex flex-col items-center justify-center p-6">
      <div className="flex flex-col items-center mb-7">
        <div className="w-20 h-20 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-3 shadow-lg">
          <img src="/logo-white.png" alt="Palenque Go Logo" className="w-16 h-16 object-contain" />
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">
          Palenque<span className="text-[#8ee01a]">Go</span>
        </h1>
      </div>

      <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-xl">
        {step === "form" ? (
          <>
            <button
              type="button"
              onClick={onBackToLogin}
              className="flex items-center gap-2 text-slate-500 text-sm mb-4 hover:text-[#105238] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Volver al ingreso
            </button>
            <h2 className="text-xl font-bold text-[#105238] text-center mb-5">Crea tu cuenta</h2>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleRegister()
              }}
              className="space-y-3.5"
            >
              {/* Campo trampa anti-bots (invisible para humanos) */}
              <div
                aria-hidden="true"
                style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", overflow: "hidden" }}
              >
                <label htmlFor="register-website-url">Website</label>
                <input
                  id="register-website-url"
                  name="website_url"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formData.website_url}
                  onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="register-name" className="text-slate-600 text-xs font-semibold">Nombre Completo</Label>
                <Input
                  id="register-name"
                  name="name"
                  autoComplete="name"
                  placeholder="Ej: Enrique Pérez"
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  className="h-12 rounded-xl border-slate-200 bg-[#f8faf7]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="register-email" className="text-slate-600 text-xs font-semibold">Correo Electrónico</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#105238]" />
                  <Input
                    id="register-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="ejemplo@correo.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="pl-10 h-12 rounded-xl border-slate-200 bg-[#f8faf7]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="register-phone" className="text-slate-600 text-xs font-semibold">WhatsApp / Celular</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#105238]" />
                  <Input
                    id="register-phone"
                    name="tel"
                    type="tel"
                    autoComplete="tel"
                    placeholder="Ej: +503 7000-0000"
                    value={formData.telefono}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                    className="pl-10 h-12 rounded-xl border-slate-200 bg-[#f8faf7]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="register-password" className="text-slate-600 text-xs font-semibold">Contraseña (mín. 8 caracteres)</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#105238]" />
                  <Input
                    id="register-password"
                    name="new-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="pl-10 pr-10 h-12 rounded-xl border-slate-200 bg-[#f8faf7]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#105238] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-[#eaf0e2] border border-[#105238]/30 rounded-xl">
                  <AlertCircle className="w-4 h-4 text-[#105238] shrink-0" />
                  <span className="text-xs font-semibold text-[#105238]">{error}</span>
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 rounded-full bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold text-base mt-1 cursor-pointer"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creando cuenta...
                  </span>
                ) : (
                  "Registrarme"
                )}
              </Button>
            </form>

            <div className="space-y-3.5 mt-3.5">

              <div className="relative my-3">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-2 text-slate-500">O regístrate en 1 toque</span>
                </div>
              </div>

              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={async (credentialResponse) => {
                    if (credentialResponse.credential) {
                      const success = await useAppStore
                        .getState()
                        .loginWithGoogle(credentialResponse.credential)
                      if (success) onRegisterSuccess()
                      else setError("Error al registrarse con Google")
                    }
                  }}
                  onError={() => setError("Error en el registro con Google")}
                  theme="outline"
                  size="large"
                  shape="pill"
                  width="300"
                />
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setStep("form")}
              className="flex items-center gap-2 text-slate-500 text-xs hover:text-[#105238] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Cambiar correo
            </button>

            <div className="flex flex-col items-center text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-[#eaf0e2] flex items-center justify-center">
                <ShieldCheck className="w-7 h-7 text-[#105238]" />
              </div>
              <h2 className="text-xl font-extrabold text-[#105238]">Revisa tu correo</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Enviamos un código de 6 dígitos a <strong className="text-[#105238]">{formData.email}</strong>.
                Ingrésalo abajo o abre el botón del correo.
              </p>
            </div>

            <Input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              onKeyDown={(e) => e.key === "Enter" && handleVerifyCode()}
              className="h-14 text-center text-2xl font-black tracking-[0.5em] rounded-xl bg-[#eaf0e2]/60 border-[#aeb6a1] text-[#105238]"
            />

            {infoMsg && (
              <div className="p-2.5 rounded-xl bg-[#eaf0e2] text-xs font-medium text-[#105238] text-center">
                {infoMsg}
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 p-3 bg-[#eaf0e2] border border-[#105238]/30 rounded-xl">
                <AlertCircle className="w-4 h-4 text-[#105238] shrink-0" />
                <span className="text-xs font-semibold text-[#105238]">{error}</span>
              </div>
            )}

            <Button
              onClick={handleVerifyCode}
              disabled={isLoading || otpCode.length !== 6}
              className="w-full h-12 rounded-full bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold cursor-pointer"
            >
              {isLoading ? "Verificando..." : "Verificar y entrar"}
            </Button>

            <button
              type="button"
              onClick={handleResend}
              disabled={cooldown > 0}
              className="w-full py-2 text-xs font-bold text-[#105238] hover:underline disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {cooldown > 0 ? `Reenviar código en ${cooldown}s` : "Reenviar código"}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
