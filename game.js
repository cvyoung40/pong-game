const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

const width = canvas.width;
const height = canvas.height;

// Paddle settings
const paddleWidth = 12;
const paddleHeight = 80;
const paddleMargin = 16;

// Ball settings
const ballSize = 16;
const ballSpeed = 6;

// Game State
let playerY = height / 2 - paddleHeight / 2;
let aiY = height / 2 - paddleHeight / 2;
let ballX = width / 2 - ballSize / 2;
let ballY = height / 2 - ballSize / 2;
let ballVX = ballSpeed * (Math.random() < 0.5 ? 1 : -1);
let ballVY = ballSpeed * (Math.random() * 2 - 1);
let playerScore = 0;
let aiScore = 0;

// Mouse control for player paddle
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    playerY = mouseY - paddleHeight / 2;
    // Clamp paddle to canvas
    playerY = Math.max(0, Math.min(height - paddleHeight, playerY));
});

function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawCircle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
}

function resetBall() {
    ballX = width / 2 - ballSize / 2;
    ballY = height / 2 - ballSize / 2;
    ballVX = ballSpeed * (Math.random() < 0.5 ? 1 : -1);
    ballVY = ballSpeed * (Math.random() * 2 - 1);
}

function updateBall() {
    ballX += ballVX;
    ballY += ballVY;

    // Top/Bottom collision
    if (ballY <= 0) {
        ballY = 0;
        ballVY *= -1;
    }
    if (ballY + ballSize >= height) {
        ballY = height - ballSize;
        ballVY *= -1;
    }

    // Left paddle collision
    if (
        ballX <= paddleMargin + paddleWidth &&
        ballY + ballSize >= playerY &&
        ballY <= playerY + paddleHeight
    ) {
        ballX = paddleMargin + paddleWidth;
        ballVX *= -1;
        // Add "spin" based on where ball hits paddle
        let hitPos = (ballY + ballSize / 2) - (playerY + paddleHeight / 2);
        ballVY += hitPos * 0.15;
    }

    // Right paddle collision
    if (
        ballX + ballSize >= width - paddleMargin - paddleWidth &&
        ballY + ballSize >= aiY &&
        ballY <= aiY + paddleHeight
    ) {
        ballX = width - paddleMargin - paddleWidth - ballSize;
        ballVX *= -1;
        let hitPos = (ballY + ballSize / 2) - (aiY + paddleHeight / 2);
        ballVY += hitPos * 0.15;
    }

    // Score (out of bounds)
    if (ballX < 0) {
        aiScore++;
        document.getElementById('aiScore').textContent = aiScore;
        resetBall();
    }
    if (ballX + ballSize > width) {
        playerScore++;
        document.getElementById('playerScore').textContent = playerScore;
        resetBall();
    }
}

function updateAI() {
    // Simple AI: paddle follows ball, but not perfectly
    const aiCenter = aiY + paddleHeight / 2;
    const ballCenter = ballY + ballSize / 2;
    if (aiCenter < ballCenter - 10) {
        aiY += 5; // AI speed
    } else if (aiCenter > ballCenter + 10) {
        aiY -= 5;
    }
    // Clamp
    aiY = Math.max(0, Math.min(height - paddleHeight, aiY));
}

function draw() {
    ctx.clearRect(0, 0, width, height);

    // Net
    ctx.strokeStyle = "#333";
    ctx.beginPath();
    for (let y = 0; y < height; y += 30) {
        ctx.moveTo(width / 2, y);
        ctx.lineTo(width / 2, y + 16);
    }
    ctx.stroke();

    // Left Paddle (Player)
    drawRect(paddleMargin, playerY, paddleWidth, paddleHeight, "#0ff");

    // Right Paddle (AI)
    drawRect(width - paddleMargin - paddleWidth, aiY, paddleWidth, paddleHeight, "#f0f");

    // Ball
    drawRect(ballX, ballY, ballSize, ballSize, "#fff");
}

function gameLoop() {
    updateBall();
    updateAI();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();