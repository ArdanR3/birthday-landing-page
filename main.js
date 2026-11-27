import './style.css'
import confetti from 'canvas-confetti'
import { initializeApp } from 'firebase/app'
import { getFirestore, collection, addDoc, serverTimestamp, onSnapshot, query, orderBy } from 'firebase/firestore'

// ==========================================
// Template Customization Config
// ==========================================
const SITE_CONFIG = {
  defaultRecipient: 'Bestie',
  defaultSender: 'Your Friend',
  // Set a future ISO date to enable the countdown gatekeeper, or leave in the past to unlock immediately
  unlockDate: '2026-01-01T00:00:00',
  friendshipStartDate: '2024-01-01T00:00:00',
  adminPasscode: import.meta.env.VITE_ADMIN_PASSWORD || 'birthday123',
  lrcUrl: '/lyrics.sample.lrc',
};

// Optional Firebase Configuration via environment variables (.env)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
let db = null;
if (isFirebaseConfigured) {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
}

document.addEventListener('DOMContentLoaded', () => {
  // 0. Gatekeeper Logic
  const gatekeeper = document.getElementById('gatekeeper-screen');
  const loadingMusic = document.getElementById('loading-music');
  const tapToEnter = document.getElementById('tap-to-enter');
  const btnEnterWaiting = document.getElementById('btn-enter-waiting');
  const waitingContent = document.getElementById('waiting-room-content');

  if (gatekeeper) {
    const targetDate = new Date(SITE_CONFIG.unlockDate);

    if (btnEnterWaiting) {
      btnEnterWaiting.addEventListener('click', () => {
        if (tapToEnter) tapToEnter.classList.add('hidden');
        if (waitingContent) waitingContent.classList.remove('hidden');
        if (loadingMusic) {
          loadingMusic.volume = 0.6;
          loadingMusic.play().catch(() => {});
        }
      });
    }

    const unlockSite = () => {
      gatekeeper.classList.add('unlocked');
      document.body.style.overflow = 'auto';
      if (loadingMusic) {
        loadingMusic.pause();
        loadingMusic.currentTime = 0;
      }
    };

    if (sessionStorage.getItem('bday_unlocked') === 'true' || new Date() >= targetDate) {
      unlockSite();
    } else {
      const updateCountdown = () => {
        const now = new Date();
        const diff = targetDate - now;

        if (diff <= 0) {
          unlockSite();
          clearInterval(cdInterval);
          return;
        }

        document.getElementById('cd-days').textContent = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, '0');
        document.getElementById('cd-hours').textContent = String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, '0');
        document.getElementById('cd-mins').textContent = String(Math.floor((diff / 1000 / 60) % 60)).padStart(2, '0');
        document.getElementById('cd-secs').textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
      };

      const cdInterval = setInterval(updateCountdown, 1000);
      updateCountdown();

      const toggleLoginBtn = document.getElementById('toggle-login');
      const adminForm = document.getElementById('admin-form');
      const adminPass = document.getElementById('admin-pass');
      const adminSubmit = document.getElementById('admin-submit');

      toggleLoginBtn.addEventListener('click', () => adminForm.classList.toggle('hidden'));

      adminSubmit.addEventListener('click', () => {
        if (adminPass.value === SITE_CONFIG.adminPasscode) {
          sessionStorage.setItem('bday_unlocked', 'true');
          unlockSite();
        } else {
          alert('Incorrect passcode!');
        }
      });
    }
  }

  // 1. URL Params for Recipient Name (?name=Alex or ?nama=Alex)
  const urlParams = new URLSearchParams(window.location.search);
  const nameParam = urlParams.get('name') || urlParams.get('nama');
  const recipientName = nameParam ? nameParam.trim() : SITE_CONFIG.defaultRecipient;

  const heroNameEl = document.getElementById('hero-name');
  const letterRecipientEl = document.getElementById('letter-recipient');
  const letterSenderEl = document.getElementById('letter-sender');
  const footerNameEl = document.getElementById('footer-name');

  if (heroNameEl) heroNameEl.textContent = recipientName;
  if (letterRecipientEl) letterRecipientEl.textContent = recipientName;
  if (letterSenderEl) letterSenderEl.textContent = SITE_CONFIG.defaultSender;
  if (footerNameEl) footerNameEl.textContent = recipientName;

  // --- Audio & Envelope ---
  const bgMusic = document.getElementById('bg-music');
  let isPlaying = false;
  const playBtn = document.getElementById('play-btn');

  // 1.5 Loading Screen & Envelope
  const loadingScreen = document.getElementById('loading-screen');
  const envelope = document.querySelector('.envelope-container');

  if (envelope && loadingScreen) {
    envelope.addEventListener('click', () => {
      envelope.classList.add('opening');

      if (bgMusic && bgMusic.paused) {
        bgMusic.play().then(() => {
          isPlaying = true;
          playBtn.innerHTML = '<div class="audio-bars"><div class="bar"></div><div class="bar"></div><div class="bar"></div></div>';
        }).catch(() => {});
      }

      setTimeout(() => {
        loadingScreen.classList.add('hidden');
      }, 1000);
    });
  }

  // 1.6 Vanilla Tilt for Polaroids & Flip Logic
  const polaroids = document.querySelectorAll('.polaroid');
  if (typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(polaroids, {
      max: 15,
      speed: 400,
      glare: true,
      'max-glare': 0.2
    });
  }

  polaroids.forEach(p => {
    p.addEventListener('click', () => {
      p.classList.toggle('flipped');
    });
  });

  // 1.7 Fun Fact / Roast Generator
  const roastBtn = document.getElementById('roast-btn');
  const roastModal = document.getElementById('roast-modal');

  if (roastBtn && roastModal) {
    const closeRoastBtn = roastModal.querySelector('.close-modal');
    const nextRoastBtn = document.getElementById('next-roast-btn');
    const roastText = document.getElementById('roast-text');

    const funFacts = [
      'Always claims "5 more minutes" and actually means 45 minutes ⏰',
      'Has at least 37 open browser tabs right now 📱',
      'Orders iced coffee even when it is pouring rain outside ☕',
      '10/10 certified main character energy today ✨'
    ];

    function showRandomFact() {
      const random = funFacts[Math.floor(Math.random() * funFacts.length)];
      roastText.textContent = random;
    }

    roastBtn.addEventListener('click', () => {
      showRandomFact();
      roastModal.classList.remove('hidden');
    });
    closeRoastBtn.addEventListener('click', () => {
      roastModal.classList.add('hidden');
    });
    nextRoastBtn.addEventListener('click', showRandomFact);
    roastModal.addEventListener('click', (e) => {
      if (e.target === roastModal) roastModal.classList.add('hidden');
    });
  }

  // 1.8 Heart Cursor Trail (Desktop only)
  if (window.matchMedia('(pointer: fine)').matches) {
    const trailEmojis = ['💕', '💖', '✨', '💗', '🌸', '⭐', '💫'];
    let lastTrail = 0;
    document.addEventListener('mousemove', (e) => {
      const now = Date.now();
      if (now - lastTrail < 60) return;
      lastTrail = now;

      const el = document.createElement('div');
      el.className = 'heart-trail';
      el.textContent = trailEmojis[Math.floor(Math.random() * trailEmojis.length)];
      el.style.left = e.clientX + 'px';
      el.style.top = e.clientY + 'px';
      el.style.setProperty('--dx', (Math.random() * 40 - 20) + 'px');
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 900);
    });
  }

  // 1.9 Shooting Stars on Hero Canvas
  const shootCanvas = document.getElementById('shooting-stars-canvas');
  if (shootCanvas) {
    const sCtx = shootCanvas.getContext('2d');
    let stars = [];

    const resizeShoot = () => {
      shootCanvas.width = window.innerWidth;
      shootCanvas.height = window.innerHeight;
    };
    resizeShoot();
    window.addEventListener('resize', resizeShoot);

    const spawnStar = () => {
      stars.push({
        x: Math.random() * shootCanvas.width,
        y: Math.random() * shootCanvas.height * 0.5,
        len: Math.random() * 80 + 40,
        speed: Math.random() * 4 + 2,
        angle: Math.PI / 4,
        alpha: 1,
        color: ['#ff7895', '#ffd76f', '#d7bde2', '#ffffff'][Math.floor(Math.random() * 4)]
      });
    };

    const drawShootStars = () => {
      sCtx.clearRect(0, 0, shootCanvas.width, shootCanvas.height);
      stars.forEach((s) => {
        sCtx.save();
        sCtx.globalAlpha = s.alpha;
        sCtx.strokeStyle = s.color;
        sCtx.lineWidth = 2;
        sCtx.shadowColor = s.color;
        sCtx.shadowBlur = 6;
        sCtx.beginPath();
        sCtx.moveTo(s.x, s.y);
        sCtx.lineTo(s.x - Math.cos(s.angle) * s.len, s.y - Math.sin(s.angle) * s.len);
        sCtx.stroke();
        sCtx.restore();
        s.x += Math.cos(s.angle) * s.speed;
        s.y += Math.sin(s.angle) * s.speed;
        s.alpha -= 0.02;
      });
      stars = stars.filter(s => s.alpha > 0);
      requestAnimationFrame(drawShootStars);
    };
    drawShootStars();
    setInterval(spawnStar, 1200);
  }

  // 1.95 Hero Parallax Effect
  const heroSection = document.getElementById('hero-section');
  const heroContent = document.querySelector('.hero-content');
  const heroEmoji = document.getElementById('emoji-container');
  if (heroSection && heroContent) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      if (scrollY <= window.innerHeight) {
        heroContent.style.transform = `translateY(${scrollY * 0.35}px)`;
        heroContent.style.opacity = 1 - (scrollY / (window.innerHeight * 0.7));
        if (heroEmoji) {
          heroEmoji.style.transform = `translateY(${scrollY * 0.15}px)`;
        }
      }
    });
  }

  // 1.9 Confetti on click anywhere
  document.addEventListener('click', (e) => {
    if (
      e.target.closest('button') ||
      e.target.closest('.modal') ||
      e.target.closest('.sticky-note') ||
      e.target.closest('.polaroid') ||
      e.target.closest('.candle-wrapper') ||
      e.target.closest('.envelope-container')
    ) {
      return;
    }

    const x = e.clientX / window.innerWidth;
    const y = e.clientY / window.innerHeight;

    confetti({
      particleCount: 15,
      spread: 40,
      origin: { x, y },
      colors: ['#ff7895', '#ffd76f', '#a3d9ff'],
      disableForReducedMotion: true
    });
  });

  // 1.10 Friend Counter
  const counterEl = document.getElementById('friend-counter');
  if (counterEl) {
    const startDate = new Date(SITE_CONFIG.friendshipStartDate);
    setInterval(() => {
      const now = new Date();
      const diff = Math.max(0, now - startDate);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / 1000 / 60) % 60);
      const secs = Math.floor((diff / 1000) % 60);
      counterEl.innerHTML = `${days}d ${hours}h ${mins}m ${secs}s<br><span style="font-size:1rem; opacity:0.8;">of putting up with u</span>`;
    }, 1000);
  }

  // 1.12 Secret Word Confetti
  const secretWord = document.getElementById('secret-word');
  if (secretWord) {
    secretWord.addEventListener('click', (e) => {
      e.stopPropagation();
      const end = Date.now() + 3 * 1000;
      const colors = ['#ff7895', '#ffd76f', '#a3d9ff', '#dcd0ff', '#a8e6cf'];

      (function frame() {
        confetti({ particleCount: 15, angle: 60, spread: 55, origin: { x: 0 }, colors });
        confetti({ particleCount: 15, angle: 120, spread: 55, origin: { x: 1 }, colors });
        if (Date.now() < end) requestAnimationFrame(frame);
      }());
    });
  }

  // 2. Initial Confetti
  setTimeout(() => {
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, colors: ['#ff7895', '#ffd76f', '#a3d9ff'] });
  }, 500);

  // 3. Falling Emojis in Hero
  const emojis = ['🎈', '✨', '💖', '🎂', '🎉', '🌸'];
  const emojiContainer = document.getElementById('emoji-container');

  function createEmoji() {
    if (!emojiContainer) return;
    const emoji = document.createElement('div');
    emoji.classList.add('emoji');
    emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    emoji.style.left = Math.random() * 100 + 'vw';
    emoji.style.animationDuration = Math.random() * 5 + 5 + 's';
    emojiContainer.appendChild(emoji);
    setTimeout(() => emoji.remove(), 10000);
  }
  setInterval(createEmoji, 500);

  // 4. Audio Control
  const miniPlayBtn = document.getElementById('mini-play-btn');
  const albumArt = document.querySelector('.album-art');

  const toggleMusic = () => {
    if (!bgMusic) return;
    if (isPlaying) {
      bgMusic.pause();
      isPlaying = false;
      if (playBtn) playBtn.innerHTML = '🎵';
      if (miniPlayBtn) miniPlayBtn.textContent = '▶️';
      if (albumArt) albumArt.classList.add('paused');
    } else {
      bgMusic.play().then(() => {
        isPlaying = true;
        if (playBtn) playBtn.innerHTML = '<div class="audio-bars"><div class="bar"></div><div class="bar"></div><div class="bar"></div></div>';
        if (miniPlayBtn) miniPlayBtn.textContent = '⏸️';
        if (albumArt) albumArt.classList.remove('paused');
      }).catch(() => {
        const lyricsDisplay = document.getElementById('lyrics-display');
        if (lyricsDisplay) lyricsDisplay.textContent = 'add public/audio/bg-music.mp3 to play 🎵';
      });
    }
  };

  if (playBtn) playBtn.addEventListener('click', toggleMusic);
  if (miniPlayBtn) miniPlayBtn.addEventListener('click', toggleMusic);

  // 5. Lyrics Sync
  const lyricsDisplay = document.getElementById('lyrics-display');
  let lyricsData = [];

  if (lyricsDisplay && bgMusic) {
    fetch(encodeURI(SITE_CONFIG.lrcUrl))
      .then(res => res.ok ? res.text() : '')
      .then(text => {
        if (!text) return;
        lyricsData = text.split('\n').map(line => {
          const match = line.match(/\[(\d{2}):(\d{2}\.\d{2})\](.*)/);
          if (match) {
            return { time: parseInt(match[1], 10) * 60 + parseFloat(match[2]), text: match[3].trim() };
          }
          return null;
        }).filter(item => item !== null && item.text !== '');
      })
      .catch(() => {});

    bgMusic.addEventListener('timeupdate', () => {
      if (lyricsData.length === 0) return;
      const currentTime = bgMusic.currentTime;
      let activeText = 'now playing ~';
      for (let i = 0; i < lyricsData.length; i++) {
        if (currentTime >= lyricsData[i].time) {
          activeText = lyricsData[i].text;
        } else {
          break;
        }
      }
      if (lyricsDisplay.textContent !== activeText) {
        lyricsDisplay.textContent = activeText || '🎵';
      }
    });
  }

  // 6. Share Button
  const shareBtn = document.getElementById('share-btn');
  if (shareBtn) {
    shareBtn.addEventListener('click', () => {
      const currentUrl = window.location.href;
      const message = `Happy Birthday ${recipientName}! 💕 I made this tiny dossier for u. Check it out: ${currentUrl}`;
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
    });
  }

  // 6.5 Cake Interactions
  let candlesBlown = 0;
  const totalCandles = 3;
  const candleWrappers = document.querySelectorAll('.candle-wrapper');
  const cakeStatus = document.getElementById('cake-status');

  const statusMessages = [
    'three left, take a breath ~ ✨',
    'two more ~',
    'almost there, one last wish ~',
    `yay! happy birthday ${recipientName}! 🎉✨`
  ];

  if (cakeStatus) cakeStatus.textContent = statusMessages[0];

  candleWrappers.forEach((wrapper) => {
    wrapper.addEventListener('click', function () {
      const flame = this.querySelector('.candle-flame');
      if (!flame.classList.contains('blown')) {
        flame.classList.add('blown');
        candlesBlown++;
        if (cakeStatus) cakeStatus.textContent = statusMessages[candlesBlown];

        if (candlesBlown === totalCandles) {
          confetti({
            particleCount: 150,
            spread: 100,
            origin: { y: 0.7 },
            colors: ['#ff7895', '#ffd76f', '#a3d9ff', '#ffffff']
          });
        }
      }
    });
  });

  // 7. Back to Top
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 8. Scroll Reveal & Letter Uncrumple + Typing
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);

        if (entry.target.id === 'letter-section') {
          const letterPaper = document.getElementById('letter-paper');
          if (letterPaper) {
            letterPaper.classList.remove('crumpled');
            setTimeout(() => {
              const letterContent = letterPaper.querySelector('.letter-content');
              if (letterContent) {
                const paragraphs = Array.from(letterContent.children).filter(el => el.tagName === 'P' || el.tagName === 'BR');
                paragraphs.forEach(p => {
                  p.style.opacity = '0';
                  p.style.transform = 'translateY(5px)';
                  p.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                });
                paragraphs.forEach((p, index) => {
                  setTimeout(() => {
                    p.style.opacity = '1';
                    p.style.transform = 'translateY(0)';
                  }, index * 250);
                });
              }
            }, 1500);
          }
        }
      }
    });
  }, { threshold: 0.1 });
  revealEls.forEach(el => revealObserver.observe(el));

  // 9. Music Progress Bar
  const musicSeek = document.getElementById('music-seek');
  const musicCurrent = document.getElementById('music-current');
  const musicTotal = document.getElementById('music-total');

  function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  if (bgMusic && musicSeek) {
    const setDuration = () => {
      if (bgMusic.duration && isFinite(bgMusic.duration)) {
        musicSeek.max = bgMusic.duration;
        musicTotal.textContent = formatTime(bgMusic.duration);
      }
    };
    bgMusic.addEventListener('loadedmetadata', setDuration);
    bgMusic.addEventListener('durationchange', setDuration);
    bgMusic.addEventListener('timeupdate', () => {
      setDuration();
      musicSeek.value = bgMusic.currentTime;
      musicCurrent.textContent = formatTime(bgMusic.currentTime);
    });
    musicSeek.addEventListener('input', () => {
      bgMusic.currentTime = musicSeek.value;
    });
  }

  // 10. Hug Button
  const hugBtn = document.getElementById('hug-btn');
  const hugOverlay = document.getElementById('hug-overlay');
  if (hugBtn && hugOverlay) {
    hugBtn.addEventListener('click', () => {
      hugOverlay.classList.remove('hidden');
      for (let i = 0; i < 12; i++) {
        setTimeout(() => {
          const heart = document.createElement('div');
          heart.classList.add('floating-heart');
          heart.textContent = ['💖', '💕', '💗', '🤍', '✨'][Math.floor(Math.random() * 5)];
          heart.style.left = (20 + Math.random() * 60) + 'vw';
          heart.style.top = (30 + Math.random() * 40) + 'vh';
          document.body.appendChild(heart);
          setTimeout(() => heart.remove(), 1300);
        }, i * 80);
      }
    });
    hugOverlay.addEventListener('click', () => hugOverlay.classList.add('hidden'));
  }

  // 11. Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.querySelector('.lightbox-close');

  const openLightbox = (src) => {
    lightboxImg.src = src;
    lightbox.classList.remove('hidden');
  };

  document.querySelectorAll('.bento-photo img, .bento-photo-sm img').forEach(img => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(img.src);
    });
  });

  document.querySelectorAll('.polaroid .polaroid-img').forEach(img => {
    img.style.cursor = 'pointer';
    img.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      openLightbox(img.src);
    });
  });

  if (lightbox) {
    lightbox.addEventListener('click', () => lightbox.classList.add('hidden'));
    if (lightboxClose) lightboxClose.addEventListener('click', () => lightbox.classList.add('hidden'));
  }

  // 12. Star Canvas
  const starCanvas = document.getElementById('star-canvas');
  if (starCanvas) {
    const ctx = starCanvas.getContext('2d');
    let stars = [];
    const resize = () => { starCanvas.width = window.innerWidth; starCanvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);
    for (let i = 0; i < 60; i++) {
      stars.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 2 + 0.5,
        speed: Math.random() * 0.5 + 0.2,
        opacity: Math.random() * 0.6 + 0.2,
        color: ['#ff7895', '#ffd76f', '#dcd0ff', '#a8e6cf', '#a3d9ff'][Math.floor(Math.random() * 5)]
      });
    }
    const animateStars = () => {
      ctx.clearRect(0, 0, starCanvas.width, starCanvas.height);
      stars.forEach(s => {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = s.opacity;
        ctx.fill();
        s.y += s.speed;
        s.opacity = Math.sin(Date.now() * 0.001 + s.x) * 0.3 + 0.5;
        if (s.y > starCanvas.height) { s.y = -5; s.x = Math.random() * starCanvas.width; }
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(animateStars);
    };
    animateStars();
  }

  // 13. Music Visualizer
  const vizBars = document.querySelectorAll('.viz-bar');
  const updateViz = () => {
    if (isPlaying) {
      vizBars.forEach(bar => bar.classList.add('playing'));
    } else {
      vizBars.forEach(bar => bar.classList.remove('playing'));
    }
  };
  if (bgMusic) {
    bgMusic.addEventListener('play', () => { isPlaying = true; setTimeout(updateViz, 50); });
    bgMusic.addEventListener('pause', () => { isPlaying = false; updateViz(); });
  }

  // 14. Magic Cursor Sparkles
  let lastSparkleTime = 0;
  const createSparkle = (x, y) => {
    const now = Date.now();
    if (now - lastSparkleTime < 50) return;
    lastSparkleTime = now;

    const sparkle = document.createElement('div');
    sparkle.classList.add('magic-sparkle');
    sparkle.textContent = ['✨', '⭐', '🌟', '💫'][Math.floor(Math.random() * 4)];
    sparkle.style.left = x + 'px';
    sparkle.style.top = y + 'px';

    const offsetX = (Math.random() - 0.5) * 20;
    const offsetY = (Math.random() - 0.5) * 20;
    sparkle.style.transform = `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) scale(${0.5 + Math.random() * 0.8})`;

    document.body.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 800);
  };

  document.addEventListener('mousemove', (e) => createSparkle(e.clientX, e.clientY));
  document.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) createSparkle(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  // 15. Gacha Minigame
  const gachaBtn = document.getElementById('gacha-btn');
  const gachaImg = document.getElementById('gacha-img');
  const gachaCaption = document.getElementById('gacha-caption');

  if (gachaBtn && gachaImg && gachaCaption) {
    const gachaItems = [
      { img: '/placeholders/gacha-1.svg', caption: 'road trip vibes 🚗' },
      { img: '/placeholders/gacha-2.svg', caption: 'cozy mood 🥺' },
      { img: '/placeholders/gacha-3.svg', caption: 'goofy moment 🙄' },
      { img: '/placeholders/gacha-4.svg', caption: 'good mood ✨' },
      { img: '/placeholders/gacha-5.svg', caption: 'sparkle mode 💖' },
      { img: '/placeholders/gacha-6.svg', caption: 'sleepy face ☹️' },
      { img: '/placeholders/gacha-7.svg', caption: 'silly face 😝' }
    ];

    let isSpinning = false;

    gachaBtn.addEventListener('click', () => {
      if (isSpinning) return;
      isSpinning = true;
      gachaBtn.disabled = true;
      gachaBtn.textContent = 'SPINNING... 🌪️';
      gachaImg.classList.add('spinning');

      let spinCount = 0;
      const spinInterval = setInterval(() => {
        const randomItem = gachaItems[Math.floor(Math.random() * gachaItems.length)];
        gachaImg.src = randomItem.img;
        gachaCaption.textContent = '...';
        spinCount++;

        if (spinCount > 15) {
          clearInterval(spinInterval);
          const finalItem = gachaItems[Math.floor(Math.random() * gachaItems.length)];
          gachaImg.src = finalItem.img;
          gachaImg.classList.remove('spinning');
          gachaCaption.textContent = finalItem.caption;

          gachaBtn.textContent = 'SPIN AGAIN! 🎲';
          gachaBtn.disabled = false;
          isSpinning = false;

          confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
        }
      }, 100);
    });
  }

  // --- 16. Wish Box (Firebase Firestore with localStorage fallback) ---
  const wishForm = document.getElementById('wish-form');
  const wishInput = document.getElementById('wish-input');
  const wishSubmitBtn = document.getElementById('wish-submit-btn');
  const wishSuccess = document.getElementById('wish-success');
  const wishAgainBtn = document.getElementById('wish-again-btn');
  const wishesListEl = document.getElementById('wishes-list');
  const wishesEmptyEl = document.getElementById('wishes-empty');
  const wishesCountEl = document.getElementById('wishes-count');
  const wishModeLabel = document.getElementById('wishbox-mode-label');

  if (wishModeLabel) {
    wishModeLabel.textContent = isFirebaseConfigured ? 'cloud synced' : 'local demo';
  }

  const LOCAL_STORAGE_KEY = 'birthday_template_wishes';

  const renderWishes = (items) => {
    if (!wishesListEl) return;
    if (wishesCountEl) wishesCountEl.textContent = `${items.length} ${items.length === 1 ? 'wish' : 'wishes'}`;

    if (items.length === 0) {
      wishesListEl.innerHTML = '';
      if (wishesEmptyEl) {
        const empty = wishesEmptyEl.cloneNode(true);
        empty.classList.remove('hidden');
        wishesListEl.appendChild(empty);
      }
      return;
    }

    wishesListEl.innerHTML = '';
    items.forEach((data) => {
      const card = document.createElement('div');
      card.className = 'wish-message-card';
      const timeStr = data.clientTime || '';
      const safeText = (data.message || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      card.innerHTML = `
        <p class="wish-message-text">${safeText}</p>
        <span class="wish-message-meta">${timeStr ? '🕐 ' + timeStr : ''}</span>
      `;
      wishesListEl.appendChild(card);
    });
  };

  if (isFirebaseConfigured && db && wishesListEl) {
    const wishesQuery = query(collection(db, 'wishes'), orderBy('createdAt', 'desc'));
    onSnapshot(wishesQuery, (snapshot) => {
      const items = snapshot.docs.map(doc => doc.data());
      renderWishes(items);
    });
  } else if (wishesListEl) {
    const saved = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
    renderWishes(saved);
  }

  if (wishForm && wishInput) {
    wishForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const message = wishInput.value.trim();
      if (!message) return;

      wishSubmitBtn.disabled = true;
      wishSubmitBtn.innerHTML = '<span class="btn-text">Sending... ✨</span>';

      const clientTime = new Date().toLocaleString();

      try {
        if (isFirebaseConfigured && db) {
          await addDoc(collection(db, 'wishes'), {
            message,
            from: recipientName,
            createdAt: serverTimestamp(),
            clientTime
          });
        } else {
          const saved = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
          saved.unshift({ message, clientTime });
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(saved));
          renderWishes(saved);
        }

        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
        wishForm.classList.add('hidden');
        wishSuccess.classList.remove('hidden');
        wishInput.value = '';
      } catch (err) {
        console.error('Error saving wish:', err);
        alert('Could not save wish, please try again!');
      } finally {
        wishSubmitBtn.disabled = false;
        wishSubmitBtn.innerHTML = '<span class="btn-text">Send Wish 💌</span>';
      }
    });

    if (wishAgainBtn) {
      wishAgainBtn.addEventListener('click', () => {
        wishSuccess.classList.add('hidden');
        wishForm.classList.remove('hidden');
        wishInput.focus();
      });
    }
  }

  // --- WhatsApp Share Button ---
  const waShareBtn = document.getElementById('wa-share-btn');
  if (waShareBtn) {
    const shareText = encodeURIComponent(`✨ Hey ${recipientName}, check out this birthday surprise! 🎂🎉\n${window.location.href}`);
    waShareBtn.href = `https://wa.me/?text=${shareText}`;
  }
});
