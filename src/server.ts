import express from "express"
import cors from "cors"
import aiRoutes from "./routes/ai.routes"
import airdropRoute from "./routes/airdrop.route";

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use("/api/ai", aiRoutes)
app.use("/api", airdropRoute);


const PORT = process.env.PORT || 5000

app.listen(Number(PORT), () => {
  console.log(`Server running on http://localhost:${PORT}`)
})