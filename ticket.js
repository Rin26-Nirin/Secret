const choiceButtons = document.querySelectorAll('.choice-btn');
const ticketStatusText = document.getElementById('ticketStatusText');
const ticketVerticalDate = document.getElementById('ticketVerticalDate');
const claimedOverlay = document.getElementById('claimedOverlay');
const chosenDateDisplay = document.getElementById('chosenDateDisplay');
const chosenNoteDisplay = document.getElementById('chosenNoteDisplay');
const closePopupBtn = document.getElementById('closePopupBtn');

choiceButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    choiceButtons.forEach((b) => b.classList.remove('selected'));
    btn.classList.add('selected');

    const pickedDate = btn.dataset.date;
    const pickedNote = btn.dataset.note;

    // อัปเดตวันที่บนตั๋วใบที่ 2 ทันที
    ticketStatusText.textContent = `OFFICIAL: ${pickedDate}`;
    ticketVerticalDate.textContent = pickedDate;

    // อัปเดตข้อมูลในการ์ดเด้งตรงกลางจอ
    chosenDateDisplay.textContent = pickedDate;
    chosenNoteDisplay.textContent = pickedNote;

    claimedOverlay.classList.add('show');
    claimedOverlay.setAttribute('aria-hidden', 'false');
  });
});

closePopupBtn.addEventListener('click', () => {
  claimedOverlay.classList.remove('show');
  claimedOverlay.setAttribute('aria-hidden', 'true');
});