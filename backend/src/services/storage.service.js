import { getSupabase } from "../config/supabase.js"
import { ApiError } from "../middleware/errorHandler.js"

const BUCKET = "donation-images"

/** @param folder sub-folder di bucket, mis. id donatur atau "proofs/<id penerima>" */
export async function uploadDonationImage(imageInput, folder) {
  if (!imageInput) return null

  if (imageInput.startsWith("http://") || imageInput.startsWith("https://")) {
    return imageInput
  }

  if (!imageInput.startsWith("data:image")) {
    return imageInput
  }

  const supabase = getSupabase()
  const match = imageInput.match(/^data:(image\/\w+);base64,(.+)$/)
  if (!match) throw new ApiError(400, "Format gambar tidak valid")

  const contentType = match[1]
  const ext = contentType.split("/")[1] || "jpg"
  const buffer = Buffer.from(match[2], "base64")
  const path = `${folder}/${Date.now()}.${ext}`

  const { error } = await supabase.storage.from(BUCKET).upload(path, buffer, {
    contentType,
    upsert: false,
  })

  if (error) {
    if (error.message?.includes("Bucket not found")) {
      throw new ApiError(
        503,
        `Bucket "${BUCKET}" belum dibuat di Supabase Storage. Jalankan supabase/storage-setup.sql`,
      )
    }
    throw new ApiError(500, error.message)
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return data.publicUrl
}
