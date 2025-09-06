# Dininho Fun World Store Integration Guide

This guide provides two approaches to integrate the Dininho Fun World Store into your existing Next.js site.

## Option 1: Monorepo Merge (Recommended)

### Step 1: Copy Store Files

Copy the following files/folders from this store project to your main Next.js project:

\`\`\`
# Pages and API Routes
app/store/                    → app/market/
app/my-items/                → app/my-items/
app/checkout/                → app/checkout/
app/order-confirmation/      → app/order-confirmation/
app/admin/                   → app/admin/
app/api/items/               → app/api/items/
app/api/nfts/                → app/api/nfts/
app/api/orders/              → app/api/orders/
app/api/purchase/            → app/api/purchase/
app/api/upload/              → app/api/upload/
app/api/admin/               → app/api/admin/

# Components
components/wallet/           → components/wallet/
components/purchase/         → components/purchase/
components/cart/             → components/cart/
components/providers/        → components/providers/
components/navigation/       → components/navigation/

# Libraries
lib/supabase/               → lib/supabase/
lib/blockchain.ts           → lib/blockchain.ts
lib/cart.ts                 → lib/cart.ts
lib/constants.ts            → lib/constants.ts
lib/admin-auth.ts           → lib/admin-auth.ts

# Database
scripts/001_create_tables.sql → scripts/001_create_tables.sql
# OR if using Prisma:
prisma/                     → prisma/
\`\`\`

### Step 2: Update Your Layout

Add the wallet provider to your main `app/layout.tsx`:

\`\`\`tsx
import { WalletProvider } from '@/components/providers/wallet-provider'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <WalletProvider>
          {children}
        </WalletProvider>
      </body>
    </html>
  )
}
\`\`\`

### Step 3: Update Navigation

Add a "MARKET" button to your existing navigation that links to `/market`:

\`\`\`tsx
import Link from 'next/link'
import { Button } from '@/components/ui/button'

// In your navigation component
<Link href="/market">
  <Button className="bg-purple-600 hover:bg-purple-700">
    MARKET
  </Button>
</Link>
\`\`\`

### Step 4: Install Dependencies

Add these dependencies to your main project's `package.json`:

\`\`\`json
{
  "dependencies": {
    "@supabase/ssr": "^0.5.2",
    "@supabase/supabase-js": "^2.45.4",
    "ethers": "^6.13.4",
    "wagmi": "^2.16.9",
    "@wagmi/core": "^2.16.6",
    "@wagmi/connectors": "^5.3.6",
    "@tanstack/react-query": "^5.62.7",
    "viem": "^2.21.53",
    "zustand": "^5.0.2",
    "nodemailer": "^6.9.16",
    "nft.storage": "^7.2.0"
  },
  "devDependencies": {
    "@types/nodemailer": "^6.4.19"
  }
}
\`\`\`

### Step 5: Environment Variables

Add these environment variables to your main project's `.env.local`:

\`\`\`env
# Wallet & Blockchain
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
NEXT_PUBLIC_ARBITRUM_RPC=https://arb1.arbitrum.io/rpc
ARBITRUM_RPC=https://arb1.arbitrum.io/rpc
NEXT_PUBLIC_RONIN_RPC=https://api.roninchain.com/rpc
RONIN_RPC=https://api.roninchain.com/rpc

# Contracts
ARBITRUM_NFT_CONTRACT=0x0C5805Bc1cd8ac2479141B1D914e72ac17a37B94
RONIN_NFT_CONTRACT=0x0c5805bc1cd8ac2479141b1d914e72ac17a37b94
TREASURY_ADDRESS=0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6

# Storage & Email
NFT_STORAGE_KEY=your_nft_storage_key
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_pass

# Admin
ADMIN_API_KEY=your_admin_key

# Database (Supabase)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
\`\`\`

### Step 6: Database Setup

If using Supabase:
\`\`\`bash
# Run the SQL script in your Supabase dashboard
# Or use the Supabase CLI:
supabase db reset
\`\`\`

If using Prisma:
\`\`\`bash
npx prisma migrate dev --name init
npx prisma db seed
\`\`\`

---

## Option 2: Standalone Deployment

### Step 1: Deploy Store to Subdomain

1. **Deploy this store project to Vercel**
2. **Set custom domain**: `store.dininhoadventures.com`
3. **Configure environment variables** in Vercel dashboard

### Step 2: Update Main Site Navigation

In your main site, update the "MARKET" button to point to the subdomain:

\`\`\`tsx
<Link href="https://store.dininhoadventures.com" target="_blank">
  <Button className="bg-purple-600 hover:bg-purple-700">
    MARKET
  </Button>
</Link>
\`\`\`

### Step 3: Optional - Proxy with Vercel Rewrites

To make the store appear at `dininhoadventures.com/market` while keeping it on a subdomain:

Create/update `vercel.json` in your main site:

\`\`\`json
{
  "rewrites": [
    {
      "source": "/market",
      "destination": "https://store.dininhoadventures.com"
    },
    {
      "source": "/market/:path*",
      "destination": "https://store.dininhoadventures.com/:path*"
    }
  ]
}
\`\`\`

### Step 4: CORS Configuration

Add CORS headers to the store's `next.config.mjs`:

\`\`\`javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: 'https://dininhoadventures.com' },
          { key: 'Access-Control-Allow-Methods', value: 'GET, POST, PUT, DELETE, OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization' },
        ],
      },
    ]
  },
}

export default nextConfig
\`\`\`

---

## Shared Wallet State (Optional)

To share wallet connection between main site and store:

### Using localStorage

\`\`\`tsx
// In both sites, sync wallet state via localStorage
useEffect(() => {
  const handleStorageChange = (e) => {
    if (e.key === 'wallet-connection') {
      // Update wallet state
      setWalletState(JSON.parse(e.newValue))
    }
  }
  
  window.addEventListener('storage', handleStorageChange)
  return () => window.removeEventListener('storage', handleStorageChange)
}, [])
\`\`\`

### Using PostMessage (for iframe integration)

\`\`\`tsx
// Parent site
useEffect(() => {
  const handleMessage = (event) => {
    if (event.origin !== 'https://store.dininhoadventures.com') return
    
    if (event.data.type === 'WALLET_CONNECTED') {
      // Handle wallet connection
    }
  }
  
  window.addEventListener('message', handleMessage)
  return () => window.removeEventListener('message', handleMessage)
}, [])

// Store site
const notifyParent = (data) => {
  window.parent.postMessage(data, 'https://dininhoadventures.com')
}
\`\`\`

---

## Testing Integration

### Monorepo Testing
\`\`\`bash
# In your main project
npm install
npm run dev
# Visit http://localhost:3000/market
\`\`\`

### Standalone Testing
\`\`\`bash
# Deploy store
vercel --prod

# Test main site with proxy
# Visit https://dininhoadventures.com/market
\`\`\`

---

## Troubleshooting

### Common Issues

1. **Module not found errors**: Ensure all dependencies are installed
2. **Environment variables**: Check all required env vars are set
3. **Database connection**: Verify Supabase/Prisma setup
4. **CORS errors**: Configure proper CORS headers for cross-origin requests
5. **Wallet connection**: Ensure WalletConnect project ID is valid

### Debug Mode

Add debug logging to troubleshoot:

\`\`\`tsx
console.log('[v0] Wallet state:', walletState)
console.log('[v0] Environment check:', {
  hasSupabase: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
  hasWalletConnect: !!process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID
})
\`\`\`

---

## Support

For integration issues:
- Check environment variables are correctly set
- Verify database schema matches expected structure
- Test wallet connections on both networks (Arbitrum/Ronin)
- Ensure admin API key is configured for admin functions

Choose **Option 1 (Monorepo)** for better performance and unified codebase, or **Option 2 (Standalone)** for easier maintenance and deployment separation.
