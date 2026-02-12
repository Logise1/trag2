const wheel = document.getElementById('wheel');
const resultDisplay = document.getElementById('result');
const btnRed = document.getElementById('btnRed');
const btnBlack = document.getElementById('btnBlack');
const betInput = document.getElementById('betInput');

function updateParentBalance(amount) {
    window.parent.postMessage({ type: 'UPDATE_BALANCE', amount: amount }, '*');
}

function spin(color) {
    const bet = parseInt(betInput.value);
    if (isNaN(bet) || bet <= 0) return;

    updateParentBalance(-bet);

    const rotation = 720 + Math.random() * 360;
    wheel.style.transform = `rotate(${rotation}deg)`;
    resultDisplay.textContent = '...';

    // Disable buttons
    btnRed.disabled = true;
    btnBlack.disabled = true;

    setTimeout(() => {
        const isRed = Math.random() > 0.5;
        const resultColor = isRed ? 'red' : 'black';

        resultDisplay.textContent = resultColor.toUpperCase();

        if (color === resultColor) {
            updateParentBalance(bet * 2);
            resultDisplay.style.color = '#00cec9'; // Win
        } else {
            resultDisplay.style.color = '#ff7675'; // Loss
        }

        // Reset
        setTimeout(() => {
            wheel.style.transition = 'none';
            wheel.style.transform = 'rotate(0deg)';
            setTimeout(() => { wheel.style.transition = 'transform 3s cubic-bezier(0.1, 0.7, 0.1, 1)'; }, 50);
            btnRed.disabled = false;
            btnBlack.disabled = false;
        }, 2000);
    }, 3000);
}

btnRed.onclick = () => spin('red');
btnBlack.onclick = () => spin('black');
