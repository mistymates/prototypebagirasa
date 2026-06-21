import express from "express"
import cors from "cors"
import helmet from "helmet"
import morgan from "morgan"
import env from "./config/env.js"
import apiRoutes from "./routes/index.js"
import { errorHandler } from "./middleware/errorHandler.js"

const app = express()

app.use(helmet())
app.use(
  cors({
    origin: env.corsOrigin,
    credentials: true,
  }),
)
app.use(morgan(env.nodeEnv === "development" ? "dev" : "combined"))
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true }))

app.use("/api", apiRoutes)

app.use(errorHandler)

export default app
