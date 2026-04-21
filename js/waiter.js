document.addEventListener('DOMContentLoaded', async () => {
    const user = requireAuth(['waiter', 'admin']);
    if (!user) return;

    let menuItems = [];
    let cart = []; // Array of { menuItem, quantity, notes }

    // Load Initial Data
    await loadMenu();
    await loadOngoingOrders();

    // Setup Realtime for order status updates from Kitchen
    supabase.channel('waiter_orders')
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, payload => {
            loadOngoingOrders();
        })
        .subscribe();

    async function loadMenu() {
        let fetchedItems = [];
        try {
            const { data, error } = await supabase.from('menu_items').select('*');
            if (!error && data) {
                fetchedItems = data;
            }
        } catch (err) {
            console.warn('Supabase fetch failed. Using fallback menu.', err);
        }
        
        if (fetchedItems.length === 0) {
            fetchedItems = [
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
            // Alert the waiter
            const container = document.getElementById('vegMenu');
            const alertMsg = document.createElement('div');
            alertMsg.style.color = '#d9534f';
            alertMsg.style.gridColumn = '1 / -1';
            alertMsg.innerHTML = '<strong>Warning:</strong> Database is empty. Displaying sample menu. Please run schema.sql to load the full menu.';
            container.parentElement.insertBefore(alertMsg, container);
        }

        menuItems = fetchedItems;

        const vegMenu = document.getElementById('vegMenu');
        const nonVegMenu = document.getElementById('nonVegMenu');

        vegMenu.innerHTML = '';
        nonVegMenu.innerHTML = '';

        fetchedItems.forEach(item => {
            const label = document.createElement('label');
            label.className = 'radio-item';
            label.innerHTML = `
                <input type="radio" name="selectedMenu" value="${item.id}">
                <div>
                    <div style="font-weight: 600; font-size: 1.1rem; color: var(--warm-brown);">${item.name}</div>
                    <div style="color: var(--light-brown); font-weight: bold;">₹${item.price.toFixed(2)}</div>
                    <div style="font-size: 0.9rem; color: #666; margin-top: 4px;">${item.description || ''}</div>
                </div>
            `;

            if (item.category === 'veg') {
                vegMenu.appendChild(label);
            } else {
                nonVegMenu.appendChild(label);
            }
        });

        // Setup collapsibles
        const coll = document.getElementsByClassName("collapsible");
        for (let i = 0; i < coll.length; i++) {
            coll[i].addEventListener("click", function() {
                this.classList.toggle("active");
                let content = this.nextElementSibling;
                if (content.style.maxHeight){
                    content.style.maxHeight = null;
                } else {
                    content.style.maxHeight = content.scrollHeight + "px";
                } 
            });
        }

        // Add Selected to Order
        const addSelectedBtn = document.getElementById('addSelectedBtn');
        if (addSelectedBtn) {
            addSelectedBtn.addEventListener('click', () => {
                const selectedRadio = document.querySelector('input[name="selectedMenu"]:checked');
                if (selectedRadio) {
                    const item = menuItems.find(i => i.id == selectedRadio.value);
                    if (item) {
                        addToCart(item);
                        // Uncheck radio after adding
                        selectedRadio.checked = false;
                    }
                } else {
                    alert('Please select an item from the menu first.');
                }
            });
        }
    }

    function addToCart(item) {
        cart.push({
            menuItem: item,
            quantity: 1,
            notes: ''
        });
        renderCart();
    }

    function removeFromCart(index) {
        cart.splice(index, 1);
        renderCart();
    }

    function updateNote(index, note) {
        cart[index].notes = note;
    }

    function renderCart() {
        const container = document.getElementById('cartItemsContainer');
        container.innerHTML = '';
        let total = 0;

        cart.forEach((cartItem, index) => {
            total += parseFloat(cartItem.menuItem.price);
            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <div class="cart-item-header">
                    <span>${cartItem.menuItem.name} (₹${cartItem.menuItem.price})</span>
                    <button class="remove-btn" onclick="removeFromCart(${index})">X</button>
                </div>
                <div style="font-size: 0.8rem; color: #666; margin-bottom: 5px;">${cartItem.menuItem.description || ''}</div>
                <input type="text" placeholder="Add note (e.g. spicy, less oil)..." 
                    value="${cartItem.notes}" 
                    onchange="updateNote(${index}, this.value)">
            `;
            container.appendChild(div);
        });

        document.getElementById('cartTotal').textContent = total.toFixed(2);
        
        const placeOrderBtn = document.getElementById('placeOrderBtn');
        placeOrderBtn.disabled = cart.length === 0;
    }

    // Make functions global for onclick/onchange
    window.removeFromCart = removeFromCart;
    window.updateNote = updateNote;

    document.getElementById('placeOrderBtn').addEventListener('click', async () => {
        const tableNumber = document.getElementById('tableNumber').value;
        if (!tableNumber) {
            alert('Please enter a table number');
            return;
        }

        if (cart.length === 0) return;

        const placeOrderBtn = document.getElementById('placeOrderBtn');
        placeOrderBtn.disabled = true;
        placeOrderBtn.textContent = 'Placing...';

        try {
            const totalAmount = cart.reduce((sum, item) => sum + parseFloat(item.menuItem.price), 0);

            // Create Order
            const { data: orderData, error: orderError } = await supabase
                .from('orders')
                .insert([{
                    table_number: parseInt(tableNumber),
                    total_amount: totalAmount,
                    waiter_id: user.id,
                    status: 'pending'
                }])
                .select()
                .single();

            if (orderError) throw orderError;

            // Create Order Items
            const orderItemsInsert = cart.map(item => ({
                order_id: orderData.id,
                menu_item_id: item.menuItem.id,
                quantity: item.quantity,
                notes: item.notes,
                price_at_time: item.menuItem.price
            }));

            const { error: itemsError } = await supabase
                .from('order_items')
                .insert(orderItemsInsert);

            if (itemsError) throw itemsError;

            alert('Order placed successfully!');
            
            // Reset Cart
            cart = [];
            document.getElementById('tableNumber').value = '';
            renderCart();
            await loadOngoingOrders();

        } catch (error) {
            console.error(error);
            alert('Failed to place order. Please try again.');
        } finally {
            placeOrderBtn.disabled = false;
            placeOrderBtn.textContent = 'Place Order';
        }
    });

    async function loadOngoingOrders() {
        // Fetch orders not billed for this waiter
        const { data, error } = await supabase
            .from('orders')
            .select(`
                id, table_number, status, total_amount, created_at,
                order_items (
                    quantity, notes, menu_item_id,
                    menu_items (name)
                )
            `)
            .neq('status', 'billed')
            .order('created_at', { ascending: false });

        if (error) {
            console.error(error);
            return;
        }

        const container = document.getElementById('ongoingOrdersContainer');
        container.innerHTML = '';

        if (data.length === 0) {
            container.innerHTML = '<p style="color: #666;">No ongoing orders.</p>';
            return;
        }

        data.forEach(order => {
            const time = new Date(order.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            let badgeClass = 'badge-pending';
            if (order.status === 'under_process') badgeClass = 'badge-process';
            if (order.status === 'completed') badgeClass = 'badge-completed';

            const itemsHtml = order.order_items.map(oi => 
                `<li>${oi.quantity}x ${oi.menu_items.name} ${oi.notes ? `<i>(${oi.notes})</i>` : ''}</li>`
            ).join('');

            const div = document.createElement('div');
            div.className = 'order-card';
            if (order.status === 'completed') {
                div.style.backgroundColor = '#e8f5e9';
                div.style.borderColor = '#4caf50';
            }
            div.innerHTML = `
                <div>
                    <h3 style="margin-bottom: 5px;">Table ${order.table_number} <span style="font-size: 0.9rem; font-weight: normal; color: #666;">(${time})</span></h3>
                    <ul style="margin-left: 20px; font-size: 0.9rem; color: var(--dark-brown);">
                        ${itemsHtml}
                    </ul>
                </div>
                <div>
                    <span class="badge ${badgeClass}" style="${order.status === 'completed' ? 'font-size: 1.1rem; padding: 8px 16px;' : ''}">${order.status === 'completed' ? 'READY FOR PICKUP!' : order.status.replace('_', ' ').toUpperCase()}</span>
                </div>
            `;
            container.appendChild(div);
        });
    }
});
