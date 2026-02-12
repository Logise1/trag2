import { auth, db, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut, doc, setDoc, getDoc, updateDoc, increment, collection, query, orderBy, limit, getDocs } from './firebase-config.js';

// State
let currentUser = null;
let userBalance = 0;
let sessionStartTime = Date.now();
const activeGame = null;

// DOM Elements
const authSection = document.getElementById('auth-section');
const dashboardSection = document.getElementById('dashboard-section');
const authForm = document.getElementById('auth-form');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const authBtn = document.getElementById('auth-btn');
const toggleAuthBtn = document.getElementById('toggle-auth-mode');
const authMessage = document.getElementById('auth-message');
const headerBalance = document.getElementById('header-balance');
const gameBalance = document.getElementById('game-balance');
const displayName = document.getElementById('display-name');
const userAvatar = document.getElementById('user-avatar');
const logoutBtn = document.getElementById('logout-btn');
const gameGrid = document.getElementById('game-grid');
const modalOverlay = document.getElementById('game-modal-overlay');
const closeModalBtn = document.getElementById('close-game-modal');
const activeGameContainer = document.getElementById('active-game-container');
const sessionTimeDisplay = document.getElementById('session-time');
const addictionBar = document.getElementById('addiction-bar');
const riskLevel = document.getElementById('risk-level');
const leaderboard = document.getElementById('leaderboard');

let isRegistering = false;

// Games List
const GAMES = [
    { id: 'crash', name: 'Moon Crash', icon: 'fa-rocket' },
    { id: 'roulette', name: 'Neon Roulette', icon: 'fa-dharmachakra' },
    { id: 'slots', name: 'Cyber Slots', icon: 'fa-grip-horizontal' },
    { id: 'flip', name: 'Coin Flip', icon: 'fa-coins' },
    { id: 'mines', name: 'Mine Field', icon: 'fa-bomb' },
    // Placeholders for other requested games to hit 10+
    { id: 'blackjack', name: 'Blackjack', icon: 'fa-playing-card' },
    { id: 'poker', name: 'Video Poker', icon: 'fa-heart' },
    { id: 'dice', name: 'Hi-Lo Dice', icon: 'fa-dice' },
    { id: 'plinko', name: 'Plinko', icon: 'fa-circle-notch' },
    { id: 'keno', name: 'Keno', icon: 'fa-th' },
    { id: 'baccarat', name: 'Baccarat', icon: 'fa-gem' }
];

// Initialize
function init() {
    setupAuthListeners();
    renderGames();
    startSessionTimer();

    // Auth State Observer
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            currentUser = user;
            await loadUserData(user.uid);
            showDashboard();
            loadLeaderboard();
        } else {
            showAuth();
        }
    });

    closeModalBtn.addEventListener('click', closeGame);

    // Message Listener for Games (Iframe communication)
    window.addEventListener('message', async (event) => {
        if (event.data.type === 'UPDATE_BALANCE') {
            await updateBalance(event.data.amount);
            // Optionally notify game back if needed, but we rely on simple push here
        }
    });
}

// Stats & Addiction Logic
function startSessionTimer() {
    setInterval(() => {
        const elapsed = Math.floor((Date.now() - sessionStartTime) / 1000);
        const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
        const seconds = (elapsed % 60).toString().padStart(2, '0');
        if (sessionTimeDisplay) sessionTimeDisplay.textContent = `${minutes}:${seconds}`;

        // "Addiction Risk" Visualization
        const risk = Math.min((elapsed / 300) * 100, 100);
        if (addictionBar) addictionBar.style.width = `${risk}%`;

        if (risk < 30) riskLevel.textContent = "Safe";
        else if (risk < 70) {
            riskLevel.textContent = "Engaged";
            riskLevel.style.color = "var(--gold)";
        } else {
            riskLevel.textContent = "ADDICTED";
            riskLevel.style.color = "var(--danger)";
        }
    }, 1000);
}

// Auth Functions
function setupAuthListeners() {
    toggleAuthBtn.addEventListener('click', () => {
        isRegistering = !isRegistering;
        authBtn.textContent = isRegistering ? "CREATE ACCOUNT" : "ENTER CASINO";
        toggleAuthBtn.textContent = isRegistering ? "Already have an account? Login" : "New player? Create an account";
    });

    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = usernameInput.value;
        const email = `${username}@gmail.com`; // Simplified auth as requested
        const password = passwordInput.value;

        try {
            if (isRegistering) {
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                await setDoc(doc(db, "users", userCredential.user.uid), {
                    username: username,
                    diamonds: 1000,
                    createdAt: Date.now()
                });
            } else {
                await signInWithEmailAndPassword(auth, email, password);
            }
        } catch (error) {
            authMessage.textContent = error.message;
        }
    });

    logoutBtn.addEventListener('click', () => signOut(auth));
}

async function loadUserData(uid) {
    const userDoc = await getDoc(doc(db, "users", uid));
    if (userDoc.exists()) {
        const data = userDoc.data();
        userBalance = data.diamonds;
        updateBalanceUI();
        displayName.textContent = data.username;
        userAvatar.textContent = data.username.charAt(0).toUpperCase();
    }
}

async function updateBalance(amount) {
    userBalance += amount;
    updateBalanceUI();

    // Sync to DB
    if (currentUser) {
        await updateDoc(doc(db, "users", currentUser.uid), {
            diamonds: increment(amount)
        });
    }
}

function updateBalanceUI() {
    headerBalance.textContent = userBalance.toLocaleString();
    gameBalance.textContent = userBalance.toLocaleString();
}

function showDashboard() {
    authSection.classList.add('hidden');
    dashboardSection.classList.remove('hidden');
}

function showAuth() {
    authSection.classList.remove('hidden');
    dashboardSection.classList.add('hidden');
    currentUser = null;
}

// Global Leaderboard
async function loadLeaderboard() {
    const q = query(collection(db, "users"), orderBy("diamonds", "desc"), limit(5));
    const querySnapshot = await getDocs(q);
    leaderboard.innerHTML = '';
    let rank = 1;
    querySnapshot.forEach((doc) => {
        const data = doc.data();
        const item = document.createElement('div');
        item.className = 'leaderboard-item';
        item.innerHTML = `
            <div><span class="rank">#${rank}</span> ${data.username}</div>
            <div style="color: var(--gold);">${data.diamonds.toLocaleString()} <i class="fas fa-gem"></i></div>
        `;
        leaderboard.appendChild(item);
        rank++;
    });
}


// Game Loading via Iframes
function renderGames() {
    gameGrid.innerHTML = '';
    GAMES.forEach(game => {
        const card = document.createElement('div');
        card.className = 'game-card';
        card.innerHTML = `
            <i class="fas ${game.icon} game-icon"></i>
            <div class="game-title">${game.name}</div>
        `;
        card.addEventListener('click', () => openGame(game));
        gameGrid.appendChild(card);
    });
}

function openGame(game) {
    document.getElementById('modal-game-title').textContent = game.name;
    modalOverlay.classList.add('active');

    // Clear previous
    activeGameContainer.innerHTML = '';

    // Create iframe
    const iframe = document.createElement('iframe');
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = 'none';

    // Check if game exists locally
    const gamePath = `games/${game.id}/index.html`;

    // For unimplemented games, show placeholder
    // In a real app, you would check 404, here we just assume the 5 we made exist
    if (['crash', 'roulette', 'slots', 'flip', 'mines'].includes(game.id)) {
        iframe.src = gamePath;
        iframe.onload = () => {
            // Pass initial balance
            iframe.contentWindow.postMessage({
                type: 'INIT_BALANCE',
                balance: userBalance
            }, '*');
        };
    } else {
        iframe.srcdoc = `
            <html>
            <body style="background:transparent; color:white; display:flex; justify-content:center; align-items:center; height:100%; font-family:sans-serif;">
                <h2>Coming Soon</h2>
            </body>
            </html>
        `;
    }

    activeGameContainer.appendChild(iframe);
}

function closeGame() {
    modalOverlay.classList.remove('active');
    activeGameContainer.innerHTML = '';
    loadLeaderboard();
}

init();
