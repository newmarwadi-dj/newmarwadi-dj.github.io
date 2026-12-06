(() => {
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  async function copyText(text, label) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      showToast(`Copied: ${label}`);
    } catch {
      showToast(label);
    }
  }

  // Copy contact numbers
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyText(btn.dataset.copy || '', btn.dataset.label || 'Number copied');
    });
  });

  // Gallery filter tabs
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.filter;
      galleryItems.forEach((item) => {
        const match = target === 'all' || item.dataset.category === target;
        item.hidden = !match;
      });
    });
  });

  // Lightbox modal
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbDesc = document.getElementById('lbDesc');
  const lbClose = document.getElementById('lbClose');
  const lbBackdrop = document.querySelector('.lightbox-backdrop');

  function closeLightbox() {
    if (lightbox) lightbox.hidden = true;
  }

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      if (!img || !lightbox) return;
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbTitle.textContent = item.dataset.title || '';
      lbDesc.textContent = item.dataset.desc || '';
      lightbox.hidden = false;
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbBackdrop) lbBackdrop.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // Booking message generator
  const bookingForm = document.getElementById('bookingForm');
  const bookingResult = document.getElementById('bookingResult');
  const messagePreview = document.getElementById('messagePreview');
  const waSendLink = document.getElementById('waSendLink');
  const copyMsgBtn = document.getElementById('copyMsgBtn');

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('custName').value.trim();
      const date = document.getElementById('eventDate').value;
      const city = document.getElementById('eventCity').value.trim();
      const service = document.getElementById('serviceType').value;
      const program = document.getElementById('eventType').value;
      const recipient = document.getElementById('sendTo').value;

      const msg = [
        'Namaste! Mujhe wedding event booking ke liye inquiry karni hai:',
        `• Naam: ${name}`,
        `• Event Date: ${date}`,
        `• Jagah: ${city}`,
        `• Program: ${program}`,
        `• Service: ${service}`,
        'Kripya availability aur package details batayein.'
      ].join('\n');

      messagePreview.textContent = msg;
      waSendLink.href = `https://wa.me/${recipient}?text=${encodeURIComponent(msg)}`;
      bookingResult.hidden = false;
      showToast('Booking message taiyar hai!');
    });
  }

  if (copyMsgBtn) {
    copyMsgBtn.addEventListener('click', () => {
      copyText(messagePreview.textContent || '', 'Booking message copied');
    });
  }
})();
