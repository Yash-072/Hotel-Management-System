document.addEventListener('DOMContentLoaded', async () => {
    // We do not require auth for the landing page.
    
    // In a real application we would have a 'subcategory' in the DB.
    // For this UI, we will just fetch all menu items and group them by Veg and Non-Veg 
    // to match the database schema, OR we can display them simply as a beautiful list.
    
    let menuItemsData = [];
    try {
        const { data, error } = await supabase
            .from('menu_items')
            .select('*');
        
        if (!error && data) {
            menuItemsData = data;
        }
    } catch (err) {
        console.warn('Supabase fetch failed (network or CORS). Using fallback data.', err);
    }

    const container = document.getElementById('landingMenuContainer');

    // Fallback if DB is empty
    if (menuItemsData.length === 0) {
        menuItemsData = [
            { id: 'm1', name: 'Royal Dal Tadka', price: 180, description: 'Slow-cooked yellow lentils tempered with cumin, garlic & ghee', category: 'veg' },
            { id: 'm2', name: 'Desi Ghar Ka Rajma', price: 190, description: 'Creamy kidney beans simmered in rich tomato gravy', category: 'veg' },
            { id: 'm3', name: 'Aangan Style Jeera Rice', price: 140, description: 'Fragrant basmati rice tossed with roasted cumin', category: 'veg' },
            { id: 'm4', name: 'Tandoori Phulka Basket', price: 90, description: 'Soft whole wheat rotis finished with ghee', category: 'veg' },
            { id: 'm5', name: 'Amritsari Chole Delight', price: 210, description: 'Tangy chickpea curry with traditional spices', category: 'veg' },
            { id: 'm6', name: 'Khichdi Comfort Bowl', price: 160, description: 'Gentle rice & lentil blend served with ghee', category: 'veg' },
            { id: 'm7', name: 'Butter Chicken Royale', price: 320, description: 'Tender chicken simmered in creamy tomato butter gravy', category: 'non-veg' },
            { id: 'm8', name: 'Paneer Butter Masala', price: 260, description: 'Cottage cheese cubes in rich velvety makhani sauce', category: 'veg' },
            { id: 'm9', name: 'Amritsari Kulcha Basket', price: 180, description: 'Stuffed kulchas served with chole & butter', category: 'veg' },
            { id: 'm10', name: 'Dal Makhani Supreme', price: 240, description: 'Slow-cooked black lentils finished with cream', category: 'veg' },
            { id: 'm11', name: 'Punjabi Lassi Bliss', price: 120, description: 'Thick sweet yogurt drink topped with malai', category: 'veg' },
            { id: 'm12', name: 'Tandoori Chicken Platter', price: 360, description: 'Smoky clay oven grilled chicken with spices', category: 'non-veg' },
            { id: 'm13', name: 'Kolhapuri Chicken Curry', price: 300, description: 'Fiery red gravy with bold roasted spices', category: 'non-veg' },
            { id: 'm14', name: 'Misal Pav Heritage', price: 150, description: 'Spiced sprout curry topped with farsan & pav', category: 'veg' },
            { id: 'm15', name: 'Puran Poli Delight', price: 160, description: 'Sweet lentil stuffed flatbread with ghee', category: 'veg' },
            { id: 'm16', name: 'Sabudana Khichdi Classic', price: 140, description: 'Tapioca pearls sautéed with peanuts & mild spice', category: 'veg' },
            { id: 'm17', name: 'Batata Vada Street Style', price: 110, description: 'Crispy potato fritters with chutney', category: 'veg' },
            { id: 'm18', name: 'Solkadhi Refresh', price: 90, description: 'Kokum coconut digestive drink', category: 'veg' },
            { id: 'm19', name: 'Schezwan Noodles', price: 220, description: 'Wok tossed noodles with bold spicy sauce', category: 'veg' },
            { id: 'm20', name: 'Manchurian Delight', price: 240, description: 'Crispy veggie balls in tangy garlic gravy', category: 'veg' },
            { id: 'm21', name: 'Chilli Paneer Sizzler', price: 260, description: 'Stir fried paneer with capsicum & soy glaze', category: 'veg' },
            { id: 'm22', name: 'Hakka Noodles Classic', price: 200, description: 'Lightly spiced vegetable noodles', category: 'veg' },
            { id: 'm23', name: 'Honey Chilli Potato', price: 190, description: 'Crispy potatoes coated in sweet spicy glaze', category: 'veg' },
            { id: 'm24', name: 'Hot & Sour Soup', price: 140, description: 'Comforting tangy spicy soup', category: 'veg' },
            { id: 'm25', name: 'Masala Dosa Heritage', price: 140, description: 'Crisp rice crepe stuffed with spiced potatoes', category: 'veg' },
            { id: 'm26', name: 'Idli Sambhar Comfort', price: 120, description: 'Soft steamed rice cakes with lentil stew', category: 'veg' },
            { id: 'm27', name: 'Medu Vada Classic', price: 130, description: 'Golden fried lentil donuts served with chutney', category: 'veg' },
            { id: 'm28', name: 'Uttapam Garden Fresh', price: 160, description: 'Thick rice pancake topped with vegetables', category: 'veg' },
            { id: 'm29', name: 'Filter Coffee Authentic', price: 90, description: 'Traditional strong South Indian coffee', category: 'veg' },
            { id: 'm30', name: 'Coconut Chutney Trio', price: 80, description: 'Assorted chutneys with dosa platter', category: 'veg' },
            { id: 'm31', name: 'Garden Fresh Salad', price: 150, description: 'Seasonal vegetables tossed in lemon dressing', category: 'veg' },
            { id: 'm32', name: 'Paneer Tikka Salad Bowl', price: 210, description: 'Grilled cottage cheese with greens', category: 'veg' },
            { id: 'm33', name: 'Lemon Coriander Soup', price: 130, description: 'Refreshing light herbal soup', category: 'veg' },
            { id: 'm34', name: 'Sprouts Energy Bowl', price: 170, description: 'Protein rich mixed sprouts salad', category: 'veg' },
            { id: 'm35', name: 'Gulab Jamun Royal', price: 120, description: 'Soft milk dumplings soaked in saffron syrup', category: 'veg' },
            { id: 'm36', name: 'Rasmalai Delight', price: 140, description: 'Creamy cottage cheese discs in sweet milk', category: 'veg' },
            { id: 'm37', name: 'Kesar Kulfi Classic', price: 130, description: 'Traditional frozen dessert with saffron', category: 'veg' },
            { id: 'm38', name: 'Gajar Halwa Winter Special', price: 150, description: 'Slow cooked carrot pudding with nuts', category: 'veg' },
            { id: 'm39', name: 'Chocolate Brownie Sizzler', price: 180, description: 'Warm brownie served with ice cream', category: 'veg' },
            { id: 'm40', name: 'Masala Chai Comfort', price: 60, description: 'Aromatic spiced Indian tea', category: 'veg' },
            { id: 'm41', name: 'Cold Coffee Creamy', price: 110, description: 'Chilled coffee blended with cream', category: 'veg' },
            { id: 'm42', name: 'Fresh Lime Soda', price: 90, description: 'Tangy refreshing summer drink', category: 'veg' },
            { id: 'm43', name: 'Mango Lassi Premium', price: 130, description: 'Yogurt drink blended with ripe mango', category: 'veg' },
            { id: 'm44', name: 'Mineral Water', price: 40, description: 'Pure bottled drinking water', category: 'veg' }
        ];
    }

    const vegItems = menuItemsData.filter(item => item.category === 'veg');
    const nonVegItems = menuItemsData.filter(item => item.category === 'non-veg');

    const vegToggle = document.getElementById('vegToggle');
    const labelVeg = document.getElementById('labelVeg');
    const labelNonVeg = document.getElementById('labelNonVeg');

    function renderMenu() {
        const showNonVeg = vegToggle.checked;
        
        if (showNonVeg) {
            labelVeg.style.color = '#ccc';
            labelNonVeg.style.color = '#f44336';
        } else {
            labelVeg.style.color = '#4caf50';
            labelNonVeg.style.color = '#ccc';
        }

        let html = '';
        
        if (!showNonVeg && vegItems.length > 0) {
            html += `
                <div class="menu-category animate-fade-in">
                    <h2 style="color: #4caf50;">Vegetarian Delights</h2>
                    <div class="menu-grid">
                        ${vegItems.map(item => createMenuCard(item)).join('')}
                    </div>
                </div>
            `;
        }

        if (showNonVeg && nonVegItems.length > 0) {
            html += `
                <div class="menu-category animate-fade-in">
                    <h2 style="color: #f44336;">Non-Vegetarian Specialties</h2>
                    <div class="menu-grid">
                        ${nonVegItems.map(item => createMenuCard(item)).join('')}
                    </div>
                </div>
            `;
        }

        container.innerHTML = html;
    }

    vegToggle.addEventListener('change', renderMenu);

    // Initial render
    renderMenu();

    function createMenuCard(item) {
        const badgeClass = item.category === 'veg' ? 'badge-veg' : 'badge-nonveg';
        return `
            <div class="menu-item-card">
                <div class="item-header">
                    <span class="item-name"><span class="${badgeClass}"></span>${item.name}</span>
                    <span class="item-price">₹${item.price}</span>
                </div>
                <p class="item-desc">${item.description || ''}</p>
            </div>
        `;
    }
});
