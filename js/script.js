const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  menuButton.setAttribute('aria-label', open ? 'Abrir menu' : 'Fechar menu');
  nav.classList.toggle('is-open', !open);
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Abrir menu');
}));

const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox?.querySelector('img');
document.querySelectorAll('.gallery-item').forEach(item => item.addEventListener('click', () => {
  if (!lightbox || !lightboxImage) return;
  lightboxImage.src = item.dataset.full;
  lightboxImage.alt = item.querySelector('img')?.alt || '';
  lightbox.showModal();
}));
lightbox?.querySelector('.lightbox-close')?.addEventListener('click', () => lightbox.close());
lightbox?.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });

const gate = document.querySelector('#presentation-gate');
const startButton = document.querySelector('#start-presentation');
const presentationError = document.querySelector('#presentation-error');
const storyButton = document.querySelector('#story-button');
const video = document.querySelector('#presentation-video');
const music = document.querySelector('#presentation-music');
const stage = document.querySelector('#presentation-stage');
const status = document.querySelector('#stage-status');
const effects = document.querySelector('#diva-effects');
let presentationStarted = false;
let videoFinished = false;

function makeDivaEffects() {
  const isMobile = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const fragment = document.createDocumentFragment();
  const symbols = ['✨', '🌟', '💖', '🌈', '💫', '✦', '👑', '🎇', '✧', '💜'];
  const particleCount = isMobile ? 32 : 110;
  const confettiCount = isMobile ? 14 : 56;
  const flashCount = isMobile ? 4 : 16;

  for (let i = 0; i < particleCount; i += 1) {
    const particle = document.createElement('span');
    particle.className = 'effect-particle';
    particle.textContent = symbols[i % symbols.length];
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.setProperty('--delay', `${Math.random() * (isMobile ? 1.2 : 2.8)}s`);
    particle.style.setProperty('--duration', `${isMobile ? 2.2 + Math.random() * 1.5 : 3 + Math.random() * 4}s`);
    particle.style.setProperty('--drift', `${Math.round(Math.random() * (isMobile ? 130 : 260) - (isMobile ? 65 : 130))}px`);
    particle.style.setProperty('--spin', `${Math.round(Math.random() * 720 - 360)}deg`);
    particle.style.fontSize = `${isMobile ? 18 + Math.random() * 22 : 20 + Math.random() * 36}px`;
    fragment.append(particle);
  }
  const colors = ['#ec168f', '#ffd66b', '#8c49db', '#53ddff', '#fff'];
  for (let i = 0; i < confettiCount; i += 1) {
    const confetti = document.createElement('span');
    confetti.className = 'effect-confetti';
    confetti.style.left = `${Math.random() * 100}%`;
    confetti.style.setProperty('--confetti-color', colors[i % colors.length]);
    confetti.style.setProperty('--delay', `${Math.random() * (isMobile ? 1.2 : 2.6)}s`);
    confetti.style.setProperty('--duration', `${2.5 + Math.random() * (isMobile ? 1.5 : 3.4)}s`);
    confetti.style.setProperty('--drift', `${Math.round(Math.random() * (isMobile ? 120 : 220) - (isMobile ? 60 : 110))}px`);
    confetti.style.setProperty('--spin', `${Math.round(Math.random() * 720 - 360)}deg`);
    fragment.append(confetti);
  }
  for (let i = 0; i < flashCount; i += 1) {
    const flash = document.createElement('span');
    flash.className = 'effect-flash';
    flash.style.left = `${5 + Math.random() * 90}%`;
    flash.style.top = `${8 + Math.random() * 82}%`;
    flash.style.setProperty('--delay', `${Math.random() * (isMobile ? 1.2 : 2.8)}s`);
    fragment.append(flash);
  }
  effects.replaceChildren(fragment);
  return isMobile;
}
function celebrateVideoEnd() {
  if (videoFinished) return;
  videoFinished = true;
  const isMobile = makeDivaEffects();
  effects.classList.add('show-effects');
  storyButton.hidden = false;
  storyButton.focus({ preventScroll: true });
  window.setTimeout(() => {
    effects.classList.remove('show-effects');
    effects.replaceChildren();
  }, isMobile ? 4300 : 7600);
}

function openFestival() {
  if (!videoFinished) return;
  video.pause();
  gate.hidden = true;
  effects.classList.remove('show-effects');
  effects.replaceChildren();
  document.body.classList.remove('presentation-locked');
  document.body.classList.add('presentation-done');
  document.querySelector('#inicio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showPresentationError() {
  if (!presentationStarted) return;
  const errorCode = video.error?.code;
  const messages = {
    2: 'A conexão foi interrompida durante o carregamento. Toque em tentar novamente para reabrir o vídeo.',
    3: 'Este aparelho teve dificuldade para decodificar o vídeo. Toque em tentar novamente para recarregar.',
    4: 'O navegador não conseguiu abrir este formato de vídeo. Tente novamente ou abra o site em outro navegador.'
  };
  presentationError.textContent = messages[errorCode] || 'Não foi possível abrir o vídeo. Toque em tentar novamente para recarregá-lo.';
  presentationError.hidden = false;
  stage.hidden = true;
  presentationStarted = false;
  video.pause();
  music.pause();
  music.currentTime = 0;
  startButton.disabled = false;
  startButton.innerHTML = 'Tentar novamente <span>↻</span>';
}

startButton?.addEventListener('click', async () => {
  if (presentationStarted) return;
  presentationStarted = true;
  startButton.disabled = true;
  stage.hidden = false;
  presentationError.hidden = true;
  status.textContent = '';
  video.volume = 0.3;
  music.volume = 0.5;

  // Garante que a janela do player esteja visível antes de iniciar no celular.
  void stage.offsetHeight;
  video.pause();

  video.load();
  const videoStart = video.play();
  const musicStart = music.play();
  const [videoResult, musicResult] = await Promise.allSettled([videoStart, musicStart]);
  if (videoResult.status === 'rejected') {
    showPresentationError();
    return;
  }
  if (musicResult.status === 'rejected') {
    status.textContent = 'A apresentação começou, mas a música não foi reproduzida.';
  }
});
video?.addEventListener('waiting', () => { if (presentationStarted) status.textContent = 'Preparando a entrada…'; });
video?.addEventListener('playing', () => { status.textContent = ''; });
video?.addEventListener('ended', celebrateVideoEnd);
storyButton?.addEventListener('click', openFestival);
video?.addEventListener('error', showPresentationError);



// O desfile fica em loop apenas enquanto a primeira seção está visível.
const runwayVideo = document.querySelector('#hero-runway-video');
let runwayIsInView = false;
if (runwayVideo) {
  runwayVideo.muted = true;
  runwayVideo.volume = 0;
  runwayVideo.loop = true;
  runwayVideo.playsInline = true;

  const syncRunwayPlayback = () => {
    if (runwayIsInView && !document.hidden) {
      runwayVideo.play().catch(() => {});
    } else {
      runwayVideo.pause();
    }
  };

  if ('IntersectionObserver' in window) {
    const runwayObserver = new IntersectionObserver(entries => {
      runwayIsInView = entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.25);
      syncRunwayPlayback();
    }, { threshold: [0, 0.25, 0.5] });
    runwayObserver.observe(runwayVideo);
  } else {
    runwayIsInView = true;
    syncRunwayPlayback();
  }
  document.addEventListener('visibilitychange', syncRunwayPlayback);
}

const voiceAudio = document.querySelector('#ulyssia-voice');
const voicePlayButton = document.querySelector('#voice-play');
const voicePlayIcon = document.querySelector('#voice-play-icon');
const voiceSeek = document.querySelector('#voice-seek');
const voiceCurrent = document.querySelector('#voice-current');
const voiceDuration = document.querySelector('#voice-duration');
const voiceMessage = document.querySelector('.voice-message');

function formatVoiceTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

function updateVoiceTimeline() {
  if (!voiceAudio || !voiceSeek) return;
  const duration = voiceAudio.duration;
  const progress = Number.isFinite(duration) && duration > 0 ? voiceAudio.currentTime / duration : 0;
  voiceSeek.value = String(Math.round(progress * Number(voiceSeek.max)));
  voiceSeek.style.setProperty('--voice-progress', `${progress * 100}%`);
  if (voiceCurrent) voiceCurrent.textContent = formatVoiceTime(voiceAudio.currentTime);
}

if (voiceAudio && voicePlayButton && voiceSeek) {
  voiceAudio.addEventListener('loadedmetadata', () => {
    voiceSeek.disabled = false;
    if (voiceDuration) voiceDuration.textContent = formatVoiceTime(voiceAudio.duration);
    updateVoiceTimeline();
  });
  voiceAudio.addEventListener('durationchange', () => {
    if (voiceDuration) voiceDuration.textContent = formatVoiceTime(voiceAudio.duration);
    voiceSeek.disabled = !Number.isFinite(voiceAudio.duration);
  });
  voiceAudio.addEventListener('timeupdate', updateVoiceTimeline);
  voiceAudio.addEventListener('seeked', updateVoiceTimeline);
  voiceAudio.addEventListener('play', () => {
    voiceMessage?.classList.add('is-playing');
    voicePlayIcon.textContent = 'Ⅱ';
    voicePlayButton.setAttribute('aria-label', 'Pausar áudio');
  });
  voiceAudio.addEventListener('pause', () => {
    voiceMessage?.classList.remove('is-playing');
    voicePlayIcon.textContent = '▶';
    voicePlayButton.setAttribute('aria-label', 'Reproduzir áudio');
  });
  voiceAudio.addEventListener('ended', () => {
    voiceAudio.currentTime = 0;
    updateVoiceTimeline();
  });
  voicePlayButton.addEventListener('click', async () => {
    if (voiceAudio.paused) {
      if (voiceAudio.ended) voiceAudio.currentTime = 0;
      try {
        await voiceAudio.play();
      } catch {
        voicePlayButton.setAttribute('aria-label', 'Não foi possível reproduzir. Tente novamente');
      }
    } else {
      voiceAudio.pause();
    }
  });
  voiceSeek.addEventListener('input', () => {
    if (!Number.isFinite(voiceAudio.duration) || voiceAudio.duration <= 0) return;
    voiceAudio.currentTime = (Number(voiceSeek.value) / Number(voiceSeek.max)) * voiceAudio.duration;
    updateVoiceTimeline();
  });
}







const juryPoster = document.querySelector('#jury-poster');
const juryDialog = document.querySelector('#jury-player');
const juryVideo = document.querySelector('#jury-video');
const juryClose = document.querySelector('#jury-player-close');
const juryStatus = document.querySelector('#jury-player-status');

juryPoster?.addEventListener('click', async () => {
  if (!juryDialog || !juryVideo) return;
  juryStatus.hidden = true;
  juryDialog.showModal();
  void juryVideo.offsetHeight;
  try {
    await juryVideo.play();
  } catch {
    juryStatus.textContent = 'Toque no botão de reprodução do vídeo para começar.';
    juryStatus.hidden = false;
  }
});

juryClose?.addEventListener('click', () => juryDialog?.close());
juryDialog?.addEventListener('click', event => {
  if (event.target === juryDialog) juryDialog.close();
});
juryDialog?.addEventListener('close', () => {
  juryVideo?.pause();
  if (juryVideo && juryVideo.readyState > 0) juryVideo.currentTime = 0;
});
juryVideo?.addEventListener('error', () => {
  juryStatus.textContent = 'Não foi possível carregar o vídeo da jurada. Tente novamente em instantes.';
  juryStatus.hidden = false;
});
