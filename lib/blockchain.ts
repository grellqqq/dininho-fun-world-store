import { ethers } from "ethers"
import { CONTRACTS, TOKENS } from "./constants"

// NFT Contract ABI
const NFT_ABI = [
  "function mint(uint256 quantity) payable",
  "function price() view returns (uint256)",
  "function totalSupply() view returns (uint256)",
  "function maxSupply() view returns (uint256)",
]

// ERC20 Token ABI
const ERC20_ABI = [
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function balanceOf(address account) view returns (uint256)",
  "function decimals() view returns (uint8)",
]

export interface MintResult {
  success: boolean
  txHash?: string
  tokenIds?: string[]
  error?: string
}

export interface TokenInfo {
  symbol: string
  decimals: number
  balance: string
  allowance?: string
}

// Get token contract addresses for different chains
const TOKEN_ADDRESSES = {
  arbitrum: {
    USDT: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
    USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
    RAWR: "0x0000000000000000000000000000000000000000", // Placeholder
  },
  ronin: {
    USDT: "0x0000000000000000000000000000000000000000", // Placeholder
    USDC: "0x0000000000000000000000000000000000000000", // Placeholder
    RONKE: "0x0000000000000000000000000000000000000000", // Placeholder
  },
}

export class BlockchainService {
  private provider: ethers.Provider
  private signer: ethers.Signer | null = null
  private chain: "arbitrum" | "ronin"

  constructor(chain: "arbitrum" | "ronin", provider?: ethers.Provider) {
    this.chain = chain

    if (provider) {
      this.provider = provider
    } else {
      // Default providers
      const rpcUrl = chain === "arbitrum" ? "https://arb1.arbitrum.io/rpc" : "https://api.roninchain.com/rpc"
      this.provider = new ethers.JsonRpcProvider(rpcUrl)
    }
  }

  setSigner(signer: ethers.Signer) {
    this.signer = signer
  }

  async getTokenInfo(tokenSymbol: string, userAddress: string): Promise<TokenInfo> {
    const token = TOKENS[tokenSymbol as keyof typeof TOKENS]

    if (token.native) {
      // Native token (ETH/RON)
      const balance = await this.provider.getBalance(userAddress)
      return {
        symbol: tokenSymbol,
        decimals: token.decimals,
        balance: ethers.formatUnits(balance, token.decimals),
      }
    } else {
      // ERC20 token
      const tokenAddress = TOKEN_ADDRESSES[this.chain][tokenSymbol as keyof (typeof TOKEN_ADDRESSES)[typeof this.chain]]
      if (!tokenAddress || tokenAddress === "0x0000000000000000000000000000000000000000") {
        throw new Error(`Token ${tokenSymbol} not supported on ${this.chain}`)
      }

      const contract = new ethers.Contract(tokenAddress, ERC20_ABI, this.provider)
      const balance = await contract.balanceOf(userAddress)

      return {
        symbol: tokenSymbol,
        decimals: token.decimals,
        balance: ethers.formatUnits(balance, token.decimals),
      }
    }
  }

  async approveToken(tokenSymbol: string, spenderAddress: string, amount: string): Promise<string> {
    if (!this.signer) throw new Error("Signer not set")

    const token = TOKENS[tokenSymbol as keyof typeof TOKENS]
    if (token.native) {
      throw new Error("Native tokens do not require approval")
    }

    const tokenAddress = TOKEN_ADDRESSES[this.chain][tokenSymbol as keyof (typeof TOKEN_ADDRESSES)[typeof this.chain]]
    if (!tokenAddress || tokenAddress === "0x0000000000000000000000000000000000000000") {
      throw new Error(`Token ${tokenSymbol} not supported on ${this.chain}`)
    }

    const contract = new ethers.Contract(tokenAddress, ERC20_ABI, this.signer)
    const amountWei = ethers.parseUnits(amount, token.decimals)

    const tx = await contract.approve(spenderAddress, amountWei)
    return tx.hash
  }

  async checkAllowance(tokenSymbol: string, ownerAddress: string, spenderAddress: string): Promise<string> {
    const token = TOKENS[tokenSymbol as keyof typeof TOKENS]
    if (token.native) return "0"

    const tokenAddress = TOKEN_ADDRESSES[this.chain][tokenSymbol as keyof (typeof TOKEN_ADDRESSES)[typeof this.chain]]
    if (!tokenAddress || tokenAddress === "0x0000000000000000000000000000000000000000") {
      return "0"
    }

    const contract = new ethers.Contract(tokenAddress, ERC20_ABI, this.provider)
    const allowance = await contract.allowance(ownerAddress, spenderAddress)

    return ethers.formatUnits(allowance, token.decimals)
  }

  async mintNFT(quantity: number, paymentToken: string, totalPrice: string): Promise<MintResult> {
    if (!this.signer) {
      return { success: false, error: "Wallet not connected" }
    }

    try {
      const contractAddress = this.chain === "arbitrum" ? CONTRACTS.ARBITRUM.NFT : CONTRACTS.RONIN.NFT
      const contract = new ethers.Contract(contractAddress, NFT_ABI, this.signer)

      const token = TOKENS[paymentToken as keyof typeof TOKENS]

      let tx: ethers.ContractTransaction

      if (token.native) {
        // Native payment (ETH/RON)
        const value = ethers.parseUnits(totalPrice, token.decimals)
        tx = await contract.mint(quantity, { value })
      } else {
        // ERC20 payment - should be approved beforehand
        tx = await contract.mint(quantity)
      }

      const receipt = await tx.wait()

      if (receipt?.status === 1) {
        // Extract token IDs from events (simplified)
        const tokenIds: string[] = []

        // In a real implementation, you'd parse the Transfer events to get token IDs
        // For now, we'll return a placeholder
        for (let i = 0; i < quantity; i++) {
          tokenIds.push(`${Date.now()}-${i}`)
        }

        return {
          success: true,
          txHash: tx.hash,
          tokenIds,
        }
      } else {
        return { success: false, error: "Transaction failed" }
      }
    } catch (error: any) {
      console.error("Mint failed:", error)

      let errorMessage = "Transaction failed"
      if (error.code === "INSUFFICIENT_FUNDS") {
        errorMessage = "Insufficient funds for transaction"
      } else if (error.code === "USER_REJECTED") {
        errorMessage = "Transaction rejected by user"
      } else if (error.message) {
        errorMessage = error.message
      }

      return { success: false, error: errorMessage }
    }
  }
}

// Utility functions for Ronin wallet integration
export class RoninService {
  private ronin: any

  constructor() {
    if (typeof window !== "undefined") {
      this.ronin = (window as any).ronin
    }
  }

  async isConnected(): Promise<boolean> {
    if (!this.ronin?.request) return false

    try {
      const accounts = await this.ronin.request({ method: "eth_accounts" })
      return accounts && accounts.length > 0
    } catch (error) {
      console.log("[v0] Error checking Ronin connection:", error)
      return false
    }
  }

  async getAddress(): Promise<string | null> {
    if (!this.ronin?.request) return null

    try {
      const accounts = await this.ronin.request({ method: "eth_accounts" })
      return accounts && accounts.length > 0 ? accounts[0] : null
    } catch (error) {
      console.log("[v0] Error getting Ronin address:", error)
      return null
    }
  }

  async sendTransaction(transaction: any): Promise<string> {
    if (!this.ronin?.request) throw new Error("Ronin wallet not available")

    const txHash = await this.ronin.request({
      method: "eth_sendTransaction",
      params: [transaction],
    })

    return txHash
  }

  async signMessage(message: string): Promise<string> {
    if (!this.ronin?.request) throw new Error("Ronin wallet not available")

    const address = await this.getAddress()
    if (!address) throw new Error("No Ronin address available")

    const signature = await this.ronin.request({
      method: "personal_sign",
      params: [message, address],
    })

    return signature
  }
}
