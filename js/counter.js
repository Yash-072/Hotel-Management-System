document.addEventListener('DOMContentLoaded', async () => {
    const user = requireAuth(['counter', 'admin']);
    if (!user) return;

    await loadCounterOrders();

    // Subscribe to realtime order updates
    supabase.channel('counter_orders')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, payload => {
            loadCounterOrders();
        })
        .subscribe();

    async function loadCounterOrders() {
        const { data, error } = await supabase
            .from('orders')
            .select(`
                id, table_number, status, total_amount, created_at,
                order_items (
                    quantity, price_at_time,
                    menu_items (name)
                )
            `)
            .neq('status', 'billed')
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching orders:', error);
            return;
        }

        const readyContainer = document.getElementById('readyForBillingContainer');
        const ongoingContainer = document.getElementById('ongoingOrdersContainer');
        
        readyContainer.innerHTML = '';
        ongoingContainer.innerHTML = '';

        let hasReady = false;
        let hasOngoing = false;

        data.forEach(order => {
            const isCompleted = order.status === 'completed';
            const time = new Date(order.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            
            const itemsHtml = order.order_items.map(oi => `
                <li>
                    <span>${oi.quantity}x ${oi.menu_items.name}</span>
                    <span>₹${(oi.price_at_time * oi.quantity).toFixed(2)}</span>
                </li>
            `).join('');

            const card = document.createElement('div');

            if (isCompleted) {
                hasReady = true;
                card.className = 'billing-card ready';
                card.innerHTML = `
                    <div class="billing-header">
                        <span style="font-size: 1.3rem; font-weight: bold;">Table ${order.table_number}</span>
                        <span class="badge badge-completed">Completed</span>
                    </div>
                    <ul class="items-list">
                        ${itemsHtml}
                    </ul>
                    <div style="text-align: right; margin-bottom: 1rem;">
                        <span class="total-amount">Total: ₹${parseFloat(order.total_amount).toFixed(2)}</span>
                    </div>
                    <button class="btn btn-bill" onclick="processBilling('${order.id}')">Process Payment (₹${parseFloat(order.total_amount).toFixed(2)})</button>
                `;
                readyContainer.appendChild(card);
            } else {
                hasOngoing = true;
                let badgeClass = order.status === 'pending' ? 'badge-pending' : 'badge-process';
                card.className = 'billing-card ongoing';
                card.innerHTML = `
                    <div class="billing-header">
                        <span style="font-size: 1.2rem; font-weight: bold;">Table ${order.table_number}</span>
                        <span class="badge ${badgeClass}">${order.status.replace('_', ' ')}</span>
                    </div>
                    <ul class="items-list" style="color: #666;">
                        ${itemsHtml}
                    </ul>
                    <div style="text-align: right; font-size: 0.9rem; color: #888;">
                        Time: ${time} | Est. ₹${parseFloat(order.total_amount).toFixed(2)}
                    </div>
                `;
                ongoingContainer.appendChild(card);
            }
        });

        if (!hasReady) {
            readyContainer.innerHTML = '<p style="color: #666;">No orders ready for billing.</p>';
        }
        if (!hasOngoing) {
            ongoingContainer.innerHTML = '<p style="color: #666;">No other ongoing orders.</p>';
        }
    }

    window.processBilling = async function(orderId) {
        if(confirm('Confirm payment received for this order?')) {
            const { error } = await supabase
                .from('orders')
                .update({ status: 'billed' })
                .eq('id', orderId);
            
            if (error) {
                alert('Error processing billing.');
                console.error(error);
            } else {
                // Optimistic UI update or let realtime handle it
                loadCounterOrders();
            }
        }
    };
});
