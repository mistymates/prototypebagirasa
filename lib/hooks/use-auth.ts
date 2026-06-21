"use client"

import { useCallback, useEffect, useState } from "react"
import { authApi } from "@/lib/api/auth"
import {
  AUTH_CHANGE_EVENT,
  getStoredProfile,
  getStoredToken,
  saveSession,
  type UserProfile,
} from "@/lib/auth/session"
import type { UserRole } from "@/lib/supabase/client"

export function useAuth() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [ready, setReady] = useState(false)

  const refresh = useCallback(async () => {
    const stored = getStoredProfile()
    if (stored?.full_name?.trim()) {
      setProfile(stored)
      return
    }

    const token = getStoredToken()
    if (token && token !== "dev-token") {
      try {
        const res = await authApi.getMe()
        const data = res.data.data as UserProfile
        saveSession(token, data)
        setProfile(data)
        return
      } catch {
        /* fallback ke stored */
      }
    }

    setProfile(stored)
  }, [])

  useEffect(() => {
    refresh().finally(() => setReady(true))

    const onAuthChange = () => {
      refresh()
    }
    window.addEventListener(AUTH_CHANGE_EVENT, onAuthChange)
    window.addEventListener("storage", (e) => {
      if (e.key === "bagirasa_profile") refresh()
    })
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, onAuthChange)
  }, [refresh])

  const userName = profile?.full_name?.trim() || "Pengguna"

  return {
    profile,
    ready,
    userRole: (profile?.role ?? "donor") as UserRole,
    userName,
    isLoggedIn: Boolean(profile),
  }
}
