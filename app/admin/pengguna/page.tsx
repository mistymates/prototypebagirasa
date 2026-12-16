"use client"

import { useCallback, useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Search, Ban, CheckCircle2, Loader2 } from "lucide-react"
import { adminApi } from "@/lib/api/admin"

type UserRow = {
  id: string
  name: string
  email: string
  phone: string
  role: string
  status: string
  joinDate: string
  donations: number
  requestsAccepted: number
}

export default function UserManagementPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedRole, setSelectedRole] = useState("all")
  const [users, setUsers] = useState<UserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const loadUsers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await adminApi.listUsers({
        search: searchQuery || undefined,
        role: selectedRole === "all" ? undefined : selectedRole,
      })
      setUsers(res.data.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat pengguna")
    } finally {
      setLoading(false)
    }
  }, [searchQuery, selectedRole])

  useEffect(() => {
    const timer = setTimeout(loadUsers, 300)
    return () => clearTimeout(timer)
  }, [loadUsers])

  const handleToggleStatus = async (user: UserRow) => {
    const nextStatus = user.status === "active" ? "suspended" : "active"
    setUpdatingId(user.id)
    try {
      await adminApi.updateUserStatus(user.id, nextStatus)
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u)))
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal mengubah status")
    } finally {
      setUpdatingId(null)
    }
  }

  const getRoleLabel = (role: string) => {
    return role === "donor" ? "Donatur" : role === "recipient" ? "Penerima" : "Admin"
  }

  return (
    <>
      <Navbar userRole="admin" />
      <div className="min-h-screen app-canvas">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-daun">Manajemen Pengguna</h1>
            <p className="text-muted-foreground">Kelola semua pengguna platform BagiRasa</p>
          </div>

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

          <Card>
            <CardHeader>
              <CardTitle>Daftar Pengguna</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-12 text-muted-foreground">
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Memuat pengguna...
                </div>
              ) : error ? (
                <div className="text-center py-12">
                  <p className="text-red-600 mb-4">{error}</p>
                  <Button variant="outline" onClick={loadUsers}>
                    Coba lagi
                  </Button>
                </div>
              ) : users.length === 0 ? (
                <p className="text-center py-12 text-muted-foreground">Belum ada pengguna terdaftar.</p>
              ) : (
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
                      {users.map((user) => (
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
                              <span>{user.donations} donasi</span>
                            ) : user.role === "recipient" ? (
                              <span>{user.requestsAccepted} permohonan</span>
                            ) : (
                              <span>—</span>
                            )}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex gap-2">
                              {user.role !== "admin" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-xs bg-transparent"
                                  disabled={updatingId === user.id}
                                  onClick={() => handleToggleStatus(user)}
                                >
                                  {updatingId === user.id ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : user.status === "active" ? (
                                    <Ban className="w-3 h-3 text-red-600" />
                                  ) : (
                                    <CheckCircle2 className="w-3 h-3 text-green-600" />
                                  )}
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
