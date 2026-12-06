"use client"

import { Suspense, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAppStore } from "@/lib/store"

function ResetPasswordContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token") || ""
  const initialEmail = searchParams.get("email") || ""

  const confirmPasswordReset = useAppStore((s) => s.confirmPasswordReset)

  const [email, setEmail] = useState(initialEmail)
  const [code, setCode] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPass, setConfirmPass] = useState("")
  const [showPass, setShowPass] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [done, setDone] = useState(false)

  const handleSubmit = async () => {
    setError("")
    if (newPassword.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.")
      return
    }
    if (newPassword !== confirmPass) {
      setError("Las contraseñas no coinciden.")
      return
    }
    if (!token && (!email.trim() || code.length !== 6)) {
      setError("Ingresa tu correo y el código de 6 dígitos.")
      return
    }

    setSubmitting(true)
    const res = await confirmPasswordReset(
      token
        ? { token, new_password: newPassword }
        : { email: email.trim(), code: code.trim(), new_password: newPassword }
    )
    setSubmitting(false)

    if (res.ok) {
      setDone(true)
    } else {
      setError(res.error || "No pudimos actualizar tu contraseña. Solicita un nuevo código.")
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
        {done ? (
          <div className="py-6 flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#eaf0e2] flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9 text-[#105238]" />
            </div>
            <h2 className="text-xl font-extrabold text-[#105238]">¡Contraseña lista!</h2>
            <p className="text-sm text-slate-600">
              Tu nueva contraseña quedó guardada. Ya puedes iniciar sesión con tu correo electrónico.
            </p>
            <Button
              onClick={() => router.replace("/")}
              className="w-full h-12 rounded-full bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold"
            >
              Ir a Iniciar Sesión <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-[#eaf0e2] flex items-center justify-center">
                <KeyRound className="w-7 h-7 text-[#105238]" />
              </div>
              <h2 className="text-xl font-extrabold text-[#105238]">Define tu nueva contraseña</h2>
              <p className="text-xs text-slate-500">
                {email ? `Para ${email}` : "Crea una contraseña segura de al menos 8 caracteres."}
              </p>
            </div>

            <div className="space-y-3">
              {!token && (
                <>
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
                    placeholder="Código de 6 dígitos"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    className="h-12 text-center text-xl font-black tracking-[0.4em] rounded-xl bg-[#eaf0e2]/60 border-[#aeb6a1] text-[#105238]"
                  />
                </>
              )}

              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#105238]" />
                <Input
                  type={showPass ? "text" : "password"}
                  placeholder="Nueva contraseña (mín. 8 caracteres)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="pl-10 pr-10 h-12 rounded-xl bg-[#f8faf7] border-slate-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#105238]"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#105238]" />
                <Input
                  type={showPass ? "text" : "password"}
                  placeholder="Confirmar nueva contraseña"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  className="pl-10 h-12 rounded-xl bg-[#f8faf7] border-slate-200"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-[#eaf0e2] border border-[#105238]/25 text-xs font-semibold text-[#105238] text-center">
                  {error}
                </div>
              )}

              <Button
                onClick={handleSubmit}
                disabled={submitting || !newPassword || !confirmPass}
                className="w-full h-12 rounded-full bg-[#105238] hover:bg-[#0c3e2b] text-white font-bold"
              >
                {submitting ? "Guardando..." : "Guardar nueva contraseña"}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#105238]" />}>
      <ResetPasswordContent />
    </Suspense>
  )
}
