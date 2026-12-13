const tearZone = document.getElementById('tearZone');
const swipeHandle = document.getElementById('swipeHandle');
const tearProgress = document.getElementById('tearProgress');
const ticketStub = document.getElementById('ticketStub');
const stubBadge = document.getElementById('stubBadge');
const stampDate = document.getElementById('stampDate');
const stubFooter = document.getElementById('stubFooter');

let isDragging = false;
let startX = 0;
let currentPercent = 0;
let isTorn = false;

// เสียงกระดาษฉีกเบาๆ (Web Audio API)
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

// ดึงเวลาประเทศไทย (Asia/Bangkok) ณ วินาทีที่ฉีกตั๋ว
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

function completeTear() {
  if (isTorn) return;
  isTorn = true;
  isDragging = false;

  playTearSound();
  tearProgress.style.width = '100%';
  swipeHandle.style.opacity = '0';
  swipeHandle.style.pointerEvents = 'none';

  // แยกหางตั๋วออกและประทับตราเวลาไทย
  ticketStub.classList.add('torn');
  stubBadge.textContent = 'OFFICIALLY ACCEPTED ♥';
  stampDate.textContent = getThailandTimestamp();
  stubFooter.textContent = 'Screenshot this stub & send it to Nirin 💌';

  for (let i = 0; i < 24; i++) {
    setTimeout(spawnHeart, i * 85);
  }
}

function handleStart(clientX) {
  if (isTorn) return;
  isDragging = true;
  startX = clientX;
}

function handleMove(clientX) {
  if (!isDragging || isTorn) return;
  const maxSlide = tearZone.offsetWidth * 0.45;
  const deltaX = Math.max(0, clientX - startX);
  currentPercent = Math.min(100, (deltaX / maxSlide) * 100);

  tearProgress.style.width = `${currentPercent}%`;
  swipeHandle.style.transform = `translateX(${deltaX * 0.65}px)`;

  if (currentPercent >= 85) {
    completeTear();
  }
}

function handleEnd() {
  if (!isDragging || isTorn) return;
  isDragging = false;
  if (currentPercent < 85) {
    tearProgress.style.width = '0%';
    swipeHandle.style.transform = 'translateX(0px)';
  }
}

// รองรับทั้งการใช้นิ้วปาดบน iPhone/iPad และเมาส์บนคอม
tearZone.addEventListener('touchstart', (e) => handleStart(e.touches[0].clientX), { passive: true });
tearZone.addEventListener('touchmove', (e) => handleMove(e.touches[0].clientX), { passive: true });
tearZone.addEventListener('touchend', handleEnd);

tearZone.addEventListener('mousedown', (e) => handleStart(e.clientX));
window.addEventListener('mousemove', (e) => handleMove(e.clientX));
window.addEventListener('mouseup', handleEnd);

// เผื่อผู้ใช้แตะย้ำๆ แทนการลาก
swipeHandle.addEventListener('click', () => {
  if (!isTorn && currentPercent < 10) {
    completeTear();
  }
});

function spawnHeart() {
  const heart = document.createElement('div');
  heart.className = 'floating-heart';
  const icons = ['♥', '🎟️', '💌', '✨'];
  heart.textContent = icons[Math.floor(Math.random() * icons.length)];
  heart.style.left = Math.random() * 88 + 4 + 'vw';
  heart.style.bottom = '10vh';
  document.body.appendChild(heart);
  setTimeout(() => heart.remove(), 2800);
}