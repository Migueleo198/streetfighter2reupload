import { StreetFighterGame } from "./Game.js";

const game = new StreetFighterGame();
const bgm = document.querySelector('.bgm');
const fightAudio = document.querySelector('.fight');

function unmuteAudio() {
  if (bgm) {
    bgm.muted = false;
    bgm.volume = 1.0;
    bgm.play().catch(err => console.error("Error playing BGM:", err));
    bgm.loop = true;
  }
  if (fightAudio && bgm.muted == false) {
    fightAudio.muted = false;
    fightAudio.volume = 1.0;
   // fightAudio.play().catch(err => console.error("Error playing fight audio:", err));
  }
  // Remove event listeners and polling once audio is unmuted.
  document.removeEventListener('keydown', unmuteAudio);
  document.removeEventListener('mousedown', unmuteAudio);
  document.removeEventListener('touchstart', unmuteAudio);
  clearInterval(gamepadPollInterval);
}

function pollForControllerInput() {
  const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const gp of gamepads) {
    if (gp && gp.buttons.some(button => button.pressed)) {
      unmuteAudio();
      break;
    }
  }
}

const gamepadPollInterval = setInterval(pollForControllerInput, 100);

window.addEventListener('load', () => {
  game.startGame();

  // Attempt auto-unmute after a short delay.
  setTimeout(() => {
    unmuteAudio();
  }, 500);
});

// Also unmute audio on any key, mouse, or touch event.
document.addEventListener('keydown', unmuteAudio);
document.addEventListener('mousedown', unmuteAudio);
document.addEventListener('touchstart', unmuteAudio);
