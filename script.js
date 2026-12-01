document.addEventListener("DOMContentLoaded", () => {
    
    // 1. CONTROL DE PESTAÑAS INTERACTIVAS
    const tabBtns = document.querySelectorAll(".tab-btn");
    const tabPanes = document.querySelectorAll(".tab-pane");

    tabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            tabBtns.forEach(b => b.classList.remove("activo"));
            tabPanes.forEach(p => p.classList.remove("activo"));

            btn.classList.add("activo");

            const targetTab = btn.getAttribute("data-tab");
            const panelActivo = document.getElementById(targetTab);
            if (panelActivo) {
                panelActivo.classList.add("activo");
            }
        });
    });

    // 2. MAZO Y PANEL LATERAL (BOTIQUÍN DEL ALMA PAEC)
    const mazoContainer = document.getElementById("mazo-amplio");
    let fichasOriginales = Array.from(document.querySelectorAll(".ficha-amplia"));
    let fichasActivas = [...fichasOriginales];

    const consultadasList = document.getElementById("consultadas-list");
    const btnRevolver = document.getElementById("btn-revolver");
    const ofrendaTerminadaBox = document.getElementById("ofrenda-terminada-box");

    const focusOverlay = document.getElementById("focus-overlay");
    const cardFocusModal = document.getElementById("card-focus-modal");
    const btnCerrarFocus = document.getElementById("btn-cerrar-focus");
    const feedbackJuego = document.getElementById("feedback-juego");

    // Elementos del Modal
    const modalImg = document.getElementById("focus-modal-img");
    const modalTitulo = document.getElementById("focus-modal-titulo");
    const modalBadge = document.getElementById("focus-modal-badge");
    const modalDesc = document.getElementById("focus-modal-desc");

    let fichaActualEnfocada = null;

    function organizarMazo() {
        if(!mazoContainer) return;
        mazoContainer.innerHTML = "";
        fichasActivas.forEach((ficha, index) => {
            ficha.style.zIndex = fichasActivas.length - index;
            const offset = index * 5;
            ficha.style.transform = `translate(${offset}px, ${offset}px)`;
            ficha.style.display = "block";
            mazoContainer.appendChild(ficha);
        });

        if (fichasActivas.length === 0) {
            mazoContainer.innerHTML = `<p style="text-align:center; color:#6A040F; font-weight:700; margin-top:30px;">¡Has integrado todos los valores de la lectura PAEC!</p>`;
            if (ofrendaTerminadaBox) {
                ofrendaTerminadaBox.style.display = "block";
                ofrendaTerminadaBox.scrollIntoView({ behavior: 'smooth' });
            }
        } else {
            if (ofrendaTerminadaBox) ofrendaTerminadaBox.style.display = "none";
        }
    }

    function registrarEventosArrastre() {
        const fichas = document.querySelectorAll(".ficha-amplia");
        fichas.forEach(ficha => {
            ficha.removeEventListener("dragstart", handleDragStart);
            ficha.addEventListener("dragstart", handleDragStart);
        });
    }

    function handleDragStart(e) {
        e.dataTransfer.setData("text/plain", this.id);
        fichaActualEnfocada = this;
        if (focusOverlay) focusOverlay.classList.add("activo");
    }

    document.querySelectorAll(".ficha-amplia").forEach(ficha => {
        ficha.addEventListener("dragend", () => {
            if (!fichaActualEnfocada) return;

            const titulo = fichaActualEnfocada.getAttribute("data-titulo");
            const tipo = fichaActualEnfocada.getAttribute("data-tipo");
            const desc = fichaActualEnfocada.getAttribute("data-desc");
            const img = fichaActualEnfocada.getAttribute("data-img");

            if (modalTitulo) modalTitulo.textContent = titulo;
            if (modalBadge) modalBadge.textContent = tipo;
            if (modalDesc) modalDesc.textContent = desc;
            if (modalImg) modalImg.src = img;

            if (cardFocusModal) cardFocusModal.classList.add("activo");
            if (feedbackJuego) feedbackJuego.textContent = `Ingrediente de lectura inspeccionado.`;
        });
    });

    function cerrarYEnviarConsultada() {
        if (cardFocusModal) cardFocusModal.classList.remove("activo");
        if (focusOverlay) focusOverlay.classList.remove("activo");

        if (fichaActualEnfocada) {
            const titulo = fichaActualEnfocada.getAttribute("data-titulo");
            const tipo = fichaActualEnfocada.getAttribute("data-tipo");
            const desc = fichaActualEnfocada.getAttribute("data-desc");
            const img = fichaActualEnfocada.getAttribute("data-img");

            const placeholder = consultadasList.querySelector(".placeholder-vacio");
            if (placeholder) placeholder.remove();

            const itemConsultado = document.createElement("div");
            itemConsultado.className = "tarjeta-consultada-item";
            itemConsultado.innerHTML = `
                <img src="${img}" alt="${titulo}">
                <div class="consultada-info">
                    <h4>${titulo}</h4>
                    <p><strong>${tipo}:</strong> ${desc.substring(0, 65)}...</p>
                </div>
            `;
            consultadasList.appendChild(itemConsultado);

            fichasActivas = fichasActivas.filter(f => f.id !== fichaActualEnfocada.id);
            organizarMazo();
            registrarEventosArrastre();

            fichaActualEnfocada = null;
        }

        if (feedbackJuego) feedbackJuego.textContent = "";
    }

    if (btnCerrarFocus) btnCerrarFocus.addEventListener("click", cerrarYEnviarConsultada);
    if (focusOverlay) focusOverlay.addEventListener("click", cerrarYEnviarConsultada);

    if (btnRevolver) {
        btnRevolver.addEventListener("click", () => {
            consultadasList.innerHTML = `<p class="placeholder-vacio">Aún no hay ingredientes en tu reflexión. Arrastra una ficha del mazo izquierdo.</p>`;
            if (ofrendaTerminadaBox) ofrendaTerminadaBox.style.display = "none";
            fichasActivas = [...fichasOriginales];
            
            for (let i = fichasActivas.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [fichasActivas[i], fichasActivas[j]] = [fichasActivas[j], fichasActivas[i]];
            }

            organizarMazo();
            registrarEventosArrastre();
            if (feedbackJuego) feedbackJuego.textContent = `¡Mazo de lectura reiniciado con éxito!`;
        });
    }

    organizarMazo();
    registrarEventosArrastre();

    // 3. MODAL GIGANTE AL HACER CLIC EN LAS CARDS DE LA GALERÍA VIVA
    const tarjetasGaleria = document.querySelectorAll(".trigger-modal");
    
    tarjetasGaleria.forEach(tarjeta => {
        tarjeta.addEventListener("click", () => {
            const titulo = tarjeta.getAttribute("data-titulo");
            const tipo = tarjeta.getAttribute("data-tipo");
            const desc = tarjeta.getAttribute("data-desc");
            const img = tarjeta.getAttribute("data-img");

            if (modalTitulo) modalTitulo.textContent = titulo;
            if (modalBadge) modalBadge.textContent = tipo;
            if (modalDesc) modalDesc.textContent = desc;
            if (modalImg) modalImg.src = img;

            if (cardFocusModal) cardFocusModal.classList.add("activo");
            if (focusOverlay) focusOverlay.classList.add("activo");
        });
    });

    // 4. SOPA DE LETRAS INTERACTIVA (MÁXIMO 4 PALABRAS)
    const sopaGridEl = document.getElementById("sopa-grid");
    const sopaSvgEl = document.getElementById("sopa-svg");
    const sopaWordListEl = document.getElementById("sopa-word-list");
    const sopaCounterEl = document.getElementById("sopa-counter");
    const sopaWinBannerEl = document.getElementById("sopa-win-banner");
    const btnNuevaSopa = document.getElementById("btn-nueva-sopa");

    if (sopaGridEl && sopaSvgEl && sopaWordListEl) {
        const GRID_SIZE = 10;
        const WORDS_DATA = [
            { word: "AMOR", hint: "La única fuerza creativa del libro", color: "rgba(247, 37, 133, 0.35)" },
            { word: "SUENOS", hint: "Metas que se logran al enterrar el 'no puedo'", color: "rgba(255, 183, 3, 0.45)" },
            { word: "EMPATIA", hint: "Un simple gesto que salva corazones", color: "rgba(82, 183, 136, 0.45)" },
            { word: "VALENTIA", hint: "Arriesgarse y superar cada obstáculo", color: "rgba(114, 9, 183, 0.30)" }
        ];

        const DIRECTIONS = [
            [0, 1],   // Horizontal derecha
            [1, 0],   // Vertical abajo
            [1, 1],   // Diagonal abajo-derecha
            [-1, 1]   // Diagonal arriba-derecha
        ];

        let board = [];
        let foundWords = new Set();
        let foundLines = [];
        let isDragging = false;
        let startCell = null;
        let currentCells = [];

        function initSopa() {
            foundWords.clear();
            foundLines = [];
            isDragging = false;
            startCell = null;
            currentCells = [];
            if (sopaWinBannerEl) sopaWinBannerEl.classList.remove("activo");
            updateSopaCounter();

            let placedAll = false;
            let attempts = 0;

            while (!placedAll && attempts < 50) {
                attempts++;
                board = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(""));
                placedAll = true;

                for (const item of WORDS_DATA) {
                    if (!placeWordOnBoard(item.word)) {
                        placedAll = false;
                        break;
                    }
                }
            }

            const alphabet = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
            for (let r = 0; r < GRID_SIZE; r++) {
                for (let c = 0; c < GRID_SIZE; c++) {
                    if (board[r][c] === "") {
                        board[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
                    }
                }
            }

            renderSopaGrid();
            renderSopaWords();
            redrawSopaLines();
        }

        function placeWordOnBoard(word) {
            const shuffledDirs = [...DIRECTIONS].sort(() => Math.random() - 0.5);
            for (let tryCount = 0; tryCount < 100; tryCount++) {
                const [dr, dc] = shuffledDirs[tryCount % shuffledDirs.length];
                const r0 = Math.floor(Math.random() * GRID_SIZE);
                const c0 = Math.floor(Math.random() * GRID_SIZE);
                const rEnd = r0 + dr * (word.length - 1);
                const cEnd = c0 + dc * (word.length - 1);

                if (rEnd < 0 || rEnd >= GRID_SIZE || cEnd < 0 || cEnd >= GRID_SIZE) continue;

                let canPlace = true;
                for (let i = 0; i < word.length; i++) {
                    const r = r0 + dr * i;
                    const c = c0 + dc * i;
                    if (board[r][c] !== "" && board[r][c] !== word[i]) {
                        canPlace = false;
                        break;
                    }
                }

                if (canPlace) {
                    for (let i = 0; i < word.length; i++) {
                        board[r0 + dr * i][c0 + dc * i] = word[i];
                    }
                    return true;
                }
            }
            return false;
        }

        function renderSopaGrid() {
            sopaGridEl.innerHTML = "";
            for (let r = 0; r < GRID_SIZE; r++) {
                for (let c = 0; c < GRID_SIZE; c++) {
                    const cell = document.createElement("div");
                    cell.className = "sopa-cell";
                    cell.textContent = board[r][c];
                    cell.dataset.r = r;
                    cell.dataset.c = c;
                    sopaGridEl.appendChild(cell);
                }
            }
        }

        function renderSopaWords() {
            sopaWordListEl.innerHTML = "";
            WORDS_DATA.forEach(item => {
                const isFound = foundWords.has(item.word);
                const div = document.createElement("div");
                div.className = `sopa-word-item ${isFound ? "encontrada" : ""}`;
                div.innerHTML = `
                    <div class="sopa-word-info">
                        <strong>${item.word}</strong>
                        <span>${item.hint}</span>
                    </div>
                    <span class="sopa-word-badge">${isFound ? "✓ Encontrada" : "Pendiente"}</span>
                `;
                sopaWordListEl.appendChild(div);
            });
        }

        function updateSopaCounter() {
            if (sopaCounterEl) {
                sopaCounterEl.textContent = `${foundWords.size} / ${WORDS_DATA.length} Encontradas`;
            }
        }

        function getCellFromEvent(e) {
            const point = e.touches ? e.touches[0] : e;
            const target = document.elementFromPoint(point.clientX, point.clientY);
            if (target && target.classList.contains("sopa-cell")) {
                return {
                    r: parseInt(target.dataset.r, 10),
                    c: parseInt(target.dataset.c, 10)
                };
            }
            return null;
        }

        function getLineCells(start, end) {
            const dr = end.r - start.r;
            const dc = end.c - start.c;
            const absR = Math.abs(dr);
            const absC = Math.abs(dc);

            if (dr === 0 && dc === 0) return [start];
            if (dr !== 0 && dc !== 0 && absR !== absC) return [start];

            const steps = Math.max(absR, absC);
            const stepR = dr === 0 ? 0 : dr / absR;
            const stepC = dc === 0 ? 0 : dc / absC;

            const cells = [];
            for (let i = 0; i <= steps; i++) {
                cells.push({
                    r: start.r + stepR * i,
                    c: start.c + stepC * i
                });
            }
            return cells;
        }

        function getCellCenter(r, c) {
            const wrapperRect = sopaSvgEl.getBoundingClientRect();
            const cellEl = sopaGridEl.querySelector(`.sopa-cell[data-r="${r}"][data-c="${c}"]`);
            if (!cellEl) return { x: 0, y: 0, size: 30 };
            const cellRect = cellEl.getBoundingClientRect();
            return {
                x: cellRect.left - wrapperRect.left + cellRect.width / 2,
                y: cellRect.top - wrapperRect.top + cellRect.height / 2,
                size: cellRect.width * 0.78
            };
        }

        function redrawSopaLines(activeCells = []) {
            sopaSvgEl.innerHTML = "";

            foundLines.forEach(line => {
                drawPillLine(line.start, line.end, line.color);
            });

            if (activeCells.length > 0) {
                drawPillLine(
                    activeCells[0],
                    activeCells[activeCells.length - 1],
                    "rgba(247, 37, 133, 0.35)"
                );
            }
        }

        function drawPillLine(start, end, color) {
            const p1 = getCellCenter(start.r, start.c);
            const p2 = getCellCenter(end.r, end.c);
            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.setAttribute("x1", p1.x);
            line.setAttribute("y1", p1.y);
            line.setAttribute("x2", p2.x);
            line.setAttribute("y2", p2.y);
            line.setAttribute("stroke", color);
            line.setAttribute("stroke-width", p1.size);
            line.setAttribute("stroke-linecap", "round");
            sopaSvgEl.appendChild(line);
        }

        function updateSelectingHighlight(cells) {
            document.querySelectorAll(".sopa-cell.selecting").forEach(el => el.classList.remove("selecting"));
            cells.forEach(({ r, c }) => {
                const el = sopaGridEl.querySelector(`.sopa-cell[data-r="${r}"][data-c="${c}"]`);
                if (el) el.classList.add("selecting");
            });
        }

        function onPointerDown(e) {
            const cell = getCellFromEvent(e);
            if (!cell) return;
            isDragging = true;
            startCell = cell;
            currentCells = [cell];
            updateSelectingHighlight(currentCells);
            redrawSopaLines(currentCells);
        }

        function onPointerMove(e) {
            if (!isDragging || !startCell) return;
            if (e.cancelable) e.preventDefault();
            const cell = getCellFromEvent(e);
            if (!cell) return;
            currentCells = getLineCells(startCell, cell);
            updateSelectingHighlight(currentCells);
            redrawSopaLines(currentCells);
        }

        function onPointerUp() {
            if (!isDragging) return;
            isDragging = false;

            if (currentCells.length > 1) {
                const selectedStr = currentCells.map(({ r, c }) => board[r][c]).join("");
                const reversedStr = selectedStr.split("").reverse().join("");

                const matched = WORDS_DATA.find(item =>
                    !foundWords.has(item.word) && (item.word === selectedStr || item.word === reversedStr)
                );

                if (matched) {
                    foundWords.add(matched.word);
                    foundLines.push({
                        start: currentCells[0],
                        end: currentCells[currentCells.length - 1],
                        color: matched.color
                    });

                    currentCells.forEach(({ r, c }) => {
                        const el = sopaGridEl.querySelector(`.sopa-cell[data-r="${r}"][data-c="${c}"]`);
                        if (el) el.classList.add("found-letter");
                    });

                    renderSopaWords();
                    updateSopaCounter();

                    if (foundWords.size === WORDS_DATA.length && sopaWinBannerEl) {
                        sopaWinBannerEl.classList.add("activo");
                    }
                }
            }

            currentCells = [];
            startCell = null;
            updateSelectingHighlight([]);
            redrawSopaLines();
        }

        sopaGridEl.addEventListener("mousedown", onPointerDown);
        window.addEventListener("mousemove", onPointerMove);
        window.addEventListener("mouseup", onPointerUp);

        sopaGridEl.addEventListener("touchstart", onPointerDown, { passive: false });
        window.addEventListener("touchmove", onPointerMove, { passive: false });
        window.addEventListener("touchend", onPointerUp);
        window.addEventListener("resize", () => redrawSopaLines(currentCells));

        if (btnNuevaSopa) {
            btnNuevaSopa.addEventListener("click", initSopa);
        }

        initSopa();
    }

});