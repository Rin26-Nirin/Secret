// 1. Scroll Reveal Animation
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.fade-up').forEach((el) => observer.observe(el));

// 2. ซองจดหมาย "Love is..." กดเพื่อสลับข้อความหลายใบ
const envelopeCard = document.getElementById('envelopeCard');
const letterPaper = document.getElementById('letterPaper');
const letterContent = document.getElementById('letterContent');
const noteCounter = document.getElementById('noteCounter');

// รินเพิ่มหรือแก้ไขข้อความในรายการนี้ได้เลย
const loveNotes = [
  "“Sharing our daily stories across time zones.”",
  "“Learning cute Spanish words from you every day.”",
  "“Never running out of things to talk about, even at 2 AM.”",
  "“Counting the days until I finally get to meet you in person.”",
  "“Having my favorite person just one message away.”"
];

let currentNoteIdx = 0;
noteCounter.textContent = `1 / ${loveNotes.length}`;

envelopeCard.addEventListener('click', () => {
  letterPaper.classList.add('switching');
  setTimeout(() => {
    currentNoteIdx = (currentNoteIdx + 1) % loveNotes.length;
    letterContent.textContent = loveNotes[currentNoteIdx];
    noteCounter.textContent = `${currentNoteIdx + 1} / ${loveNotes.length}`;
    letterPaper.classList.remove('switching');
  }, 220);
});

// 3. นับจำนวนวันที่คุยกันมาตั้งแต่วันที่ 31 ตุลาคม 2026
function updateDaysTogether() {
  const startDate = new Date('2026-10-31T00:00:00').getTime();
  const now = new Date().getTime();
  const diff = Math.max(0, now - startDate);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / 1000 / 60) % 60);

  document.getElementById('togetherDays').textContent = days;
  document.getElementById('togetherHours').textContent = String(hours).padStart(2, '0');
  document.getElementById('togetherMins').textContent = String(mins).padStart(2, '0');
}

setInterval(updateDaysTogether, 60000);
updateDaysTogether();

// 4. แผ่น CD หมุนเล่นเสียงเปียโนเบาๆ
const cdPlayer = document.getElementById('cdPlayer');
const cdDisc = document.getElementById('cdDisc');
const cdHint = document.getElementById('cdHint');

let audioCtx = null;
let isPlaying = false;
let melodyInterval = null;
const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.00, 783.99];
let noteIdx = 0;

function playSoftNote(freq) {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.07, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.85);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.85);
}

cdPlayer.addEventListener('click', () => {
  if (isPlaying) {
    clearInterval(melodyInterval);
    cdDisc.classList.remove('spinning');
    cdHint.textContent = 'Tap CD to play ♪';
    isPlaying = false;
  } else {
    isPlaying = true;
    cdDisc.classList.add('spinning');
    cdHint.textContent = 'Playing... ❚❚';
    playSoftNote(melody[noteIdx % melody.length]);
    noteIdx++;
    melodyInterval = setInterval(() => {
      playSoftNote(melody[noteIdx % melody.length]);
      noteIdx++;
    }, 550);
  }
});

// 5. ปุ่มตอบรับท้ายหนังสือพิมพ์ (YES / NO)
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const rsvpStatus = document.getElementById('rsvpStatus');

let noClicks = 0;
const noMessages = [
  "Are you sure? Press Yes instead 🥺",
  "Error 404: 'No' is not available today!",
  "Okay fine, I'll just keep asking until you click Yes ♥"
];

noBtn.addEventListener('click', () => {
  const moveX = (Math.random() - 0.5) * 80;
  const moveY = (Math.random() - 0.5) * 30;
  noBtn.style.transform = `translate(${moveX}px, ${moveY}px)`;
  rsvpStatus.textContent = noMessages[noClicks % noMessages.length];
  noClicks++;
});

yesBtn.addEventListener('click', () => {
  noBtn.style.display = 'none';
  yesBtn.textContent = 'YES, OFFICIALLY YOURS ♥';
  rsvpStatus.textContent = "Yay!! Screenshot this & send it to me 💌";

  for (let i = 0; i < 20; i++) {
    setTimeout(spawnHeart, i * 90);
  }
});

function spawnHeart() {
  const heart = document.createElement('div');
  heart.className = 'floating-heart';
  const icons = ['♥', '💌', '✨', '🥀'];
  heart.textContent = icons[Math.floor(Math.random() * icons.length)];
  heart.style.left = Math.random() * 88 + 4 + 'vw';
  heart.style.bottom = '10vh';
  document.body.appendChild(heart);
  setTimeout(() => heart.remove(), 2600);
}