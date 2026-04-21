document.addEventListener('DOMContentLoaded', async () => {
    const user = requireAuth(['chef', 'admin']);
    if (!user) return;

    await loadKitchenOrders();

    // Subscribe to realtime updates for new orders or updates
    supabase.channel('kitchen_orders')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, payload => {
            loadKitchenOrders();
        })
        .subscribe();

    async function loadKitchenOrders() {
        const { data, error } = await supabase
            .from('orders')
            .select(`
                id, table_number, status, created_at,
                order_items (
                    quantity, notes,
                    menu_items (name)
                )
            `)
            .in('status', ['pending', 'under_process'])
            .order('created_at', { ascending: true });

        if (error) {
            console.error(error);
            return;
        }

        const container = document.getElementById('kitchenOrdersContainer');
        container.innerHTML = '';

        if (data.length === 0) {
            container.innerHTML = '<p style="color: #666; font-size: 1.2rem;">No active orders right now. Relax! ☕</p>';
            return;
        }

        data.forEach(order => {
            const time = new Date(order.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            
            const isPending = order.status === 'pending';
            const cardClass = isPending ? 'status-pending' : 'status-process';
            
            const itemsHtml = order.order_items.map(oi => `
                <li>
                    <strong>${oi.quantity}x</strong> ${oi.menu_items.name}
                    ${oi.notes ? `<span class="item-notes">Note: ${oi.notes}</span>` : ''}
                </li>
            `).join('');

            const actionHtml = isPending ? `
                <button class="btn btn-process" style="flex:1;" onclick="updateOrderStatus('${order.id}', 'under_process')">Start Process</button>
            ` : `
                <button class="btn btn-complete" style="flex:1;" onclick="updateOrderStatus('${order.id}', 'completed')">Mark Completed</button>
            `;

            const div = document.createElement('div');
            div.className = `kitchen-card ${cardClass}`;
            div.innerHTML = `
                <div>
                    <div class="order-header">
                        <span class="table-no">Table ${order.table_number}</span>
                        <span style="color: #888; font-size: 0.9rem;">${time}</span>
                    </div>
                    <ul class="order-items">
                        ${itemsHtml}
                    </ul>
                </div>
                <div class="action-buttons">
                    ${actionHtml}
                </div>
            `;
            container.appendChild(div);
        });
    }

    window.updateOrderStatus = async function(orderId, newStatus) {
        const { error } = await supabase
            .from('orders')
            .update({ status: newStatus })
            .eq('id', orderId);
        
        if (error) {
            alert('Failed to update status.');
            console.error(error);
        } else {
            // It will auto-refresh via realtime, but we can optimistically reload
            loadKitchenOrders();
        }
    }
});
