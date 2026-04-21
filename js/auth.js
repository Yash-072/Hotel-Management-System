document.addEventListener('DOMContentLoaded', () => {
    // If user is already logged in, redirect them
    const user = getCurrentUser();
    if (user) {
        redirectUser(user.role);
    }

    const loginForm = document.getElementById('loginForm');
    const errorMsg = document.getElementById('errorMsg');
    const loginBtn = document.getElementById('loginBtn');

    loginBtn.addEventListener('click', async (e) => {
        e.preventDefault();

        const usernameInput = document.getElementById('username').value.trim();
        const passwordInput = document.getElementById('password').value.trim();

        loginBtn.textContent = 'Logging in...';
        loginBtn.disabled = true;
        errorMsg.style.display = 'none';

        let userData = null;
        let supabaseFailed = false;

        try {
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .eq('username', usernameInput)
                .eq('password', passwordInput)
                .single();

            if (error || !data) {
                supabaseFailed = true;
            } else {
                userData = data;
            }
        } catch (err) {
            console.warn('Supabase network fetch failed:', err);
            supabaseFailed = true;
        }

        if (supabaseFailed) {
            // FALLBACK if DB is empty, missing tables, or network is down!
            console.warn('Using fallback local accounts.');
            const fallbacks = [
                { id: 'f1', username: 'admin', password: 'admin123', role: 'admin', name: 'System Admin' },
                { id: 'f2', username: 'waiter1', password: 'waiter123', role: 'waiter', name: 'Rahul' },
                { id: 'f3', username: 'chef1', password: 'chef123', role: 'chef', name: 'Chef Sanjeev' },
                { id: 'f4', username: 'counter1', password: 'counter123', role: 'counter', name: 'Priya' }
            ];

            const found = fallbacks.find(f => f.username === usernameInput && f.password === passwordInput);
            if (found) {
                userData = found;
            } else {
                errorMsg.textContent = 'Invalid credentials. Please try again.';
                errorMsg.style.display = 'block';
                loginBtn.textContent = 'Login';
                loginBtn.disabled = false;
                return; // Stop execution
            }
        }

        try {
            // Save user to local storage
            localStorage.setItem('serenedine_user', JSON.stringify({
                id: userData.id,
                username: userData.username,
                role: userData.role,
                name: userData.name
            }));

            // Redirect based on role
            redirectUser(userData.role);
        } catch (err) {
            console.error('Local storage or redirect failed:', err);
            errorMsg.textContent = 'System error occurred. Please enable local storage.';
            errorMsg.style.display = 'block';
            loginBtn.textContent = 'Login';
            loginBtn.disabled = false;
        }
    });

    function redirectUser(role) {
        switch (role) {
            case 'admin':
                window.location.href = 'dashboard.html';
                break;
            case 'waiter':
                window.location.href = 'waiter.html';
                break;
            case 'chef':
                window.location.href = 'kitchen.html';
                break;
            case 'counter':
                window.location.href = 'counter.html';
                break;
            default:
                window.location.href = 'login.html';
        }
    }
});
