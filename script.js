const photoInput = document.getElementById('photo-input');
const gallery = document.getElementById('gallery-grid');
const emptyState = document.getElementById('gallery-empty');
const photoCount = document.getElementById('photo-count');
const dropZone = document.getElementById('drop-zone');
const modal = document.getElementById('surprise-modal');
const toast = document.getElementById('toast');
const slideshowButton = document.getElementById('start-slideshow');
const lightbox = document.getElementById('photo-viewer');
const lightboxPrevious = lightbox.querySelector('.lightbox-prev');
const lightboxNext = lightbox.querySelector('.lightbox-next');
const lightboxImage = lightbox.querySelector('.lightbox-image');
const lightboxCaption = lightbox.querySelector('.lightbox-caption');
const lightboxCounter = lightbox.querySelector('.lightbox-counter');
const lightboxDetails = lightbox.querySelector('.lightbox-details');
const lightboxPlayback = lightbox.querySelector('.lightbox-playback');
let selectedPhotos = [];
const permanentCards = Array.from(gallery.querySelectorAll('.photo-card'));
let toastTimer;
let slideshowTimer;
let lightboxIndex = 0;
let currentGalleryIndex = 0;

// Reveal sections gently as they enter the viewport.
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach(item => observer.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('visible'));
}

function openPhotoPicker() {
  photoInput.click();
}

dropZone.addEventListener('click', openPhotoPicker);
dropZone.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    openPhotoPicker();
  }
});
document.getElementById('empty-add').addEventListener('click', openPhotoPicker);
document.querySelector('.upload-button').addEventListener('click', event => {
  event.preventDefault();
  openPhotoPicker();
});

photoInput.addEventListener('change', event => addPhotos(event.target.files));
['dragenter', 'dragover'].forEach(type => dropZone.addEventListener(type, event => {
  event.preventDefault();
  dropZone.classList.add('dragover');
}));
['dragleave', 'drop'].forEach(type => dropZone.addEventListener(type, event => {
  event.preventDefault();
  dropZone.classList.remove('dragover');
}));
dropZone.addEventListener('drop', event => addPhotos(event.dataTransfer.files));

function addPhotos(fileList) {
  const files = Array.from(fileList || []).filter(file => file.type.startsWith('image/'));
  if (!files.length) {
    showToast('Please choose image files (JPG, PNG or WEBP).');
    return;
  }

  files.forEach(file => {
    const url = URL.createObjectURL(file);
    selectedPhotos.push({ id: `${Date.now()}-${Math.random()}`, url, name: file.name });
  });
  renderGallery();
  showToast(`${files.length} photo${files.length === 1 ? '' : 's'} added as a temporary preview 💙`);
  photoInput.value = '';
}

function renderGallery() {
  gallery.innerHTML = '';
  const totalPhotos = permanentCards.length + selectedPhotos.length;
  photoCount.textContent = totalPhotos;

  if (!totalPhotos) {
    gallery.appendChild(emptyState);
    emptyState.hidden = false;
    updateGalleryControls();
    return;
  }

  permanentCards.forEach(card => gallery.appendChild(card));
  selectedPhotos.forEach((photo, index) => {
    const card = document.createElement('article');
    card.className = 'photo-card';

    const image = document.createElement('img');
    image.src = photo.url;
    image.alt = `Memory ${index + 1}: ${photo.name}`;
    image.loading = 'lazy';

    const number = document.createElement('span');
    number.className = 'photo-index';
    number.textContent = `MEMORY ${String(permanentCards.length + index + 1).padStart(2, '0')}`;

    const remove = document.createElement('button');
    remove.className = 'photo-remove';
    remove.type = 'button';
    remove.setAttribute('aria-label', `Remove ${photo.name}`);
    remove.textContent = '×';
    remove.addEventListener('click', event => {
      event.stopPropagation();
      URL.revokeObjectURL(photo.url);
      selectedPhotos = selectedPhotos.filter(item => item.id !== photo.id);
      currentGalleryIndex = Math.min(currentGalleryIndex, permanentCards.length + selectedPhotos.length - 1);
      renderGallery();
    });

    card.append(image, number, remove);
    gallery.appendChild(card);
  });

  currentGalleryIndex = Math.max(0, Math.min(currentGalleryIndex, totalPhotos - 1));
  updateGalleryControls();
}

function updateGalleryControls() {
  const cards = getPhotoCards();
  const total = cards.length;
  cards.forEach((card, index) => {
    card.classList.remove('active', 'stack-prev', 'stack-next');
    let visible = false;
    if (index === currentGalleryIndex) {
      card.classList.add('active');
      visible = true;
    } else if (total > 1 && index === (currentGalleryIndex - 1 + total) % total) {
      card.classList.add('stack-prev');
      visible = true;
    } else if (total > 1 && index === (currentGalleryIndex + 1) % total) {
      card.classList.add('stack-next');
      visible = true;
    }
    card.setAttribute('aria-hidden', String(!visible));
    card.tabIndex = visible ? 0 : -1;
  });

  const position = document.getElementById('gallery-position');
  const caption = document.getElementById('gallery-caption');
  const previous = document.getElementById('gallery-prev');
  const next = document.getElementById('gallery-next');
  if (position) position.textContent = total ? `${String(currentGalleryIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}` : '00 / 00';
  if (caption) {
    const activeImage = cards[currentGalleryIndex]?.querySelector('img');
    caption.textContent = total ? `${String(currentGalleryIndex + 1).padStart(2, '0')} · ${activeImage?.alt || 'A favourite moment'}` : 'YOUR MEMORIES';
  }
  if (previous) previous.disabled = total < 2;
  if (next) next.disabled = total < 2;
  slideshowButton.disabled = total < 2;
}

function moveGalleryPhoto(direction) {
  const cards = getPhotoCards();
  if (!cards.length) return;
  currentGalleryIndex = (currentGalleryIndex + direction + cards.length) % cards.length;
  updateGalleryControls();
}

document.getElementById('gallery-prev').addEventListener('click', () => moveGalleryPhoto(-1));
document.getElementById('gallery-next').addEventListener('click', () => moveGalleryPhoto(1));
slideshowButton.addEventListener('click', () => {
  openLightbox(currentGalleryIndex);
  setSlideshowPlaying(true);
});

// Start with the 11 bundled memories already included in index.html.
renderGallery();

// Keyboard arrows also move through the one-at-a-time photo carousel.
document.addEventListener('keydown', event => {
  if (lightbox.open || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.target.matches('input, textarea, select, button')) return;
  if (event.key === 'ArrowLeft') moveGalleryPhoto(-1);
  if (event.key === 'ArrowRight') moveGalleryPhoto(1);
});

// Event delegation opens the currently visible photo in the full-screen viewer.
let suppressGalleryClick = false;
let galleryPointerStart = null;
gallery.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') galleryPointerStart = { x: event.clientX, y: event.clientY };
});
gallery.addEventListener('pointerup', event => {
  if (!galleryPointerStart) return;
  const dx = event.clientX - galleryPointerStart.x;
  const dy = event.clientY - galleryPointerStart.y;
  galleryPointerStart = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
    suppressGalleryClick = true;
    moveGalleryPhoto(dx < 0 ? 1 : -1);
    window.setTimeout(() => { suppressGalleryClick = false; }, 350);
  }
});
gallery.addEventListener('click', event => {
  if (suppressGalleryClick || event.target.closest('.photo-remove')) return;
  const card = event.target.closest('.photo-card');
  if (!card) return;
  if (card.classList.contains('stack-prev')) {
    moveGalleryPhoto(-1);
    return;
  }
  if (card.classList.contains('stack-next')) {
    moveGalleryPhoto(1);
    return;
  }
  openLightbox(getPhotoCards().indexOf(card));
});
gallery.addEventListener('keydown', event => {
  if (!event.target.matches('.photo-card') || !['Enter', ' '].includes(event.key)) return;
  event.preventDefault();
  event.target.click();
});

function getPhotoCards() {
  return Array.from(gallery.querySelectorAll('.photo-card'));
}

function openLightbox(index) {
  const total = getPhotoCards().length;
  if (!total || lightbox.open) return;
  lightboxIndex = index;
  lightboxPrevious.disabled = total < 2;
  lightboxNext.disabled = total < 2;
  lightboxPlayback.disabled = total < 2;
  updateLightboxPhoto();
  lightbox.showModal();
}

function updateLightboxPhoto() {
  const cards = getPhotoCards();
  const image = cards[lightboxIndex].querySelector('img');
  lightboxImage.src = image.currentSrc || image.src;
  lightboxImage.alt = image.alt || `Memory ${lightboxIndex + 1}`;
  lightboxCaption.textContent = lightboxImage.alt;
  lightboxCounter.textContent = `${String(lightboxIndex + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
}

function showLightboxPhoto(direction) {
  const total = getPhotoCards().length;
  if (total < 2) return;
  lightboxIndex = (lightboxIndex + direction + total) % total;
  updateLightboxPhoto();
}

function setSlideshowPlaying(playing) {
  window.clearInterval(slideshowTimer);
  slideshowTimer = undefined;
  if (playing && lightbox.open && !lightboxPlayback.disabled) {
    slideshowTimer = window.setInterval(() => showLightboxPhoto(1), 4000);
  }
  lightboxPlayback.textContent = slideshowTimer ? 'Pause slideshow' : 'Play slideshow';
  lightboxDetails.setAttribute('aria-live', slideshowTimer ? 'off' : 'polite');
}

function browseLightbox(direction) {
  setSlideshowPlaying(false);
  showLightboxPhoto(direction);
}

lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
lightboxPrevious.addEventListener('click', () => browseLightbox(-1));
lightboxNext.addEventListener('click', () => browseLightbox(1));
lightboxPlayback.addEventListener('click', () => setSlideshowPlaying(!slideshowTimer));
lightbox.addEventListener('click', event => {
  if (event.target === lightbox) lightbox.close();
});
lightbox.addEventListener('close', () => setSlideshowPlaying(false));
lightbox.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  browseLightbox(event.key === 'ArrowLeft' ? -1 : 1);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && slideshowTimer) setSlideshowPlaying(false);
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

function openModal() {
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  document.getElementById('close-modal').focus();
}
function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}
document.getElementById('open-surprise').addEventListener('click', () => {
  openModal();
  launchConfetti(65);
});
document.getElementById('close-modal').addEventListener('click', closeModal);
document.getElementById('modal-done').addEventListener('click', closeModal);
modal.addEventListener('click', event => {
  if (event.target.hasAttribute('data-close-modal')) closeModal();
});

// The birthday-cake moment: Babu blows out the candles and gets a wish.
const cakeCard = document.querySelector('.cake-card');
const blowCandlesButton = document.getElementById('blow-candles');
const cakeMessage = document.getElementById('cake-message');
if (cakeCard && blowCandlesButton && cakeMessage) {
  blowCandlesButton.addEventListener('click', () => {
    cakeCard.classList.add('candles-out');
    cakeMessage.hidden = false;
    blowCandlesButton.disabled = true;
    blowCandlesButton.innerHTML = 'Wish sent, Babu <span>💙</span>';
    launchConfetti(95);
    showToast('One big birthday wish is on its way to you, Babu! ✨');
  });
}

document.getElementById('celebrate-button').addEventListener('click', () => {
  launchConfetti(110);
  showToast('A whole lot of birthday love for you, Surya Babu! 💙');
});

function launchConfetti(amount) {
  const colors = ['#35aaff', '#8bd4ff', '#1679d5', '#d9f1ff', '#ffffff'];
  for (let i = 0; i < amount; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti';
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.borderRadius = Math.random() > .5 ? '50%' : '2px';
    piece.style.setProperty('--duration', `${2.3 + Math.random() * 2.4}s`);
    piece.style.setProperty('--drift', `${-100 + Math.random() * 200}px`);
    piece.style.animationDelay = `${Math.random() * .55}s`;
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 5500);
  }
}

// Little notes open one at a time so the page stays calm and uncluttered.
document.querySelectorAll('.note-toggle').forEach(button => {
  button.addEventListener('click', () => {
    const card = button.closest('.note-card');
    const isOpen = card.classList.toggle('expanded');
    button.setAttribute('aria-expanded', String(isOpen));
    button.innerHTML = isOpen ? 'Close note <span>−</span>' : 'Open note <span>＋</span>';
  });
});

const birthdayWishes = [
  'May this year bring you peaceful days, brave beginnings and beautiful surprises. 💙',
  'May every effort you make take you closer to the life you dream of. Keep shining, Babu. ✨',
  'May you always find reasons to smile, people who value you and courage for every new step. 💫',
  'Here is to good health, genuine happiness, big wins and memories worth keeping. 💙',
  'May the next chapter of your life be your happiest and most exciting one yet. 🎉'
];

document.getElementById('wish-button').addEventListener('click', () => {
  const result = document.getElementById('wish-result');
  const wish = birthdayWishes[Math.floor(Math.random() * birthdayWishes.length)];
  result.textContent = wish;
  result.classList.remove('wish-pop');
  void result.offsetWidth;
  result.classList.add('wish-pop');
  launchConfetti(35);
});


// A playful mini quiz. The answers are intentionally just for laughs.
const quizItems = [
  { q: 'Question 1: Who is more likely to start laughing at the wrong time?', options: ['Me 😇','Babu 😎','Both of us 😂'], answer: 2, feedback: 'Correct answer: BOTH. Seriousness has left the chat. 😂' },
  { q: 'Question 2: Who deserves the biggest birthday treat today?', options: ['Me, obviously 😌','Babu, today only 🎂','Both of us 🍰'], answer: 1, feedback: 'Obviously Babu. It is his birthday — let him enjoy the VIP treatment! 👑' },
  { q: 'Question 3: What is the best kind of memory?', options: ['Perfect photos 📸','Random silly moments 🤪','Every moment together 💙'], answer: 2, feedback: 'Exactly! The best memories are the ones that make us smile later. 💙' }
];
let quizIndex = 0;
const quizQuestion = document.getElementById('quiz-question');
const quizOptions = document.getElementById('quiz-options');
const quizFeedback = document.getElementById('quiz-feedback');
const quizNext = document.getElementById('quiz-next');
function renderQuiz() {
  const item = quizItems[quizIndex];
  quizQuestion.textContent = item.q;
  quizOptions.innerHTML = '';
  item.options.forEach((option, index) => {
    const button = document.createElement('button');
    button.className = 'quiz-option'; button.type = 'button'; button.textContent = option;
    button.addEventListener('click', () => {
      quizOptions.querySelectorAll('button').forEach((b, i) => { b.disabled = true; if (i === item.answer) b.textContent += ' ✓'; });
      quizFeedback.textContent = item.feedback;
      quizNext.hidden = false;
      launchConfetti(18);
    });
    quizOptions.appendChild(button);
  });
  quizFeedback.textContent = 'Choose wisely, birthday boy… 👀';
  quizNext.hidden = true;
}
quizNext.addEventListener('click', () => {
  quizIndex = (quizIndex + 1) % quizItems.length;
  renderQuiz();
  if (quizIndex === 0) quizNext.textContent = 'Play again →';
});
renderQuiz();

const roasts = [
  'Babu’s confidence: 100%. Battery percentage: depends on snacks. 🔋😂',
  'Breaking news: Babu has officially become one year more legendary… and still cannot escape bestie teasing. 📰',
  'Warning: Birthday boy is currently accepting compliments, cake and absolutely no responsibilities. 🎂',
  'Babu.exe has stopped working. Reason: too much birthday excitement. 🤖',
  'Handsome? Confirmed. Dramatic? Also confirmed. Bestie-approved? Always. 😎'
];
const toasts = [
  'Main character energy. Keep shining, Surya Babu! 💙✨',
  'A genuine heart, a bright future and a whole lot of greatness ahead. 👑',
  'Certified legend. Premium human. One-of-one Babu. 💙',
  'May your dreams get bigger, your worries get smaller and your smiles get louder. 🎉',
  'The world is lucky to have your kind of energy. Never stop being you. 🌟'
];
function showFunLine(lines) {
  const target = document.getElementById('roast-result');
  target.textContent = lines[Math.floor(Math.random() * lines.length)];
  target.classList.remove('wish-pop'); void target.offsetWidth; target.classList.add('wish-pop');
}
document.getElementById('roast-button').addEventListener('click', () => showFunLine(roasts));
document.getElementById('toast-button').addEventListener('click', () => { showFunLine(toasts); launchConfetti(24); });


// Continuous photo rain: tiny versions of the 11 uploaded memories drift down
// behind the website while the page is open. It pauses when the tab is hidden.
(() => {
  const rainLayer = document.getElementById('photo-rain-layer');
  if (!rainLayer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const memoryPhotos = [
    'photos/memory-01-campus-selfie.webp',
    'photos/memory-02-evening-selfie.webp',
    'photos/memory-03-framed-photo.webp',
    'photos/memory-04-funny-moment.webp',
    'photos/memory-05-yellow-day.webp',
    'photos/memory-06-filter-fun.jpeg',
    'photos/memory-07-blue-shirt-memory.jpeg',
    'photos/memory-08-surya-portrait.jpeg',
    'photos/memory-09-outdoor-portrait.jpeg',
    'photos/memory-10-heart-filter-selfie.webp',
    'photos/memory-11-video-call-memory.webp'
  ];

  let rainTimer = null;
  let previousPhoto = -1;
  const maxRainPhotos = 13;

  function choosePhoto() {
    if (memoryPhotos.length < 2) return memoryPhotos[0];
    let next = Math.floor(Math.random() * memoryPhotos.length);
    while (next === previousPhoto) next = Math.floor(Math.random() * memoryPhotos.length);
    previousPhoto = next;
    return memoryPhotos[next];
  }

  function dropPhoto(alreadyFalling = false) {
    if (document.hidden || rainLayer.childElementCount >= maxRainPhotos) return;

    const frame = document.createElement('div');
    frame.className = 'photo-rain-item';
    const image = document.createElement('img');
    image.src = choosePhoto();
    image.alt = '';
    image.draggable = false;
    frame.appendChild(image);

    const duration = 10 + Math.random() * 5;
    const smallScreen = window.matchMedia('(max-width: 600px)').matches;
    const width = (smallScreen ? 48 : 62) + Math.random() * (smallScreen ? 24 : 42);
    const height = width * (1.18 + Math.random() * .18);
    frame.style.left = `${Math.random() * 94}%`;
    frame.style.setProperty('--rain-width', `${width.toFixed(0)}px`);
    frame.style.setProperty('--rain-height', `${height.toFixed(0)}px`);
    frame.style.setProperty('--rain-duration', `${duration.toFixed(2)}s`);
    frame.style.setProperty('--rain-drift', `${(Math.random() * 180 - 90).toFixed(0)}px`);
    frame.style.setProperty('--rain-start-rotation', `${(Math.random() * 30 - 15).toFixed(1)}deg`);
    frame.style.setProperty('--rain-end-rotation', `${(Math.random() * 90 - 45).toFixed(1)}deg`);
    frame.style.setProperty('--rain-opacity', `${(.38 + Math.random() * .25).toFixed(2)}`);

    if (alreadyFalling) frame.style.animationDelay = `${(-Math.random() * duration).toFixed(2)}s`;
    frame.addEventListener('animationend', () => frame.remove(), { once: true });
    rainLayer.appendChild(frame);
  }

  function startRain() {
    if (rainTimer || document.hidden) return;
    // Seed a few photos at different points in their fall so the effect is visible immediately.
    for (let i = 0; i < 6; i++) dropPhoto(true);
    rainTimer = window.setInterval(() => dropPhoto(false), 850);
  }

  function stopRain() {
    if (rainTimer) window.clearInterval(rainTimer);
    rainTimer = null;
    rainLayer.replaceChildren();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopRain();
    else startRain();
  });
  window.addEventListener('pagehide', stopRain);
  window.addEventListener('pageshow', startRain);
  startRain();
})();
