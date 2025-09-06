"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, XCircle, ExternalLink, Loader2 } from "lucide-react"
import { OPENSEA_COLLECTIONS } from "@/lib/constants"

interface PurchaseStep {
  id: string
  title: string
  status: "pending" | "loading" | "success" | "error"
  txHash?: string
  error?: string
}

interface PurchaseModalProps {
  isOpen: boolean
  onClose: () => void
  item: {
    id: string
    title: string
    type: "NFT" | "MERCH"
    currency: string
  }
  quantity: number
  totalPrice: string
  selectedChain: string
  onSuccess?: (result: { txHash: string; tokenIds?: string[] }) => void
}

export function PurchaseModal({
  isOpen,
  onClose,
  item,
  quantity,
  totalPrice,
  selectedChain,
  onSuccess,
}: PurchaseModalProps) {
  const [steps, setSteps] = useState<PurchaseStep[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [isComplete, setIsComplete] = useState(false)
  const [result, setResult] = useState<{ txHash: string; tokenIds?: string[] } | null>(null)

  useEffect(() => {
    if (isOpen) {
      initializePurchase()
    }
  }, [isOpen, item.currency])

  const initializePurchase = () => {
    const isNativePayment = item.currency === "ETH" || item.currency === "RON"

    const purchaseSteps: PurchaseStep[] = []

    if (!isNativePayment) {
      purchaseSteps.push({
        id: "approve",
        title: `Approve ${item.currency} spending`,
        status: "pending",
      })
    }

    purchaseSteps.push({
      id: "mint",
      title: item.type === "NFT" ? "Mint NFT" : "Process payment",
      status: "pending",
    })

    purchaseSteps.push({
      id: "confirm",
      title: "Confirm transaction",
      status: "pending",
    })

    setSteps(purchaseSteps)
    setCurrentStep(0)
    setIsComplete(false)
    setResult(null)

    // Start the purchase process
    setTimeout(() => processPurchase(purchaseSteps), 1000)
  }

  const processPurchase = async (initialSteps: PurchaseStep[]) => {
    const updatedSteps = [...initialSteps]

    try {
      // Step 1: Approval (if needed)
      if (updatedSteps[0]?.id === "approve") {
        setCurrentStep(0)
        updatedSteps[0].status = "loading"
        setSteps([...updatedSteps])

        // Simulate approval process
        await new Promise((resolve) => setTimeout(resolve, 2000))

        updatedSteps[0].status = "success"
        updatedSteps[0].txHash = "0x" + Math.random().toString(16).substr(2, 64)
        setSteps([...updatedSteps])

        await new Promise((resolve) => setTimeout(resolve, 500))
      }

      // Step 2: Mint/Purchase
      const mintStepIndex = updatedSteps.findIndex((step) => step.id === "mint")
      setCurrentStep(mintStepIndex)
      updatedSteps[mintStepIndex].status = "loading"
      setSteps([...updatedSteps])

      // Simulate minting process
      await new Promise((resolve) => setTimeout(resolve, 3000))

      const txHash = "0x" + Math.random().toString(16).substr(2, 64)
      const tokenIds =
        item.type === "NFT" ? Array.from({ length: quantity }, (_, i) => `${Date.now()}-${i}`) : undefined

      updatedSteps[mintStepIndex].status = "success"
      updatedSteps[mintStepIndex].txHash = txHash
      setSteps([...updatedSteps])

      // Step 3: Confirmation
      const confirmStepIndex = updatedSteps.findIndex((step) => step.id === "confirm")
      setCurrentStep(confirmStepIndex)
      updatedSteps[confirmStepIndex].status = "loading"
      setSteps([...updatedSteps])

      await new Promise((resolve) => setTimeout(resolve, 2000))

      updatedSteps[confirmStepIndex].status = "success"
      setSteps([...updatedSteps])

      // Complete
      setIsComplete(true)
      setResult({ txHash, tokenIds })

      if (onSuccess) {
        onSuccess({ txHash, tokenIds })
      }
    } catch (error) {
      console.error("Purchase failed:", error)

      updatedSteps[currentStep].status = "error"
      updatedSteps[currentStep].error = error instanceof Error ? error.message : "Unknown error"
      setSteps([...updatedSteps])
    }
  }

  const getProgress = () => {
    const completedSteps = steps.filter((step) => step.status === "success").length
    return (completedSteps / steps.length) * 100
  }

  const getOpenSeaUrl = () => {
    if (!result?.tokenIds?.[0]) return null

    const collection = selectedChain === "arbitrum" ? OPENSEA_COLLECTIONS.ARBITRUM : OPENSEA_COLLECTIONS.RONIN
    return `${collection}/${result.tokenIds[0]}`
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isComplete ? "Purchase Complete!" : `Purchasing ${item.title}`}</DialogTitle>
          <DialogDescription>
            {isComplete
              ? `Successfully ${item.type === "NFT" ? "minted" : "purchased"} ${quantity}x ${item.title}`
              : "Please confirm the transaction in your wallet"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span>{Math.round(getProgress())}%</span>
            </div>
            <Progress value={getProgress()} className="h-2" />
          </div>

          {/* Steps */}
          <div className="space-y-3">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <div className="flex-shrink-0">
                  {step.status === "pending" && (
                    <div className="w-6 h-6 rounded-full border-2 border-muted-foreground/30" />
                  )}
                  {step.status === "loading" && <Loader2 className="w-6 h-6 animate-spin text-blue-500" />}
                  {step.status === "success" && <CheckCircle className="w-6 h-6 text-green-500" />}
                  {step.status === "error" && <XCircle className="w-6 h-6 text-red-500" />}
                </div>

                <div className="flex-1">
                  <div className="font-medium">{step.title}</div>
                  {step.status === "error" && step.error && <div className="text-sm text-red-600">{step.error}</div>}
                  {step.txHash && (
                    <div className="text-sm text-muted-foreground">
                      Tx: {step.txHash.slice(0, 10)}...{step.txHash.slice(-8)}
                    </div>
                  )}
                </div>

                {step.status === "loading" && index === currentStep && <Badge variant="secondary">Processing...</Badge>}
              </div>
            ))}
          </div>

          {/* Purchase Summary */}
          <div className="border-t pt-4">
            <div className="flex justify-between items-center mb-2">
              <span>Quantity:</span>
              <span className="font-medium">{quantity}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span>Total Price:</span>
              <span className="font-medium">
                {totalPrice} {item.currency}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span>Network:</span>
              <Badge variant="outline">{selectedChain === "arbitrum" ? "Arbitrum One" : "Ronin"}</Badge>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4">
            {isComplete ? (
              <>
                {item.type === "NFT" && result?.tokenIds && (
                  <Button
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={() => window.open(getOpenSeaUrl() || "#", "_blank")}
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View on OpenSea
                  </Button>
                )}
                <Button onClick={onClose} className="flex-1">
                  Done
                </Button>
              </>
            ) : (
              <Button variant="outline" onClick={onClose} className="w-full bg-transparent">
                Cancel
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
