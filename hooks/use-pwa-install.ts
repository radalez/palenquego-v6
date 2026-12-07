"use client"

import { useState, useEffect, useCallback } from "react"

export type PwaPlatform = "ios" | "android" | "desktop"

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>
}

declare global {
  interface Window {
    __deferredPwaPrompt?: BeforeInstallPromptEvent | null
    deferredPrompt?: BeforeInstallPromptEvent | null
    __pwaInstalled?: boolean
  }
}

export function detectPwaPlatform(): PwaPlatform {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return "desktop"
  }
  const ua = navigator.userAgent || ""
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  if (isIOS && !(window as any).MSStream) {
    return "ios"
  }
  if (/Android/i.test(ua)) {
    return "android"
  }
  return "desktop"
}

export function checkIsStandalone(): boolean {
  if (typeof window === "undefined") return false
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: window-controls-overlay)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    (navigator as any).standalone === true
  )
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isStandalone, setIsStandalone] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)
  const [platform, setPlatform] = useState<PwaPlatform>("desktop")
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return

    const detectedPlatform = detectPwaPlatform()
    setPlatform(detectedPlatform)

    const standalone = checkIsStandalone()
    setIsStandalone(standalone)

    const existingPrompt = window.__deferredPwaPrompt || window.deferredPrompt || null
    if (existingPrompt) {
      setDeferredPrompt(existingPrompt)
    }

    if (standalone || window.__pwaInstalled) {
      setIsInstalled(true)
    } else if ("getInstalledRelatedApps" in navigator) {
      ;(navigator as any)
        .getInstalledRelatedApps()
        .then((apps: any[]) => {
          if (Array.isArray(apps) && apps.length > 0) {
            window.__pwaInstalled = true
            setIsInstalled(true)
          } else if (!checkIsStandalone()) {
            setIsInstalled(false)
          }
        })
        .catch(() => {})
    }

    setIsReady(true)

    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      const promptEvent = e as BeforeInstallPromptEvent
      window.__deferredPwaPrompt = promptEvent
      window.deferredPrompt = promptEvent
      setDeferredPrompt(promptEvent)
      if (!checkIsStandalone()) {
        window.__pwaInstalled = false
        setIsInstalled(false)
      }
      window.dispatchEvent(new CustomEvent("pwa-prompt-available", { detail: promptEvent }))
    }

    const onPromptAvailable = (e: Event) => {
      const customEvent = e as CustomEvent<BeforeInstallPromptEvent>
      const promptEvent = customEvent.detail || window.__deferredPwaPrompt || window.deferredPrompt || null
      if (promptEvent) {
        setDeferredPrompt(promptEvent)
        if (!checkIsStandalone()) {
          setIsInstalled(false)
        }
      }
    }

    const onAppInstalled = () => {
      window.__pwaInstalled = true
      window.__deferredPwaPrompt = null
      window.deferredPrompt = null
      setDeferredPrompt(null)
      setIsInstalled(true)
    }

    const mediaQuery = window.matchMedia("(display-mode: standalone)")
    const onDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsStandalone(true)
        setIsInstalled(true)
      }
    }

    window.addEventListener("beforeinstallprompt", onBeforeInstall)
    window.addEventListener("pwa-prompt-available", onPromptAvailable)
    window.addEventListener("appinstalled", onAppInstalled)
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", onDisplayModeChange)
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall)
      window.removeEventListener("pwa-prompt-available", onPromptAvailable)
      window.removeEventListener("appinstalled", onAppInstalled)
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener("change", onDisplayModeChange)
      }
    }
  }, [])

  const promptInstall = useCallback(async (): Promise<"accepted" | "dismissed" | "unavailable"> => {
    if (isStandalone || isInstalled) {
      return "accepted"
    }

    const promptEvent =
      deferredPrompt ||
      (typeof window !== "undefined" ? window.__deferredPwaPrompt || window.deferredPrompt : null)

    if (!promptEvent) {
      return "unavailable"
    }

    try {
      await promptEvent.prompt()
      const choice = await promptEvent.userChoice
      window.__deferredPwaPrompt = null
      window.deferredPrompt = null
      setDeferredPrompt(null)

      if (choice?.outcome === "accepted") {
        window.__pwaInstalled = true
        setIsInstalled(true)
        return "accepted"
      }
      return "dismissed"
    } catch (err) {
      console.warn("[PWA] Error al lanzar prompt de instalación:", err)
      return "unavailable"
    }
  }, [deferredPrompt, isInstalled, isStandalone])

  return {
    isReady,
    platform,
    isStandalone,
    isInstalled: isInstalled || isStandalone,
    canNativeInstall: Boolean(deferredPrompt),
    promptInstall,
  }
}
