// Background music: attempts immediate autoplay as soon as the link opens
// (using autoplay attribute + early load/canplay/pageshow retries).
// When a browser blocks audible autoplay until the first tap (Safari/Chrome/WhatsApp),
// a subtle hint appears and music starts instantly on the visitor's very first tap.
const music = document.getElementById('weddingMusic');
const musicToggle = document.getElementById('musicToggle');
const musicHint = document.getElementById('musicHint');
let musicManuallyPaused = false;

function syncMusicButton() {
  if (!musicToggle || !music) return;
  const playing = !music.paused && !music.ended;
  musicToggle.classList.toggle('is-playing', playing);
  musicToggle.classList.toggle('is-muted', !playing);
  musicToggle.setAttribute('aria-pressed', String(playing));
  musicToggle.setAttribute('aria-label', playing ? 'Turn music off' : 'Turn music on');
  musicToggle.title = playing ? 'Tap to turn music off' : 'Tap to turn music on';
  if (musicHint && (playing || musicManuallyPaused)) {
    musicHint.hidden = true;
  }
}

async function tryStartMusic(showHintIfBlocked = false) {
  if (!music || musicManuallyPaused || !music.paused) return true;
  try {
    await music.play();
    syncMusicButton();
    detachAudioUnlock();
    return true;
  } catch (e) {
    if (showHintIfBlocked && musicHint && !musicManuallyPaused) {
      musicHint.hidden = false;
    }
    syncMusicButton();
    return false;
  }
}

if (music) {
  music.volume = 0.85;
  music.addEventListener('play', syncMusicButton);
  music.addEventListener('pause', syncMusicButton);
  music.addEventListener('ended', syncMusicButton);
  // Try immediately, when buffered enough, on load, and on back/forward restore
  tryStartMusic(false);
  music.addEventListener('canplay', () => { tryStartMusic(true); }, { once: true });
  document.addEventListener('DOMContentLoaded', () => { tryStartMusic(true); }, { once: true });
  window.addEventListener('load', () => { tryStartMusic(true); }, { once: true });
  window.addEventListener('pageshow', () => { tryStartMusic(false); });
}

// Guaranteed start on the visitor's first interaction (e.g. tapping anywhere or OPEN INVITATION)
// unless they already paused the music manually.
function unlockAudioOnGesture(e) {
  if (musicManuallyPaused || (music && !music.paused)) {
    detachAudioUnlock();
    return;
  }
  if (e?.target && e.target.closest?.('#musicToggle')) return;
  tryStartMusic(false).then((started) => {
    if (started) detachAudioUnlock();
  });
}
function detachAudioUnlock() {
  document.removeEventListener('pointerdown', unlockAudioOnGesture);
  document.removeEventListener('touchstart', unlockAudioOnGesture);
  document.removeEventListener('click', unlockAudioOnGesture);
  document.removeEventListener('keydown', unlockAudioOnGesture);
}
document.addEventListener('pointerdown', unlockAudioOnGesture, { passive: true });
document.addEventListener('touchstart', unlockAudioOnGesture, { passive: true });
document.addEventListener('click', unlockAudioOnGesture, { passive: true });
document.addEventListener('keydown', unlockAudioOnGesture);

musicToggle?.addEventListener('click', async (e) => {
  e.stopPropagation();
  if (!music) return;
  if (music.paused) {
    musicManuallyPaused = false;
    try {
      await music.play();
      detachAudioUnlock();
    } catch (err) {
      showToast('Tap once more to start music.');
    }
  } else {
    musicManuallyPaused = true;
    music.pause();
  }
  syncMusicButton();
});
syncMusicButton();

// Toast helper (reused for share, copy link, calendar & music notice)
const shareToast = document.getElementById('shareToast');
let toastTimer = null;
function showToast(message) {
  if (!shareToast) return;
  shareToast.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { shareToast.textContent = ''; }, 3600);
}

// Celebratory confetti shower (used for completing all 3 scratch cards & sharing)
function launchConfetti(originEl, options = {}) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti-layer';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', width: '100%', height: '100%',
    pointerEvents: 'none', zIndex: '9999'
  });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) { canvas.remove(); return; }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const rect = originEl ? originEl.getBoundingClientRect() : null;
  const originX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const originY = rect ? rect.top + rect.height * 0.25 : window.innerHeight * 0.42;
  const count = options.count || 76;
  const colors = options.colors || ['#f2cb6e', '#fff0be', '#c63557', '#3f8f69', '#fff8e9', '#e29a3b'];
  const pieces = Array.from({ length: count }, () => {
    const angle = (-Math.PI / 2) + (Math.random() - 0.5) * 1.55;
    const speed = 4.6 + Math.random() * 6.0;
    return {
      x: originX + (Math.random() - 0.5) * 40,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      gravity: 0.13 + Math.random() * 0.08,
      width: 5 + Math.random() * 5,
      height: 7 + Math.random() * 7,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.24,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1
    };
  });
  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    let active = 0;
    for (const p of pieces) {
      if (p.alpha <= 0 || p.y > window.innerHeight + 30) continue;
      active++;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.992;
      p.rotation += p.spin;
      p.alpha = Math.max(0, p.alpha - 0.0078);
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
      ctx.restore();
    }
    if (active > 0 && frame++ < 260) {
      requestAnimationFrame(draw);
    } else {
      canvas.remove();
    }
  }
  requestAnimationFrame(draw);
}

// ---------- Page 5: Interactive Royal Gold-Foil Scratch Cards ----------
const scratchCards = [...document.querySelectorAll('.scratch-card')];
const scratchProgress = document.getElementById('scratchProgress');
const scratchFinale = document.getElementById('scratchFinale');
const revealAllBtn = document.getElementById('revealAllBtn');
const resetScratchBtn = document.getElementById('resetScratchBtn');
const addToCalendarBtn = document.getElementById('addToCalendarBtn');
const cardStates = new WeakMap();
let finaleCelebrated = false;

function drawGoldFoil(canvas, label) {
  const rect = canvas.parentElement.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return false;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const w = rect.width;
  const h = rect.height;

  // Metallic antique-gold brushed foil base
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#9c6e26');
  grad.addColorStop(0.22, '#e8c46d');
  grad.addColorStop(0.45, '#fff0b8');
  grad.addColorStop(0.68, '#d49f41');
  grad.addColorStop(0.88, '#f0d07a');
  grad.addColorStop(1, '#8c5e1f');
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle diagonal foil sheen bands
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  for (let i = -h; i < w + h; i += 22) {
    ctx.save();
    ctx.translate(i, 0);
    ctx.rotate(Math.PI / 5);
    ctx.fillRect(0, -h, 6, h * 3);
    ctx.restore();
  }

  // Fine metallic speckle texture
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 250, 230, 0.25)' : 'rgba(92, 56, 12, 0.18)';
    ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
  }

  // Ornate maroon inner embossed frame
  ctx.strokeStyle = 'rgba(110, 25, 48, 0.58)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.strokeStyle = 'rgba(255, 248, 224, 0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  // Corner lotus dots
  ctx.fillStyle = '#6f1833';
  const corners = [[18, 18], [w - 18, 18], [18, h - 18], [w - 18, h - 18]];
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Centered embossed prompt
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#5e1429';
  ctx.font = `700 ${Math.max(15, Math.min(22, w * 0.11))}px "Playfair Display", Georgia, serif`;
  ctx.fillText('✦', w / 2, h / 2 - Math.min(26, h * 0.18));

  ctx.font = `700 ${Math.max(10, Math.min(13, w * 0.068))}px Arial, sans-serif`;
  ctx.fillText(`REVEAL ${label}`, w / 2, h / 2 + 2);

  ctx.fillStyle = 'rgba(94, 20, 41, 0.8)';
  ctx.font = `600 ${Math.max(9, Math.min(10.5, w * 0.055))}px Arial, sans-serif`;
  ctx.fillText('SCRATCH OR TAP', w / 2, h / 2 + Math.min(24, h * 0.16));

  return true;
}

function updateScratchProgress() {
  const done = scratchCards.filter(c => c.classList.contains('is-revealed')).length;
  if (scratchProgress) {
    scratchProgress.textContent = done === scratchCards.length
      ? '✦ All 3 seals revealed! ✦'
      : `${done} of ${scratchCards.length} seals revealed`;
  }
  if (revealAllBtn) revealAllBtn.hidden = done === scratchCards.length;
  if (resetScratchBtn) resetScratchBtn.hidden = done === 0;

  if (done === scratchCards.length && !finaleCelebrated) {
    finaleCelebrated = true;
    if (scratchFinale) scratchFinale.hidden = false;
    launchConfetti(scratchFinale || scratchProgress, {
      count: 110,
      colors: ['#f6d475', '#fff5cc', '#c93a5c', '#e6a83c', '#ffffff']
    });
  }
}

function revealCard(card) {
  if (!card || card.classList.contains('is-revealed')) return;
  card.classList.add('is-revealed');
  updateScratchProgress();
}

function autoScratchReveal(card, callback) {
  const state = cardStates.get(card);
  const canvas = card.querySelector('.scratch-canvas');
  if (!canvas || card.classList.contains('is-revealed')) return;
  const ctx = canvas.getContext('2d');
  if (!ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealCard(card);
    if (callback) callback();
    return;
  }
  if (state?.animating) return;
  if (state) state.animating = true;

  const w = canvas.width;
  const h = canvas.height;
  const steps = 16;
  let step = 0;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'destination-out';

  function sweep() {
    step++;
    const t = step / steps;
    const x = -w * 0.1 + t * w * 1.25;
    const radius = Math.max(w, h) * 0.22;
    ctx.beginPath();
    ctx.arc(x, h * 0.28 + Math.sin(t * 7) * h * 0.12, radius, 0, Math.PI * 2);
    ctx.arc(x - w * 0.08, h * 0.68 + Math.cos(t * 6) * h * 0.12, radius, 0, Math.PI * 2);
    ctx.fill();
    if (step < steps) {
      requestAnimationFrame(sweep);
    } else {
      ctx.restore();
      if (state) state.animating = false;
      revealCard(card);
      if (callback) callback();
    }
  }
  requestAnimationFrame(sweep);
}

function measureClearedRatio(canvas) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || canvas.width === 0 || canvas.height === 0) return 0;
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let transparent = 0;
  let sampled = 0;
  const stride = 32; // Sample every 8th pixel for snappy mobile performance
  for (let i = 3; i < data.length; i += stride) {
    sampled++;
    if (data[i] < 120) transparent++;
  }
  return sampled > 0 ? transparent / sampled : 0;
}

function initScratchCard(card) {
  const canvas = card.querySelector('.scratch-canvas');
  if (!canvas) return;
  const label = card.dataset.label || 'DATE';

  if (!cardStates.has(card)) {
    const state = { scratching: false, movedDistance: 0, lastX: 0, lastY: 0, ready: false, animating: false, lastCheck: 0 };
    cardStates.set(card, state);

    const getPoint = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height)
      };
    };

    const scratchAt = (pt, prevPt) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'destination-out';
      const brush = Math.max(26, canvas.width * 0.13);
      ctx.lineWidth = brush;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      if (prevPt) {
        ctx.moveTo(prevPt.x, prevPt.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
      } else {
        ctx.arc(pt.x, pt.y, brush / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    canvas.addEventListener('pointerdown', (e) => {
      if (card.classList.contains('is-revealed') || state.animating) return;
      canvas.setPointerCapture?.(e.pointerId);
      state.scratching = true;
      state.movedDistance = 0;
      const pt = getPoint(e);
      state.lastX = pt.x;
      state.lastY = pt.y;
      scratchAt(pt, null);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!state.scratching || card.classList.contains('is-revealed') || state.animating) return;
      const pt = getPoint(e);
      const dx = pt.x - state.lastX;
      const dy = pt.y - state.lastY;
      state.movedDistance += Math.hypot(dx, dy);
      scratchAt(pt, { x: state.lastX, y: state.lastY });
      state.lastX = pt.x;
      state.lastY = pt.y;

      const now = performance.now();
      if (now - state.lastCheck > 140) {
        state.lastCheck = now;
        if (measureClearedRatio(canvas) >= 0.38) {
          state.scratching = false;
          revealCard(card);
        }
      }
    });

    const endScratch = () => {
      if (!state.scratching) return;
      state.scratching = false;
      if (card.classList.contains('is-revealed')) return;
      // If it was just a quick tap rather than rubbing, smoothly sweep-reveal it!
      if (state.movedDistance < canvas.width * 0.14) {
        autoScratchReveal(card);
      } else if (measureClearedRatio(canvas) >= 0.32) {
        revealCard(card);
      }
    };

    canvas.addEventListener('pointerup', endScratch);
    canvas.addEventListener('pointercancel', endScratch);

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        autoScratchReveal(card);
      }
    });
  }

  const state = cardStates.get(card);
  if (!card.classList.contains('is-revealed')) {
    state.ready = drawGoldFoil(canvas, label);
  }
}

function initAllScratchCards(forceRedraw = false) {
  scratchCards.forEach(card => {
    const state = cardStates.get(card);
    if (forceRedraw || !state?.ready) {
      initScratchCard(card);
    }
  });
}

revealAllBtn?.addEventListener('click', () => {
  scratchCards.forEach((card, idx) => {
    if (!card.classList.contains('is-revealed')) {
      setTimeout(() => autoScratchReveal(card), idx * 240);
    }
  });
});

resetScratchBtn?.addEventListener('click', () => {
  finaleCelebrated = false;
  if (scratchFinale) scratchFinale.hidden = true;
  scratchCards.forEach(card => {
    card.classList.remove('is-revealed');
    const state = cardStates.get(card);
    if (state) { state.ready = false; state.animating = false; state.scratching = false; }
  });
  initAllScratchCards(true);
  updateScratchProgress();
});

// Generate and download real .ics calendar invitation
addToCalendarBtn?.addEventListener('click', () => {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Prudhvi Raj & Trisha Wedding//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:prudhvi-trisha-wedding-20270211@weddinginvite',
    'DTSTAMP:20261231T000000Z',
    'DTSTART:20270210T223600Z',
    'DTEND:20270211T033000Z',
    'SUMMARY:Wedding: Datla Prudhvi Raj & Alluri Triveni (Trisha)',
    'DESCRIPTION:Auspicious Muhurtham at 04:06 AM IST. Dinner on 11-02-2027 starts from 7:00 PM. With love from our families!',
    'LOCATION:Shrirastu Kalyana Mandapam, Poolbhag Colony, Near Victory Bazar, Vizianagaram, Andhra Pradesh',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Prudhvi-Trisha-Wedding-11-Feb-2027.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Calendar invite downloaded!');
});

window.addEventListener('resize', () => {
  if (!document.body.classList.contains('step-mode') || document.getElementById('save-date')?.classList.contains('is-active')) {
    initAllScratchCards(true);
  }
});

// ---------- Shareability: Native Share + WhatsApp + Copy Link ----------
const shareButton = document.getElementById('shareButton');
const whatsappShareLink = document.getElementById('whatsappShareLink');
const copyLinkButton = document.getElementById('copyLinkButton');
let shareCelebrated = false;

const baseInviteText = 'You are warmly invited to the wedding of Datla Prudhvi Raj & Alluri Triveni (Trisha)!\n📅 11 February 2027 · Muhurtham: 04:06 AM\n🍽️ Dinner: 11-02-2027 starts from 7:00 PM\n📍 Shrirastu Kalyana Mandapam, Poolbhag Colony, Near Victory Bazar, Vizianagaram';

function getShareUrl() {
  return window.location.href.split('#')[0];
}

function updateWhatsappLink() {
  if (!whatsappShareLink) return;
  const message = `${baseInviteText}\n\nOpen Invitation: ${getShareUrl()}`;
  whatsappShareLink.href = `https://wa.me/?text=${encodeURIComponent(message)}`;
}
updateWhatsappLink();

function celebrateShare(btn) {
  if (btn) {
    btn.classList.add('is-success');
  }
  if (!shareCelebrated) {
    shareCelebrated = true;
    launchConfetti(btn || shareButton);
  }
}

async function copyInviteLink() {
  const url = getShareUrl();
  try {
    await navigator.clipboard.writeText(url);
    showToast('✓ Invitation link copied! Ready to paste & share.');
    if (copyLinkButton) {
      copyLinkButton.textContent = '✓ LINK COPIED';
      setTimeout(() => { copyLinkButton.textContent = 'COPY LINK'; }, 2600);
    }
    celebrateShare(copyLinkButton);
  } catch (e) {
    // Fallback for older browsers / file:// contexts
    const temp = document.createElement('textarea');
    temp.value = url;
    document.body.appendChild(temp);
    temp.select();
    try { document.execCommand('copy'); showToast('✓ Invitation link copied!'); }
    catch { showToast('Share URL: ' + url); }
    temp.remove();
  }
}

copyLinkButton?.addEventListener('click', copyInviteLink);

whatsappShareLink?.addEventListener('click', () => {
  updateWhatsappLink();
  celebrateShare(whatsappShareLink);
});

shareButton?.addEventListener('click', async () => {
  const url = getShareUrl();
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'Prudhvi Raj & Trisha — Wedding Invitation',
        text: baseInviteText,
        url
      });
      shareButton.textContent = '✓ SHARED — SHARE AGAIN ↗';
      showToast('✓ Thank you for sharing our invitation!');
      celebrateShare(shareButton);
    } catch (error) {
      if (error?.name !== 'AbortError') {
        await copyInviteLink();
      }
    }
  } else {
    await copyInviteLink();
  }
});

// ---------- Curtain Step Navigation ----------
document.body.classList.add('step-mode');
const opening = document.querySelector('.opening');
const screens = [...document.querySelectorAll('main .page-section'), document.querySelector('.footer')].filter(Boolean);

const curtain = document.createElement('div');
curtain.className = 'curtain-transition';
curtain.setAttribute('aria-hidden', 'true');
curtain.innerHTML = '<div class="curtain-panel curtain-left"></div><div class="curtain-panel curtain-right"></div><div class="curtain-center-flower">❀</div>';
document.body.appendChild(curtain);

function createNavBar(container, showPrev, showNext, nextLabel = 'NEXT PAGE', prevLabel = 'PREVIOUS') {
  const bar = document.createElement('div');
  bar.className = 'page-nav-actions';
  let prevBtn = null;
  let nextBtn = null;
  if (showPrev) {
    prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'reveal-previous-button';
    prevBtn.innerHTML = `<span aria-hidden="true">↑</span><span>${prevLabel}</span>`;
    bar.appendChild(prevBtn);
  }
  if (showNext) {
    nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'reveal-next-button';
    nextBtn.innerHTML = `<span class="scroll-label">${nextLabel}</span><span class="scroll-arrow" aria-hidden="true">↓</span>`;
    bar.appendChild(nextBtn);
  }
  container.appendChild(bar);
  return { prevBtn, nextBtn };
}

let current = -1;
let busy = false;

const openingNav = createNavBar(opening, false, true, 'OPEN INVITATION');
const screenNavs = screens.map((screen, index) =>
  createNavBar(screen, true, index < screens.length - 1, 'NEXT PAGE', index === 0 ? 'COVER' : 'PREVIOUS')
);

function graphemes(value) {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value)].map(item => item.segment);
  }
  return Array.from(value);
}

// Animate headings & prose letter-by-letter while skipping interactive controls,
// scratch cards, and live countdown digits for crisp legibility & accessibility.
function staggerLetters(screen) {
  if (!screen || screen.dataset.allLettersStaggered === 'yes') return;
  screen.dataset.allLettersStaggered = 'yes';
  const walker = document.createTreeWalker(screen, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (parent.closest('script, style, noscript, svg, button, a, canvas, [aria-hidden="true"], .scratch-stage, .scratch-progress, .muhurtham-box, .countdown, .page-nav-actions, .share-actions, .share-toast')) {
        return NodeFilter.FILTER_REJECT;
      }
      if (parent.closest('.stagger-char')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    const fragment = document.createDocumentFragment();
    let index = 0;
    // Keep each word grouped inside a nowrap span so lines only break between words,
    // never in the middle of a word (e.g. never "examp" / "le").
    const tokens = node.nodeValue.split(/(\s+)/u);
    for (const token of tokens) {
      if (!token) continue;
      if (/^\s+$/u.test(token)) {
        fragment.appendChild(document.createTextNode(token));
        continue;
      }
      const wordSpan = document.createElement('span');
      wordSpan.className = 'stagger-word';
      for (const unit of graphemes(token)) {
        const charSpan = document.createElement('span');
        charSpan.className = 'stagger-char';
        charSpan.style.setProperty('--letter-index', index++);
        charSpan.textContent = unit;
        wordSpan.appendChild(charSpan);
      }
      fragment.appendChild(wordSpan);
    }
    node.parentNode.replaceChild(fragment, node);
  });
}

function setUrlHash(hash) {
  try { history.replaceState(null, '', hash); } catch (e) {}
}

function showCover() {
  screens.forEach(screen => screen.classList.remove('is-active'));
  opening.classList.remove('is-hidden-cover');
  current = -1;
  window.scrollTo({ top: 0, behavior: 'auto' });
  setUrlHash('#home');
}

function placePage(nextIndex) {
  if (nextIndex === -1) { showCover(); return; }
  opening.classList.add('is-hidden-cover');
  screens.forEach((screen, index) => {
    screen.classList.toggle('is-active', index === nextIndex);
  });
  const next = screens[nextIndex];
  staggerLetters(next);
  current = nextIndex;
  if (next.id) setUrlHash(`#${next.id}`);
  window.scrollTo({ top: 0, behavior: 'auto' });
  if (next.id === 'save-date') {
    requestAnimationFrame(() => initAllScratchCards(false));
  }
}

function revealWithCurtain(nextIndex) {
  if (busy || nextIndex < -1 || nextIndex >= screens.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    placePage(nextIndex);
    return;
  }
  busy = true;
  curtain.classList.add('is-running', 'is-closed');
  window.setTimeout(() => {
    placePage(nextIndex);
    window.setTimeout(() => curtain.classList.remove('is-closed'), 160);
    window.setTimeout(() => {
      curtain.classList.remove('is-running');
      busy = false;
    }, 820);
  }, 700);
}

openingNav.nextBtn?.addEventListener('click', () => revealWithCurtain(0));
screenNavs.forEach((nav, index) => {
  nav.nextBtn?.addEventListener('click', () => revealWithCurtain(index + 1));
  nav.prevBtn?.addEventListener('click', () => revealWithCurtain(index - 1));
});

// Support direct section links (e.g. shared URL ending with #save-date or #venue)
const initialHash = window.location.hash.replace('#', '');
const matchedIndex = initialHash ? screens.findIndex(s => s.id === initialHash) : -1;
if (matchedIndex >= 0) {
  placePage(matchedIndex);
} else {
  staggerLetters(opening);
}
