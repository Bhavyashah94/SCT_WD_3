
(function () {
    let history = [];
    let gameOver = false;
    const WIN_PATTERNS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    const boards = Array.from({ length: 9 }, () => Array(9).fill(null));
    const smallWinners = Array(9).fill(null);
    let currentPlayer = 'X';
    let activeBoard = null;

    const ultimateEl = document.getElementById('ultimate');
    const statusEl = document.getElementById('status');
    const playerEl = document.getElementById('player');
    const overlay = document.getElementById('overlay');
    const toast = document.getElementById('toast');

    function build() {
        ultimateEl.innerHTML = '';
        for (let b = 0; b < 9; b++) {
            const small = document.createElement('div');
            small.className = 'small';
            small.dataset.board = b;
            small.addEventListener('click', () => { if (!smallWinners[b]) { activeBoard = b; render(); } });
            for (let c = 0; c < 9; c++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.board = b; cell.dataset.cell = c;
                cell.addEventListener('click', onCellClick);
                small.appendChild(cell);
            }
            const winnerOverlay = document.createElement('div');
            winnerOverlay.className = 'winner';
            small.appendChild(winnerOverlay);
            ultimateEl.appendChild(small);
        }
    }

    function onCellClick(e) {
        e.stopPropagation();
        if (gameOver) {
            reset();        
            gameOver = false;
            return;         
        }
        const cell = e.currentTarget;
        const b = Number(cell.dataset.board);
        const c = Number(cell.dataset.cell);
        if (smallWinners[b]) return;
        if (activeBoard !== null && activeBoard !== b) return;
        if (boards[b][c]) return;

        boards[b][c] = currentPlayer;

        history.push({
            board: b,
            cell: c,
            player: currentPlayer,
            prevActiveBoard: activeBoard
        });

        checkSmallBoard(b);
        activeBoard = (smallWinners[c] === null) ? c : null;

        const overallWinner = checkOverallWinner();
        render();
        if (overallWinner) {
            showWinner(overallWinner === 'T' ? 'Tie' : overallWinner);
        } else {
            currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
            updateStatus();
        }

    }

    function checkSmallBoard(b) {
        const arr = boards[b];
        for (const p of WIN_PATTERNS) {
            const [i, j, k] = p;
            if (arr[i] && arr[i] === arr[j] && arr[j] === arr[k]) { smallWinners[b] = arr[i]; return; }
        }
        if (arr.every(v => v !== null)) { smallWinners[b] = 'T'; }
    }

    function checkOverallWinner() {
        const big = smallWinners.map(v => (v === 'X' || v === 'O') ? v : null);
        for (const p of WIN_PATTERNS) {
            const [i, j, k] = p;
            if (big[i] && big[i] === big[j] && big[j] === big[k]) { gameOver = true; return big[i]; }
        }
        if (smallWinners.every(v => v !== null)) { gameOver = true; return 'T'; }
        return null;
    }

    function render() {
        playerEl.textContent = currentPlayer;
        const smallEls = ultimateEl.querySelectorAll('.small');
        smallEls.forEach(small => {
            const b = Number(small.dataset.board);
            small.classList.toggle('active', activeBoard === null || activeBoard === b);
            small.classList.toggle('won', !!smallWinners[b]);
            const winnerOverlay = small.querySelector('.winner');
            if (smallWinners[b] && smallWinners[b] !== 'T') {
                winnerOverlay.textContent = smallWinners[b];
                small.querySelectorAll('.cell').forEach(c => c.style.display = 'none');
            } else {
                winnerOverlay.textContent = '';
                small.querySelectorAll('.cell').forEach(c => c.style.display = 'flex');
            }
            const cells = small.querySelectorAll('.cell');
            cells.forEach(cell => {
                const c = Number(cell.dataset.cell);
                const val = boards[b][c];
                cell.className = 'cell';
                if (val) cell.classList.add(val.toLowerCase());
                cell.innerHTML = val ? `<span>${val}</span>` : '';
                const disabled = !!smallWinners[b] || (activeBoard !== null && activeBoard !== b);
                cell.classList.toggle('disabled', disabled || !!val);
            });
        });
        if (activeBoard !== null) {
            smallEls.forEach((s, idx) => { if (idx !== activeBoard) s.style.opacity = 0.6; else s.style.opacity = 1; });
        } else { smallEls.forEach(s => s.style.opacity = 1); }
        updateStatus();
    }

    function updateStatus() {
        const overall = checkOverallWinner();
        if (overall) { if (overall === 'T') statusEl.innerHTML = '<strong>Game over:</strong> Tie'; else statusEl.innerHTML = `<strong>Winner:</strong> ${overall}`; } else {
            let text = `Player: <strong id=player>${currentPlayer}</strong>`;
            if (activeBoard === null) text += ' · Move anywhere'; else text += ` · Play in small board ${activeBoard + 1}`;
            statusEl.innerHTML = text;
        }
    }

    function showWinner(w) {
        toast.textContent = w === 'Tie' ? 'Game ended in a tie' : `Player ${w} wins!`;
        overlay.style.display = 'flex';
        setTimeout(() => { overlay.style.display = 'none'; }, 3600);
    }

    function undo() {
        if (history.length === 0) return;

        const last = history.pop();

        // clear the move
        boards[last.board][last.cell] = null;

        // recalc winner of that small board
        smallWinners[last.board] = null;
        checkSmallBoard(last.board);

        // restore turn and active board
        currentPlayer = last.player;
        activeBoard = last.prevActiveBoard;

        render();
    }

    function reset() { for (let i = 0; i < 9; i++) { boards[i].fill(null); smallWinners[i] = null; } currentPlayer = 'X'; activeBoard = null; render(); }

    window.addEventListener('keydown', e => { if (e.key.toLowerCase() === 'r') reset(); });
    document.getElementById('resetBtn').addEventListener('click', reset);
    document.getElementById('undoBtn').addEventListener('click', undo);

    build(); render();
})();