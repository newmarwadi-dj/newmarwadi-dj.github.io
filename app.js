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

  // 1. Scroll progress bar
  const scrollBar = document.getElementById('scrollProgress');
  function updateScrollBar() {
    if (!scrollBar) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    scrollBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  }
  window.addEventListener('scroll', updateScrollBar, { passive: true });
  updateScrollBar();

  // 2. Floating Gold Particles Canvas
  const canvas = document.getElementById('goldParticles');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext('2d');
    const particles = [];
    const COUNT = 38;

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    for (let i = 0; i < COUNT; i += 1) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1.2 + Math.random() * 2.4,
        vy: 0.25 + Math.random() * 0.55,
        vx: (Math.random() - 0.5) * 0.35,
        alpha: 0.25 + Math.random() * 0.55,
        hue: Math.random() > 0.25 ? '245, 197, 99' : '255, 95, 135'
      });
    }

    function drawParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -10) p.x = canvas.width + 10;
        if (p.x > canvas.width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, ${p.alpha})`;
        ctx.fill();
      });
      requestAnimationFrame(drawParticles);
    }
    requestAnimationFrame(drawParticles);
  }

  // 3. Staggered Scroll Reveal
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = Number(entry.target.dataset.delay || 0);
            entry.target.style.transitionDelay = `${delay}ms`;
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 4. 3D Tilt Cards with Gold Specular Glare
  if (!reducedMotion) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y / rect.height) - 0.5) * -9;
        const ry = ((x / rect.width) - 0.5) * 9;
        card.style.setProperty('--mx', `${(x / rect.width) * 100}%`);
        card.style.setProperty('--my', `${(y / rect.height) * 100}%`);
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  // 5. DJ Beat Pulse Toggle & Web Audio Synth Beat Preview
  const beatToggle = document.getElementById('beatToggle');
  if (beatToggle) {
    beatToggle.addEventListener('click', () => {
      const paused = document.body.classList.toggle('beat-off');
      beatToggle.classList.toggle('paused', paused);
      beatToggle.setAttribute('aria-pressed', String(!paused));
      showToast(paused ? 'DJ Beat Pulse paused' : 'DJ Beat Pulse active');
    });
  }

  const soundBtn = document.getElementById('soundBtn');
  const heroFrame = document.getElementById('heroFrame');
  let audioCtx = null;
  let beatInterval = null;
  let isPlayingBeat = false;
  let step = 0;

  function triggerKickAndDhol() {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;

    // Punchy DJ Kick on beats 0 & 2
    if (step % 2 === 0) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.21);

      if (heroFrame && !reducedMotion) {
        heroFrame.style.boxShadow = '0 22px 54px rgba(0, 0, 0, 0.55), 0 0 42px rgba(255, 95, 135, 0.45)';
        setTimeout(() => {
          heroFrame.style.boxShadow = '';
        }, 160);
      }
    }

    // Festive Marwadi synth pluck accent
    const notes = [293.66, 349.23, 392.0, 440.0];
    const pluck = audioCtx.createOscillator();
    const pGain = audioCtx.createGain();
    pluck.type = 'triangle';
    pluck.frequency.setValueAtTime(notes[step % notes.length], now);
    pGain.gain.setValueAtTime(0.11, now);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    pluck.connect(pGain).connect(audioCtx.destination);
    pluck.start(now);
    pluck.stop(now + 0.15);

    step += 1;
  }

  function stopBeatPreview() {
    isPlayingBeat = false;
    clearInterval(beatInterval);
    beatInterval = null;
    if (soundBtn) {
      soundBtn.classList.remove('playing');
      soundBtn.textContent = '▶ Play Beat';
      soundBtn.setAttribute('aria-pressed', 'false');
    }
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', async () => {
      if (isPlayingBeat) {
        stopBeatPreview();
        showToast('DJ Beat Preview stopped');
        return;
      }
      try {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) {
          showToast('Audio preview unsupported on this browser');
          return;
        }
        if (!audioCtx) audioCtx = new AudioCtor();
        if (audioCtx.state === 'suspended') await audioCtx.resume();
        isPlayingBeat = true;
        soundBtn.classList.add('playing');
        soundBtn.textContent = '❚❚ Stop Beat';
        soundBtn.setAttribute('aria-pressed', 'true');
        triggerKickAndDhol();
        beatInterval = setInterval(triggerKickAndDhol, 260);
        showToast('DJ Beat Preview playing!');
      } catch {
        stopBeatPreview();
        showToast('Tap again to enable audio');
      }
    });
  }

  // 6. Copy contact numbers
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyText(btn.dataset.copy || '', btn.dataset.label || 'Number copied');
    });
  });

  // 7. Gallery filter tabs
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

  // 8. Photo Lightbox modal
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbDesc = document.getElementById('lbDesc');
  const lbClose = document.getElementById('lbClose');
  const lbBackdrop = lightbox ? lightbox.querySelector('.lightbox-backdrop') : null;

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

  // 9. Reel Showcase Modal + Quick Book Pre-fill
  const reelModal = document.getElementById('reelModal');
  const rmImg = document.getElementById('rmImg');
  const rmTag = document.getElementById('rmTag');
  const rmTitle = document.getElementById('rmTitle');
  const rmDesc = document.getElementById('rmDesc');
  const rmClose = document.getElementById('rmClose');
  const rmBackdrop = document.getElementById('rmBackdrop');
  const rmBookBtn = document.getElementById('rmBookBtn');
  let selectedReelService = '';
  let selectedReelProgram = '';

  function closeReelModal() {
    if (reelModal) reelModal.hidden = true;
  }

  document.querySelectorAll('.reel-card').forEach((card) => {
    card.addEventListener('click', () => {
      if (!reelModal) return;
      rmImg.src = card.dataset.reelImg || '';
      rmImg.alt = card.dataset.reelTitle || '';
      rmTag.textContent = card.dataset.reelTag || 'REEL PREVIEW';
      rmTitle.textContent = card.dataset.reelTitle || '';
      rmDesc.textContent = card.dataset.reelDesc || '';
      selectedReelService = card.dataset.reelService || '';
      selectedReelProgram = card.dataset.reelProgram || '';
      reelModal.hidden = false;
    });
  });

  if (rmBookBtn) {
    rmBookBtn.addEventListener('click', () => {
      const serviceSelect = document.getElementById('serviceType');
      const programSelect = document.getElementById('eventType');
      if (serviceSelect && selectedReelService) serviceSelect.value = selectedReelService;
      if (programSelect && selectedReelProgram) programSelect.value = selectedReelProgram;
      closeReelModal();
      const bookingSection = document.getElementById('booking');
      if (bookingSection) bookingSection.scrollIntoView({ behavior: 'smooth' });
      showToast('Setup booking form me select ho gaya!');
    });
  }

  if (rmClose) rmClose.addEventListener('click', closeReelModal);
  if (rmBackdrop) rmBackdrop.addEventListener('click', closeReelModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeReelModal();
    }
  });

  // 10. Booking message generator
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
