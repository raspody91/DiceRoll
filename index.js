const players = [...document.querySelectorAll('.player')];
const dice = document.querySelector('.dice');
const winnerScreen = document.querySelector('.winner-screen');
const winnerImage = document.querySelector('.winner-image');
const winnerMessage = document.querySelector('.winner-message');
const winnerPictures = ['images/winner-1.png', 'images/winner-2.png'];
winnerImage.addEventListener('load', () => { winnerImage.hidden = false; });
winnerImage.addEventListener('error', () => { winnerImage.hidden = true; });
const [newGame, roll, hold] = ['new', 'roll', 'hold'].map(name => document.querySelector('.btn--' + name));
const freshGame = () => ({ totals: [0, 0], current: 0, active: 0, die: 1, winner: null });
let game = freshGame();
try {
  const saved = JSON.parse(localStorage.getItem('diceGame'));
  if (saved && Array.isArray(saved.totals) && saved.totals.length === 2 &&
      saved.totals.every(n => Number.isSafeInteger(n) && n >= 0) &&
      Number.isSafeInteger(saved.current) && saved.current >= 0 &&
      [0, 1].includes(saved.active) && [1, 2, 3, 4, 5, 6].includes(saved.die) &&
      [null, 0, 1].includes(saved.winner)) game = saved;
} catch { /* Start fresh if storage is unavailable or invalid. */ }

function render() {
  players.forEach((player, i) => {
    player.classList.toggle('player--active', game.winner === null && game.active === i);
    player.classList.toggle('player--winner', game.winner === i);
    player.querySelector('.name').textContent = game.winner === i ? 'Winner!' : 'Player ' + (i + 1);
    player.querySelector('.score').textContent = game.totals[i];
    player.querySelector('.current-score').textContent = game.active === i ? game.current : 0;
  });
  dice.src = 'images/dice-' + game.die + '.png';
  dice.alt = 'Die showing ' + game.die;
  winnerScreen.hidden = game.winner === null;
  if (game.winner === null) {
    winnerImage.hidden = true;
    winnerImage.removeAttribute('src');
    winnerMessage.textContent = '';
  } else {
    winnerMessage.textContent = 'Player ' + (game.winner + 1) + ' wins!';
    if (winnerImage.getAttribute('src') !== winnerPictures[game.winner]) {
      winnerImage.hidden = true;
      winnerImage.alt = 'Player ' + (game.winner + 1) + ' winner picture';
      winnerImage.src = winnerPictures[game.winner];
    }
  }
  roll.disabled = hold.disabled = game.winner !== null;
  try { localStorage.setItem('diceGame', JSON.stringify(game)); } catch { /* Play without persistence. */ }
}

function passTurn() {
  game.current = 0;
  game.active = 1 - game.active;
}

roll.addEventListener('click', () => {
  game.die = Math.floor(Math.random() * 6) + 1;
  if (game.die === 1) passTurn();
  else game.current += game.die;
  render();
});
hold.addEventListener('click', () => {
  game.totals[game.active] += game.current;
  if (game.totals[game.active] >= 30) {
    game.winner = game.active;
    game.current = 0;
  } else passTurn();
  render();
});
newGame.addEventListener('click', () => { game = freshGame(); render(); });
render();
