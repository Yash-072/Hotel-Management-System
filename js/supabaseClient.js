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

// Logout / go back to hub
function goHome() {
    window.location.href = 'index.html';
}

// Add home-button listener to any button with id 'logoutBtn'
document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', goHome);
    }
});
