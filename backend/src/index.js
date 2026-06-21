import app from "./app.js"
import env from "./config/env.js"
import { isSupabaseConfigured } from "./config/supabase.js"

const port = env.port

app.listen(port, () => {
  console.log(`BagiRasa API listening on http://localhost:${port}`)
  console.log(`Health: http://localhost:${port}/api/health`)
  if (!isSupabaseConfigured()) {
    console.warn("⚠ SUPABASE_URL / SERVICE_ROLE_KEY belum diisi — endpoint DB akan error")
  }
  if (env.devAuthBypass) {
    console.log("Dev auth bypass aktif — gunakan header X-Dev-Role / X-Dev-User-Id")
  }
})
