-- Create items table for NFTs and merchandise
CREATE TABLE IF NOT EXISTS public.items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'ETH',
  type TEXT NOT NULL CHECK (type IN ('nft', 'merch')),
  chain TEXT NOT NULL CHECK (chain IN ('arbitrum', 'ronin')),
  image_url TEXT,
  metadata JSONB,
  stock INTEGER DEFAULT NULL, -- NULL for NFTs (unlimited), number for merch
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create orders table for merchandise purchases
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address TEXT NOT NULL,
  email TEXT NOT NULL,
  shipping_address JSONB NOT NULL,
  items JSONB NOT NULL, -- Array of {itemId, quantity, price}
  total_amount DECIMAL(10,2) NOT NULL,
  currency TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'shipped', 'delivered', 'cancelled')),
  transaction_hash TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create purchases table for NFT minting records
CREATE TABLE IF NOT EXISTS public.purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID NOT NULL REFERENCES public.items(id),
  wallet_address TEXT NOT NULL,
  transaction_hash TEXT NOT NULL,
  chain TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;

-- Create policies for items (public read, no user-specific restrictions needed for store items)
CREATE POLICY "Allow public read access to active items" ON public.items
  FOR SELECT USING (is_active = true);

CREATE POLICY "Allow admin full access to items" ON public.items
  FOR ALL USING (true); -- This will be restricted by API key in application layer

-- Create policies for orders (users can only see their own orders)
CREATE POLICY "Allow users to view their own orders" ON public.orders
  FOR SELECT USING (true); -- We'll filter by wallet_address in application layer

CREATE POLICY "Allow users to create orders" ON public.orders
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow admin to view all orders" ON public.orders
  FOR ALL USING (true); -- This will be restricted by API key in application layer

-- Create policies for purchases (public read for transparency)
CREATE POLICY "Allow public read access to purchases" ON public.purchases
  FOR SELECT USING (true);

CREATE POLICY "Allow purchase creation" ON public.purchases
  FOR INSERT WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_items_type ON public.items(type);
CREATE INDEX IF NOT EXISTS idx_items_chain ON public.items(chain);
CREATE INDEX IF NOT EXISTS idx_items_active ON public.items(is_active);
CREATE INDEX IF NOT EXISTS idx_orders_wallet ON public.orders(wallet_address);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_purchases_wallet ON public.purchases(wallet_address);
CREATE INDEX IF NOT EXISTS idx_purchases_item ON public.purchases(item_id);

-- Insert sample data
INSERT INTO public.items (title, description, price, currency, type, chain, image_url, metadata) VALUES
('Dininho Genesis NFT', 'The original Dininho character NFT with unique traits and abilities in the Fun World ecosystem.', 0.05, 'ETH', 'nft', 'arbitrum', 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/dininho.jpg-CjKPINUghAXDDl8A66en9zXf3xziXy.jpeg', '{"rarity": "legendary", "traits": {"color": "purple", "expression": "happy"}}'),
('Dininho Ronin Warrior', 'A special blue Dininho NFT exclusive to the Ronin network with warrior attributes.', 100, 'RON', 'nft', 'ronin', 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/dino%20ronin-AZ7SsDQzHuiCWE9VZiJlgS1kAfA5L3.png', '{"rarity": "epic", "traits": {"color": "blue", "class": "warrior"}}'),
('Dininho Plushie', 'Official Dininho Fun World plushie toy - soft, cuddly, and perfect for fans!', 29.99, 'ETH', 'merch', 'arbitrum', 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/modular_dininho_png-3VStp5gshsdAdBeYg52PbI42pgWS6z.png', '{"size": "medium", "material": "cotton"}'),
('Dininho T-Shirt', 'Premium quality t-shirt featuring the iconic Dininho Fun World logo.', 24.99, 'ETH', 'merch', 'arbitrum', 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/new_logo-export-Mm2KcB0X2AWzUlS51fTWm5N23Zyy8Z.png', '{"sizes": ["S", "M", "L", "XL"], "material": "100% cotton"}');
