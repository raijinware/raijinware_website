const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const playerScoreEl = document.getElementById("playerScore");
const aiScoreEl = document.getElementById("aiScore");

let gameStarted = false;
let gamePaused = false;
let playerScore = 0;
let aiScore = 0;

// Paddle settings
const paddleWidth = 15;
const paddleHeight = 100;

const player = {
    x: 20,
    y: canvas.height / 2 - paddleHeight / 2,
    speed: 7
};

const ai = {
    x: canvas.width - 35,
    y: canvas.height / 2 - paddleHeight / 2,
    speed: 5
};

// Ball
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: 10,
    speed: 6,
    dx: 6,
    dy: 4
};

const keys = {};

// Input
document.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();

    keys[key] = true;

    // Start game
    if (e.code === "Space" && !gameStarted) {
        gameStarted = true;
        gamePaused = false;
    }

    // Pause toggle
    if (key === "p" && gameStarted) {
        gamePaused = !gamePaused;
    }
});

document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

function drawRect(x, y, width, height) {
    ctx.fillStyle = "white";
    ctx.fillRect(x, y, width, height);
}

function drawBall() {
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
}

function drawCenterLine() {
    ctx.strokeStyle = "#555";
    ctx.setLineDash([10, 10]);

    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();

    ctx.setLineDash([]);
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;

    // Always serve toward the AI (right side)
    ball.dx = ball.speed;

    // Random vertical angle
    ball.dy = (Math.random() * 4) - 2;
}

function updatePlayer() {
    if (keys["w"]) {
        player.y -= player.speed;
    }

    if (keys["s"]) {
        player.y += player.speed;
    }

    player.y = Math.max(
        0,
        Math.min(canvas.height - paddleHeight, player.y)
    );
}

function updateAI() {

    // AI speed scales with ball speed
    ai.speed = Math.max(2, ball.speed * 0.7);

    const paddleCenter = ai.y + paddleHeight / 2;

    if (ball.x > canvas.width / 2) {

        if (paddleCenter < ball.y - 30) {
            ai.y += ai.speed;
        }

        if (paddleCenter > ball.y + 30) {
            ai.y -= ai.speed;
        }
    }

    ai.y = Math.max(
        0,
        Math.min(canvas.height - paddleHeight, ai.y)
    );
}


function updateBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    if (ball.y - ball.radius <= 0) {
        ball.y = ball.radius;
        ball.dy = Math.abs(ball.dy);
    }

    if (ball.y + ball.radius >= canvas.height) {
        ball.y = canvas.height - ball.radius;
        ball.dy = -Math.abs(ball.dy);
    }

    // Player paddle collision
    if (
        ball.x - ball.radius <= player.x + paddleWidth &&
        ball.y >= player.y &&
        ball.y <= player.y + paddleHeight
    ) {
        ball.dx = Math.abs(ball.dx);

        let hitPos =
            (ball.y - (player.y + paddleHeight / 2)) /
            (paddleHeight / 2);

        // Maximum bounce angle: 60 degrees
        const angle = hitPos * (Math.PI / 3);

        ball.dx = Math.cos(angle) * ball.speed;
        ball.dy = Math.sin(angle) * ball.speed;

        if (Math.abs(ball.dy) < 1) {
            ball.dy = ball.dy >= 0 ? 1 : -1;
        }
    }

    // AI paddle collision
    if (
        ball.x + ball.radius >= ai.x &&
        ball.y >= ai.y &&
        ball.y <= ai.y + paddleHeight
    ) {
        ball.dx = -Math.abs(ball.dx);

        let hitPos =
            (ball.y - (ai.y + paddleHeight / 2)) /
            (paddleHeight / 2);

        ball.dy = hitPos * 6;
    }

    // AI scores
    if (ball.x < 0) {

        aiScore++;
        aiScoreEl.textContent = aiScore;

        // Slow ball down
        ball.speed = Math.max(2, ball.speed - 1);

        resetBall();
    }

    // Player scores
    if (ball.x > canvas.width) {

        playerScore++;
        playerScoreEl.textContent = playerScore;

        // Speed ball up
        ball.speed = Math.min(10, ball.speed + 1);

        resetBall();
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawCenterLine();

    drawRect(
        player.x,
        player.y,
        paddleWidth,
        paddleHeight
    );

    drawRect(
        ai.x,
        ai.y,
        paddleWidth,
        paddleHeight
    );

    drawBall();
}

function gameLoop() {

    if (gameStarted && !gamePaused) {
        updatePlayer();
        updateAI();
        updateBall();
    }

    draw();

    if (!gameStarted) {
        drawOverlay("PONG");
    }

    if (gamePaused) {
        drawOverlay("PAUSED");
    }

    requestAnimationFrame(gameLoop);
}


function drawOverlay(text) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "white";
    ctx.font = "48px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        text,
        canvas.width / 2,
        canvas.height / 2
    );

    ctx.font = "24px Arial";

    if (!gameStarted) {
        ctx.fillText(
            "Press SPACE to Start",
            canvas.width / 2,
            canvas.height / 2 + 50
        );
    }

    ctx.textAlign = "left";
}

resetBall(Math.random() > 0.5 ? 1 : -1);
gameLoop();