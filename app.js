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
    }, 2500);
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

  // Mobile menu drawer
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const open = mobileDrawer.hidden;
      mobileDrawer.hidden = !open;
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.hidden = true;
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Scroll progress
  const scrollBar = document.getElementById('scrollProgress');
  function updateScrollBar() {
    if (!scrollBar) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    scrollBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  }
  window.addEventListener('scroll', updateScrollBar, { passive: true });
  updateScrollBar();

  // Rotating hero italic serif word
  const rotatingWord = document.getElementById('rotatingWord');
  const words = ['shaadi.', 'sangeet.', 'mandap.', 'baraat.'];
  let wordIdx = 0;
  if (rotatingWord) {
    setInterval(() => {
      rotatingWord.classList.add('swap');
      setTimeout(() => {
        wordIdx = (wordIdx + 1) % words.length;
        rotatingWord.textContent = words[wordIdx];
        rotatingWord.classList.remove('swap');
      }, 240);
    }, 2400);
  }

  // Subtle ambient particles
  const canvas = document.getElementById('ambientCanvas');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext('2d');
    const dots = [];
    const COUNT = 28;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    for (let i = 0; i < COUNT; i += 1) {
      dots.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1 + Math.random() * 1.8,
        vy: 0.18 + Math.random() * 0.4,
        vx: (Math.random() - 0.5) * 0.25,
        a: 0.15 + Math.random() * 0.4,
        rgb: Math.random() > 0.45 ? '167, 139, 250' : '245, 185, 71'
      });
    }

    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      dots.forEach((d) => {
        d.y -= d.vy;
        d.x += d.vx;
        if (d.y < -8) {
          d.y = canvas.height + 8;
          d.x = Math.random() * canvas.width;
        }
        if (d.x < -8) d.x = canvas.width + 8;
        if (d.x > canvas.width + 8) d.x = -8;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${d.rgb}, ${d.a})`;
        ctx.fill();
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // Scroll reveal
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
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 3D Tilt cards
  if (!reducedMotion) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y / rect.height) - 0.5) * -7;
        const ry = ((x / rect.width) - 0.5) * 7;
        card.style.setProperty('--mx', `${(x / rect.width) * 100}%`);
        card.style.setProperty('--my', `${(y / rect.height) * 100}%`);
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Demo card interactive tabs
  const demoTabs = document.querySelectorAll('.demo-tab');
  const demoImg = document.getElementById('demoPreviewImg');
  const demoCaption = document.getElementById('demoPreviewCaption');
  demoTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      demoTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      if (demoImg && tab.dataset.img) demoImg.src = tab.dataset.img;
      if (demoCaption && tab.dataset.caption) demoCaption.textContent = tab.dataset.caption;
    });
  });

  // Web Audio DJ beat pulse preview
  const soundBtn = document.getElementById('soundBtn');
  const soundBtnLabel = document.getElementById('soundBtnLabel');
  let audioCtx = null;
  let beatTimer = null;
  let isPlaying = false;
  let step = 0;

  function playStep() {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    if (step % 2 === 0) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(132, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    }
    const notes = [293.66, 349.23, 392.0, 440.0];
    const pluck = audioCtx.createOscillator();
    const pGain = audioCtx.createGain();
    pluck.type = 'triangle';
    pluck.frequency.setValueAtTime(notes[step % notes.length], now);
    pGain.gain.setValueAtTime(0.09, now);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    pluck.connect(pGain).connect(audioCtx.destination);
    pluck.start(now);
    pluck.stop(now + 0.14);
    step += 1;
  }

  function stopBeat() {
    isPlaying = false;
    clearInterval(beatTimer);
    beatTimer = null;
    if (soundBtn) {
      soundBtn.classList.remove('playing');
      soundBtn.setAttribute('aria-pressed', 'false');
    }
    if (soundBtnLabel) soundBtnLabel.textContent = 'Play Vibe';
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', async () => {
      if (isPlaying) {
        stopBeat();
        showToast('DJ Vibe paused');
        return;
      }
      try {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) {
          showToast('Audio preview unsupported');
          return;
        }
        if (!audioCtx) audioCtx = new AudioCtor();
        if (audioCtx.state === 'suspended') await audioCtx.resume();
        isPlaying = true;
        soundBtn.classList.add('playing');
        soundBtn.setAttribute('aria-pressed', 'true');
        if (soundBtnLabel) soundBtnLabel.textContent = 'Stop Vibe';
        playStep();
        beatTimer = setInterval(playStep, 260);
        showToast('DJ Vibe playing!');
      } catch {
        stopBeat();
      }
    });
  }

  // Copy buttons
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyText(btn.dataset.copy || '', btn.dataset.label || 'Copied');
    });
  });

  // Gallery filter
  const filterBtns = document.querySelectorAll('.filter-chip');
  const galleryCards = document.querySelectorAll('.gallery-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.dataset.filter;
      galleryCards.forEach((card) => {
        card.hidden = !(target === 'all' || card.dataset.category === target);
      });
    });
  });

  // Lightbox
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbDesc = document.getElementById('lbDesc');
  const lbClose = document.getElementById('lbClose');
  const lbBackdrop = lightbox ? lightbox.querySelector('.modal-backdrop') : null;

  function closeLightbox() {
    if (lightbox) lightbox.hidden = true;
  }

  galleryCards.forEach((card) => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      if (!img || !lightbox) return;
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbTitle.textContent = card.dataset.title || '';
      lbDesc.textContent = card.dataset.desc || '';
      lightbox.hidden = false;
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbBackdrop) lbBackdrop.addEventListener('click', closeLightbox);

  // Reel modal
  const reelModal = document.getElementById('reelModal');
  const rmImg = document.getElementById('rmImg');
  const rmTag = document.getElementById('rmTag');
  const rmTitle = document.getElementById('rmTitle');
  const rmDesc = document.getElementById('rmDesc');
  const rmClose = document.getElementById('rmClose');
  const rmBackdrop = document.getElementById('rmBackdrop');
  const rmBookBtn = document.getElementById('rmBookBtn');
  let selectedService = '';
  let selectedProgram = '';

  function closeReel() {
    if (reelModal) reelModal.hidden = true;
  }

  document.querySelectorAll('.reel-card').forEach((card) => {
    card.addEventListener('click', () => {
      if (!reelModal) return;
      rmImg.src = card.dataset.reelImg || '';
      rmImg.alt = card.dataset.reelTitle || '';
      rmTag.textContent = card.dataset.reelTag || 'REEL';
      rmTitle.textContent = card.dataset.reelTitle || '';
      rmDesc.textContent = card.dataset.reelDesc || '';
      selectedService = card.dataset.reelService || '';
      selectedProgram = card.dataset.reelProgram || '';
      reelModal.hidden = false;
    });
  });

  if (rmBookBtn) {
    rmBookBtn.addEventListener('click', () => {
      const serviceSelect = document.getElementById('serviceType');
      const programSelect = document.getElementById('eventType');
      if (serviceSelect && selectedService) serviceSelect.value = selectedService;
      if (programSelect && selectedProgram) programSelect.value = selectedProgram;
      closeReel();
      const bookingEl = document.getElementById('booking');
      if (bookingEl) bookingEl.scrollIntoView({ behavior: 'smooth' });
      showToast('Setup booking form me select ho gaya!');
    });
  }

  if (rmClose) rmClose.addEventListener('click', closeReel);
  if (rmBackdrop) rmBackdrop.addEventListener('click', closeReel);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeReel();
    }
  });

  // Booking form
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
