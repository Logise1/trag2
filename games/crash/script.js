const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const actionBtn = document.getElementById('actionBtn');
const betInput = document.getElementById('betInput');

let multiplier = 1.00;
let crashed = false;
let running = false;
let crashPoint = 0;
let animationId;
let startTime;

// Communication with parent
let parentBalance = 0;
window.addEventListener('message', (event) => {
    if (event.data.type === 'INIT_BALANCE') {
        parentBalance = event.data.balance;
    }
});

function updateParentBalance(amount) {
    window.parent.postMessage({ type: 'UPDATE_BALANCE', amount: amount }, '*');
    parentBalance += amount;
}

function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 600, 300);

    if (running || crashed) {
        // Grid
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.beginPath();
        for (let i = 0; i < 600; i += 50) { ctx.moveTo(i, 0); ctx.lineTo(i, 300); }
        for (let i = 0; i < 300; i += 50) { ctx.moveTo(0, i); ctx.lineTo(600, i); }
        ctx.stroke();

        // Text
        ctx.font = '40px Outfit';
        ctx.fillStyle = crashed ? 'red' : '#fff';
        ctx.textAlign = 'center';
        ctx.fillText(multiplier.toFixed(2) + 'x', 300, 150);

        if (crashed) {
            ctx.font = '20px Inter';
            ctx.fillText('CRASHED', 300, 190);
        }

        // Curve
        if (!crashed) {
            ctx.beginPath();
            ctx.moveTo(0, 300);
            ctx.quadraticCurveTo(300, 300 - (multiplier * 20), 600, 300 - (multiplier * 50));
            ctx.strokeStyle = 'var(--primary)';
            ctx.lineWidth = 4;
            ctx.stroke();
        }
    }
}

function loop() {
    if (!running) return;
    const elapsed = (Date.now() - startTime) / 1000;
    multiplier = 1 + (elapsed * elapsed * 0.1);

    if (multiplier >= crashPoint) {
        crashed = true;
        running = false;
        actionBtn.textContent = 'PLAY';
        actionBtn.disabled = false;
        draw();
        return;
    }

    draw();
    animationId = requestAnimationFrame(loop);
}

actionBtn.addEventListener('click', () => {
    if (!running) {
        // Start Game
        const bet = parseInt(betInput.value);
        if (isNaN(bet) || bet <= 0) return alert('Invalid Bet');

        // We optimistically deduct, parent will validate real logic but here we simulate
        updateParentBalance(-bet);

        running = true;
        crashed = false;
        multiplier = 1.00;
        startTime = Date.now();

        // Algorithm
        crashPoint = 1 + Math.random() * 5;
        if (Math.random() < 0.3) crashPoint = 1 + Math.random() * 0.5;

        actionBtn.textContent = 'CASHOUT';
        loop();
    } else {
        // Cashout
        if (crashed) return;
        const bet = parseInt(betInput.value);
        const win = Math.floor(bet * multiplier);
        updateParentBalance(win);
        running = false;
        actionBtn.textContent = 'PLAY';
        draw(); // redraw to show final state static
    }
});

// Initial Draw
draw();
