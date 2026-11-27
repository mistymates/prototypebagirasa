"use client"

import { CheckCircle2, Store, Truck } from "lucide-react"
import { getDeliverySteps, getDeliveryStatusInfo, getMethodInfo } from "@/lib/donations/delivery"

export function DeliveryMethodBadge({ method }: { method?: string }) {
  const info = getMethodInfo(method)
  const Icon = method === "delivery" ? Truck : Store
  return (
    <span className={`text-xs px-2 py-1 rounded-full font-medium inline-flex items-center gap-1 ${info.className}`}>
      <Icon className="w-3.5 h-3.5" />
      {info.short}
    </span>
  )
}

export function DeliveryStatusBadge({ status }: { status?: string }) {
  const info = getDeliveryStatusInfo(status)
  return <span className={`text-xs px-2 py-1 rounded-full font-medium ${info.className}`}>{info.label}</span>
}

export function DeliveryStepper({ method, status }: { method?: string; status?: string }) {
  if (status === "rejected") return null
  const steps = getDeliverySteps(method)
  const currentIdx = Math.max(
    0,
    steps.findIndex((s) => s.key === status),
  )
  return (
    <div className="flex items-center flex-wrap gap-y-2 mt-3 mb-1">
      {steps.map((step, idx) => {
        const done = idx <= currentIdx
        const active = idx === currentIdx && status !== "completed"
        return (
          <div key={step.key} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all
                  ${done ? (active ? "bg-blue-500 text-white ring-2 ring-blue-300" : "bg-green-500 text-white") : "bg-gray-200 text-gray-400"}`}
              >
                {done && !active ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
              </div>
              <span className={`text-[10px] mt-1 ${done ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                {step.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div className={`h-0.5 w-8 mx-1 mb-4 transition-all ${idx < currentIdx ? "bg-green-500" : "bg-gray-200"}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}
