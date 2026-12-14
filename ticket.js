const tearZone = document.getElementById('tearZone');
const tearTrack = document.getElementById('tearTrack');
const tearHintLabel = document.querySelector('.tear-hint-label');
const perfLine = document.getElementById('perfLine');
const tearRippedGap = document.getElementById('tearRippedGap');
const tearCursor = document.getElementById('tearCursor');
const ticketStub = document.getElementById('ticketStub');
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

  // รอยปรุค่อยๆ หายไปจากซ้ายไปขวาตามจุดที่ฉีก
  perfLine.style.clipPath = `inset(0 0 0 ${pct}%)`;

  // รอยฉีกกระดาษเปิดออกตรงแนวรอยปรุเดียวกัน โดยไม่ให้ขอบยื่นออกด้านข้าง
  tearRippedGap.style.width = `${pct}%`;
  tearRippedGap.style.height = `${Math.round(progress * 6)}px`;

  // จุดปลายนิ้วเลื่อนตามแนวฉีก
  tearCursor.style.left = `${pct}%`;

  // ครึ่งล่างค่อยๆ แยกห่างลงจากรอยฉีกโดยที่ขอบข้างยังดูกลมกลืนเป็นแผ่นเดียวกัน
  const dropY = progress * 14;
  const angle = -progress * 2.2;
  ticketStub.style.transform = `translateY(${dropY}px) rotate(${angle}deg)`;

  if (progress > 0.05 && tearHintLabel) {
    tearHintLabel.style.opacity = String(Math.max(0.25, 1 - progress));
  }

  if (progress >= 0.92 && !isCompleted) {
    finishTear();
  }
}

function finishTear() {
  isCompleted = true;
  isDragging = false;
  tearZone.classList.remove('active');

  applyTearProgress(1);
  playTearSound();

  if (tearHintLabel) tearHintLabel.style.opacity = '0';
  tearCursor.style.opacity = '0';

  ticketStub.style.transform = '';
  ticketStub.classList.add('released');

  const ts = getThailandTimestamp();
  claimedTimestamp.textContent = ts;

  ticketStub.querySelector('.stub-badge').textContent = 'OFFICIALLY ACCEPTED';
  ticketStub.querySelector('.stamp-date').textContent = ts;
  ticketStub.querySelector('.stub-footer').textContent = 'Accepted & claimed';

  setTimeout(() => {
    claimedOverlay.classList.add('show');
    claimedOverlay.setAttribute('aria-hidden', 'false');
  }, 420);
}

function updateFromPointer(clientX) {
  if (isCompleted) return;
  const rect = tearTrack.getBoundingClientRect();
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