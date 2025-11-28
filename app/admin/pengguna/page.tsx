"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Search, Ban, CheckCircle2 } from "lucide-react"

export default function UserManagementPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedRole, setSelectedRole] = useState("all")

  const users = [
    {
      id: 1,
      name: "Restoran Mak Cik",
      email: "makcik@restaurant.com",
      phone: "+62 812-1234-5678",
      role: "donor",
      joinDate: "2024-09-15",
      status: "active",
      donations: 24,
      totalFoodDonated: "320 porsi",
    },
    {
      id: 2,
      name: "Budi Santoso",
      email: "budi@example.com",
      phone: "+62 812-9876-5432",
      role: "recipient",
      joinDate: "2024-10-01",
      status: "active",
      requestsAccepted: 8,
      totalFoodReceived: "156 porsi",
    },
    {
      id: 3,
      name: "Dapur Bersama",
      email: "dapur@bersama.com",
      phone: "+62 812-5555-6666",
      role: "donor",
      joinDate: "2024-08-20",
      status: "active",
      donations: 18,
      totalFoodDonated: "280 porsi",
    },
    {
      id: 4,
      name: "Toko Buah Segar",
      email: "toko@buah.com",
      phone: "+62 812-7777-8888",
      role: "donor",
      joinDate: "2024-09-30",
      status: "suspended",
      donations: 5,
      totalFoodDonated: "45 kg",
    },
    {
      id: 5,
      name: "Siti Nurhaliza",
      email: "siti@example.com",
      phone: "+62 812-1111-2222",
      role: "recipient",
      joinDate: "2024-11-01",
      status: "active",
      requestsAccepted: 3,
      totalFoodReceived: "42 porsi",
    },
  ]

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRole = selectedRole === "all" || u.role === selectedRole
    return matchesSearch && matchesRole
  })

  const getRoleLabel = (role: string) => {
    return role === "donor" ? "Donatur" : role === "recipient" ? "Penerima" : "Admin"
  }

  return (
    <>
      <Navbar userRole="admin" userName="Admin Panel" />
      <div className="min-h-screen bg-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Manajemen Pengguna</h1>
            <p className="text-muted-foreground">Kelola semua pengguna platform BagiRasa</p>
          </div>

          {/* Search & Filter */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">Cari Pengguna</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Cari nama atau email..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">
                    Filter Berdasarkan Role
                  </label>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground"
                  >
                    <option value="all">Semua Role</option>
                    <option value="donor">Donatur</option>
                    <option value="recipient">Penerima</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-muted-foreground">Total Pengguna</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{users.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-muted-foreground">Donatur</p>
                  <p className="text-3xl font-bold text-foreground mt-1">
                    {users.filter((u) => u.role === "donor").length}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-muted-foreground">Penerima</p>
                  <p className="text-3xl font-bold text-foreground mt-1">
                    {users.filter((u) => u.role === "recipient").length}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Users Table */}
          <Card>
            <CardHeader>
              <CardTitle>Daftar Pengguna</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold">Nama</th>
                      <th className="text-left py-3 px-4 font-semibold">Email</th>
                      <th className="text-left py-3 px-4 font-semibold">Role</th>
                      <th className="text-left py-3 px-4 font-semibold">Status</th>
                      <th className="text-left py-3 px-4 font-semibold">Bergabung</th>
                      <th className="text-left py-3 px-4 font-semibold">Aktivitas</th>
                      <th className="text-left py-3 px-4 font-semibold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="border-b hover:bg-secondary/50 transition">
                        <td className="py-4 px-4">
                          <p className="font-medium text-foreground">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.phone}</p>
                        </td>
                        <td className="py-4 px-4 text-sm text-muted-foreground">{user.email}</td>
                        <td className="py-4 px-4">
                          <span className="text-xs px-2 py-1 rounded-full bg-primary/20 text-primary">
                            {getRoleLabel(user.role)}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`text-xs px-2 py-1 rounded-full font-medium ${
                              user.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                            }`}
                          >
                            {user.status === "active" ? "Aktif" : "Suspend"}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-sm text-muted-foreground">{user.joinDate}</td>
                        <td className="py-4 px-4 text-sm">
                          {user.role === "donor" ? (
                            <span>{(user as any).donations} donasi</span>
                          ) : (
                            <span>{(user as any).requestsAccepted} permohonan</span>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="text-xs bg-transparent">
                              Edit
                            </Button>
                            {user.status === "active" ? (
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-xs text-red-600 hover:text-red-700 bg-transparent"
                              >
                                <Ban className="w-3 h-3" />
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-xs text-green-600 hover:text-green-700 bg-transparent"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
