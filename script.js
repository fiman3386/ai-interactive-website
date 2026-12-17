// ==========================================
// AI INTERACTIVE LAB
// CS 205 - ARTIFICIAL INTELLIGENCE
// ==========================================

// 1. MOBILE NAVIGATION

const menuBtn = document.getElementById("menuBtn");
const navigation = document.getElementById("navigation");

menuBtn.addEventListener("click", () => {
    navigation.classList.toggle("open");
});

navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        navigation.classList.remove("open");
    });
});


// ==========================================
// 2. SEARCH ALGORITHM LABORATORY
// ==========================================

const SIZE = 10;
const START = 0;
const GOAL = SIZE * SIZE - 1;

let walls = new Set();
let isSearching = false;

const searchGrid = document.getElementById("searchGrid");

function neighbors(node) {
    const row = Math.floor(node / SIZE);
    const col = node % SIZE;

    const candidates = [
        [row - 1, col],
        [row + 1, col],
        [row, col - 1],
        [row, col + 1]
    ];

    return candidates
        .filter(([r, c]) =>
            r >= 0 && r < SIZE &&
            c >= 0 && c < SIZE
        )
        .map(([r, c]) => r * SIZE + c)
        .filter(n => !walls.has(n));
}

function drawGrid(visited = [], path = []) {
    searchGrid.innerHTML = "";

    for (let i = 0; i < SIZE * SIZE; i++) {
        const cell = document.createElement("button");
        cell.className = "cell";
        cell.setAttribute("aria-label", `Grid cell ${i}`);

        if (i === START) {
            cell.classList.add("start");
            cell.textContent = "S";
        } else if (i === GOAL) {
            cell.classList.add("end");
            cell.textContent = "G";
        } else if (walls.has(i)) {
            cell.classList.add("wall");
        } else if (path.includes(i)) {
            cell.classList.add("path");
        } else if (visited.includes(i)) {
            cell.classList.add("visited");
        }

        cell.addEventListener("click", () => {
            if (isSearching || i === START || i === GOAL) return;

            if (walls.has(i)) {
                walls.delete(i);
            } else {
                walls.add(i);
            }

            drawGrid();
        });

        searchGrid.appendChild(cell);
    }
}

function resetMetrics() {
    document.getElementById("nodesMetric").textContent = "0";
    document.getElementById("pathMetric").textContent = "0";
    document.getElementById("costMetric").textContent = "0";
    document.getElementById("timeMetric").textContent = "0 ms";
}

function randomGrid() {
    if (isSearching) return;

    walls.clear();

    for (let i = 1; i < GOAL; i++) {
        if (Math.random() < 0.23) {
            walls.add(i);
        }
    }

    drawGrid();
    resetMetrics();

    document.getElementById("searchExplanation").innerHTML =
        "<h3>New Environment Created</h3><p>Random obstacles have been generated. Select an algorithm to explore the grid.</p>";
}

function resetGrid() {
    if (isSearching) return;

    walls.clear();
    drawGrid();
    resetMetrics();

    document.getElementById("searchExplanation").innerHTML =
        "<h3>Grid Reset</h3><p>The grid is ready for a new experiment.</p>";
}

document.getElementById("randomGrid").addEventListener("click", randomGrid);
document.getElementById("resetGrid").addEventListener("click", resetGrid);


// Priority queue using array sorting

function priorityQueuePop(queue) {
    queue.sort((a, b) => a.priority - b.priority);
    return queue.shift();
}


// Core search implementation

function searchAlgorithm(type) {
    const frontier = [{
        node: START,
        priority: 0
    }];

    const visited = [];
    const discovered = new Set([START]);
    const parent = new Map();
    const distance = new Map([[START, 0]]);

    while (frontier.length > 0) {
        let current;

        if (type === "bfs") {
            current = frontier.shift();
        } else if (type === "dfs") {
            current = frontier.pop();
        } else {
            current = priorityQueuePop(frontier);
        }

        const node = current.node;

        if (visited.includes(node)) continue;

        visited.push(node);

        if (node === GOAL) {
            break;
        }

        let adjacent = neighbors(node);

        if (type === "dfs") {
            adjacent.reverse();
        }

        for (const next of adjacent) {
            const newCost = distance.get(node) + 1;

            if (type === "bfs" || type === "dfs") {
                if (discovered.has(next)) continue;

                discovered.add(next);
                parent.set(next, node);
                distance.set(next, newCost);

                frontier.push({
                    node: next,
                    priority: 0
                });

            } else {
                if (newCost >= (distance.get(next) ?? Infinity)) {
                    continue;
                }

                distance.set(next, newCost);
                parent.set(next, node);
                discovered.add(next);

                const row = Math.floor(next / SIZE);
                const col = next % SIZE;

                const goalRow = Math.floor(GOAL / SIZE);
                const goalCol = GOAL % SIZE;

                const heuristic =
                    Math.abs(row - goalRow) +
                    Math.abs(col - goalCol);

                const priority = type === "astar"
                    ? newCost + heuristic
                    : newCost;

                frontier.push({
                    node: next,
                    priority
                });
            }
        }
    }

    const found = visited.includes(GOAL);
    const path = [];

    if (found) {
        let current = GOAL;

        while (current !== undefined) {
            path.unshift(current);
            current = parent.get(current);
        }
    }

    return {
        visited,
        path,
        found,
        cost: found ? distance.get(GOAL) : 0
    };
}


// Animate the search result

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function runSearch() {
    if (isSearching) return;

    isSearching = true;

    const type = document.getElementById("algorithm").value;
    const button = document.getElementById("runSearch");

    button.disabled = true;
    button.textContent = "Running...";

    resetMetrics();
    drawGrid();

    const startTime = performance.now();
    const result = searchAlgorithm(type);
    const endTime = performance.now();

    const names = {
        bfs: "Breadth First Search",
        dfs: "Depth First Search",
        ucs: "Uniform Cost Search",
        astar: "A* Search"
    };

    // Animate explored cells

    const animationStep = Math.max(
        1,
        Math.ceil(result.visited.length / 60)
    );

    for (let i = 0; i < result.visited.length; i += animationStep) {
        drawGrid(result.visited.slice(0, i + 1));
        await delay(20);
    }

    drawGrid(result.visited, result.path);

    document.getElementById("nodesMetric").textContent =
        result.visited.length;

    document.getElementById("pathMetric").textContent =
        result.found ? result.path.length - 1 : "N/A";

    document.getElementById("costMetric").textContent =
        result.found ? result.cost : "N/A";

    document.getElementById("timeMetric").textContent =
        (endTime - startTime).toFixed(3) + " ms";

    let explanation = "";

    if (type === "bfs") {
        explanation = "BFS uses a First-In-First-Out queue. It explores all neighboring states at the current depth before moving to the next depth.";
    } else if (type === "dfs") {
        explanation = "DFS explores a branch deeply before backtracking. It uses a Last-In-First-Out stack and does not guarantee the shortest path.";
    } else if (type === "ucs") {
        explanation = "Uniform Cost Search expands the state with the lowest accumulated path cost. Here, each grid move has a cost of 1.";
    } else {
        explanation = "A* calculates f(n) = g(n) + h(n), combining the cost already traveled with the Manhattan-distance estimate to the goal.";
    }

    document.getElementById("searchExplanation").innerHTML = `
        <h3>${names[type]} — Experiment Result</h3>
        <p>${explanation}</p>
        <p><strong>${result.found ? "Goal reached!" : "No path found."}</strong>
        ${result.found ? " The highlighted cells show the selected path." : " Try removing some obstacles."}</p>
    `;

    button.disabled = false;
    button.textContent = "▶ Run Algorithm";
    isSearching = false;
}

document.getElementById("runSearch")
    .addEventListener("click", runSearch);


// ==========================================
// 3. RULE-BASED EXPERT SYSTEM
// ==========================================

// Knowledge base: facts and IF-THEN rules

const rules = [
    {
        id: "R1",
        conditions: ["wifi_off"],
        conclusion: "Wi-Fi is disabled",
        advice: "Turn on Wi-Fi from your device's network settings."
    },
    {
        id: "R2",
        conditions: ["router_off"],
        conclusion: "Router power is unavailable",
        advice: "Check the router's power connection and indicator lights."
    },
    {
        id: "R3",
        conditions: ["no_internet", "wifi_off"],
        conclusion: "A disabled Wi-Fi connection may be causing the issue",
        advice: "Enable Wi-Fi and try reconnecting."
    },
    {
        id: "R4",
        conditions: ["no_internet", "router_off"],
        conclusion: "The router may be unavailable",
        advice: "Check the router's power and connection."
    },
    {
        id: "R5",
        conditions: ["connected_no_access"],
        conclusion: "The device is connected but internet access is unavailable",
        advice: "Check the internet service connection and try opening another website."
    },
    {
        id: "R6",
        conditions: ["one_device"],
        conclusion: "The issue may be limited to one device",
        advice: "Check that device's network settings and reconnect."
    },
    {
        id: "R7",
        conditions: ["no_internet"],
        conclusion: "Internet connectivity problem detected",
        advice: "Check the network connection and router status."
    }
];

function runInference() {
    const facts = Array.from(
        document.querySelectorAll('input[name="fact"]:checked')
    ).map(input => input.value);

    const result = document.getElementById("expertResult");

    if (facts.length === 0) {
        result.innerHTML =
            '<div class="empty-state">Please select at least one fact first.</div>';
        return;
    }

    const conclusions = [];

    // Forward chaining: match known facts with rules

    for (const rule of rules) {
        const matched = rule.conditions.every(
            condition => facts.includes(condition)
        );

        if (matched) {
            conclusions.push(rule);
        }
    }

    if (conclusions.length === 0) {
        result.innerHTML =
            '<div class="empty-state">No matching rule was found. Try selecting different facts.</div>';
        return;
    }

    result.innerHTML = `
        <h3>Inferred Conclusions</h3>
        <p class="hint">Matched ${conclusions.length} rule(s) from the knowledge base.</p>
        ${conclusions.map(rule => `
            <div class="result-item">
                <h4>${rule.id}: ${rule.conclusion}</h4>
                <p>${rule.advice}</p>
            </div>
        `).join("")}
    `;
}

document.getElementById("reasonBtn")
    .addEventListener("click", runInference);

document.getElementById("clearFacts")
    .addEventListener("click", () => {
        document.querySelectorAll('input[name="fact"]')
            .forEach(input => input.checked = false);

        document.getElementById("expertResult").innerHTML =
            '<div class="empty-state">Select facts and run the inference engine to see its conclusions.</div>';
    });


// ==========================================
// 4. TIC-TAC-TOE WITH MINIMAX
// ==========================================

let board = Array(9).fill("");
let gameOver = false;
let aiNodes = 0;

const cells = document.querySelectorAll(".game-cell");

const winningLines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

function getWinner(state) {
    for (const [a, b, c] of winningLines) {
        if (state[a] &&
            state[a] === state[b] &&
            state[b] === state[c]) {
            return state[a];
        }
    }

    return null;
}

function isDraw(state) {
    return state.every(cell => cell !== "");
}

function minimax(state, isMax, alpha, beta, depth = 0) {
    aiNodes++;

    const winner = getWinner(state);

    if (winner === "O") return 10 - depth;
    if (winner === "X") return depth;
    if (isDraw(state)) return 0;

    if (isMax) {
        let best = -Infinity;

        for (let i = 0; i < 9; i++) {
            if (state[i] !== "") continue;

            state[i] = "O";

            const score = minimax(
                state, false, alpha, beta, depth + 1
            );

            state[i] = "";

            best = Math.max(best, score);
            alpha = Math.max(alpha, best);

            // Alpha-Beta pruning
            if (beta <= alpha) break;
        }

        return best;

    } else {
        let best = Infinity;

        for (let i = 0; i < 9; i++) {
            if (state[i] !== "") continue;

            state[i] = "X";

            const score = minimax(
                state, true, alpha, beta, depth + 1
            );

            state[i] = "";

            best = Math.min(best, score);
            beta = Math.min(beta, best);

            if (beta <= alpha) break;
        }

        return best;
    }
}

function findBestMove() {
    let bestScore = -Infinity;
    let bestMove = -1;

    aiNodes = 0;

    for (let i = 0; i < 9; i++) {
        if (board[i] !== "") continue;

        board[i] = "O";

        const score = minimax(
            board, false, -Infinity, Infinity, 0
        );

        board[i] = "";

        if (score > bestScore) {
            bestScore = score;
            bestMove = i;
        }
    }

    return bestMove;
}

function updateGame() {
    cells.forEach((cell, i) => {
        cell.textContent = board[i];
        cell.disabled = gameOver || board[i] !== "";
    });

    document.getElementById("gameNodes").textContent = aiNodes;
}

function checkGameStatus() {
    const winner = getWinner(board);
    const status = document.getElementById("gameStatus");

    if (winner === "X") {
        status.textContent = "You win!";
        gameOver = true;
    } else if (winner === "O") {
        status.textContent = "AI wins!";
        gameOver = true;
    } else if (isDraw(board)) {
        status.textContent = "It's a draw!";
        gameOver = true;
    }

    return gameOver;
}

function aiTurn() {
    if (gameOver) return;

    const move = findBestMove();

    if (move !== -1) {
        board[move] = "O";
    }

    updateGame();

    if (!checkGameStatus()) {
        document.getElementById("gameStatus").textContent =
            "Your turn (X)";
    }
}

function playerTurn(index) {
    if (gameOver || board[index] !== "") return;

    board[index] = "X";
    updateGame();

    if (checkGameStatus()) return;

    document.getElementById("gameStatus").textContent =
        "AI is thinking...";

    setTimeout(aiTurn, 300);
}

cells.forEach((cell, index) => {
    cell.addEventListener("click", () => playerTurn(index));
});

function restartGame() {
    board = Array(9).fill("");
    gameOver = false;
    aiNodes = 0;

    document.getElementById("gameStatus").textContent =
        "Your turn (X)";

    updateGame();
}

document.getElementById("restartGame")
    .addEventListener("click", restartGame);


// ==========================================
// 5. PERFORMANCE EVALUATION
// ==========================================

const algorithmNames = {
    bfs: "BFS",
    dfs: "DFS",
    ucs: "UCS",
    astar: "A* Search"
};

function runComparison() {
    const results = [];

    for (const type of ["bfs", "dfs", "ucs", "astar"]) {
        const startTime = performance.now();

        const result = searchAlgorithm(type);

        const elapsed = performance.now() - startTime;

        results.push({
            name: algorithmNames[type],
            nodes: result.visited.length,
            path: result.found
                ? result.path.length - 1
                : "No path",
            cost: result.found
                ? result.cost
                : "N/A",
            time: elapsed.toFixed(4)
        });
    }

    const tbody = document.getElementById("comparisonResults");

    tbody.innerHTML = results.map(result => `
        <tr>
            <td><strong>${result.name}</strong></td>
            <td>${result.nodes}</td>
            <td>${result.path}</td>
            <td>${result.cost}</td>
            <td>${result.time}</td>
        </tr>
    `).join("");
}

document.getElementById("compareBtn")
    .addEventListener("click", runComparison);


// ==========================================
// 6. INITIALIZE WEBSITE
// ==========================================

drawGrid();
updateGame();

console.log("AI Interactive Lab successfully initialized.");
console.log("Implemented: BFS, DFS, UCS, A*, Forward Chaining, Minimax and Alpha-Beta Pruning.");
