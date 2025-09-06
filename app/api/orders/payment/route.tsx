import { type NextRequest, NextResponse } from "next/server"
import { ethers } from "ethers"
import nodemailer from "nodemailer"
import { createServerClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"

// Rate limiting store (in-memory for simplicity)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()
const RATE_LIMIT_WINDOW = 60 * 1000 // 1 minute
const RATE_LIMIT_MAX = 5 // 5 requests per minute per IP

// Token configurations
const TOKEN_CONFIGS = {
  USDC: {
    decimals: 6,
    addresses: {
      arbitrum: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
      ronin: "0x0b7007c13325c48911f73a2dad5fa5dcbf808adc",
    },
  },
  USDT: {
    decimals: 6,
    addresses: {
      arbitrum: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
      ronin: "0xa8754b9fa15fc18bb59458815510e40a12cd2014",
    },
  },
  ETH: { decimals: 18, addresses: { arbitrum: "native", ronin: "native" } },
  RON: { decimals: 18, addresses: { ronin: "native" } },
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const record = rateLimitStore.get(ip)

  if (!record || now > record.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW })
    return true
  }

  if (record.count >= RATE_LIMIT_MAX) {
    return false
  }

  record.count++
  return true
}

async function verifyTransaction(
  txHash: string,
  chain: "arbitrum" | "ronin",
  expectedToken: string,
  expectedAmount: string,
  walletAddress: string,
) {
  const rpcUrl = chain === "arbitrum" ? process.env.ARBITRUM_RPC : process.env.RONIN_RPC
  const treasuryAddress = process.env.TREASURY_ADDRESS?.toLowerCase()

  if (!rpcUrl || !treasuryAddress) {
    throw new Error("Missing RPC URL or treasury address configuration")
  }

  const provider = new ethers.JsonRpcProvider(rpcUrl)

  try {
    // Get transaction and receipt
    const [tx, receipt] = await Promise.all([provider.getTransaction(txHash), provider.getTransactionReceipt(txHash)])

    if (!tx || !receipt) {
      throw new Error("Transaction not found")
    }

    // Check confirmations
    if (receipt.confirmations < 1) {
      throw new Error("Transaction not confirmed")
    }

    const tokenConfig = TOKEN_CONFIGS[expectedToken as keyof typeof TOKEN_CONFIGS]
    if (!tokenConfig) {
      throw new Error("Unsupported token")
    }

    // Verify native token transfers (ETH/RON)
    if (tokenConfig.addresses[chain] === "native") {
      if (tx.to?.toLowerCase() !== treasuryAddress) {
        throw new Error("Invalid recipient address")
      }

      const actualAmount = ethers.formatUnits(tx.value, tokenConfig.decimals)
      const expectedAmountFormatted = ethers.formatUnits(
        ethers.parseUnits(expectedAmount, tokenConfig.decimals),
        tokenConfig.decimals,
      )

      if (actualAmount !== expectedAmountFormatted) {
        throw new Error(`Amount mismatch: expected ${expectedAmountFormatted}, got ${actualAmount}`)
      }
    } else {
      // Verify ERC-20 token transfers
      const tokenAddress = tokenConfig.addresses[chain as keyof typeof tokenConfig.addresses]

      if (tx.to?.toLowerCase() !== tokenAddress?.toLowerCase()) {
        throw new Error("Invalid token contract address")
      }

      // Parse transfer event from logs
      const transferTopic = ethers.id("Transfer(address,address,uint256)")
      const transferLog = receipt.logs.find(
        (log) =>
          log.topics[0] === transferTopic &&
          log.topics[2] &&
          ethers.getAddress("0x" + log.topics[2].slice(26)) === treasuryAddress,
      )

      if (!transferLog) {
        throw new Error("Transfer to treasury not found in transaction logs")
      }

      const actualAmount = ethers.formatUnits(transferLog.data, tokenConfig.decimals)
      const expectedAmountFormatted = ethers.formatUnits(
        ethers.parseUnits(expectedAmount, tokenConfig.decimals),
        tokenConfig.decimals,
      )

      if (actualAmount !== expectedAmountFormatted) {
        throw new Error(`Amount mismatch: expected ${expectedAmountFormatted}, got ${actualAmount}`)
      }
    }

    return {
      verified: true,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString(),
    }
  } catch (error) {
    console.error("[v0] Transaction verification failed:", error)
    throw error
  }
}

async function sendConfirmationEmail(email: string, orderData: any, txHash: string) {
  const transporter = nodemailer.createTransporter({
    host: process.env.SMTP_HOST,
    port: Number.parseInt(process.env.SMTP_PORT || "587"),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })

  const mailOptions = {
    from: process.env.SMTP_USER,
    to: email,
    subject: "Dininho Fun World Store - Order Confirmation",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #8B5CF6;">Order Confirmation</h2>
        <p>Thank you for your purchase from Dininho Fun World Store!</p>
        
        <div style="background: #F3F4F6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Order Details:</h3>
          <p><strong>Order ID:</strong> ${orderData.id}</p>
          <p><strong>Transaction Hash:</strong> ${txHash}</p>
          <p><strong>Total Amount:</strong> ${orderData.total_amount} ${orderData.payment_token}</p>
        </div>

        <div style="background: #F3F4F6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Shipping Address:</h3>
          <p>${orderData.shipping_address.name}<br>
          ${orderData.shipping_address.address}<br>
          ${orderData.shipping_address.city}, ${orderData.shipping_address.state} ${orderData.shipping_address.zip}<br>
          ${orderData.shipping_address.country}</p>
        </div>

        <p>Your order will be processed and shipped within 3-5 business days.</p>
        <p>Thank you for supporting Dininho Fun World!</p>
      </div>
    `,
  }

  await transporter.sendMail(mailOptions)
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.ip || request.headers.get("x-forwarded-for") || "unknown"
    if (!checkRateLimit(ip)) {
      return NextResponse.json({ error: "Rate limit exceeded. Please try again later." }, { status: 429 })
    }

    const body = await request.json()
    const { txHash, walletAddress, token, expectedAmount, orderData, chain } = body

    // Validate required fields
    if (!txHash || !walletAddress || !token || !expectedAmount || !orderData || !chain) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Verify transaction on-chain
    console.log("[v0] Verifying transaction:", { txHash, chain, token, expectedAmount })
    const verification = await verifyTransaction(txHash, chain, token, expectedAmount, walletAddress)

    if (!verification.verified) {
      return NextResponse.json({ error: "Transaction verification failed" }, { status: 400 })
    }

    // Create Supabase client
    const cookieStore = cookies()
    const supabase = createServerClient(cookieStore)

    // Create order record in database
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        wallet_address: walletAddress.toLowerCase(),
        total_amount: expectedAmount,
        payment_token: token,
        payment_chain: chain,
        tx_hash: txHash,
        shipping_address: orderData.shippingAddress,
        order_items: orderData.items,
        status: "confirmed",
        paid: true,
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (orderError) {
      console.error("[v0] Database error:", orderError)
      return NextResponse.json({ error: "Failed to create order record" }, { status: 500 })
    }

    // Send confirmation email
    if (orderData.shippingAddress?.email) {
      try {
        await sendConfirmationEmail(orderData.shippingAddress.email, order, txHash)
        console.log("[v0] Confirmation email sent to:", orderData.shippingAddress.email)
      } catch (emailError) {
        console.error("[v0] Email sending failed:", emailError)
        // Don't fail the entire request if email fails
      }
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      message: "Payment verified and order created successfully",
    })
  } catch (error) {
    console.error("[v0] Payment verification error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Payment verification failed" },
      { status: 500 },
    )
  }
}
