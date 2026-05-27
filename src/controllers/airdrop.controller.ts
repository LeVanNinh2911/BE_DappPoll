import { Request, Response } from "express"
import { db } from "../config/db"
import { getBalance, sendNativeAirdrop } from "../services/airdrop.service"
import { ethers } from "ethers"

export const airdropController = async (req: Request, res: Response) => {
  try {
    const { address } = req.body

    if (!address || !ethers.isAddress(address)) {
      return res.status(400).json({ message: "Invalid address" })
    }

    // 1. check DB (đã nhận chưa)
    const [rows]: any = await db.query(
      "SELECT * FROM airdrops WHERE address = ?",
      [address]
    )

    if (rows.length > 0) {
      return res.json({
        message: "Already received airdrop"
      })
    }

    // 2. check balance (tránh spam)
    const balance = await getBalance(address)

    const minBalance = ethers.parseEther(
      process.env.MIN_BALANCE || "0.005"
    )

    if (balance >= minBalance) {
      return res.json({
        message: "User already has enough gas"
      })
    }

    // 3. gửi token
    const txHash = await sendNativeAirdrop(address)

    // 4. lưu DB
    await db.query(
      "INSERT INTO airdrops (address, tx_hash) VALUES (?, ?)",
      [address, txHash]
    )

    return res.json({
      message: "Airdrop success",
      txHash
    })
  } catch (err: any) {
    console.error(err)

    return res.status(500).json({
      message: "Airdrop failed",
      error: err.message
    })
  }
}