const tearZone = document.getElementById('tearZone');
const seamOverlay = document.getElementById('seamOverlay');
const tearHintLabel = document.getElementById('tearHintLabel');
const perfLine = document.getElementById('perfLine');
const tearCursor = document.getElementById('tearCursor');
const pieceBottom = document.getElementById('pieceBottom');
const stubStatusText = document.getElementById('stubStatusText');
const stubStampDate = document.getElementById('stubStampDate');
const claimedOverlay = document.getElementById('claimedOverlay');
const claimedTimestamp = document.getElementById('claimedTimestamp');
const closePopupBtn = document.getElementById('closePopupBtn');

let isDragging = false;
let progress = 0;
let isCompleted = false;

function playTearSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const bufferSize = ctx.sampleRate * 0.35;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.14));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  } catch (e) {}
}

function getThailandTimestamp() {
  const now = new Date();
  const datePart = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Bangkok',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(now).toUpperCase();

  const timePart = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Bangkok',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(now);

  return `${datePart} • ${timePart} TH`;
}

function applyTearProgress(p) {
  progress = Math.max(0, Math.min(1, p));
  const pct = progress * 100;

  // เส้นปรุค่อยๆ หายไปจากซ้ายไปขวาตามจุดที่ลาก
  perfLine.style.clipPath = `inset(0 0 0 ${pct}%)`;
  tearCursor.style.left = `${pct}%`;

  // ชิ้นล่างแยกตัวออกจากรอยต่อตรงๆ โดยไม่มีพื้นหลังซ้อนข้างหลัง
  const dropY = progress * 20;
  const angle = -progress * 3;
  pieceBottom.style.transform = `translateY(${dropY}px) rotate(${angle}deg)`;

  if (progress > 0.05 && tearHintLabel) {
    tearHintLabel.style.opacity = String(Math.max(0.25, 1 - progress));
  }

  if (progress >= 0.92 && !isCompleted) {
    finishTear();
  }
}

function finishTear() {
  ticketStub.style.transform = '';
  ticketStub.classList.add('released');
  ticketStub.style.opacity = '0';
  ticketStub.style.pointerEvents = 'none';

  applyTearProgress(1);
  playTearSound();

  if (tearHintLabel) tearHintLabel.style.opacity = '0';
  tearCursor.style.opacity = '0';

  pieceBottom.style.transform = '';
  pieceBottom.classList.add('released');

  const ts = getThailandTimestamp();
  claimedTimestamp.textContent = ts;

  stubStatusText.textContent = 'Accepted';
  stubStampDate.textContent = ts;

  setTimeout(() => {
    claimedOverlay.classList.add('show');
    claimedOverlay.setAttribute('aria-hidden', 'false');
  }, 420);
}

function updateFromPointer(clientX) {
  if (isCompleted) return;
  const rect = seamOverlay.getBoundingClientRect();
  const ratio = (clientX - rect.left) / rect.width;
  applyTearProgress(ratio);
}

tearZone.addEventListener('touchstart', (e) => {
  if (isCompleted) return;
  isDragging = true;
  tearZone.classList.add('active');
  updateFromPointer(e.touches[0].clientX);
}, { passive: true });

tearZone.addEventListener('touchmove', (e) => {
  if (!isDragging || isCompleted) return;
  updateFromPointer(e.touches[0].clientX);
}, { passive: true });

tearZone.addEventListener('touchend', () => {
  if (!isDragging || isCompleted) return;
  isDragging = false;
  tearZone.classList.remove('active');
  if (!isCompleted) applyTearProgress(0);
});

tearZone.addEventListener('mousedown', (e) => {
  if (isCompleted) return;
  isDragging = true;
  tearZone.classList.add('active');
  updateFromPointer(e.clientX);
});

window.addEventListener('mousemove', (e) => {
  if (!isDragging || isCompleted) return;
  updateFromPointer(e.clientX);
});

window.addEventListener('mouseup', () => {
  if (!isDragging || isCompleted) return;
  isDragging = false;
  tearZone.classList.remove('active');
  if (!isCompleted) applyTearProgress(0);
});

closePopupBtn.addEventListener('click', () => {
  claimedOverlay.classList.remove('show');
  claimedOverlay.setAttribute('aria-hidden', 'true');
});