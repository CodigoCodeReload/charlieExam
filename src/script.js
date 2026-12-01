console.log('Juego iniciado...');

// Lógica del juego iría aquí

document.addEventListener('DOMContentLoaded', () => {
    const gameContainer = document.getElementById('game-container');
    if (gameContainer) {
        const message = document.createElement('p');
        message.textContent = 'El juego está listo para empezar.';
        gameContainer.appendChild(message);
    }
});

// Ejemplo de una función simple del juego
function startGame() {
    console.log('La función startGame ha sido llamada.');
}

// Llamar a la función de inicio del juego (opcional, dependiendo de la lógica)
// startGame();
