"use client"

import type React from "react"

import { Navbar } from "@/components/navbar"

export default function UserLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // TODO: Get actual user role and name from auth context
  const userRole = "donor" as const
  const userName = "John Doe"

  return (
    <>
      <Navbar userRole={userRole} userName={userName} />
      {children}
    </>
  )
}
