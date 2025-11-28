"use client"

import { useState } from "react"
import { Bell, X, Check, AlertCircle, CheckCircle2, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface Notification {
  id: string
  type: "donation" | "request" | "system" | "alert"
  title: string
  message: string
  timestamp: string
  read: boolean
  actionUrl?: string
}

interface NotificationCenterProps {
  notifications?: Notification[]
}

export function NotificationCenter({ notifications: initialNotifications = [] }: NotificationCenterProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      type: "donation",
      title: "Donasi Terverifikasi",
      message: "Donasi Nasi Goreng Anda telah diverifikasi admin dan siap untuk didistribusikan.",
      timestamp: "5 menit lalu",
      read: false,
      actionUrl: "/donor/riwayat",
    },
    {
      id: "2",
      type: "request",
      title: "Permohonan Diterima",
      message: "Permohonan Anda untuk donasi Sup Ayam telah diterima. Tunggu konfirmasi selanjutnya.",
      timestamp: "1 jam lalu",
      read: false,
      actionUrl: "/recipient/permohonan",
    },
    {
      id: "3",
      type: "alert",
      title: "Donasi Akan Kedaluwarsa",
      message: "Donasi Anda akan kedaluwarsa dalam 2 jam. Pastikan ada penerima yang sudah siap.",
      timestamp: "2 jam lalu",
      read: true,
      actionUrl: "/donor/lacakan/1",
    },
    {
      id: "4",
      type: "system",
      title: "Update Platform",
      message: "Fitur tracking real-time telah ditambahkan untuk pengalaman yang lebih baik.",
      timestamp: "1 hari lalu",
      read: true,
    },
    ...initialNotifications,
  ])

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAsRead = (id: string) => {
    setNotifications(notifications.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })))
  }

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter((n) => n.id !== id))
  }

  const getIcon = (type: string) => {
    switch (type) {
      case "donation":
        return <CheckCircle2 className="w-5 h-5 text-green-600" />
      case "request":
        return <Check className="w-5 h-5 text-blue-600" />
      case "alert":
        return <AlertCircle className="w-5 h-5 text-amber-600" />
      case "system":
        return <Clock className="w-5 h-5 text-muted-foreground" />
      default:
        return <Bell className="w-5 h-5" />
    }
  }

  return (
    <div className="relative">
      {/* Bell Icon Button */}
      <button onClick={() => setIsOpen(!isOpen)} className="relative p-2 rounded-full hover:bg-secondary transition">
        <Bell className="w-6 h-6 text-foreground" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-12 w-96 max-h-96 bg-card border border-border rounded-lg shadow-lg overflow-hidden z-50">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="font-semibold text-foreground">Notifikasi</h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <Button size="sm" variant="ghost" onClick={markAllAsRead} className="text-xs">
                  Tandai Semua
                </Button>
              )}
              <button onClick={() => setIsOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="overflow-y-auto max-h-80">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>Tidak ada notifikasi</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-b hover:bg-secondary/50 transition cursor-pointer ${
                    !notification.read ? "bg-secondary/20" : ""
                  }`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 mt-1">{getIcon(notification.type)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-1">
                        <p className="font-semibold text-foreground text-sm">{notification.title}</p>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteNotification(notification.id)
                          }}
                          className="flex-shrink-0 ml-2"
                        >
                          <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{notification.message}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">{notification.timestamp}</span>
                        {!notification.read && <span className="w-2 h-2 bg-primary rounded-full" />}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="p-3 border-t text-center">
              <Button variant="ghost" size="sm" className="text-xs w-full">
                Lihat Semua Notifikasi
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
