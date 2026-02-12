const reels = [document.getElementById('reel1'), document.getElementById('reel2'), document.getElementById('reel3')];
const spinBtn = document.getElementById('spinBtn');
const betInput = document.getElementById('betInput');
const symbols = ['7', '🍒', '💎', '🔔', '🍋', '🍇'];

function updateParentBalance(amount) {
    window.parent.postMessage({ type: 'UPDATE_BALANCE', amount: amount }, '*');
}

spinBtn.onclick = () => {
    const bet = parseInt(betInput.value);
    if (isNaN(bet) || bet <= 0) return;
    updateParentBalance(-bet);
    spinBtn.disabled = true;

    let moves = 0;
    const interval = setInterval(() => {
        reels.forEach(r => r.textContent = symbols[Math.floor(Math.random() * symbols.length)]);
        moves++;
        if (moves > 15) {
            clearInterval(interval);
            showResult(bet);
        }
    }, 100);
};

function showResult(bet) {
    const r1 = reels[0].textContent;
    const r2 = reels[1].textContent;
    const r3 = reels[2].textContent;

    if (r1 === r2 && r2 === r3) {
        // Jackpot
        updateParentBalance(bet * 10);
        reels.forEach(r => r.style.background = 'var(--gold)');
    } else if (r1 === r2 || r2 === r3 || r1 === r3) {
        // Small win
        updateParentBalance(Math.floor(bet * 1.5));
    }

    setTimeout(() => {
        reels.forEach(r => r.style.background = 'white');
        spinBtn.disabled = false;
    }, 1000);
}
