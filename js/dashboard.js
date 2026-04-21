document.addEventListener('DOMContentLoaded', async () => {
    // Ensure admin role
    const user = requireAuth(['admin']);
    if (!user) return;

    // Initialize Collapsibles
    const coll = document.getElementsByClassName("collapsible");
    for (let i = 0; i < coll.length; i++) {
        coll[i].addEventListener("click", function() {
            this.classList.toggle("active");
            const content = this.nextElementSibling;
            if (content.style.maxHeight){
                content.style.maxHeight = null;
            } else {
                content.style.maxHeight = content.scrollHeight + "px";
            }
        });
    }

    // Chart.js Setup (Hardcoded 3 days history as requested)
    const ctx = document.getElementById('profitChart').getContext('2d');
    
    // We will dynamically calculate today's profit and append it to hardcoded past 2 days.
    const hardcodedProfits = [12500, 15300]; // Day before yesterday, Yesterday
    let todaysProfit = 0;
    
    let profitChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Day Before Yesterday', 'Yesterday', 'Today'],
            datasets: [{
                label: 'Profit (₹)',
                data: [...hardcodedProfits, todaysProfit],
                borderColor: '#8B5A2B',
                backgroundColor: 'rgba(139, 90, 43, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: { beginAtZero: true }
            }
        }
    });

    // Load Data
    await loadDashboardStats();
    await loadStaff();
    
    // Setup Realtime Subscription for Orders to update Live Tables
    if (supabase) {
        try {
            supabase.channel('dashboard_orders')
                .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, payload => {
                    loadDashboardStats();
                })
                .subscribe();
        } catch (e) {
            console.warn("Realtime subscription failed", e);
        }
    }

    // Load Live Tables & Stats
    async function loadDashboardStats() {
        let orders = [];
        try {
            if (supabase) {
                const { data, error } = await supabase
                    .from('orders')
                    .select('*')
                    .order('created_at', { ascending: false });
                if (!error && data) orders = data;
            }
        } catch (e) {
            console.warn("Could not fetch orders. Using empty list.", e);
        }

        const today = new Date().toDateString();
        let todayCount = 0;
        let todayEarned = 0;
        let activeTableCount = 0;

        const liveTablesBody = document.getElementById('liveTablesBody');
        liveTablesBody.innerHTML = '';

        orders.forEach(order => {
            const orderDate = new Date(order.created_at).toDateString();
            
            // Stats
            if (orderDate === today) {
                todayCount++;
                if (order.status === 'billed') {
                    todayEarned += parseFloat(order.total_amount);
                }
            }

            // Live tables (not billed)
            if (order.status !== 'billed') {
                activeTableCount++;
                const tr = document.createElement('tr');
                let badgeClass = 'badge-pending';
                if (order.status === 'under_process') badgeClass = 'badge-process';
                if (order.status === 'completed') badgeClass = 'badge-completed';
                
                tr.innerHTML = `
                    <td>Table ${order.table_number}</td>
                    <td><span class="badge ${badgeClass}">${order.status.replace('_', ' ')}</span></td>
                    <td>₹${order.total_amount || 0}</td>
                `;
                liveTablesBody.appendChild(tr);
            }
        });

        // Update UI
        document.getElementById('todayOrders').textContent = todayCount;
        document.getElementById('todayProfit').textContent = `₹${todayEarned.toFixed(2)}`;
        document.getElementById('activeTables').textContent = activeTableCount;

        // Update Chart
        profitChart.data.datasets[0].data[2] = todayEarned;
        profitChart.update();
        
        // Update collapsible height if it's active
        const liveTableCollapsible = document.getElementsByClassName("collapsible")[0];
        if (liveTableCollapsible.classList.contains('active')) {
            const content = liveTableCollapsible.nextElementSibling;
            content.style.maxHeight = content.scrollHeight + "px";
        }
    }

    // Load Staff
    async function loadStaff() {
        let staffData = [
            { id: 'f2', name: 'Rahul', username: 'waiter1', role: 'waiter', status: 'working' },
            { id: 'f3', name: 'Chef Sanjeev', username: 'chef1', role: 'chef', status: 'working' },
            { id: 'f4', name: 'Priya', username: 'counter1', role: 'counter', status: 'working' }
        ];

        try {
            if (supabase) {
                const { data, error } = await supabase
                    .from('users')
                    .select('*')
                    .neq('role', 'admin'); // Don't show admins

                if (!error && data && data.length > 0) {
                    staffData = data;
                }
            }
        } catch (e) {
            console.warn("Could not fetch staff. Using fallback list.", e);
        }

        const staffBody = document.getElementById('staffTableBody');
        staffBody.innerHTML = '';

        staffData.forEach(staff => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${staff.name}</td>
                <td>${staff.username}</td>
                <td style="text-transform: capitalize;">${staff.role}</td>
                <td>
                    <select onchange="updateStaffStatus('${staff.id}', this.value)" style="padding:4px; width:auto;">
                        <option value="working" ${staff.status === 'working' ? 'selected' : ''}>Working</option>
                        <option value="absent" ${staff.status === 'absent' ? 'selected' : ''}>Absent</option>
                    </select>
                </td>
                <td>
                    <button class="btn btn-outline" style="padding: 4px 8px; font-size: 0.8rem;" onclick="deleteStaff('${staff.id}')">Delete</button>
                </td>
            `;
            staffBody.appendChild(tr);
        });
        
        // Update collapsible height if it's active
        const staffCollapsible = document.getElementsByClassName("collapsible")[1];
        if (staffCollapsible.classList.contains('active')) {
            const content = staffCollapsible.nextElementSibling;
            content.style.maxHeight = content.scrollHeight + "px";
        }
    }

    // Add Staff
    document.getElementById('addStaffForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('staffName').value;
        const username = document.getElementById('staffUser').value;
        const password = document.getElementById('staffPass').value;
        const role = document.getElementById('staffRole').value;

        const { data, error } = await supabase
            .from('users')
            .insert([{ name, username, password, role }])
            .select();

        if (error) {
            alert('Error adding staff: ' + error.message);
        } else {
            alert('Staff added successfully!');
            document.getElementById('addStaffForm').reset();
            loadStaff();
        }
    });

    // Make functions globally available for inline onclick attributes
    window.updateStaffStatus = async function(id, status) {
        const { error } = await supabase
            .from('users')
            .update({ status })
            .eq('id', id);
        if (error) alert('Error updating status');
    };

    window.deleteStaff = async function(id) {
        if(confirm('Are you sure you want to delete this user?')) {
            const { error } = await supabase
                .from('users')
                .delete()
                .eq('id', id);
            if (error) {
                alert('Error deleting staff');
            } else {
                loadStaff();
            }
        }
    };
});
