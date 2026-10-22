-- ArtisanConnect Database Schema
-- Run this in Supabase SQL Editor

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT UNIQUE,
    email TEXT UNIQUE,
    location TEXT,
    language TEXT DEFAULT 'hi',
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    description_hi TEXT,
    category TEXT NOT NULL,
    materials TEXT[] DEFAULT '{}',
    image_url TEXT,
    image_public_id TEXT,
    suggested_price DECIMAL(10, 2) DEFAULT 0,
    price_range_min DECIMAL(10, 2) DEFAULT 0,
    price_range_max DECIMAL(10, 2) DEFAULT 0,
    selling_price DECIMAL(10, 2),
    seo_keywords TEXT[] DEFAULT '{}',
    status TEXT DEFAULT 'draft',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    name_hi TEXT,
    typical_margin_min INTEGER DEFAULT 30,
    typical_margin_max INTEGER DEFAULT 60,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default categories
INSERT INTO categories (name, name_hi, typical_margin_min, typical_margin_max) VALUES
    ('textiles', 'वस्त्र', 40, 60),
    ('pottery', 'मिट्टी के बर्तन', 35, 50),
    ('woodwork', 'लकड़ी का काम', 30, 45),
    ('metalwork', 'धातु का काम', 45, 65),
    ('paintings', 'चित्रकला', 50, 70),
    ('leather', 'चमड़े का सामान', 35, 55),
    ('basketry', 'टोकरी बनाना', 30, 45),
    ('embroidery', 'कढ़ाई', 40, 60)
ON CONFLICT (name) DO NOTHING;

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Policies (allow all for now - add auth later)
CREATE POLICY "Allow all access to users" ON users FOR ALL USING (true);
CREATE POLICY "Allow all access to products" ON products FOR ALL USING (true);
CREATE POLICY "Allow all access to categories" ON categories FOR ALL USING (true);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    order_id TEXT PRIMARY KEY,
    product_id TEXT,
    product_name TEXT NOT NULL DEFAULT 'Product',
    product_category TEXT DEFAULT '',
    product_image TEXT DEFAULT '',
    quantity INTEGER DEFAULT 1,
    subtotal DECIMAL(10, 2) DEFAULT 0,
    tax DECIMAL(10, 2) DEFAULT 0,
    delivery DECIMAL(10, 2) DEFAULT 0,
    total DECIMAL(10, 2) DEFAULT 0,
    buyer_name TEXT DEFAULT '',
    buyer_phone TEXT DEFAULT '',
    buyer_address TEXT DEFAULT '',
    payment_method TEXT DEFAULT 'upi',
    seller_id TEXT DEFAULT '',
    status TEXT DEFAULT 'confirmed',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access to orders" ON orders FOR ALL USING (true);
