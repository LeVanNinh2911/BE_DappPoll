import express from "express"
import { airdropController } from "../controllers/airdrop.controller"

const router = express.Router()

router.post("/airdrop", airdropController)

export default router