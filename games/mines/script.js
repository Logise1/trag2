const grid = document.getElementById('grid');
const startBtn = document.getElementById('startBtn');
const cashoutBtn = document.getElementById('cashoutBtn');
const betInput = document.getElementById('betInput');

let mines = [];
let active = false;
let currentMultiplier = 1.0;
let bet = 0;

function updateParentBalance(amount) {
    window.parent.postMessage({ type: 'UPDATE_BALANCE', amount: amount }, '*');
}

function initGrid() {
    grid.innerHTML = '';
    for (let i = 0; i < 25; i++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.index = i;
        cell.onclick = () => clickCell(i, cell);
        grid.appendChild(cell);
    }
}

startBtn.onclick = () => {
    bet = parseInt(betInput.value);
    if (isNaN(bet) || bet <= 0) return;
    updateParentBalance(-bet);

    active = true;
    currentMultiplier = 1.0;
    mines = generateMines();

    startBtn.style.display = 'none';
    cashoutBtn.style.display = 'block';

    // Reset Grid
    const cells = document.querySelectorAll('.cell');
    cells.forEach(c => {
        c.className = 'cell';
        c.innerHTML = '';
    });
};

cashoutBtn.onclick = () => {
    if (!active) return;
    const win = Math.floor(bet * currentMultiplier);
    updateParentBalance(win);
    endGame(true);
};

function generateMines() {
    const arr = [];
    while (arr.length < 5) { // 5 mines
        const r = Math.floor(Math.random() * 25);
        if (!arr.includes(r)) arr.push(r);
    }
    return arr;
}

function clickCell(index, cell) {
    if (!active || cell.classList.contains('revealed')) return;

    if (mines.includes(index)) {
        // Boom
        cell.classList.add('bomb');
        cell.innerHTML = '<i class="fas fa-bomb"></i>';
        endGame(false);
    } else {
        // Gem
        cell.classList.add('revealed', 'gem');
        cell.innerHTML = '<i class="fas fa-gem"></i>';
        currentMultiplier += 0.2;
        cashoutBtn.textContent = `CASHOUT (${(bet * currentMultiplier).toFixed(0)})`;
    }
}

function endGame(win) {
    active = false;
    startBtn.style.display = 'block';
    cashoutBtn.style.display = 'none';
    // Reveal all
    const cells = document.querySelectorAll('.cell');
    cells.forEach((c, i) => {
        if (mines.includes(i)) {
            c.classList.add('bomb');
            c.innerHTML = '<i class="fas fa-bomb"></i>';
        }
    });
}

initGrid();
