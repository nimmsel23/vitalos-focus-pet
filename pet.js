const statusLine = document.querySelector('#status');
const speech = document.querySelector('#speech');
const openButton = document.querySelector('#open');
const workoutButton = document.querySelector('#workout');
const gate = document.querySelector('#gate');
const gateWorkoutButton = document.querySelector('#gate-workout');
const skipButton = document.querySelector('#skip');
const resetButton = document.querySelector('#reset');
const canvas = document.querySelector('#pet');
const gateCanvas = document.querySelector('#gate-pet');
const iconCanvas = document.querySelector('#icon');
const streakLine = document.querySelector('#streak');
const lateButton = document.querySelector('#late');
const morningButton = document.querySelector('#morning');
const moveButton = document.querySelector('#care-move');
const careButtons = {
  eat: document.querySelector('#care-eat'),
  rest: document.querySelector('#care-rest'),
  prevent: document.querySelector('#care-prevent'),
};

const sprite = [
  '......11........',
  '.....1221..11...',
  '.....122111221..',
  '....1222222221..',
  '...12222222221..',
  '..1222222222221.',
  '..1221222212221.',
  '..1222222222221.',
  '.12223222223221.',
  '.12222233222221.',
  '.12222222222221.',
  '..122222222221..',
  '...1111111111...',
  '....11....11....',
];

const palette = { 1: '#273d2d', 2: '#89ae62', 3: '#f4f4c4' };
const parts = sprite.flatMap((row, y) => Array.from(row).flatMap((pixel, x) => {
  if (pixel === '.') return [];
  const group = pixel === '3' || y <= 8 ? 'face' : y >= 12 ? 'feet' : pixel === '1' ? 'edge' : 'belly';
  return [{ x, y, pixel, group }];
}));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const care = { eat: false, rest: false, prevent: false };
const careLines = { eat: 'Pip ate.', rest: 'Pip rested.', prevent: 'Pip kept prevention.' };
let workout = 'pending';
let interrupted = false;
let blink = false;
let lastCare = '';
let streak = 1500;
let neglect = 0;
let broken = false;

function pullFor(pose) {
  if (pose === 'hop' || pose === 'idle' || pose === 'nap') return 0;
  if (pose === 'ask' || pose === 'angry') return -1;
  if (pose === 'annoyed') return -0.55;
  if (pose === 'sick') return 1;
  return 0.75;
}

function firmGroups() {
  const held = new Set();
  if (care.eat) held.add('belly');
  if (care.rest) held.add('feet');
  if (care.prevent) held.add('edge');
  if (workout === 'complete' || workout === 'skipped') held.add('body').add('belly').add('feet').add('edge').add('face');
  return held;
}

function drawPet(target, pose) {
  const ctx = target.getContext('2d');
  const seated = pose === 'hop' ? -3 : pose === 'nap' ? 2 : 0;
  const pull = pullFor(pose);
  const held = firmGroups();
  const wave = reduceMotion ? 0 : Math.sin(performance.now() / 280);
  ctx.clearRect(0, 0, target.width, target.height);
  ctx.fillStyle = '#adc780';
  ctx.fillRect(10, 27, 28, 1);
  parts.forEach((part, i) => {
    const locked = part.group === 'face' || held.has(part.group);
    const spread = locked ? pull * (part.group === 'face' ? 0.15 : 0) : pull;
    const scatter = locked ? 0 : ((i % 5) - 2) * Math.abs(pull);
    const bob = locked ? 0 : wave * Math.abs(pull);
    const dx = pose === 'nap' && !locked ? 0 : scatter * 0.85;
    const reach = 3 + (i % 3);
    const dy = seated + Math.sign(pull || 1) * Math.abs(spread) * reach + bob;
    const down = pull >= 0 ? dy : seated + spread * reach + bob;
    const shutEye = part.y === 8 && part.pixel === '3' && (pose === 'nap' || pose === 'sick' || blink);
    ctx.fillStyle = pose === 'sick' && part.pixel === '2'
      ? '#8a8f70'
      : shutEye ? (pose === 'sick' ? '#8a8f70' : palette[2]) : palette[part.pixel];
    ctx.fillRect(16 + part.x + dx, 11 + part.y + (pull < 0 ? down : dy), 1, 1);
  });
  if (pose === 'hop') {
    ctx.fillStyle = '#456c42';
    ctx.fillRect(34, 8, 5, 1);
    ctx.fillRect(36, 6, 1, 5);
    ctx.fillRect(11, 12, 3, 1);
    ctx.fillRect(12, 11, 1, 3);
  }
}

function showedUp() {
  return care.eat || care.rest || care.prevent || workout === 'complete' || workout === 'skipped';
}

function iconMood() {
  if (broken) return 'sick';
  if (showedUp()) return 'safe';
  if (neglect >= 2) return 'angry';
  if (neglect === 1) return 'annoyed';
  return 'calm';
}

function drawIcon(mood) {
  const ctx = iconCanvas.getContext('2d');
  const bg = { calm: '#cde2a2', safe: '#cde2a2', annoyed: '#e6d38a', angry: '#e7a090', sick: '#b7c0a4' };
  ctx.fillStyle = bg[mood];
  ctx.fillRect(0, 0, 16, 16);
  ctx.fillStyle = mood === 'sick' ? '#8a8f70' : '#89ae62';
  ctx.fillRect(4, 6, 8, 6);
  ctx.fillRect(5, 4, 6, 2);
  ctx.fillStyle = '#273d2d';
  if (mood === 'angry') {
    ctx.fillRect(5, 6, 2, 1);
    ctx.fillRect(9, 6, 2, 1);
    ctx.fillRect(6, 11, 4, 1);
  } else if (mood === 'annoyed') {
    ctx.fillRect(5, 8, 2, 1);
    ctx.fillRect(9, 8, 2, 1);
    ctx.fillRect(6, 11, 3, 1);
  } else if (mood === 'sick') {
    ctx.fillRect(5, 8, 2, 1);
    ctx.fillRect(9, 8, 2, 1);
    ctx.fillRect(12, 3, 1, 4);
  } else {
    ctx.fillStyle = '#f4f4c4';
    ctx.fillRect(5, 8, 1, 1);
    ctx.fillRect(9, 8, 1, 1);
    ctx.fillRect(7, 10, 2, 1);
  }
}

function lookedAfter() {
  return care.eat && care.rest && care.prevent && (workout === 'complete' || workout === 'skipped');
}

function render() {
  const available = workout === 'complete' || workout === 'skipped';
  statusLine.textContent = available ? 'Instagram available' : 'Instagram paused until workout';
  workoutButton.hidden = available;
  workoutButton.textContent = workout === 'started' ? 'Finish demo workout' : 'Start demo workout';

  const mood = iconMood();
  streakLine.textContent = broken ? 'Streak broken' : `Streak ${streak}`;
  drawIcon(mood);

  if (broken && !showedUp()) {
    speech.textContent = 'The streak broke. Pip is sick.';
  } else if (!showedUp() && mood === 'angry') {
    speech.textContent = 'Pip is angry. One small care still keeps the streak.';
  } else if (!showedUp() && mood === 'annoyed') {
    speech.textContent = 'Pip is annoyed. The day is getting late.';
  } else if (lookedAfter()) {
    speech.textContent = 'Pip is looked after today.';
  } else if (lastCare) {
    speech.textContent = workout === 'pending' || workout === 'started'
      ? `${careLines[lastCare]} Workout still comes first.`
      : careLines[lastCare];
  } else if (workout === 'complete') {
    speech.textContent = interrupted ? 'Instagram would open now.' : 'Workout done. Pip learned a victory hop!';
  } else if (workout === 'skipped') {
    speech.textContent = interrupted ? 'Instagram would open now.' : 'Taking a day off. See you tomorrow.';
  } else if (workout === 'started') {
    speech.textContent = 'Pip is counting on its tiny fingers.';
  } else {
    speech.textContent = 'Pip is waiting on your workout.';
  }

  const settled = workout === 'complete' || workout === 'skipped';
  moveButton.textContent = workout === 'skipped' ? 'Rest day' : workout === 'complete' ? 'Moved' : 'Move';
  moveButton.classList.toggle('is-done', settled);
  Object.entries(careButtons).forEach(([key, button]) => {
    button.setAttribute('aria-pressed', String(care[key]));
  });

  const pose = broken && !showedUp() ? 'sick'
    : !showedUp() && neglect >= 2 ? 'angry'
      : !showedUp() && neglect === 1 ? 'annoyed'
        : workout === 'complete' ? 'hop'
          : workout === 'skipped' ? 'nap'
            : workout === 'pending' ? 'wilt' : 'idle';
  drawPet(canvas, pose);
  if (gate.open) drawPet(gateCanvas, 'ask');
}

openButton.addEventListener('click', () => {
  if (workout === 'pending' || workout === 'started') {
    gateWorkoutButton.textContent = workout === 'pending' ? 'Start demo workout' : 'Return to demo workout';
    gate.showModal();
    render();
    return;
  }
  interrupted = true;
  render();
});

workoutButton.addEventListener('click', () => {
  workout = workout === 'pending' ? 'started' : 'complete';
  interrupted = false;
  lastCare = '';
  if (workout === 'complete' && broken) {
    broken = false;
    streak = 1;
  }
  render();
  if (workout === 'complete') openButton.focus();
});

gateWorkoutButton.addEventListener('click', () => {
  workout = 'started';
  gate.close();
  render();
  workoutButton.focus();
});

skipButton.addEventListener('click', () => {
  workout = 'skipped';
  gate.close();
  interrupted = false;
  lastCare = '';
  if (broken) {
    broken = false;
    streak = 1;
  }
  render();
  openButton.focus();
});

function clearDay() {
  workout = 'pending';
  interrupted = false;
  lastCare = '';
  care.eat = false;
  care.rest = false;
  care.prevent = false;
  neglect = 0;
}

lateButton.addEventListener('click', () => {
  if (!showedUp() && !broken) neglect = Math.min(2, neglect + 1);
  render();
});

morningButton.addEventListener('click', () => {
  if (showedUp()) streak += 1;
  else {
    streak = 0;
    broken = true;
  }
  clearDay();
  render();
});

resetButton.addEventListener('click', () => {
  streak = 1500;
  broken = false;
  clearDay();
  render();
});

Object.entries(careButtons).forEach(([key, button]) => {
  button.addEventListener('click', () => {
    care[key] = !care[key];
    lastCare = care[key] ? key : '';
    if (showedUp() && broken) {
      broken = false;
      streak = 1;
    }
    render();
  });
});

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (!motion.matches) {
  window.setInterval(() => {
    blink = true;
    render();
    window.setTimeout(() => {
      blink = false;
      render();
    }, 140);
  }, 2600);
}

render();
