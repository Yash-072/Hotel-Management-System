// Initialize Supabase Client
const SUPABASE_URL = 'https://xtwjjsixibgehkajayjj.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_ios8JjcLew7uZ_ktlTHhlg_SSl15_g4';

let supabase = null;
try {
    if (window.supabase) {
        supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    } else {
        console.warn("Supabase library not found. Running in offline/fallback mode.");
    }
} catch (e) {
    console.warn("Failed to initialize Supabase client. Running in offline/fallback mode.", e);
}

// Utility to get current logged in user
function getCurrentUser() {
    const userStr = localStorage.getItem('serenedine_user');
    return userStr ? JSON.parse(userStr) : null;
}

// Check auth and redirect if not logged in
function requireAuth(allowedRoles = []) {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        alert('Unauthorized access');
        window.location.href = 'login.html';
        return null;
    }
    return user;
}

// Logout function
function logout() {
    localStorage.removeItem('serenedine_user');
    window.location.href = 'login.html';
}

// Add logout listener to any button with id 'logoutBtn'
document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // Set user name in UI if element exists
    const userNameEl = document.getElementById('userNameDisplay');
    const user = getCurrentUser();
    if (userNameEl && user) {
        userNameEl.textContent = user.name;
    }
});
