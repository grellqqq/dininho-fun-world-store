# Dininho Fun World Store

A comprehensive NFT marketplace and merchandise store for the Dininho Fun World gaming ecosystem. Built with Next.js, Supabase, and multi-chain wallet support for Arbitrum One and Ronin networks.

## Features

- 🎮 **Multi-Chain NFT Support** - Mint and trade NFTs on Arbitrum One and Ronin
- 🛒 **Crypto Merchandise Store** - Purchase physical items with cryptocurrency
- 👛 **Universal Wallet Integration** - MetaMask, WalletConnect, and Ronin Wallet support
- 🔐 **Admin Dashboard** - Manage inventory, orders, and content
- 📱 **Responsive Design** - Optimized for desktop and mobile
- 🎨 **Dininho Branding** - Authentic Fun World aesthetic and character integration

## Quick Start

### Prerequisites

- Node.js 18+ and npm/yarn
- A Supabase account (or PostgreSQL database)
- Wallet for testing (MetaMask recommended)

### Installation

1. **Clone and install dependencies:**
\`\`\`bash
git clone <repository-url>
cd dininho-fun-world-store
npm install
\`\`\`

2. **Set up environment variables:**
\`\`\`bash
cp .env.example .env.local
\`\`\`

3. **Configure your environment variables** (see Environment Variables section below)

4. **Set up the database:**
   - Create a new Supabase project at [supabase.com](https://supabase.com)
   - Run the database migration: `npm run db:setup`

5. **Start the development server:**
\`\`\`bash
npm run dev
\`\`\`

Visit `http://localhost:3000` to see the store in action!

## Environment Variables

### Required Configuration

#### Blockchain RPCs
\`\`\`env
NEXT_PUBLIC_ARBITRUM_RPC=https://arb1.arbitrum.io/rpc
ARBITRUM_RPC=https://arb1.arbitrum.io/rpc
NEXT_PUBLIC_RONIN_RPC=https://api.roninchain.com/rpc
RONIN_RPC=https://api.roninchain.com/rpc
\`\`\`

**How to get:**
- **Arbitrum**: Use public RPC or get API key from [Infura](https://infura.io) or [Alchemy](https://alchemy.com)
- **Ronin**: Use the public RPC endpoint `https://api.roninchain.com/rpc`

#### WalletConnect Project ID
\`\`\`env
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
\`\`\`

**How to get:**
1. Visit [WalletConnect Cloud](https://cloud.walletconnect.com)
2. Create a new project
3. Copy the Project ID from your dashboard

#### Smart Contracts
\`\`\`env
ARBITRUM_NFT_CONTRACT=0x0C5805Bc1cd8ac2479141B1D914e72ac17a37B94
RONIN_NFT_CONTRACT=0x0c5805bc1cd8ac2479141b1d914e72ac17a37b94
\`\`\`

**How to get:**
- Deploy your NFT contracts or use existing Dininho Fun World contracts
- Update addresses to match your deployed contracts

#### NFT Storage (IPFS)
\`\`\`env
NFT_STORAGE_KEY=your_api_key
\`\`\`

**How to get:**
1. Visit [nft.storage](https://nft.storage)
2. Sign up for a free account
3. Generate an API key in your dashboard

#### Treasury Address
\`\`\`env
TREASURY_ADDRESS=0xYourTreasuryWalletAddress
\`\`\`

**How to get:**
- Use your organization's treasury wallet address
- This receives payments for merchandise orders

#### Email Configuration
\`\`\`env
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=your_email@ethereal.email
SMTP_PASS=your_password
\`\`\`

**How to get:**
- **Development**: Use [Ethereal Email](https://ethereal.email) for testing
- **Production**: Use your email provider (Gmail, SendGrid, etc.)

#### Database (Supabase)
\`\`\`env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
\`\`\`

**How to get:**
1. Create project at [supabase.com](https://supabase.com)
2. Go to Settings → API
3. Copy the URL and keys

#### Admin Panel
\`\`\`env
ADMIN_API_KEY=your_secure_admin_key
\`\`\`

**How to set:**
- Choose a strong, unique password for admin access
- Access admin panel at `/admin` with this key

## Development Commands

\`\`\`bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Set up database tables
npm run db:setup

# Type checking
npm run type-check

# Linting
npm run lint
\`\`\`

## Database Setup

The store uses Supabase for data management. After setting up your Supabase project:

1. **Run the setup script:**
\`\`\`bash
npm run db:setup
\`\`\`

This creates the necessary tables for:
- Items (NFTs and merchandise)
- Orders and transactions
- Purchase history
- Admin management

## Admin Panel

Access the admin dashboard at `/admin` using your `ADMIN_API_KEY`:

- **Manage Items**: Add/edit NFTs and merchandise
- **View Orders**: Track purchases and shipments
- **Upload Images**: Handle product imagery via nft.storage
- **Toggle Visibility**: Control which items are live in the store

## Wallet Integration

The store supports multiple wallet types:

- **MetaMask**: For Arbitrum One transactions
- **WalletConnect**: Universal wallet connection
- **Ronin Wallet**: For Ronin network NFTs

Users can seamlessly switch between networks and manage assets across both chains.

## Deployment

### Vercel (Recommended)

1. **Push to GitHub**
2. **Connect to Vercel**
3. **Add environment variables** in Vercel dashboard
4. **Deploy**

### Manual Deployment

\`\`\`bash
npm run build
npm start
\`\`\`

Ensure all environment variables are configured in your production environment.

## Integration with Dininho Fun World

To integrate with the main game:

1. **Cross-Origin Setup**: Configure CORS for your game domain
2. **Wallet Sharing**: Use the same wallet connection across both sites
3. **User Sync**: Link store purchases to game accounts via wallet addresses
4. **Asset Integration**: Import purchased NFTs into the game world

---

# Integration Guide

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
  }
}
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
3. **Database connection**: Verify Supabase setup
4. **CORS errors**: Configure proper CORS headers for cross-origin requests
5. **Wallet connection**: Ensure WalletConnect project ID is valid

Choose **Option 1 (Monorepo)** for better performance and unified codebase, or **Option 2 (Standalone)** for easier maintenance and deployment separation.

## License

Built for the Dininho Fun World ecosystem. All rights reserved.
