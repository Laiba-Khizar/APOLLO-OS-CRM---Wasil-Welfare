(() => {
  const shell = document.querySelector('.shell');
  const stage = document.querySelector('.stage');
  const deck = document.querySelector('.deck');
  const slides = [...document.querySelectorAll('.slide')];
  const previous = document.querySelector('#previous');
  const next = document.querySelector('#next');
  const counter = document.querySelector('#counter');
  const fullscreen = document.querySelector('#fullscreen');
  const receiptDialog = document.querySelector('#receipt-dialog');
  const showReceipt = document.querySelector('#show-receipt');
  const closeReceipt = document.querySelector('#close-receipt');
  const portalNav = document.querySelector('.portal-nav');
  const toolbar = document.querySelector('.toolbar');
  let current = 0;

  const fit = () => {
    const scale = Math.min(stage.clientWidth / 1440, stage.clientHeight / 810);
    deck.style.setProperty('--scale', scale);
  };

  function showSlide(index) {
    const target = Math.min(slides.length - 1, Math.max(0, index));
    if (target === current) return;
    const leaving = slides[current];
    current = target;
    previous.disabled = current === 0;
    next.disabled = current === slides.length - 1;
    if (leaving.contains(document.activeElement)) {
      (next.disabled ? previous : next).focus();
    }
    leaving.classList.remove('active');
    leaving.setAttribute('aria-hidden', 'true');
    leaving.inert = true;
    const slide = slides[current];
    slide.classList.add('active');
    slide.removeAttribute('aria-hidden');
    slide.inert = false;
    slide.scrollTop = 0;
    counter.value = String(current + 1).padStart(2, '0') + '/' + String(slides.length).padStart(2, '0');
  }

  const toggleFullScreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await shell.requestFullscreen();
    } catch (error) {
      console.warn('Full screen is unavailable in this browser context.', error);
    }
  };

  function setReceiptOpen(open) {
    receiptDialog.hidden = !open;
    slides[current].inert = open;
    toolbar.inert = open;
    (open ? closeReceipt : showReceipt).focus();
  }

  previous.addEventListener('click', () => showSlide(current - 1));
  next.addEventListener('click', () => showSlide(current + 1));
  fullscreen.addEventListener('click', toggleFullScreen);
  document.querySelector('#print').addEventListener('click', () => window.print());
  fullscreen.hidden = !document.fullscreenEnabled;
  document.addEventListener('fullscreenchange', () => {
    const label = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
    fullscreen.setAttribute('aria-label', label);
    fullscreen.title = label;
    fullscreen.querySelector('span').textContent = label;
  });
  showReceipt.addEventListener('click', () => setReceiptOpen(true));
  closeReceipt.addEventListener('click', () => setReceiptOpen(false));
  receiptDialog.addEventListener('click', (event) => {
    if (event.target === receiptDialog) setReceiptOpen(false);
  });
  portalNav.addEventListener('click', (event) => {
    const item = event.target.closest('button[data-panel]');
    if (!item) return;
    portalNav.querySelector('[aria-current]').removeAttribute('aria-current');
    item.setAttribute('aria-current', 'true');
    const panel = document.getElementById(item.dataset.panel);
    panel.focus({preventScroll:true});
    panel.scrollIntoView({block:'nearest'});
  });
  document.addEventListener('keydown', (event) => {
    if (!receiptDialog.hidden) {
      if (event.key === 'Escape' || event.key === 'Tab') {
        event.preventDefault();
        if (event.key === 'Escape') setReceiptOpen(false);
        else closeReceipt.focus();
      }
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      showSlide(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
    if (event.key.toLowerCase() === 'f' && !event.repeat && !fullscreen.hidden) toggleFullScreen();
  });
  new ResizeObserver(fit).observe(stage);
  fit();
})();
