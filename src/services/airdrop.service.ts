import { ethers } from "ethers"
import dotenv from "dotenv"

dotenv.config()

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL)

const wallet = new ethers.Wallet(
  process.env.PRIVATE_KEY!,
  provider
)

export const getBalance = async (address: string) => {
  return await provider.getBalance(address)
}

export const sendNativeAirdrop = async (to: string) => {
  const amount = ethers.parseEther(process.env.AIRDROP_AMOUNT || "0.01")

  const tx = await wallet.sendTransaction({
    to,
    value: amount
  })

  await tx.wait()

  return tx.hash
}