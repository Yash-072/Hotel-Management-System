-- Database Schema for SereneDine Hotel Management System

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS users;

-- 1. Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- In a real app, hash this! For simplicity, plain text here.
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'waiter', 'chef', 'counter')),
    name VARCHAR(100) NOT NULL,
    status VARCHAR(20) DEFAULT 'working' CHECK (status IN ('working', 'absent')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert initial users
INSERT INTO users (username, password, role, name) VALUES
('admin', 'admin123', 'admin', 'System Admin'),
('waiter1', 'waiter123', 'waiter', 'Rahul'),
('chef1', 'chef123', 'chef', 'Chef Sanjeev'),
('counter1', 'counter123', 'counter', 'Priya');

-- 2. Menu Items Table (Indian Restaurant)
CREATE TABLE menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL CHECK (category IN ('veg', 'non-veg')),
    image_url VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert Comprehensive Indian Menu
INSERT INTO menu_items (name, price, description, category) VALUES
-- Desi Classics
('Royal Dal Tadka', 180.00, 'Slow-cooked yellow lentils tempered with cumin, garlic & ghee', 'veg'),
('Desi Ghar Ka Rajma', 190.00, 'Creamy kidney beans simmered in rich tomato gravy', 'veg'),
('Aangan Style Jeera Rice', 140.00, 'Fragrant basmati rice tossed with roasted cumin', 'veg'),
('Tandoori Phulka Basket', 90.00, 'Soft whole wheat rotis finished with ghee', 'veg'),
('Amritsari Chole Delight', 210.00, 'Tangy chickpea curry with traditional spices', 'veg'),
('Khichdi Comfort Bowl', 160.00, 'Gentle rice & lentil blend served with ghee', 'veg'),

-- Punjabi Kitchen
('Butter Chicken Royale', 320.00, 'Tender chicken simmered in creamy tomato butter gravy', 'non-veg'),
('Paneer Butter Masala', 260.00, 'Cottage cheese cubes in rich velvety makhani sauce', 'veg'),
('Amritsari Kulcha Basket', 180.00, 'Stuffed kulchas served with chole & butter', 'veg'),
('Dal Makhani Supreme', 240.00, 'Slow-cooked black lentils finished with cream', 'veg'),
('Punjabi Lassi Bliss', 120.00, 'Thick sweet yogurt drink topped with malai', 'veg'),
('Tandoori Chicken Platter', 360.00, 'Smoky clay oven grilled chicken with spices', 'non-veg'),

-- Maharashtrian Specials
('Kolhapuri Chicken Curry', 300.00, 'Fiery red gravy with bold roasted spices', 'non-veg'),
('Misal Pav Heritage', 150.00, 'Spiced sprout curry topped with farsan & pav', 'veg'),
('Puran Poli Delight', 160.00, 'Sweet lentil stuffed flatbread with ghee', 'veg'),
('Sabudana Khichdi Classic', 140.00, 'Tapioca pearls sautéed with peanuts & mild spice', 'veg'),
('Batata Vada Street Style', 110.00, 'Crispy potato fritters with chutney', 'veg'),
('Solkadhi Refresh', 90.00, 'Kokum coconut digestive drink', 'veg'),

-- Indo-Chinese Fusion
('Schezwan Noodles', 220.00, 'Wok tossed noodles with bold spicy sauce', 'veg'),
('Manchurian Delight', 240.00, 'Crispy veggie balls in tangy garlic gravy', 'veg'),
('Chilli Paneer Sizzler', 260.00, 'Stir fried paneer with capsicum & soy glaze', 'veg'),
('Hakka Noodles Classic', 200.00, 'Lightly spiced vegetable noodles', 'veg'),
('Honey Chilli Potato', 190.00, 'Crispy potatoes coated in sweet spicy glaze', 'veg'),
('Hot & Sour Soup', 140.00, 'Comforting tangy spicy soup', 'veg'),

-- South Indian Kitchen
('Masala Dosa Heritage', 140.00, 'Crisp rice crepe stuffed with spiced potatoes', 'veg'),
('Idli Sambhar Comfort', 120.00, 'Soft steamed rice cakes with lentil stew', 'veg'),
('Medu Vada Classic', 130.00, 'Golden fried lentil donuts served with chutney', 'veg'),
('Uttapam Garden Fresh', 160.00, 'Thick rice pancake topped with vegetables', 'veg'),
('Filter Coffee Authentic', 90.00, 'Traditional strong South Indian coffee', 'veg'),
('Coconut Chutney Trio', 80.00, 'Assorted chutneys with dosa platter', 'veg'),

-- Healthy & Light
('Garden Fresh Salad', 150.00, 'Seasonal vegetables tossed in lemon dressing', 'veg'),
('Paneer Tikka Salad Bowl', 210.00, 'Grilled cottage cheese with greens', 'veg'),
('Lemon Coriander Soup', 130.00, 'Refreshing light herbal soup', 'veg'),
('Sprouts Energy Bowl', 170.00, 'Protein rich mixed sprouts salad', 'veg'),

-- Desserts
('Gulab Jamun Royal', 120.00, 'Soft milk dumplings soaked in saffron syrup', 'veg'),
('Rasmalai Delight', 140.00, 'Creamy cottage cheese discs in sweet milk', 'veg'),
('Kesar Kulfi Classic', 130.00, 'Traditional frozen dessert with saffron', 'veg'),
('Gajar Halwa Winter Special', 150.00, 'Slow cooked carrot pudding with nuts', 'veg'),
('Chocolate Brownie Sizzler', 180.00, 'Warm brownie served with ice cream', 'veg'),

-- Beverages
('Masala Chai Comfort', 60.00, 'Aromatic spiced Indian tea', 'veg'),
('Cold Coffee Creamy', 110.00, 'Chilled coffee blended with cream', 'veg'),
('Fresh Lime Soda', 90.00, 'Tangy refreshing summer drink', 'veg'),
('Mango Lassi Premium', 130.00, 'Yogurt drink blended with ripe mango', 'veg'),
('Mineral Water', 40.00, 'Pure bottled drinking water', 'veg');

-- 3. Orders Table
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_number INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'under_process', 'completed', 'billed')),
    total_amount DECIMAL(10, 2) DEFAULT 0.00,
    waiter_id UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Order Items Table
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id UUID REFERENCES menu_items(id),
    quantity INTEGER NOT NULL DEFAULT 1,
    notes TEXT, -- e.g., "spicy", "no onions"
    price_at_time DECIMAL(10, 2) NOT NULL -- Store price at time of order
);

-- Note: We are simulating daily profits for the past 3 days in the application logic
-- so we don't need a specific table for daily aggregate, we can just compute it or hardcode in JS as requested.

-- Realtime Setup
-- Enable realtime for orders and order_items
ALTER PUBLICATION supabase_realtime ADD TABLE orders;
ALTER PUBLICATION supabase_realtime ADD TABLE order_items;
ALTER PUBLICATION supabase_realtime ADD TABLE users;
