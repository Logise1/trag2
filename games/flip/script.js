const coin = document.getElementById('coin');
const btnHeads = document.getElementById('btnHeads');
const btnTails = document.getElementById('btnTails');
const betInput = document.getElementById('betInput');

function updateParentBalance(amount) {
    window.parent.postMessage({ type: 'UPDATE_BALANCE', amount: amount }, '*');
}

function flip(choice) {
    const bet = parseInt(betInput.value);
    if (isNaN(bet) || bet <= 0) return;
    updateParentBalance(-bet);

    btnHeads.disabled = true;
    btnTails.disabled = true;

    coin.style.transform = 'rotateY(1080deg)'; // 3 spins

    setTimeout(() => {
        const result = Math.random() > 0.5 ? 'HEADS' : 'TAILS';
        coin.textContent = result[0];
        coin.style.transform = 'rotateY(0deg)';

        if (choice === result) {
            updateParentBalance(bet * 1.95);
            coin.style.background = 'var(--accent)';
            coin.style.boxShadow = '0 0 30px var(--accent-glow)';
        } else {
            coin.style.background = 'var(--danger)';
            coin.style.boxShadow = '0 0 30px var(--danger)';
        }

        setTimeout(() => {
            coin.style.background = 'var(--gold)';
            coin.textContent = '$';
            coin.style.boxShadow = '0 0 30px var(--gold-glow)';
            btnHeads.disabled = false;
            btnTails.disabled = false;
        }, 1500);
    }, 1000);
}

btnHeads.onclick = () => flip('HEADS');
btnTails.onclick = () => flip('TAILS');
