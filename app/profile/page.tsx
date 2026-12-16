"use client"

import { useEffect, useState } from "react"
import { getStoredProfile, saveSession, getStoredToken, USERNAME_REGEX } from "@/lib/auth/session"
import { useAuth } from "@/lib/hooks/use-auth"
import { authApi } from "@/lib/api/auth"
import { getSupabaseClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Navbar } from "@/components/navbar"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2, ArrowLeft, User, Lock, Bell, MapPin, Loader2 } from "lucide-react"
import Link from "next/link"

export default function ProfilePage() {
  const { userRole } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [profileMsg, setProfileMsg] = useState<{ type: "error" | "success"; text: string } | null>(null)
  const [passwordMsg, setPasswordMsg] = useState<{ type: "error" | "success"; text: string } | null>(null)
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  const [profileData, setProfileData] = useState({
    fullName: "",
    username: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    province: "",
  })

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  useEffect(() => {
    const p = getStoredProfile()
    if (p) {
      setProfileData({
        fullName: p.full_name || "",
        username: p.username || "",
        email: p.email || "",
        phone: p.phone || "",
        address: p.address || "",
        city: p.city || "",
        province: p.province || "",
      })
    }
  }, [])

  const handleSaveProfile = async () => {
    setIsSaving(true)
    setProfileMsg(null)
    try {
      if (profileData.username && !USERNAME_REGEX.test(profileData.username)) {
        throw new Error("Username harus 3–30 karakter: huruf kecil, angka, titik, atau garis bawah")
      }
      const res = await authApi.updateMe({
        fullName: profileData.fullName,
        username: profileData.username || undefined,
        phone: profileData.phone,
        address: profileData.address,
        city: profileData.city,
        province: profileData.province,
      })
      const token = getStoredToken()
      const stored = getStoredProfile()
      if (token && stored) {
        saveSession(token, {
          ...stored,
          full_name: profileData.fullName,
          username: res.data.data?.username ?? (profileData.username || stored.username),
          phone: profileData.phone || undefined,
          address: profileData.address || undefined,
          city: profileData.city || undefined,
          province: profileData.province || undefined,
        })
      }
      setProfileMsg({ type: "success", text: "Profil berhasil disimpan" })
      setIsEditing(false)
    } catch (err) {
      setProfileMsg({ type: "error", text: err instanceof Error ? err.message : "Gagal menyimpan profil" })
    } finally {
      setIsSaving(false)
    }
  }

  const handleChangePassword = async () => {
    setPasswordMsg(null)

    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setPasswordMsg({ type: "error", text: "Semua field password harus diisi" })
      return
    }
    if (passwordData.newPassword.length < 8) {
      setPasswordMsg({ type: "error", text: "Password baru minimal 8 karakter" })
      return
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMsg({ type: "error", text: "Konfirmasi password tidak cocok" })
      return
    }

    setIsChangingPassword(true)
    try {
      const supabase = getSupabaseClient()
      if (!supabase) throw new Error("Layanan autentikasi tidak tersedia")

      const stored = getStoredProfile()
      if (!stored?.email) throw new Error("Email tidak ditemukan")

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: stored.email,
        password: passwordData.currentPassword,
      })
      if (signInError) {
        setPasswordMsg({ type: "error", text: "Password saat ini salah" })
        return
      }

      const { error: updateError } = await supabase.auth.updateUser({ password: passwordData.newPassword })
      if (updateError) throw new Error(updateError.message)

      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" })
      setPasswordMsg({ type: "success", text: "Password berhasil diubah" })
    } catch (err) {
      setPasswordMsg({ type: "error", text: err instanceof Error ? err.message : "Gagal mengubah password" })
    } finally {
      setIsChangingPassword(false)
    }
  }

  const dashboardHref =
    userRole === "admin" ? "/admin/dashboard" : userRole === "recipient" ? "/recipient/dashboard" : "/donor/dashboard"

  return (
    <>
      <Navbar userRole={userRole} />
      <div className="min-h-screen app-canvas py-8">
        <div className="max-w-2xl mx-auto px-4">
          <Link href={dashboardHref} className="inline-flex items-center gap-2 text-primary hover:underline mb-6">
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </Link>

          <div className="space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-daun">Profil Saya</h1>
              <p className="text-muted-foreground">Kelola informasi akun dan preferensi Anda</p>
            </div>

            <Tabs defaultValue="profile" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="profile" className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">Profil</span>
                </TabsTrigger>
                <TabsTrigger value="security" className="flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  <span className="hidden sm:inline">Keamanan</span>
                </TabsTrigger>
                <TabsTrigger value="notifications" className="flex items-center gap-2">
                  <Bell className="w-4 h-4" />
                  <span className="hidden sm:inline">Notifikasi</span>
                </TabsTrigger>
              </TabsList>

              {/* Profile Tab */}
              <TabsContent value="profile">
                <Card>
                  <CardHeader>
                    <CardTitle>Informasi Profil</CardTitle>
                    <CardDescription>Update informasi pribadi Anda</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {profileMsg && (
                      <Alert variant={profileMsg.type === "error" ? "destructive" : "default"}>
                        {profileMsg.type === "error" ? (
                          <AlertCircle className="h-4 w-4" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        <AlertDescription>{profileMsg.text}</AlertDescription>
                      </Alert>
                    )}

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Nama Lengkap</Label>
                        <Input
                          id="fullName"
                          value={profileData.fullName}
                          onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                          disabled={!isEditing || isSaving}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input
                          id="username"
                          autoCapitalize="none"
                          placeholder="Buat username untuk login"
                          maxLength={30}
                          value={profileData.username}
                          onChange={(e) =>
                            setProfileData({ ...profileData, username: e.target.value.toLowerCase().replace(/\s/g, "") })
                          }
                          disabled={!isEditing || isSaving}
                        />
                        <p className="text-xs text-muted-foreground">Bisa dipakai untuk login selain email</p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" value={profileData.email} disabled={true} />
                        <p className="text-xs text-muted-foreground">Email tidak dapat diubah</p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Nomor Telepon</Label>
                        <Input
                          id="phone"
                          value={profileData.phone}
                          onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                          disabled={!isEditing || isSaving}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="city">Kota</Label>
                        <Input
                          id="city"
                          value={profileData.city}
                          onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                          disabled={!isEditing || isSaving}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address" className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        Alamat Lengkap
                      </Label>
                      <Input
                        id="address"
                        value={profileData.address}
                        onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                        disabled={!isEditing || isSaving}
                        placeholder="Jalan, Nomor, RT/RW"
                      />
                    </div>

                    <div className="pt-4">
                      {isEditing ? (
                        <div className="flex gap-3">
                          <Button onClick={handleSaveProfile} disabled={isSaving}>
                            {isSaving ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Menyimpan...
                              </>
                            ) : (
                              "Simpan Perubahan"
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setIsEditing(false)
                              setProfileMsg(null)
                            }}
                            disabled={isSaving}
                          >
                            Batal
                          </Button>
                        </div>
                      ) : (
                        <Button onClick={() => setIsEditing(true)}>Edit Profil</Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Security Tab */}
              <TabsContent value="security">
                <Card>
                  <CardHeader>
                    <CardTitle>Keamanan Akun</CardTitle>
                    <CardDescription>Kelola password dan pengaturan keamanan</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {passwordMsg && (
                      <Alert variant={passwordMsg.type === "error" ? "destructive" : "default"}>
                        {passwordMsg.type === "error" ? (
                          <AlertCircle className="h-4 w-4" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        <AlertDescription>{passwordMsg.text}</AlertDescription>
                      </Alert>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Password Saat Ini</Label>
                      <Input
                        id="currentPassword"
                        type="password"
                        placeholder="••••••••"
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                        disabled={isChangingPassword}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="newPassword">Password Baru</Label>
                      <Input
                        id="newPassword"
                        type="password"
                        placeholder="••••••••"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                        disabled={isChangingPassword}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Konfirmasi Password Baru</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        placeholder="••••••••"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                        disabled={isChangingPassword}
                      />
                    </div>

                    <Button className="w-full" onClick={handleChangePassword} disabled={isChangingPassword}>
                      {isChangingPassword ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Mengubah Password...
                        </>
                      ) : (
                        "Ubah Password"
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Notifications Tab */}
              <TabsContent value="notifications">
                <Card>
                  <CardHeader>
                    <CardTitle>Preferensi Notifikasi</CardTitle>
                    <CardDescription>Atur notifikasi yang ingin Anda terima</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Notifikasi Donasi</p>
                        <p className="text-sm text-muted-foreground">Pemberitahuan status donasi Anda</p>
                      </div>
                      <input type="checkbox" defaultChecked className="w-4 h-4" />
                    </div>

                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Email Penting</p>
                        <p className="text-sm text-muted-foreground">Email tentang akun dan keamanan</p>
                      </div>
                      <input type="checkbox" defaultChecked className="w-4 h-4" />
                    </div>

                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Penawaran & Update</p>
                        <p className="text-sm text-muted-foreground">Promo dan update terbaru dari BagiRasa</p>
                      </div>
                      <input type="checkbox" className="w-4 h-4" />
                    </div>

                    <Button className="w-full">Simpan Preferensi</Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </>
  )
}
