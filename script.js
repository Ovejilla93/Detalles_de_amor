/* ============================================================
   REGALO PARA MI NIÑA HERMOSA — JavaScript
   Experiencia interactiva romántica
   ============================================================ */

(function () {
    'use strict';

    // ──────────────────────────────────────────────────────────
    // CONSTANTS
    // ──────────────────────────────────────────────────────────

    /** Pre-built word search grid (14 columns × 13 rows) */
    const GRID = [
        ['F','C','A','R','I','S','M','A','T','I','C','A','E','I'],
        ['G','O','P','L','B','Q','J','D','R','K','V','X','S','N'],
        ['D','R','M','S','T','O','G','F','H','N','Z','W','P','T'],
        ['U','H','A','U','T','E','N','T','I','C','A','Y','E','E'],
        ['L','E','J','R','P','Q','V','O','F','B','M','G','C','L'],
        ['C','R','S','D','K','W','Z','X','L','F','A','U','I','I'],
        ['E','M','Q','W','U','N','I','C','A','J','B','H','A','G'],
        ['V','O','R','P','G','F','D','K','S','T','L','B','L','E'],
        ['K','S','L','M','H','C','E','Q','R','V','E','D','F','N'],
        ['G','A','B','T','I','E','R','N','A','W','P','Q','O','T'],
        ['J','R','D','F','K','H','S','P','L','N','C','V','J','E'],
        ['H','L','F','G','B','M','T','Q','D','S','W','R','K','P'],
        ['P','N','A','D','M','I','R','A','B','L','E','X','Q','C']
    ];

    const ROWS = GRID.length;
    const COLS = GRID[0].length;

    /** Hidden words with their positions in the grid */
    const WORDS = [
        { word: 'CARISMATICA', dir: 'h', row: 0, col: 1,  found: false },
        { word: 'AUTENTICA',   dir: 'h', row: 3, col: 2,  found: false },
        { word: 'UNICA',       dir: 'h', row: 6, col: 4,  found: false },
        { word: 'TIERNA',      dir: 'h', row: 9, col: 3,  found: false },
        { word: 'ADMIRABLE',   dir: 'h', row: 12, col: 2, found: false },
        { word: 'DULCE',       dir: 'v', row: 2, col: 0,  found: false },
        { word: 'HERMOSA',     dir: 'v', row: 3, col: 1,  found: false },
        { word: 'AMABLE',      dir: 'v', row: 3, col: 10, found: false },
        { word: 'ESPECIAL',    dir: 'v', row: 0, col: 12, found: false },
        { word: 'INTELIGENTE', dir: 'v', row: 0, col: 13, found: false }
    ];

    const WELCOME_TEXT = 'Esta página web se hizo con mucho esfuerzo, dedicación y cariño. Cada detalle fue pensado especialmente para ti. Espero que disfrutes esta pequeña experiencia creada desde el corazón. 💖';

    // ──────────────────────────────────────────────────────────
    // STATE
    // ──────────────────────────────────────────────────────────

    let audioCtx = null;
    let musicGain = null;
    let musicPlaying = false;
    let foundCount = 0;

    // Word search drag state
    let isDragging = false;
    let startCell = null;
    let currentDir = null;       // 'h' or 'v'
    let selectedCells = [];

    // ──────────────────────────────────────────────────────────
    // DOM HELPERS
    // ──────────────────────────────────────────────────────────

    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);

    // ──────────────────────────────────────────────────────────
    // SCREEN MANAGEMENT
    // ──────────────────────────────────────────────────────────

    function switchScreen(fromId, toId, callback) {
        const from = $(`#${fromId}`);
        const to = $(`#${toId}`);

        from.classList.remove('active');

        setTimeout(() => {
            to.classList.add('active');
            if (callback) callback();
        }, 500);
    }

    // ──────────────────────────────────────────────────────────
    // BACKGROUND MUSIC (Web Audio API)
    // ──────────────────────────────────────────────────────────

    /* Creates a gentle music-box style melody that loops. */
    function startMusic() {
        if (musicPlaying) return;
        try {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) { return; }

        musicGain = audioCtx.createGain();
        musicGain.gain.value = 0;
        musicGain.connect(audioCtx.destination);

        // Fade music in
        musicGain.gain.linearRampToValueAtTime(0.10, audioCtx.currentTime + 2);

        musicPlaying = true;
        playMelodyLoop();
        playPadLoop();
    }

    // Note frequencies (Hz)
    const NOTE = {
        C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00,
        A4: 440.00, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25,
        F5: 698.46, G5: 783.99, A5: 880.00, C6: 1046.50
    };

    // Romantic melody sequence (music-box style)
    const MELODY = [
        'E5','G5','C6','G5', 'A5','G5','E5','D5',
        'C5','E5','G5','A5', 'G5','E5','D5','C5',
        'E5','G5','A5','C6', 'A5','G5','E5','G5',
        'A5','C6','G5','E5', 'D5','C5','E5','G5',
        'C6','A5','G5','E5', 'D5','E5','G5','A5',
        'G5','E5','C5','D5', 'E5','G5','A5','G5'
    ];

    let melodyIndex = 0;

    function playNote(freq, startTime, duration, volume) {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const env = audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.value = freq;

        const attack = 0.015;
        const decay = duration * 0.6;
        const sustain = volume * 0.3;

        env.gain.setValueAtTime(0, startTime);
        env.gain.linearRampToValueAtTime(volume, startTime + attack);
        env.gain.exponentialRampToValueAtTime(Math.max(sustain, 0.001), startTime + attack + decay);
        env.gain.linearRampToValueAtTime(0.001, startTime + duration);

        osc.connect(env);
        env.connect(musicGain);

        osc.start(startTime);
        osc.stop(startTime + duration + 0.05);
    }

    function playMelodyLoop() {
        if (!musicPlaying || !audioCtx) return;

        const now = audioCtx.currentTime;
        const noteDuration = 0.45;
        const batchSize = MELODY.length;

        for (let i = 0; i < batchSize; i++) {
            const noteKey = MELODY[(melodyIndex + i) % MELODY.length];
            playNote(NOTE[noteKey], now + i * noteDuration, noteDuration * 0.9, 0.12);
        }

        melodyIndex = (melodyIndex + batchSize) % MELODY.length;

        // Schedule next batch
        setTimeout(playMelodyLoop, batchSize * noteDuration * 1000);
    }

    function playPadLoop() {
        if (!musicPlaying || !audioCtx) return;

        const now = audioCtx.currentTime;
        const padDuration = 8;
        const chords = [
            [261.63, 329.63, 392.00],   // C maj
            [220.00, 261.63, 329.63],   // Am
            [174.61, 220.00, 261.63],   // F maj
            [196.00, 246.94, 293.66]    // G maj
        ];

        chords.forEach((chord, ci) => {
            chord.forEach(freq => {
                const osc = audioCtx.createOscillator();
                const env = audioCtx.createGain();
                osc.type = 'triangle';
                osc.frequency.value = freq;
                // Slight detune for warmth
                osc.detune.value = (Math.random() - 0.5) * 8;

                const start = now + ci * padDuration;
                env.gain.setValueAtTime(0, start);
                env.gain.linearRampToValueAtTime(0.025, start + 1.5);
                env.gain.linearRampToValueAtTime(0.02, start + padDuration - 1.5);
                env.gain.linearRampToValueAtTime(0.001, start + padDuration);

                osc.connect(env);
                env.connect(musicGain);
                osc.start(start);
                osc.stop(start + padDuration + 0.1);
            });
        });

        setTimeout(playPadLoop, chords.length * padDuration * 1000);
    }

    /** Plays a cheerful chime for celebration */
    function playCelebrationSound() {
        if (!audioCtx) return;
        const chimeNotes = [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50];
        const now = audioCtx.currentTime;
        chimeNotes.forEach((freq, i) => {
            playNote(freq, now + i * 0.15, 0.4, 0.18);
        });
    }

    // ──────────────────────────────────────────────────────────
    // BACKGROUND DECORATIONS
    // ──────────────────────────────────────────────────────────

    function createBackgroundDecorations() {
        const container = $('#bg-decorations');
        const emojis = ['💗', '✨', '🌸', '💫', '🦋', '🌷', '💖', '⭐', '🌺'];

        for (let i = 0; i < 18; i++) {
            const el = document.createElement('span');
            el.className = 'bg-deco';
            el.textContent = emojis[i % emojis.length];
            el.style.cssText = `
                left: ${Math.random() * 95}%;
                top: ${Math.random() * 95}%;
                font-size: ${12 + Math.random() * 18}px;
                animation-duration: ${4 + Math.random() * 5}s;
                animation-delay: ${Math.random() * 3}s;
                opacity: ${0.06 + Math.random() * 0.10};
            `;
            container.appendChild(el);
        }
    }

    // ──────────────────────────────────────────────────────────
    // FLOATING HEARTS (Final screen)
    // ──────────────────────────────────────────────────────────

    let heartsInterval = null;

    function startFloatingHearts() {
        const hearts = ['💖', '💗', '💕', '❤️', '💓', '🩷', '🤍', '🌸'];
        heartsInterval = setInterval(() => {
            const h = document.createElement('span');
            h.className = 'floating-heart';
            h.textContent = hearts[Math.floor(Math.random() * hearts.length)];
            h.style.left = Math.random() * 100 + '%';
            h.style.bottom = '-30px';
            h.style.fontSize = (14 + Math.random() * 18) + 'px';
            h.style.animationDuration = (6 + Math.random() * 6) + 's';
            document.body.appendChild(h);

            // Remove after animation
            setTimeout(() => h.remove(), 13000);
        }, 600);
    }

    function stopFloatingHearts() {
        if (heartsInterval) {
            clearInterval(heartsInterval);
            heartsInterval = null;
        }
    }

    // ──────────────────────────────────────────────────────────
    // SCREEN 1: LOGIN
    // ──────────────────────────────────────────────────────────

    function initLogin() {
        const form = $('#login-form');
        const errorEl = $('#login-error');

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const user = $('#login-user').value.trim().toLowerCase();
            const pass = $('#login-pass').value.trim().toLowerCase();

            if (user === 'el amor' && pass === 'de mi vida') {
                errorEl.className = 'login-error hidden';
                startMusic();
                switchScreen('screen-login', 'screen-welcome', startTypewriter);
            } else {
                errorEl.className = 'login-error visible';
                // Shake the card
                const card = $('#login-card');
                card.style.animation = 'none';
                card.offsetHeight; // reflow
                card.style.animation = 'shake 0.5s ease';
            }
        });
    }

    // ──────────────────────────────────────────────────────────
    // SCREEN 2: TYPEWRITER
    // ──────────────────────────────────────────────────────────

    function startTypewriter() {
        const output = $('#typewriter-output');
        const cursor = $('#typewriter-cursor');
        const btnWrapper = $('#welcome-btn-wrapper');
        let i = 0;

        output.textContent = '';

        const interval = setInterval(() => {
            if (i < WELCOME_TEXT.length) {
                output.textContent += WELCOME_TEXT[i];
                i++;
            } else {
                clearInterval(interval);
                cursor.style.display = 'none';
                btnWrapper.classList.add('show');
            }
        }, 42);
    }

    function initWelcome() {
        $('#welcome-continue-btn').addEventListener('click', () => {
            switchScreen('screen-welcome', 'screen-wordsearch');
        });
    }

    // ──────────────────────────────────────────────────────────
    // SCREEN 3: WORD SEARCH
    // ──────────────────────────────────────────────────────────

    function buildGrid() {
        const gridEl = $('#ws-grid');
        gridEl.innerHTML = '';

        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const cell = document.createElement('div');
                cell.className = 'ws-cell';
                cell.textContent = GRID[r][c];
                cell.dataset.row = r;
                cell.dataset.col = c;
                gridEl.appendChild(cell);
            }
        }
    }

    function buildWordList() {
        const listEl = $('#ws-wordlist');
        listEl.innerHTML = '';
        WORDS.forEach(w => {
            const tag = document.createElement('span');
            tag.className = 'ws-word-tag';
            tag.textContent = w.word;
            tag.id = `tag-${w.word}`;
            listEl.appendChild(tag);
        });
    }

    function getCellEl(r, c) {
        return $(`.ws-cell[data-row="${r}"][data-col="${c}"]`);
    }

    function getCellFromPoint(x, y) {
        const el = document.elementFromPoint(x, y);
        if (el && el.classList.contains('ws-cell')) {
            return { row: +el.dataset.row, col: +el.dataset.col, el };
        }
        return null;
    }

    /** Get all cells between start and end in a straight line */
    function getCellsBetween(start, end, dir) {
        const cells = [];
        if (dir === 'h') {
            const minC = Math.min(start.col, end.col);
            const maxC = Math.max(start.col, end.col);
            for (let c = minC; c <= maxC; c++) {
                cells.push({ row: start.row, col: c });
            }
        } else if (dir === 'v') {
            const minR = Math.min(start.row, end.row);
            const maxR = Math.max(start.row, end.row);
            for (let r = minR; r <= maxR; r++) {
                cells.push({ row: r, col: start.col });
            }
        }
        return cells;
    }

    function clearSelecting() {
        $$('.ws-cell.selecting').forEach(el => el.classList.remove('selecting'));
        selectedCells = [];
    }

    function highlightSelecting(cells) {
        clearSelecting();
        selectedCells = cells;
        cells.forEach(({ row, col }) => {
            const el = getCellEl(row, col);
            if (el) el.classList.add('selecting');
        });
    }

    /** Check if selection matches any unfound word */
    function checkSelection(cells) {
        if (cells.length < 2) return null;
        const word = cells.map(c => GRID[c.row][c.col]).join('');
        const reversed = word.split('').reverse().join('');

        return WORDS.find(w => !w.found && (w.word === word || w.word === reversed));
    }

    function markWordFound(wordObj, cells, colorIndex) {
        wordObj.found = true;
        foundCount++;

        // Highlight cells permanently
        cells.forEach(({ row, col }) => {
            const el = getCellEl(row, col);
            if (el) {
                el.classList.add('found', `found-${colorIndex}`);
            }
        });

        // Mark tag
        const tag = $(`#tag-${wordObj.word}`);
        if (tag) tag.classList.add('found');

        // Update counter
        $('#ws-found-count').textContent = foundCount;

        // Check for completion
        if (foundCount === WORDS.length) {
            setTimeout(onAllWordsFound, 600);
        }
    }

    function onAllWordsFound() {
        playCelebrationSound();
        launchCelebration();
        showLoveMessages();

        // Show continue button
        setTimeout(() => {
            const wrapper = $('#ws-complete-wrapper');
            wrapper.classList.add('show');
        }, 2000);
    }

    // Cheat code for the developer to skip the word search:
    // Click the title 3 times quickly
    let titleClickCount = 0;
    function initWordSearchCheat() {
        const title = $('.ws-title');
        if (title) {
            title.addEventListener('click', () => {
                titleClickCount++;
                if (titleClickCount >= 3 && foundCount < WORDS.length) {
                    WORDS.forEach((w, idx) => {
                        if (!w.found) {
                            const cells = getCellsBetween(
                                {row: w.row, col: w.col}, 
                                {row: w.dir === 'h' ? w.row : w.row + w.word.length - 1, 
                                 col: w.dir === 'h' ? w.col + w.word.length - 1 : w.col}, 
                                w.dir
                            );
                            markWordFound(w, cells, idx % 10);
                        }
                    });
                }
                setTimeout(() => titleClickCount = 0, 1000);
            });
        }
    }

    function initWordSearch() {
        buildGrid();
        buildWordList();

        const gridEl = $('#ws-grid');

        // ── MOUSE EVENTS ──
        gridEl.addEventListener('mousedown', (e) => {
            const cell = getCellFromEvent(e);
            if (cell) handleDragStart(cell);
        });

        gridEl.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const cell = getCellFromEvent(e);
            if (cell) handleDragMove(cell);
        });

        document.addEventListener('mouseup', () => {
            if (isDragging) handleDragEnd();
        });

        // ── TOUCH EVENTS ──
        gridEl.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const cell = getCellFromPoint(touch.clientX, touch.clientY);
            if (cell) handleDragStart({ row: cell.row, col: cell.col });
        }, { passive: false });

        gridEl.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (!isDragging) return;
            const touch = e.touches[0];
            const cell = getCellFromPoint(touch.clientX, touch.clientY);
            if (cell) handleDragMove({ row: cell.row, col: cell.col });
        }, { passive: false });

        gridEl.addEventListener('touchend', (e) => {
            e.preventDefault();
            if (isDragging) handleDragEnd();
        }, { passive: false });

        // Continue button
        $('#ws-continue-btn').addEventListener('click', () => {
            stopCelebration();
            switchScreen('screen-wordsearch', 'screen-poem', startPoemTypewriter);
        });

        initWordSearchCheat();
    }

    function getCellFromEvent(e) {
        if (e.target.classList.contains('ws-cell')) {
            return { row: +e.target.dataset.row, col: +e.target.dataset.col };
        }
        return null;
    }

    function handleDragStart(cell) {
        isDragging = true;
        startCell = cell;
        currentDir = null;
        highlightSelecting([cell]);
    }

    function handleDragMove(cell) {
        if (!startCell) return;
        const dR = cell.row - startCell.row;
        const dC = cell.col - startCell.col;

        // Determine direction
        if (!currentDir) {
            if (Math.abs(dR) === 0 && Math.abs(dC) === 0) return;
            currentDir = Math.abs(dR) >= Math.abs(dC) ? 'v' : 'h';
        }

        // Constrain to direction
        let end;
        if (currentDir === 'h') {
            end = { row: startCell.row, col: cell.col };
        } else {
            end = { row: cell.row, col: startCell.col };
        }

        const cells = getCellsBetween(startCell, end, currentDir);
        highlightSelecting(cells);
    }

    function handleDragEnd() {
        isDragging = false;

        if (selectedCells.length >= 2) {
            const match = checkSelection(selectedCells);
            if (match) {
                const idx = WORDS.indexOf(match);
                markWordFound(match, selectedCells, idx);
            }
        }

        clearSelecting();
        startCell = null;
        currentDir = null;
    }

    // ──────────────────────────────────────────────────────────
    // CELEBRATION: Confetti + Balloons + Love Messages
    // ──────────────────────────────────────────────────────────

    let confettiAnimId = null;

    function launchCelebration() {
        const overlay = $('#celebration-overlay');
        overlay.classList.add('active');

        const canvas = $('#confetti-canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        // Confetti particles
        const particles = [];
        const colors = ['#FF69B4', '#FF1493', '#FFB6C1', '#FFC0CB', '#A78BFA',
                         '#F9A8D4', '#FDBA74', '#67E8F9', '#6EE7B7', '#FCA5A5',
                         '#FFD700', '#FF6B9D'];

        for (let i = 0; i < 200; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height - canvas.height,
                w: 6 + Math.random() * 8,
                h: 4 + Math.random() * 6,
                color: colors[Math.floor(Math.random() * colors.length)],
                vx: (Math.random() - 0.5) * 3,
                vy: 1.5 + Math.random() * 3,
                rotation: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 8,
                opacity: 0.8 + Math.random() * 0.2
            });
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            let activeCount = 0;
            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                p.rotation += p.rotSpeed;
                p.vy += 0.02; // gravity
                p.opacity -= 0.001;

                if (p.y < canvas.height + 20 && p.opacity > 0) {
                    activeCount++;
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.rotation * Math.PI / 180);
                    ctx.globalAlpha = Math.max(0, p.opacity);
                    ctx.fillStyle = p.color;
                    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                    ctx.restore();
                }
            });

            if (activeCount > 0) {
                confettiAnimId = requestAnimationFrame(animate);
            } else {
                stopCelebration();
            }
        }

        animate();

        // Balloons
        launchBalloons();
    }

    function stopCelebration() {
        if (confettiAnimId) {
            cancelAnimationFrame(confettiAnimId);
            confettiAnimId = null;
        }
        const overlay = $('#celebration-overlay');
        overlay.classList.remove('active');
        // Remove balloons
        $$('.balloon').forEach(b => b.remove());
    }

    function launchBalloons() {
        const balloonColors = ['#FF69B4', '#FFB6C1', '#A78BFA', '#F9A8D4', '#FF91A4',
                               '#FCA5A5', '#C4B5FD', '#67E8F9'];

        for (let i = 0; i < 12; i++) {
            setTimeout(() => {
                const balloon = document.createElement('div');
                balloon.className = 'balloon';
                balloon.style.left = (5 + Math.random() * 85) + '%';
                balloon.style.animationDuration = (4 + Math.random() * 4) + 's';

                const color = balloonColors[Math.floor(Math.random() * balloonColors.length)];
                balloon.innerHTML = `
                    <svg viewBox="0 0 50 80" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <radialGradient id="bg${i}" cx="35%" cy="35%">
                                <stop offset="0%" stop-color="#fff" stop-opacity="0.4"/>
                                <stop offset="100%" stop-color="${color}"/>
                            </radialGradient>
                        </defs>
                        <ellipse cx="25" cy="28" rx="20" ry="26" fill="url(#bg${i})"/>
                        <polygon points="25,54 22,58 28,58" fill="${color}" opacity="0.8"/>
                        <line x1="25" y1="58" x2="25" y2="78" stroke="${color}" stroke-width="1" opacity="0.6"/>
                    </svg>
                `;

                document.body.appendChild(balloon);
                setTimeout(() => balloon.remove(), 9000);
            }, i * 300);
        }
    }

    function showLoveMessages() {
        const messages = [
            'TE AMOOO ❤️', 'TE AMOOO 💕', 'TE AMOOO 💖',
            'TE AMOOO ❤️', 'TE AMOOO 💗', 'TE AMOOO 🩷',
            'TE AMOOO ❤️', 'TE AMOOO 💓', 'TE AMOOO ✨'
        ];

        messages.forEach((msg, i) => {
            setTimeout(() => {
                const el = document.createElement('div');
                el.className = 'love-message';
                el.textContent = msg;
                el.style.left = (5 + Math.random() * 80) + '%';
                el.style.top = (15 + Math.random() * 60) + '%';
                el.style.animationDelay = '0s';
                document.body.appendChild(el);
                setTimeout(() => el.remove(), 4500);
            }, i * 400);
        });
    }

    // ──────────────────────────────────────────────────────────
    // SCREEN 4: POEM
    // ──────────────────────────────────────────────────────────

    const POEM_TEXT = `Entre tantas personas en el mundo,
fue imposible no notar tu forma especial de ser.

Cada conversación contigo deja algo bonito,
una sonrisa inesperada, una risa que no puedo evitar,
una nueva razón para querer saber más de ti.

Me gusta tu forma de pensar, tu dulzura al hablar,
esa chispa que llevas sin siquiera intentar.

No sé qué traerá el tiempo,
pero sí sé que me encanta descubrir
poco a poco todo lo que te hace única.

Y mientras tanto, aquí estaré,
disfrutando cada momento que compartes conmigo. 🌷`;

    function startPoemTypewriter() {
        const output = $('#poem-text-output');
        const cursor = $('#poem-cursor');
        let i = 0;

        output.innerHTML = '';
        cursor.style.display = 'inline-block';

        const interval = setInterval(() => {
            if (i < POEM_TEXT.length) {
                if (POEM_TEXT[i] === '\n') {
                    output.innerHTML += '<br>';
                } else {
                    output.innerHTML += POEM_TEXT[i];
                }
                i++;
            } else {
                clearInterval(interval);
                cursor.style.display = 'none';
            }
        }, 30); // Faster typing speed
    }

    function initPoem() {
        $('#poem-continue-btn').addEventListener('click', () => {
            switchScreen('screen-poem', 'screen-tulips');
        });
    }

    // ──────────────────────────────────────────────────────────
    // SCREEN 5: TULIPS (Interactive color)
    // ──────────────────────────────────────────────────────────
    const DEFAULT_TULIP_COLOR = '#ff1476';

    function hexToHSL(hex) {
        let r = parseInt(hex.slice(1, 3), 16) / 255;
        let g = parseInt(hex.slice(3, 5), 16) / 255;
        let b = parseInt(hex.slice(5, 7), 16) / 255;

        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
                case g: h = ((b - r) / d + 2) / 6; break;
                case b: h = ((r - g) / d + 4) / 6; break;
            }
        }

        return { h: h * 360, s: s * 100, l: l * 100 };
    }

    function darkenHex(hex, amount) {
        const hsl = hexToHSL(hex);
        const darkerL = Math.max(0, hsl.l - amount);
        return `hsl(${hsl.h}, ${hsl.s}%, ${darkerL}%)`;
    }

    function updateTulipColor(tulipNum, color) {
        const svg = $(`#tulip-svg-${tulipNum}`);
        if (!svg) return;

        const frontPetal = svg.querySelector('.tulip-petal-front');
        const backPetals = svg.querySelectorAll('.tulip-petal-back');
        const darker = darkenHex(color, 15);

        if (frontPetal) frontPetal.setAttribute('fill', color);
        backPetals.forEach(p => p.setAttribute('fill', darker));
    }

    /** Helper: create a namespaced SVG element with multiple attributes in one call. */
    function svgEl(NS, tag, attrs) {
        const el = document.createElementNS(NS, tag);
        for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
        return el;
    }

    /**
     * Builds an artistic tulip head <g> element.
     * Local space: cup base at (0,0), flower grows into –Y (~90 units tall).
     *
     * Only mainColor is applied. White parts and black shading are FIXED
     * overlays, just like the reference image.
     */
    function drawTulipHead(NS, hx, hy, scale, angleDeg, mainColor) {
        const g = document.createElementNS(NS, 'g');
        g.setAttribute('transform',
            `translate(${hx.toFixed(1)},${hy.toFixed(1)}) rotate(${angleDeg}) scale(${scale})`);

        // ── 1. BASE COLOR (Only this changes!) ──
        // Back petal base
        g.appendChild(svgEl(NS, 'path', {
            d   : 'M -14 0 C -22 -25 -18 -68 0 -90 C 18 -68 22 -25 14 0 Z',
            fill: mainColor
        }));
        // Left side base
        g.appendChild(svgEl(NS, 'path', {
            d   : 'M -4 0 C -26 -6 -54 -44 -36 -82 C -22 -96 -5 -92 0 -90 C -2 -62 -1 -30 -4 0 Z',
            fill: mainColor
        }));
        // Right side base
        g.appendChild(svgEl(NS, 'path', {
            d   : 'M 4 0 C 26 -6 54 -44 36 -82 C 22 -96 5 -92 0 -90 C 2 -62 1 -30 4 0 Z',
            fill: mainColor
        }));
        // Left front base
        g.appendChild(svgEl(NS, 'path', {
            d   : 'M -2 0 C -20 -4 -42 -38 -26 -76 C -15 -91 -1 -88 4 -86 C 3 -58 1 -28 -2 0 Z',
            fill: mainColor
        }));
        // Right front base
        g.appendChild(svgEl(NS, 'path', {
            d   : 'M 2 0 C 20 -4 42 -38 26 -76 C 15 -91 1 -88 -4 -86 C -3 -58 -1 -28 2 0 Z',
            fill: mainColor
        }));

        // ── 2. BLACK SHADING ("difuminado negro") ──
        // Darkest back petal
        g.appendChild(svgEl(NS, 'path', {
            d   : 'M -14 0 C -22 -25 -18 -68 0 -90 C 18 -68 22 -25 14 0 Z',
            fill: 'rgba(0,0,0,0.45)'
        }));
        // Left side shadow
        g.appendChild(svgEl(NS, 'path', {
            d   : 'M -4 0 C -26 -6 -54 -44 -36 -82 C -22 -96 -5 -92 0 -90 C -2 -62 -1 -30 -4 0 Z',
            fill: 'rgba(0,0,0,0.18)'
        }));
        // Right side shadow
        g.appendChild(svgEl(NS, 'path', {
            d   : 'M 4 0 C 26 -6 54 -44 36 -82 C 22 -96 5 -92 0 -90 C 2 -62 1 -30 4 0 Z',
            fill: 'rgba(0,0,0,0.18)'
        }));
        // Center-left front shadow to give cup depth
        g.appendChild(svgEl(NS, 'path', {
            d   : 'M -2 0 C -20 -4 -42 -38 -26 -76 C -20 -60 -10 -30 -2 0 Z',
            fill: 'rgba(0,0,0,0.15)'
        }));
        // Base cup shadow
        g.appendChild(svgEl(NS, 'ellipse', {
            cx: '0', cy: '-4', rx: '15', ry: '5',
            fill: 'rgba(0,0,0,0.35)'
        }));

        // ── 3. WHITE PARTS ("partes de color blanco") ──
        // White base spots (the characteristic tulip white bottom)
        g.appendChild(svgEl(NS, 'path', {
            d   : 'M -10 -4 C -14 -16 -6 -24 -2 -14 C 2 -26 6 -20 10 -12 C 12 -2 0 0 -10 -4 Z',
            fill: 'rgba(255,255,255,0.75)'
        }));
        
        // Left top white highlight
        g.appendChild(svgEl(NS, 'path', {
            d                : 'M 4 -86 C -1 -96 -13 -95 -20 -77',
            stroke           : 'rgba(255,255,255,0.95)',
            'stroke-width'   : '2',
            fill             : 'none',
            'stroke-linecap' : 'round'
        }));
        // Right top white highlight
        g.appendChild(svgEl(NS, 'path', {
            d                : 'M -4 -86 C 1 -96 13 -95 20 -77',
            stroke           : 'rgba(255,255,255,0.95)',
            'stroke-width'   : '2',
            fill             : 'none',
            'stroke-linecap' : 'round'
        }));
        // Center back faint highlight
        g.appendChild(svgEl(NS, 'path', {
            d                : 'M -13 -88 C -4 -98 4 -98 13 -88',
            stroke           : 'rgba(255,255,255,0.4)',
            'stroke-width'   : '1.2',
            fill             : 'none',
            'stroke-linecap' : 'round'
        }));

        return g;
    }

    /**
     * Returns stem + head configuration for N tulips.
     * For count === 3 the layout matches the reference image exactly.
     * Each entry: { hx, hy, angle, scale, cx1, cy1, cx2, cy2, bx, by }
     *   stem bezier: M bx by  C cx1 cy1  cx2 cy2  hx hy
     */
    function getTulipConfigs(count, W, H) {
        const bx = W / 2, by = H - 6;

        if (count === 1) {
            return [{ hx: bx, hy: by - 238, angle: 0, scale: 1.05,
                cx1: bx, cy1: by - 79, cx2: bx, cy2: by - 158, bx, by }];
        }
        if (count === 2) {
            return [
                { hx: bx - 52, hy: by - 210, angle: -22, scale: 0.98,
                  cx1: bx - 14, cy1: by - 70, cx2: bx - 36, cy2: by - 148, bx, by },
                { hx: bx + 52, hy: by - 196, angle:  22, scale: 0.90,
                  cx1: bx + 14, cy1: by - 65, cx2: bx + 36, cy2: by - 140, bx, by }
            ];
        }
        if (count === 3) {
            // ← exact match for the reference image
            return [
                { hx: bx - 66, hy: by - 162, angle: -26, scale: 0.96,
                  cx1: bx - 14, cy1: by - 44, cx2: bx - 44, cy2: by - 116, bx, by },
                { hx: bx + 14, hy: by - 242, angle:   4, scale: 1.00,
                  cx1: bx +  2, cy1: by - 80, cx2: bx +  8, cy2: by - 162, bx, by },
                { hx: bx + 68, hy: by - 134, angle:  36, scale: 0.87,
                  cx1: bx + 14, cy1: by - 40, cx2: bx + 48, cy2: by -  96, bx, by }
            ];
        }

        // 4-10 tulips: fan layout
        const configs = [];
        const fanW     = Math.min(W * 0.90, W - 30);
        const startX   = (W - fanW) / 2;
        const sp       = count > 1 ? fanW / (count - 1) : 0;
        const bs       = count <= 5 ? 0.80 : count <= 7 ? 0.66 : 0.54;
        const angs     = [-20, 0, 20];
        const hts      = [195, 238, 175];

        for (let i = 0; i < count; i++) {
            const hx = count === 1 ? bx : startX + i * sp;
            const t  = i % 3;
            const h  = hts[t] * (bs / 0.80);
            configs.push({
                hx, hy: by - h,
                angle : angs[t],
                scale : bs,
                cx1: bx + (hx - bx) * 0.25, cy1: by - h * 0.30,
                cx2: bx + (hx - bx) * 0.75, cy2: by - h * 0.70,
                bx, by
            });
        }
        return configs;
    }

    /**
     * Renders N tulips as a single SVG illustration on a black background.
     * Only mainColor changes; white highlights and black shadows are FIXED.
     */
    function renderTulips(count, mainColor) {
        const NS = 'http://www.w3.org/2000/svg';
        const scene = $('#tulips-scene');
        scene.innerHTML = '';

        const W = 280, H = 360;
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        svg.setAttribute('width', '100%');
        svg.setAttribute('height', '100%');
        svg.style.display = 'block';

        // ── Color palette (only base pink adapts to mainColor) ──
        const c1 = mainColor;               // bright / lit petal
        const sL = '#5AAD00';               // stem light green  (fixed)
        const sD = '#2E6B00';               // stem dark green   (fixed)

        // Black background
        svg.appendChild(svgEl(NS, 'rect', { width: W, height: H, fill: '#000' }));

        const cfgs = getTulipConfigs(count, W, H);
        const bx = cfgs[0].bx, by = cfgs[0].by;

        // ── STEMS (drawn first, behind everything) ──
        cfgs.forEach(t => {
            const d = `M ${bx} ${by} C ${t.cx1.toFixed(1)} ${t.cy1.toFixed(1)} ${t.cx2.toFixed(1)} ${t.cy2.toFixed(1)} ${t.hx.toFixed(1)} ${t.hy.toFixed(1)}`;
            svg.appendChild(svgEl(NS, 'path', { d, stroke: sD, 'stroke-width': '10', fill: 'none', 'stroke-linecap': 'round' }));
            svg.appendChild(svgEl(NS, 'path', { d, stroke: sL, 'stroke-width': '6',  fill: 'none', 'stroke-linecap': 'round' }));
        });

        // ── LEAVES ──
        if (count <= 5) {
            // Large left leaf (dark base + light face)
            svg.appendChild(svgEl(NS, 'path', {
                d: 'M 125 322 C 98 302 56 274 30 252 C 14 238 18 220 30 216 C 46 212 74 232 100 260 C 120 280 126 308 125 322 Z',
                fill: sD
            }));
            svg.appendChild(svgEl(NS, 'path', {
                d: 'M 122 316 C 100 296 64 270 44 250 C 32 238 36 224 48 220 C 62 216 86 236 108 264 C 124 282 124 308 122 316 Z',
                fill: sL
            }));
            // Centre small leaf
            svg.appendChild(svgEl(NS, 'path', {
                d: 'M 136 310 C 118 286 108 264 114 250 C 118 240 130 246 136 262 C 142 278 142 298 136 310 Z',
                fill: sD
            }));
            svg.appendChild(svgEl(NS, 'path', {
                d: 'M 134 306 C 120 282 114 262 120 252 C 126 244 136 252 140 268 C 144 282 140 300 134 306 Z',
                fill: sL
            }));
            // Right small leaf
            svg.appendChild(svgEl(NS, 'path', {
                d: 'M 152 306 C 176 280 202 264 208 250 C 214 238 204 236 192 246 C 180 256 160 278 152 306 Z',
                fill: sD
            }));
            svg.appendChild(svgEl(NS, 'path', {
                d: 'M 154 302 C 176 278 198 264 202 252 C 206 244 198 244 188 252 C 178 262 162 280 154 302 Z',
                fill: sL
            }));
        } else {
            // Simplified paired leaves for 6+ tulips
            [-1, 1].forEach(side => {
                const dx = side * 55;
                svg.appendChild(svgEl(NS, 'path', {
                    d: `M ${bx + dx * 0.3} ${by - 20} C ${bx + dx * 0.6} ${by - 80} ${bx + dx} ${by - 140} ${bx + dx * 0.9} ${by - 180} C ${bx + dx * 0.8} ${by - 200} ${bx + dx * 0.5} ${by - 195} ${bx + dx * 0.4} ${by - 175} C ${bx + dx * 0.3} ${by - 140} ${bx + dx * 0.15} ${by - 80} ${bx + dx * 0.3} ${by - 20} Z`,
                    fill: sD
                }));
            });
        }

        // ── TULIP HEADS (drawn last, on top) ──
        cfgs.forEach(t => {
            svg.appendChild(drawTulipHead(NS, t.hx, t.hy, t.scale, t.angle, c1));
        });

        scene.appendChild(svg);
    }


    function initTulips() {
        const countInput = $('#tulip-count');
        const colorInput = $('#tulip-color-all');

        let currentColor = colorInput ? colorInput.value : DEFAULT_TULIP_COLOR;
        let currentCount = countInput ? (parseInt(countInput.value) || 3) : 3;

        const redraw = () => renderTulips(currentCount, currentColor);

        if (countInput) {
            countInput.addEventListener('input', (e) => {
                let val = parseInt(e.target.value);
                if (isNaN(val) || val < 1) val = 1;
                if (val > 10) val = 10;
                e.target.value = val;
                currentCount = val;
                redraw();
            });
        }

        if (colorInput) {
            colorInput.addEventListener('input', (e) => {
                currentColor = e.target.value;
                redraw();
            });
        }

        redraw();
    }

    // ──────────────────────────────────────────────────────────
    // INIT
    // ──────────────────────────────────────────────────────────

    function init() {
        createBackgroundDecorations();
        initLogin();
        initWelcome();
        initWordSearch();
        initPoem();
        initTulips();

        // Handle window resize for confetti canvas
        window.addEventListener('resize', () => {
            const canvas = $('#confetti-canvas');
            if (canvas) {
                canvas.width = window.innerWidth;
                canvas.height = window.innerHeight;
            }
        });
    }

    // Boot
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
