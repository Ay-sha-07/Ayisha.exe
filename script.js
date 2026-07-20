const titleScreen = document.getElementById('titleScreen');
const titleCharacter = document.getElementById('titleCharacter');
const startBtn = document.getElementById('startBtn');

const screenEl = document.getElementById('screen');
const roomEl = document.getElementById('room');
const playerEl = document.getElementById('player');
const hotspotLayer = document.getElementById('hotspotLayer');
const promptEl = document.getElementById('prompt');
const dialogueWrap = document.getElementById('dialogueWrap');
const dialogueBox = document.getElementById('dialogueBox');
const dialogueLabel = document.getElementById('dialogueLabel');
const dialogueText = document.getElementById('dialogueText');
const advanceEl = document.getElementById('advance');
const logCounter = document.getElementById('logCounter');

const dpadBtns = {
  up: document.querySelector('.dpad-btn.up'),
  down: document.querySelector('.dpad-btn.down'),
  left: document.querySelector('.dpad-btn.left'),
  right: document.querySelector('.dpad-btn.right'),
};
const aBtn = document.querySelector('.ab-btn');

// ---------- sprites ----------
const spriteSrc = {};
['down', 'up', 'left', 'right'].forEach(dir => {
  spriteSrc[dir] = STORY.sprites[dir].map(b64 => `data:image/png;base64,${b64}`);
});
titleCharacter.src = `data:image/png;base64,${STORY.titleCharacter}`;
roomEl.style.backgroundImage = `url(data:image/png;base64,${STORY.room})`;

// ---------- state ----------
let pos = { x: STORY.start.x, y: STORY.start.y };
let facing = 'down';
let walkFrame = 0;
let walkTimer = 0;
let moving = false;
let dialogueOpen = false;
let visitedCount = 0;
const totalLogs = STORY.hotspots.length + 1; // +1 for the intro entry
const keys = { up: false, down: false, left: false, right: false };
let currentHotspot = null;
let gameStarted = false;

const SPEED = 0.9; // % of screen per frame

// ---------- build hotspot markers ----------
STORY.hotspots.forEach(h => {
  const el = document.createElement('div');
  el.className = 'hotspot';
  el.style.left = `${h.x}%`;
  el.style.top = `${h.y}%`;
  el.dataset.id = h.id;
  hotspotLayer.appendChild(el);
  h._el = el;
  h._visited = false;
});

function updateLogCounter() {
  logCounter.textContent = `LOG ${visitedCount}/${totalLogs}`;
}
updateLogCounter();

function placePlayer() {
  playerEl.style.left = `${pos.x}%`;
  playerEl.style.top = `${pos.y}%`;
}
placePlayer();

function setSprite() {
  const src = spriteSrc[facing][walkFrame];
  if (playerEl.dataset.src !== src) {
    playerEl.src = src;
    playerEl.dataset.src = src;
  }
}
setSprite();

// ---------- proximity / interaction ----------
function distanceTo(h) {
  const dx = pos.x - h.x;
  const dy = pos.y - h.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function nearestHotspot() {
  let best = null;
  let bestDist = 7.5; // proximity radius in % units
  STORY.hotspots.forEach(h => {
    const d = distanceTo(h);
    if (d < bestDist) { bestDist = d; best = h; }
  });
  return best;
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

let charIndex = 0;
let revealTimer = null;
let revealing = false;
let activeText = '';

function openDialogue(label, text, onFirstOpen) {
  dialogueOpen = true;
  dialogueWrap.classList.add('show');
  promptEl.classList.remove('show');
  dialogueLabel.textContent = label;
  activeText = text;
  charIndex = 0;
  revealing = true;
  advanceEl.classList.remove('show');
  dialogueText.innerHTML = '<span class="cursor"></span>';
  clearInterval(revealTimer);
  revealTimer = setInterval(revealStep, 16);
  if (onFirstOpen) onFirstOpen();
}

function revealStep() {
  charIndex++;
  if (charIndex >= activeText.length) {
    charIndex = activeText.length;
    finishReveal();
    return;
  }
  dialogueText.innerHTML = escapeHtml(activeText.slice(0, charIndex)) + '<span class="cursor"></span>';
}

function finishReveal() {
  clearInterval(revealTimer);
  revealing = false;
  dialogueText.innerHTML = escapeHtml(activeText);
  advanceEl.classList.add('show');
}

function closeDialogue() {
  dialogueOpen = false;
  dialogueWrap.classList.remove('show');
  currentHotspot = null;
}

function handleInteract() {
  if (dialogueOpen) {
    if (revealing) {
      charIndex = activeText.length;
      finishReveal();
    } else {
      closeDialogue();
    }
    return;
  }
  const h = nearestHotspot();
  if (h && !h._visited) {
    currentHotspot = h;
    openDialogue(h.label, h.text, () => {
      h._visited = true;
      h._el.classList.add('visited');
      visitedCount++;
      updateLogCounter();
    });
  }
}

// ---------- input ----------
const keyMap = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
};

window.addEventListener('keydown', (e) => {
  if (keyMap[e.code]) {
    keys[keyMap[e.code]] = true;
    dpadBtns[keyMap[e.code]].classList.add('active');
    e.preventDefault();
  }
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    if (gameStarted) handleInteract();
    aBtn.classList.add('active');
  }
});
window.addEventListener('keyup', (e) => {
  if (keyMap[e.code]) {
    keys[keyMap[e.code]] = false;
    dpadBtns[keyMap[e.code]].classList.remove('active');
  }
  if (e.code === 'Space' || e.code === 'Enter') {
    aBtn.classList.remove('active');
  }
});

// on-screen d-pad / A button (touch + mouse)
function bindHold(el, onDown, onUp) {
  const start = (e) => { e.preventDefault(); onDown(); el.classList.add('active'); };
  const end = () => { onUp(); el.classList.remove('active'); };
  el.addEventListener('mousedown', start);
  el.addEventListener('touchstart', start, { passive: false });
  ['mouseup', 'mouseleave', 'touchend', 'touchcancel'].forEach(ev => el.addEventListener(ev, end));
}
bindHold(dpadBtns.up, () => keys.up = true, () => keys.up = false);
bindHold(dpadBtns.down, () => keys.down = true, () => keys.down = false);
bindHold(dpadBtns.left, () => keys.left = true, () => keys.left = false);
bindHold(dpadBtns.right, () => keys.right = true, () => keys.right = false);
aBtn.addEventListener('click', () => { if (gameStarted) handleInteract(); });

dialogueBox.addEventListener('click', (e) => { e.stopPropagation(); handleInteract(); });
screenEl.addEventListener('click', () => screenEl.focus());

// ---------- game loop ----------
function tick() {
  if (gameStarted && !dialogueOpen) {
    let dx = 0, dy = 0;
    if (keys.up) dy -= 1;
    if (keys.down) dy += 1;
    if (keys.left) dx -= 1;
    if (keys.right) dx += 1;

    moving = dx !== 0 || dy !== 0;

    if (moving) {
      const len = Math.sqrt(dx * dx + dy * dy);
      dx = (dx / len) * SPEED;
      dy = (dy / len) * SPEED * (4 / 3); // screen is 4:3, so 1% of height is less distance than 1% of width — scale up to match
      pos.x = Math.min(STORY.bounds.xMax, Math.max(STORY.bounds.xMin, pos.x + dx));
      pos.y = Math.min(STORY.bounds.yMax, Math.max(STORY.bounds.yMin, pos.y + dy));

      if (Math.abs(dx) > Math.abs(dy)) {
        facing = dx > 0 ? 'right' : 'left';
      } else {
        facing = dy > 0 ? 'down' : 'up';
      }

      walkTimer++;
      if (walkTimer > 8) { walkTimer = 0; walkFrame = 1 - walkFrame; }

      placePlayer();
    }

    setSprite();

    const h = nearestHotspot();
    promptEl.classList.toggle('show', !!(h && !h._visited));
  }

  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// ---------- start ----------
function beginGame() {
  titleScreen.classList.add('hidden');
  gameStarted = true;
  screenEl.focus();
  setTimeout(() => {
    openDialogue('Introduction', STORY.intro.text, () => {
      visitedCount++;
      updateLogCounter();
    });
  }, 300);
}
startBtn.addEventListener('click', beginGame);
