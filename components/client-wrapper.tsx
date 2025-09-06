"use client"

import dynamic from "next/dynamic"
import { ReactNode } from "react"

// This component ensures client-only rendering for components that use browser APIs
function ClientWrapper({ children }: { children: ReactNode }) {
  return <>{children}</>
}

export default dynamic(() => Promise.resolve(ClientWrapper), {
  ssr: false,
})
