const tearZone = document.getElementById('tearZone');
const tearHintLabel = document.querySelector('.tear-hint-label');
const perfTornMask = document.getElementById('perfTornMask');
const tearCursor = document.getElementById('tearCursor');
const ticketStub = document.getElementById('ticketStub');
const claimedOverlay = document.getElementById('claimedOverlay');
const claimedTimestamp = document.getElementById('claimedTimestamp');
const closePopupBtn = document.getElementById('closePopupBtn');

let isDragging = false;
let progress = 0; // 0 ถึง 1
let isCompleted = false;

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

// ดึงเวลาประเทศไทย (Asia/Bangkok) ณ วินาทีที่ฉีกขาดสำเร็จ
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

// อัปเดตความคืบหน้าการฉีกตามแนวนอน (ซ้าย -> ขวา) แบบเรียลไทม์
function applyTearProgress(p) {
  progress = Math.max(0, Math.min(1, p));
  const pct = progress * 100;

  // รอยปรุค่อยๆ ขาดหายไปตามแนวที่ลาก และจุดฉีกเลื่อนตาม
  perfTornMask.style.width = `${pct}%`;
  tearCursor.style.left = `${pct}%`;

  // หางตั๋วด้านล่างค่อยๆ แยกห่างและเอียงหลุดตามสัดส่วนที่ฉีก
  const dropY = progress * 22;
  const angle = -progress * 3.5;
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

  // รอจังหวะที่หางตั๋วหลุดแยกออก แล้วค่อยเด้งขึ้นมาข้างหน้าจอ
  setTimeout(() => {
    claimedOverlay.classList.add('show');
    claimedOverlay.setAttribute('aria-hidden', 'false');
  }, 420);
}

function updateFromPointer(clientX) {
  if (isCompleted) return;
  const rect = tearZone.getBoundingClientRect();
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