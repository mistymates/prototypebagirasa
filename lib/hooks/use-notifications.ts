"use client"

import { useState, useCallback, useEffect } from "react"

export interface Notification {
  id: string
  type: "donation" | "request" | "system" | "alert"
  title: string
  message: string
  timestamp: string
  read: boolean
  actionUrl?: string
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  // Simulate real-time notifications
  useEffect(() => {
    const interval = setInterval(() => {
      // This is where you would fetch notifications from your API
      // For now, we're just maintaining the state
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const addNotification = useCallback((notification: Omit<Notification, "id" | "timestamp" | "read">) => {
    const newNotification: Notification = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: "Baru saja",
      read: false,
    }
    setNotifications((prev) => [newNotification, ...prev])
    setUnreadCount((prev) => prev + 1)
  }, [])

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id && !n.read ? { ...n, read: true } : n)))
    setUnreadCount((prev) => Math.max(0, prev - 1))
  }, [])

  const markAllAsRead = useCallback(() => {
    const unreadCount = notifications.filter((n) => !n.read).length
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    setUnreadCount(0)
  }, [notifications])

  const deleteNotification = useCallback(
    (id: string) => {
      const notification = notifications.find((n) => n.id === id)
      if (notification && !notification.read) {
        setUnreadCount((prev) => Math.max(0, prev - 1))
      }
      setNotifications((prev) => prev.filter((n) => n.id !== id))
    },
    [notifications],
  )

  return {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  }
}
