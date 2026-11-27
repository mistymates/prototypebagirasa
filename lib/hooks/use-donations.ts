"use client"

import { useCallback, useEffect, useState } from "react"
import { adminApi } from "@/lib/api/admin"
import { donorApi } from "@/lib/api/donor"
import { recipientApi } from "@/lib/api/recipient"
import {
  DONATIONS_CHANGE_EVENT,
  addDonation as addLocal,
  deleteDonation as deleteLocal,
  getDonations as getLocal,
  updateDonationStatus as updateLocal,
} from "@/lib/donations/store"
import type { Donation, DonationStatus } from "@/lib/donations/types"
import { STORAGE_KEY } from "@/lib/donations/store"
import { getSupabaseClient } from "@/lib/supabase/client"

export type DonationsScope = "admin" | "donor" | "recipient"

export function useDonations(scope: DonationsScope = "admin") {
  const [donations, setDonations] = useState<Donation[]>([])
  const [ready, setReady] = useState(false)
  const [useApi, setUseApi] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setError(null)
    try {
      let data: Donation[] = []
      if (scope === "admin") {
        const res = await adminApi.listDonations()
        data = res.data.data
      } else if (scope === "donor") {
        const res = await donorApi.listDonations()
        data = res.data.data
      } else {
        const res = await recipientApi.listDonations()
        data = res.data.data
      }
      setDonations(data)
      setUseApi(true)
    } catch (err) {
      setDonations(getLocal())
      setUseApi(false)
      const msg = err instanceof Error ? err.message : ""
      const friendly =
        msg.includes("WebSocket") || msg.includes("ECONNREFUSED")
          ? "Backend belum jalan atau Supabase perlu di-restart. Data ditampilkan dari penyimpanan lokal."
          : msg || "Gagal memuat dari API, memakai data lokal"
      setError(friendly)
    } finally {
      setReady(true)
    }
  }, [scope])

  useEffect(() => {
    refresh()

    const onStorage = (e: StorageEvent) => {
      if (!useApi && e.key === STORAGE_KEY) refresh()
    }
    const onCustom = () => {
      if (!useApi) refresh()
    }
    window.addEventListener("storage", onStorage)
    window.addEventListener(DONATIONS_CHANGE_EVENT, onCustom)

    let pollingInterval: ReturnType<typeof setInterval> | null = null

    if (useApi) {
      const supabase = getSupabaseClient()
      if (supabase) {
        const channel = supabase
          .channel(`donations-realtime-${scope}`)
          .on("postgres_changes", { event: "*", schema: "public", table: "donations" }, () => {
            refresh()
          })
          .subscribe()
        return () => {
          window.removeEventListener("storage", onStorage)
          window.removeEventListener(DONATIONS_CHANGE_EVENT, onCustom)
          supabase.removeChannel(channel)
        }
      } else {
        // Fallback: polling setiap 30 detik jika Supabase Realtime tidak tersedia
        pollingInterval = setInterval(refresh, 30_000)
      }
    }

    return () => {
      window.removeEventListener("storage", onStorage)
      window.removeEventListener(DONATIONS_CHANGE_EVENT, onCustom)
      if (pollingInterval) clearInterval(pollingInterval)
    }
  }, [refresh, useApi, scope])

  const updateDonationStatus = async (
    id: string,
    status: DonationStatus,
    extra?: { rejectionReason?: string },
  ) => {
    if (useApi && scope === "admin") {
      await adminApi.verifyDonation(id, {
        approved: status === "verified",
        rejectionReason: extra?.rejectionReason,
      })
    } else {
      updateLocal(id, status, extra)
    }
    await refresh()
  }

  const addDonation = async (input: Parameters<typeof addLocal>[0]) => {
    if (useApi && scope === "donor") {
      await donorApi.createDonation(input as Record<string, unknown>)
    } else {
      addLocal(input)
    }
    await refresh()
  }

  const deleteDonation = async (id: string) => {
    if (useApi && scope === "donor") {
      await donorApi.deleteDonation(id)
    } else {
      deleteLocal(id)
    }
    await refresh()
  }

  return {
    donations,
    ready,
    useApi,
    error,
    refresh,
    pending: donations.filter((d) => d.status === "pending"),
    verified: donations.filter((d) => d.status === "verified"),
    rejected: donations.filter((d) => d.status === "rejected"),
    updateDonationStatus,
    addDonation,
    deleteDonation,
    getDonationById: (id: string) => donations.find((d) => d.id === id),
  }
}
