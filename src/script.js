// Configuración de elementos del DOM
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayMsg = document.getElementById('overlay-msg');
const startBtn = document.getElementById('start-btn');

// Configuración del tablero
const GRID_SIZE = 20; // Tamaño de cada celda en px
const TILE_COUNT = canvas.width / GRID_SIZE; // 400 / 20 = 20 celdas por lado
const GAME_SPEED = 100; // Intervalo de refresco en milisegundos

// Estado del juego
let snake = [];
let food = { x: 0, y: 0 };
let dx = GRID_SIZE; // Dirección X (inicia moviéndose a la derecha)
let dy = 0;         // Dirección Y
let score = 0;
let highScore = localStorage.getItem('snake_high_score') || 0;
let gameInterval = null;
let changingDirection = false; // Bloqueo para evitar giros de 180° inmediatos

// Inicializar High Score en la interfaz
highScoreElement.textContent = highScore;

// Inicialización del juego
function initGame() {
  snake = [
    { x: 160, y: 200 },
    { x: 140, y: 200 },
    { x: 120, y: 200 }
  ];
  score = 0;
  dx = GRID_SIZE;
  dy = 0;
  scoreElement.textContent = score;
  generateFood();
}

// Iniciar/Reiniciar Loop
function startGame() {
  initGame();
  overlay.classList.add('hidden');
  
  if (gameInterval) clearInterval(gameInterval);
  gameInterval = setInterval(gameLoop, GAME_SPEED);
}

// Loop Principal
function gameLoop() {
  if (hasGameEnded()) {
    handleGameOver();
    return;
  }

  changingDirection = false;
  clearCanvas();
  drawFood();
  moveSnake();
  drawSnake();
}

// Limpiar la pantalla
function clearCanvas() {
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// Dibujar Serpiente
function drawSnake() {
  snake.forEach((part, index) => {
    // Cabeza verde brillante, cuerpo verde normal
    ctx.fillStyle = index === 0 ? '#4ade80' : '#22c55e';
    ctx.strokeStyle = '#020617';
    
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(part.x, part.y, GRID_SIZE - 1, GRID_SIZE - 1, 4);
    } else {
      ctx.rect(part.x, part.y, GRID_SIZE - 1, GRID_SIZE - 1);
    }
    ctx.fill();
    ctx.stroke();
  });
}

// Mover Serpiente
function moveSnake() {
  const head = { x: snake[0].x + dx, y: snake[0].y + dy };
  snake.unshift(head);

  // Comprobar si come alimento
  const hasEatenFood = snake[0].x === food.x && snake[0].y === food.y;
  if (hasEatenFood) {
    score += 10;
    scoreElement.textContent = score;
    
    if (score > highScore) {
      highScore = score;
      highScoreElement.textContent = highScore;
      localStorage.setItem('snake_high_score', highScore);
    }
    
    generateFood();
  } else {
    snake.pop(); // Elimina la cola si no ha comido
  }
}

// Generar Alimento aleatorio
function generateFood() {
  food.x = Math.floor(Math.random() * TILE_COUNT) * GRID_SIZE;
  food.y = Math.floor(Math.random() * TILE_COUNT) * GRID_SIZE;

  // Evitar que la comida aparezca sobre la serpiente
  snake.forEach(part => {
    const hasEaten = part.x === food.x && part.y === food.y;
    if (hasEaten) generateFood();
  });
}

// Dibujar Alimento
function drawFood() {
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(
    food.x + GRID_SIZE / 2,
    food.y + GRID_SIZE / 2,
    GRID_SIZE / 2 - 2,
    0,
    Math.PI * 2
  );
  ctx.fill();
}

// Detección de Colisiones (Paredes o Sí misma)
function hasGameEnded() {
  for (let i = 4; i < snake.length; i++) {
    if (snake[i].x === snake[0].x && snake[i].y === snake[0].y) return true;
  }

  const hitLeftWall = snake[0].x < 0;
  const hitRightWall = snake[0].x >= canvas.width;
  const hitTopWall = snake[0].y < 0;
  const hitBottomWall = snake[0].y >= canvas.height;

  return hitLeftWall || hitRightWall || hitTopWall || hitBottomWall;
}

// Fin del Juego
function handleGameOver() {
  clearInterval(gameInterval);
  overlayTitle.textContent = '¡Game Over!';
  overlayMsg.textContent = `Puntuación final: ${score}`;
  startBtn.textContent = 'Reintentar';
  overlay.classList.remove('hidden');
}

// Control por Teclado
function changeDirection(event) {
  const keyPressed = event.key;
  
  const LEFT_KEYS = ['ArrowLeft', 'a', 'A'];
  const RIGHT_KEYS = ['ArrowRight', 'd', 'D'];
  const UP_KEYS = ['ArrowUp', 'w', 'W'];
  const DOWN_KEYS = ['ArrowDown', 's', 'S'];

  const goingUp = dy === -GRID_SIZE;
  const goingDown = dy === GRID_SIZE;
  const goingRight = dx === GRID_SIZE;
  const goingLeft = dx === -GRID_SIZE;

  if (changingDirection) return;

  if (LEFT_KEYS.includes(keyPressed) && !goingRight) {
    dx = -GRID_SIZE;
    dy = 0;
    changingDirection = true;
  }
  if (UP_KEYS.includes(keyPressed) && !goingDown) {
    dx = 0;
    dy = -GRID_SIZE;
    changingDirection = true;
  }
  if (RIGHT_KEYS.includes(keyPressed) && !goingLeft) {
    dx = GRID_SIZE;
    dy = 0;
    changingDirection = true;
  }
  if (DOWN_KEYS.includes(keyPressed) && !goingUp) {
    dx = 0;
    dy = GRID_SIZE;
    changingDirection = true;
  }
}

// Event Listeners
document.addEventListener('keydown', changeDirection);
startBtn.addEventListener('click', startGame);
