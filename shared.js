import { auth, db, onAuthStateChanged, signOut, doc, getDoc, updateDoc, increment, addDoc, collection, query, orderBy, limit, onSnapshot } from './firebase-config.js';

// Global State
let currentUser = null;
let userBalance = 0;

// UI Elements (Common)
const balanceDisplay = document.getElementById('balance-display');
const authSection = document.getElementById('auth-section');
const lobbySection = document.getElementById('lobby-section');
const toastContainer = document.createElement('div');
toastContainer.id = 'toast-container';
document.body.appendChild(toastContainer);

// Initialize
function initShared() {
    onAuthStateChanged(auth, (user) => {
        if (user) {
            currentUser = user;
            if (authSection) authSection.classList.add('hidden');
            if (lobbySection) lobbySection.classList.remove('hidden');

            // Listen to Balance
            onSnapshot(doc(db, "users", user.uid), (doc) => {
                const data = doc.data();
                if (data) {
                    userBalance = data.diamonds;
                    updateBalanceUI();
                }
            });

        } else {
            // Redirect to root if not on root and not logged in
            if (!window.location.pathname.endsWith('index.html') && !window.location.pathname.endsWith('/')) {
                window.location.href = '../../index.html';
            }
            if (authSection) authSection.classList.remove('hidden');
            if (lobbySection) lobbySection.classList.add('hidden');
        }
    });

    // Logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            signOut(auth).then(() => window.location.href = '../../index.html');
        });
    }
}

function updateBalanceUI() {
    const els = document.querySelectorAll('.balance-amount');
    els.forEach(el => el.textContent = userBalance.toLocaleString());
}

async function updateBalance(amount) {
    if (!currentUser) return;
    try {
        await updateDoc(doc(db, "users", currentUser.uid), {
            diamonds: increment(amount)
        });
    } catch (e) {
        console.error("Balance update failed:", e);
        showToast("Network error updating balance", "error");
    }
}

async function logGameResult(gameName, bet, winAmount) {
    if (!currentUser) return;
    try {
        await addDoc(collection(db, "users", currentUser.uid, "history"), {
            game: gameName,
            bet: bet,
            win: winAmount,
            timestamp: Date.now()
        });
    } catch (e) {
        console.error("Log failed:", e);
    }
}

// Toast Notifs
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Common CSS for Toasts
const style = document.createElement('style');
style.innerHTML = `
    #toast-container { position: fixed; top: 20px; right: 20px; z-index: 10000; }
    .toast { background: rgba(22, 24, 50, 0.9); border: 1px solid rgba(255,255,255,0.1); padding: 15px 25px; margin-bottom: 10px; border-radius: 8px; color: white; animation: slideIn 0.3s ease; box-shadow: 0 5px 15px rgba(0,0,0,0.5); backdrop-filter: blur(5px); }
    .toast.success { border-left: 4px solid var(--accent); }
    .toast.error { border-left: 4px solid var(--danger); }
    .toast.info { border-left: 4px solid var(--primary); }
    @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    .hidden { display: none !important; }
`;
document.head.appendChild(style);

export { currentUser, userBalance, updateBalance, logGameResult, showToast, initShared, db, auth };
