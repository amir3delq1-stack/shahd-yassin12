document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================================
  // DOM ELEMENTS
  // ==========================================================================
  const lockScreen = document.getElementById('lock-screen');
  const mainContent = document.getElementById('main-content');
  const padlockSvg = document.getElementById('padlock-svg');
  const passwordInput = document.getElementById('password-input');
  const unlockBtn = document.getElementById('unlock-btn');
  const showPasswordBtn = document.getElementById('show-password-btn');
  const errorMsg = document.getElementById('error-msg');
  
  const bgMusic = document.getElementById('bg-music');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicIcon = document.getElementById('music-icon');
  const musicPlayerWidget = document.querySelector('.music-player-widget');
  const musicTrackSelect = document.getElementById('music-track-select');
  
  const heartsContainer = document.getElementById('hearts-container');
  const loveForm = document.getElementById('love-message-form');
  const senderSelect = document.getElementById('sender-name');
  const msgContent = document.getElementById('message-content');
  const messagesList = document.getElementById('messages-list');
  
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');

  const cursorGlow = document.getElementById('cursor-glow');
  const lockContainer = document.getElementById('lock-container');

  // ==========================================================================
  // AUDIO NODES & WEB AUDIO API SYSTEM
  // ==========================================================================
  let audioCtx = null;
  let bgMusicSource = null;
  let lowpassFilter = null;
  let audioSetupDone = false;

  function initAudioSystem() {
    if (audioSetupDone) return;
    try {
      // Create context
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      
      // Create source node from HTML5 Audio Element
      bgMusicSource = audioCtx.createMediaElementSource(bgMusic);
      
      // Create Low-Pass Filter node
      lowpassFilter = audioCtx.createBiquadFilter();
      lowpassFilter.type = 'lowpass';
      // Muffle the sound initially (deep, dreamy club/outside vibe)
      lowpassFilter.frequency.setValueAtTime(220, audioCtx.currentTime);
      
      // Connect: Source -> Filter -> Destination
      bgMusicSource.connect(lowpassFilter);
      lowpassFilter.connect(audioCtx.destination);
      
      audioSetupDone = true;
    } catch (e) {
      console.warn("Web Audio API low-pass routing not supported:", e);
    }
  }

  // Cinematic sweep to lift the filter muffle
  function sweepFilterOpen() {
    if (!audioSetupDone || !lowpassFilter || !audioCtx) return;
    const now = audioCtx.currentTime;
    // Sweep frequency from 220Hz up to 20,000Hz over 3.2 seconds
    lowpassFilter.frequency.setValueAtTime(220, now);
    lowpassFilter.frequency.exponentialRampToValueAtTime(20000, now + 3.2);
  }

  // Synthesizes a dreamy chime + realistic metallic unlocking click
  function playUnlockingEffects() {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;

    // 1. Realistic Metallic Lock Click
    const noiseOsc = audioCtx.createOscillator();
    const clickGain = audioCtx.createGain();
    noiseOsc.type = 'triangle';
    noiseOsc.frequency.setValueAtTime(120, now);
    noiseOsc.frequency.exponentialRampToValueAtTime(10, now + 0.08);

    clickGain.gain.setValueAtTime(0.3, now);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

    noiseOsc.connect(clickGain);
    clickGain.connect(audioCtx.destination);
    noiseOsc.start(now);
    noiseOsc.stop(now + 0.1);

    // 2. Beautiful Romantic Arpeggio Chime (C-Major 9 arpeggio)
    const chords = [261.63, 329.63, 392.00, 493.88, 523.25, 659.25, 783.99, 987.77, 1046.50, 1318.51]; // C4 to E6
    chords.forEach((freq, index) => {
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      // Warm hybrid wave shape
      osc.type = index % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + index * 0.06);
      
      gainNode.gain.setValueAtTime(0, now + index * 0.06);
      gainNode.gain.linearRampToValueAtTime(0.18, now + index * 0.06 + 0.03);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.06 + 0.95);
      
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc.start(now + index * 0.06);
      osc.stop(now + index * 0.06 + 1.0);
    });
  }

  // Trigger shockwave radial wave expanding from padlock
  function playShockwave() {
    const wave = document.getElementById('lock-shockwave');
    const svgRect = padlockSvg.getBoundingClientRect();
    const x = svgRect.left + svgRect.width / 2;
    const y = svgRect.top + svgRect.height / 2;
    
    wave.style.left = `${x}px`;
    wave.style.top = `${y}px`;
    wave.style.opacity = '1';
    
    wave.animate([
      { transform: 'translate(-50%, -50%) scale(0)', opacity: 1 },
      { transform: 'translate(-50%, -50%) scale(80)', opacity: 0 }
    ], {
      duration: 1600,
      easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)',
      fill: 'forwards'
    });
  }

  // ==========================================================================
  // PARALLAX CURSOR & TILT FOR LOCK SCREEN
  // ==========================================================================
  document.addEventListener('mousemove', (e) => {
    if (cursorGlow) {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    }
  });

  if (lockScreen && lockContainer) {
    lockScreen.addEventListener('mousemove', (e) => {
      const rect = lockScreen.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      const rotateX = -y / rect.height * 20;
      const rotateY = x / rect.width * 20;
      
      lockContainer.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
      lockContainer.style.boxShadow = `${-rotateY * 1.8}px ${rotateX * 1.8 + 30}px 70px rgba(0, 0, 0, 0.7), 0 0 50px rgba(255, 117, 140, 0.08)`;
    });

    lockScreen.addEventListener('mouseleave', () => {
      lockContainer.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0)';
      lockContainer.style.boxShadow = '0 30px 70px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 0 40px rgba(255, 117, 140, 0.03)';
    });
  }

  // Toggle password visibility
  if (showPasswordBtn && passwordInput) {
    showPasswordBtn.addEventListener('click', () => {
      const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
      passwordInput.setAttribute('type', type);
      
      const icon = showPasswordBtn.querySelector('i');
      if (type === 'text') {
        icon.classList.replace('fa-eye', 'fa-eye-slash');
      } else {
        icon.classList.replace('fa-eye-slash', 'fa-eye');
      }
    });
  }

  function showError(msg) {
    if (errorMsg) {
      errorMsg.textContent = msg;
      errorMsg.style.opacity = 1;
    }
  }

  function shakeContainer() {
    if (!lockContainer) return;
    lockContainer.classList.remove('shake');
    void lockContainer.offsetWidth; // Force Reflow
    lockContainer.classList.add('shake');
    setTimeout(() => lockContainer.classList.remove('shake'), 500);
  }

  // ==========================================================================
  // EXPLOSION PARTICLE ENGINE
  // ==========================================================================
  function createHeartBurstExplosion() {
    const particlesContainer = document.getElementById('lock-particles');
    if (!particlesContainer) return;
    
    const rect = padlockSvg.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const count = 160;
    const icons = ['fa-heart', 'fa-heart-pulse', 'fa-star', 'fa-sparkles', 'fa-music'];
    const colors = ['#FFE07D', '#FF758C', '#FF9EAF', '#FFF1C5', '#FF7EB3'];
    
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'burst-particle';
      
      const isGold = Math.random() > 0.45;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const randIcon = icons[Math.floor(Math.random() * icons.length)];
      
      p.innerHTML = `<i class="fa-solid ${randIcon}"></i>`;
      p.style.color = color;
      p.style.position = 'fixed';
      p.style.left = `${centerX}px`;
      p.style.top = `${centerY}px`;
      p.style.pointerEvents = 'none';
      p.style.zIndex = '9998';
      p.style.filter = `drop-shadow(0 0 4px ${color})`;
      particlesContainer.appendChild(p);
      
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 320 + 120;
      const targetX = Math.cos(angle) * speed;
      const targetY = Math.sin(angle) * speed;
      
      p.animate([
        { transform: 'translate(-50%, -50%) scale(0) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${targetX}px), calc(-50% + ${targetY}px)) scale(${Math.random() * 1.6 + 0.8}) rotate(${Math.random() * 360}deg)`, opacity: 0 }
      ], {
        duration: Math.random() * 1200 + 900,
        easing: 'cubic-bezier(0.1, 0.8, 0.25, 1)',
        fill: 'forwards'
      });
      
      setTimeout(() => p.remove(), 2200);
    }
  }

  // ==========================================================================
  // GRAND UNLOCK TRIGGER
  // ==========================================================================
  const tryUnlock = () => {
    const enteredPass = passwordInput.value.trim();
    if (errorMsg) errorMsg.textContent = '';
    
    if (enteredPass === '') {
      showError('الرجاء إدخال كلمة السر أولاً! 🔐');
      shakeContainer();
      return;
    }
    if (enteredPass !== '2004') {
      showError('كلمة السر خاطئة! حاول مجدداً بحب ❤️');
      shakeContainer();
      return;
    }

    // Initialize Web Audio context immediately inside click handler to bypass browser blocks
    initAudioSystem();
    
    // Begin visual unlock sequences
    padlockSvg.classList.add('anim-unlock');
    passwordInput.disabled = true;
    unlockBtn.disabled = true;
    
    // Light ray animation from keyhole
    const keyholeRay = document.getElementById('keyhole-ray');
    if (keyholeRay) {
      keyholeRay.style.opacity = '0.9';
      keyholeRay.style.transform = 'scaleX(1.3)';
    }

    // Sequence timing
    setTimeout(() => {
      playUnlockingEffects();
    }, 850);

    setTimeout(() => {
      playShockwave();
      createHeartBurstExplosion();
    }, 950);

    setTimeout(() => {
      // Fade-in audio and trigger lowpass filter sweep
      bgMusic.volume = 0;
      bgMusic.play().then(() => {
        musicPlayerWidget.classList.add('playing');
        musicIcon.className = 'fa-solid fa-pause';
        sweepFilterOpen();
        
        let targetVolume = 0.55;
        const fader = setInterval(() => {
          if (bgMusic.volume >= targetVolume) clearInterval(fader);
          else bgMusic.volume = Math.min(targetVolume, bgMusic.volume + 0.02);
        }, 80);
      }).catch(err => console.warn("Audio play blocked:", err));
    }, 1000);

    // Final screen reveal transitions
    setTimeout(() => {
      lockScreen.classList.add('unlocked');
      mainContent.classList.add('visible');
      startHeartSpawning();
      checkReveal();
      startAnniversaryCounter();
      initPolaroidTilt();
      initQuotesCarousel();
      initBucketList();
      initPhotoReactions();
    }, 2200);
  };

  if (unlockBtn) unlockBtn.addEventListener('click', tryUnlock);
  if (passwordInput) {
    passwordInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') tryUnlock();
    });
  }

  // ==========================================================================
  // FLOATING HEARTS EMITTER
  // ==========================================================================
  function createHeart() {
    const heart = document.createElement('div');
    heart.classList.add('floating-heart');
    heart.innerHTML = `<i class="fa-solid fa-heart"></i>`;
    heart.style.left = `${Math.random() * 100}vw`;
    heart.style.animationDuration = `${Math.random() * 5 + 6}s`;
    
    const sizes = ['12px', '16px', '20px', '24px'];
    heart.style.fontSize = sizes[Math.floor(Math.random() * sizes.length)];
    
    heartsContainer.appendChild(heart);
    setTimeout(() => heart.remove(), 12000);
  }

  function startHeartSpawning() {
    setInterval(createHeart, 300);
  }

  // ==========================================================================
  // REAL-TIME ANNIVERSARY LOVE COUNTER
  // ==========================================================================
  function startAnniversaryCounter() {
    const anniversaryDate = new Date('2024-05-15T00:00:00');
    
    const updateCounter = () => {
      const now = new Date();
      const diff = now - anniversaryDate;
      
      const years = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
      const days = Math.floor((diff % (1000 * 60 * 60 * 24 * 365.25)) / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      document.getElementById('count-years').textContent = String(years).padStart(2, '0');
      document.getElementById('count-days').textContent = String(days).padStart(2, '0');
      document.getElementById('count-hours').textContent = String(hours).padStart(2, '0');
      document.getElementById('count-minutes').textContent = String(minutes).padStart(2, '0');
      document.getElementById('count-seconds').textContent = String(seconds).padStart(2, '0');
    };
    
    updateCounter();
    setInterval(updateCounter, 1000);
  }

  // ==========================================================================
  // POLAROID 3D TILT EFFECT
  // ==========================================================================
  function initPolaroidTilt() {
    document.querySelectorAll('.timeline-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const tiltX = (rect.height / 2 - (e.clientY - rect.top)) / (rect.height / 2) * 8;
        const tiltY = ((e.clientX - rect.left) - rect.width / 2) / (rect.width / 2) * 8;
        card.style.transform = `rotateY(${tiltY}deg) rotateX(${tiltX}deg) translateY(-10px) scale(1.03)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'rotateY(0deg) rotateX(0deg) translateY(0) scale(1)';
      });
    });
  }

  // ==========================================================================
  // MULTI-TRACK PLAYLIST CONTROLLER
  // ==========================================================================
  if (musicTrackSelect) {
    musicTrackSelect.addEventListener('change', (e) => {
      const isPlaying = !bgMusic.paused;
      bgMusic.src = e.target.value;
      
      // Ensure Web Audio graph connects to the new audio source if needed
      if (isPlaying) {
        bgMusic.play().then(() => {
          if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
        }).catch(err => console.log(err));
      }
    });
  }

  function playMusic() {
    // Resume context if suspended due to browser policy
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    bgMusic.play();
    musicPlayerWidget.classList.add('playing');
    musicIcon.className = 'fa-solid fa-pause';
  }

  function pauseMusic() {
    bgMusic.pause();
    musicPlayerWidget.classList.remove('playing');
    musicIcon.className = 'fa-solid fa-music';
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', () => {
      // Make sure audio context is active
      initAudioSystem();
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
      
      bgMusic.paused ? playMusic() : pauseMusic();
    });
  }

  // ==========================================================================
  // ROMANTIC QUOTES CAROUSEL SYSTEM
  // ==========================================================================
  let currentQuoteIndex = 0;
  let quoteTimer = null;

  function initQuotesCarousel() {
    const quotes = document.querySelectorAll('.quote-card');
    const dots = document.querySelectorAll('#carousel-dots .dot');
    if (quotes.length === 0) return;

    window.setQuote = (index) => {
      quotes.forEach(q => q.classList.remove('active'));
      dots.forEach(d => d.classList.remove('active'));
      
      quotes[index].classList.add('active');
      dots[index].classList.add('active');
      currentQuoteIndex = index;
      
      // Reset timer
      clearInterval(quoteTimer);
      startAutoSlide();
    };

    function startAutoSlide() {
      quoteTimer = setInterval(() => {
        let nextIndex = (currentQuoteIndex + 1) % quotes.length;
        window.setQuote(nextIndex);
      }, 5000);
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        window.setQuote(idx);
      });
    });

    startAutoSlide();
  }

  // ==========================================================================
  // BUCKET LIST SYSTEM
  // ==========================================================================
  function initBucketList() {
    const checkboxes = document.querySelectorAll('.bucket-checkbox');
    const progressFill = document.getElementById('bucket-progress-fill');
    const progressText = document.getElementById('bucket-progress-percent');
    
    if (checkboxes.length === 0) return;

    // Load states from localStorage
    const savedStates = JSON.parse(localStorage.getItem('love_bucket_list') || '{}');
    
    const updateProgress = () => {
      const checkedCount = document.querySelectorAll('.bucket-checkbox:checked').length;
      const percentage = (checkedCount / checkboxes.length) * 100;
      
      if (progressFill) progressFill.style.width = `${percentage}%`;
      if (progressText) progressText.textContent = `${Math.round(percentage)}%`;
    };

    checkboxes.forEach(box => {
      const id = box.getAttribute('data-bucket-id');
      if (savedStates[id] === true) {
        box.checked = true;
      }

      box.addEventListener('change', () => {
        savedStates[id] = box.checked;
        localStorage.setItem('love_bucket_list', JSON.stringify(savedStates));
        updateProgress();
        
        // Spawn small burst of hearts on checking
        if (box.checked) {
          triggerCheckboxHearts(box);
        }
      });
    });

    updateProgress();
  }

  function triggerCheckboxHearts(box) {
    const rect = box.nextElementSibling.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    for (let i = 0; i < 8; i++) {
      const h = document.createElement('i');
      h.className = 'fa-solid fa-heart reaction-heart';
      h.style.left = `${centerX}px`;
      h.style.top = `${centerY}px`;
      h.style.fontSize = `${Math.random() * 8 + 12}px`;
      h.style.setProperty('--target-x', `${(Math.random() - 0.5) * 80}px`);
      h.style.setProperty('--target-rot', `${(Math.random() - 0.5) * 120}deg`);
      
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 1200);
    }
  }

  // ==========================================================================
  // TIMELINE PHOTO REACTIONS
  // ==========================================================================
  function initPhotoReactions() {
    const reactionButtons = document.querySelectorAll('.love-react-btn');
    const savedReactions = JSON.parse(localStorage.getItem('love_photo_reactions') || '{}');

    reactionButtons.forEach(btn => {
      const id = btn.getAttribute('data-photo-id');
      const counterSpan = btn.querySelector('.react-count');
      
      // Load current counts
      if (savedReactions[id]) {
        counterSpan.textContent = savedReactions[id];
        btn.querySelector('i').className = 'fa-solid fa-heart';
      }

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        
        // Increment reaction count
        const currentCount = parseInt(counterSpan.textContent) || 0;
        const newCount = currentCount + 1;
        counterSpan.textContent = newCount;
        
        savedReactions[id] = newCount;
        localStorage.setItem('love_photo_reactions', JSON.stringify(savedReactions));
        
        // Make heart solid
        btn.querySelector('i').className = 'fa-solid fa-heart';
        
        // Emit floating hearts
        const rect = btn.getBoundingClientRect();
        const startX = rect.left + rect.width / 2;
        const startY = rect.top + rect.height / 2;
        
        for (let i = 0; i < 15; i++) {
          const h = document.createElement('i');
          h.className = 'fa-solid fa-heart reaction-heart';
          h.style.left = `${startX}px`;
          h.style.top = `${startY}px`;
          h.style.fontSize = `${Math.random() * 12 + 12}px`;
          h.style.setProperty('--target-x', `${(Math.random() - 0.5) * 160}px`);
          h.style.setProperty('--target-rot', `${(Math.random() - 0.5) * 180}deg`);
          
          document.body.appendChild(h);
          setTimeout(() => h.remove(), 1200);
        }
      });
    });
  }

  // ==========================================================================
  // ROMANTIC SCROLL REVEAL
  // ==========================================================================
  const revealElements = document.querySelectorAll('[data-reveal]');
  const checkReveal = () => {
    revealElements.forEach(element => {
      if (element.getBoundingClientRect().top < window.innerHeight - 120) {
        element.classList.add('reveal-visible');
      }
    });
  };
  window.addEventListener('scroll', checkReveal);
  
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-visible');
      }
    });
  }, { threshold: 0.12 });
  
  revealElements.forEach(el => revealObserver.observe(el));

  // ==========================================================================
  // MESSAGES BOARD & FLYING ENVELOPE
  // ==========================================================================
  let messages = JSON.parse(localStorage.getItem('love_messages') || '[]');
  if (messages.length === 0) {
    messages = [
      { sender: 'أمير', text: 'أنتِ أجمل اختيار اخترته في حياتي كلها، دمتِ لي شريكة لعمرنا القادم كله ❤️', id: 1, date: '15/05/2024, 12:00 م' },
      { sender: 'شهد', text: 'رحلتنا معاً هي أعظم كنز أملكه، أحبك من كل قلبي يا أميري وسندي 💖', id: 2, date: '16/05/2024, 01:30 م' }
    ];
    localStorage.setItem('love_messages', JSON.stringify(messages));
  }
  
  const renderMessages = () => {
    messagesList.innerHTML = '';
    [...messages].reverse().forEach(msg => {
      const card = document.createElement('div');
      card.className = `message-card ${msg.sender === 'شهد' ? 'sender-shahd' : 'sender-amir'}`;
      
      const formattedDate = msg.date ? msg.date : new Date(msg.id).toLocaleDateString('ar-EG', {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
      });
      
      card.innerHTML = `
        <div class="msg-header">
          <span>${msg.sender} <i class="fa-solid fa-heart"></i></span>
          <span class="msg-date">${formattedDate}</span>
        </div>
        <div class="msg-body">${msg.text}</div>
      `;
      
      // Random tilt to sticky note
      const angle = (Math.random() - 0.5) * 4;
      card.style.transform = `rotate(${angle}deg)`;
      
      messagesList.appendChild(card);
    });
  };

  if (loveForm) {
    loveForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const senderVal = senderSelect.value;
      const textVal = msgContent.value.trim();
      
      if (!senderVal || !textVal) return;
      
      const submitBtn = loveForm.querySelector('button[type="submit"]');
      const submitRect = submitBtn.getBoundingClientRect();
      const boardRect = messagesList.getBoundingClientRect();
      
      const startX = submitRect.left + submitRect.width / 2;
      const startY = submitRect.top + submitRect.height / 2;
      
      const destX = boardRect.left + boardRect.width / 2;
      const destY = boardRect.top + 100;
      
      // Flying Envelope animation
      const env = document.createElement('i');
      env.className = 'fa-solid fa-envelope flying-envelope';
      env.style.left = `${startX}px`;
      env.style.top = `${startY}px`;
      
      // Setup dynamic midpoints
      const midX = (destX - startX) * 0.45;
      env.style.setProperty('--mid-x', `${midX}px`);
      env.style.setProperty('--dest-x', `${destX - startX}px`);
      env.style.setProperty('--dest-y', `${destY - startY}px`);
      
      document.body.appendChild(env);
      
      // Disable form during animation
      submitBtn.disabled = true;
      
      setTimeout(() => {
        env.remove();
        submitBtn.disabled = false;
        
        // Add message to array
        const newMsg = {
          sender: senderVal,
          text: textVal,
          id: Date.now(),
          date: new Date().toLocaleDateString('ar-EG', {
            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
          })
        };
        
        messages.push(newMsg);
        localStorage.setItem('love_messages', JSON.stringify(messages));
        renderMessages();
        
        // Reset input fields
        msgContent.value = '';
        
        // Flash board to draw attention
        messagesList.parentElement.animate([
          { boxShadow: '0 0 0 rgba(255, 117, 140, 0)' },
          { boxShadow: '0 0 35px rgba(255, 117, 140, 0.45)' },
          { boxShadow: '0 0 0 rgba(255, 117, 140, 0)' }
        ], { duration: 1000, easing: 'ease' });
        
      }, 1450);
    });
  }

  renderMessages();

  // ==========================================================================
  // LIGHTBOX SYSTEM
  // ==========================================================================
  window.openLightbox = (src, caption) => {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    lightbox.style.display = 'block';
    lightboxImg.src = src;
    lightboxCaption.textContent = caption;
    document.body.style.overflow = 'hidden'; // Lock background scrolling
  };

  window.closeLightbox = () => {
    if (!lightbox) return;
    lightbox.style.display = 'none';
    document.body.style.overflow = ''; // Unlock background scrolling
  };

  // ==========================================================================
  // MAGIC CURSOR TRAIL PARTICLES
  // ==========================================================================
  const cursorSymbols = ['💖', '✨', '💕', '🌟', '💗', '⭐', '♥'];
  let lastTrailTime = 0;
  const TRAIL_THROTTLE = 55; // ms between particle spawns

  document.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastTrailTime < TRAIL_THROTTLE) return;
    lastTrailTime = now;

    const particle = document.createElement('span');
    particle.className = 'cursor-particle';
    particle.textContent = cursorSymbols[Math.floor(Math.random() * cursorSymbols.length)];
    particle.style.left = e.clientX + 'px';
    particle.style.top = e.clientY + 'px';
    const dx = (Math.random() - 0.5) * 50;
    const dy = (Math.random() - 0.5) * 30;
    const rot = (Math.random() - 0.5) * 200;
    particle.style.setProperty('--dx', dx + 'px');
    particle.style.setProperty('--dy', dy + 'px');
    particle.style.setProperty('--rot', rot + 'deg');
    document.body.appendChild(particle);
    setTimeout(() => particle.remove(), 900);
  });

  // ==========================================================================
  // MAGNETIC BUTTON PHYSICS
  // ==========================================================================
  const magneticBtns = document.querySelectorAll('.submit-btn, .album-filter-btn, .zoom-btn');
  const MAGNET_RANGE = 60; // pixels

  magneticBtns.forEach((btn) => {
    btn.classList.add('magnetic-btn');

    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < MAGNET_RANGE) {
        const pull = 1 - dist / MAGNET_RANGE;
        btn.style.transform = `translate(${dx * pull * 0.3}px, ${dy * pull * 0.3}px)`;
      }
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

  // ==========================================================================
  // LOVE ALBUM FILTER SYSTEM
  // ==========================================================================
  const filterBtns = document.querySelectorAll('.album-filter-btn');
  const albumItems = document.querySelectorAll('.album-item');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      // Update active button state
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filterVal = btn.dataset.filter;

      albumItems.forEach((item, idx) => {
        const cat = item.dataset.category;
        if (filterVal === 'all' || cat === filterVal) {
          // Show item with staggered delay
          setTimeout(() => {
            item.classList.remove('hidden');
            item.style.opacity = '0';
            item.style.transform = 'scale(0.85) translateY(15px)';
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                item.style.transition = 'opacity 0.45s ease, transform 0.45s cubic-bezier(0.25,0.8,0.25,1)';
                item.style.opacity = '1';
                item.style.transform = 'scale(1) translateY(0)';
              });
            });
          }, idx * 60);
        } else {
          // Hide item
          item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
          item.style.opacity = '0';
          item.style.transform = 'scale(0.85)';
          setTimeout(() => {
            item.classList.add('hidden');
          }, 300);
        }
      });
    });
  });

  // ==========================================================================
  // SECTION SCROLL REVEAL ENHANCEMENT (Intersection Observer)
  // ==========================================================================
  const revealSections = document.querySelectorAll('.love-album-section, .bucket-list-section, .messages-section');
  
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.08 });

  revealSections.forEach((sec) => {
    sec.style.opacity = '0';
    sec.style.transform = 'translateY(40px)';
    sec.style.transition = 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.25,0.8,0.25,1)';
    sectionObserver.observe(sec);
  });

  // ==========================================================================
  // LOVE GAME SECTION - ALL 4 MINI GAMES
  // ==========================================================================

  // --- Game Tab Navigation ---
  const gameTabBtns = document.querySelectorAll('.game-tab-btn');
  const gamePanels = document.querySelectorAll('.game-panel');

  gameTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const gameId = btn.dataset.game;
      gameTabBtns.forEach(b => b.classList.remove('active'));
      gamePanels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const panel = document.getElementById('game-' + gameId);
      if (panel) {
        panel.classList.add('active');
        // Init wheel canvas when switching to wheel tab
        if (gameId === 'wheel' && !wheelDrawn) {
          drawWheel();
          wheelDrawn = true;
        }
      }
    });
  });

  // --- GAME 1: COMPATIBILITY METER ---
  const compatCalcBtn = document.getElementById('compat-calc-btn');
  const compatResultArea = document.getElementById('compat-result-area');
  const compatPercentage = document.getElementById('compat-percentage');
  const compatMessage = document.getElementById('compat-message');
  const compatStars = document.getElementById('compat-stars');
  const ringFill = document.getElementById('ring-fill');

  const compatMessages = {
    high: [
      '💖 توافق أسطوري! أنتما مخلوقان لبعضكما البعض',
      '🔥 حب من نار! لا شيء يستطيع إطفاء هذا الشغف',
      '✨ قصة حب خيالية تتحقق على أرض الواقع',
      '💫 كأنكما نجمتان تدوران في فلك واحد!',
      '🌹 حب يحسدكم عليه القمر والنجوم'
    ],
    medium: [
      '💕 توافق جميل! كل يوم يزداد حبكما عمقاً',
      '🌸 علاقة مليئة بالحب والاحترام',
      '💝 حبكما كالنهر... يكبر كلما جرى',
      '🦋 فراشات الحب تملأ قلوبكما',
    ],
    low: [
      '💗 كل حب يحتاج لرعاية ليكبر ويزدهر',
      '🌱 بذرة حب تنتظر الرعاية لتصبح شجرة عملاقة',
      '💞 الحب الحقيقي يُبنى بالصبر والتفاهم',
    ]
  };

  if (compatCalcBtn) {
    compatCalcBtn.addEventListener('click', () => {
      const name1 = document.getElementById('compat-name1').value.trim();
      const name2 = document.getElementById('compat-name2').value.trim();
      if (!name1 || !name2) return;

      // Generate a "seeded" but fun percentage
      let hash = 0;
      const combined = name1 + name2;
      for (let i = 0; i < combined.length; i++) {
        hash = ((hash << 5) - hash) + combined.charCodeAt(i);
        hash |= 0;
      }
      // Bias towards high for شهد and أمير
      let percentage = Math.abs(hash % 30) + 70; // 70-99
      if ((name1.includes('أمير') && name2.includes('شهد')) || 
          (name1.includes('شهد') && name2.includes('أمير'))) {
        percentage = Math.max(percentage, 95); // Always 95+ for them
      }
      percentage = Math.min(percentage, 100);

      // Animate display
      compatResultArea.classList.add('show');
      
      // Animate percentage counter
      let current = 0;
      const counterInterval = setInterval(() => {
        current++;
        compatPercentage.textContent = current + '%';
        if (current >= percentage) {
          clearInterval(counterInterval);
        }
      }, 20);

      // Animate ring
      const circumference = 2 * Math.PI * 90; // r=90
      const offset = circumference - (percentage / 100) * circumference;
      setTimeout(() => {
        ringFill.style.strokeDashoffset = offset;
      }, 100);

      // Set message
      let msgPool;
      if (percentage >= 80) msgPool = compatMessages.high;
      else if (percentage >= 50) msgPool = compatMessages.medium;
      else msgPool = compatMessages.low;
      compatMessage.textContent = msgPool[Math.floor(Math.random() * msgPool.length)];

      // Stars
      const starCount = percentage >= 90 ? 5 : percentage >= 70 ? 4 : percentage >= 50 ? 3 : 2;
      compatStars.innerHTML = '';
      for (let i = 0; i < starCount; i++) {
        const star = document.createElement('i');
        star.className = 'fa-solid fa-star';
        star.style.animationDelay = (i * 0.15) + 's';
        compatStars.appendChild(star);
      }

      // Scroll into view
      compatResultArea.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  // --- GAME 2: LOVE QUIZ ---
  const quizQuestions = {
    'أمير': [
      { q: 'ما هو لون شهد المفضل؟', options: ['الوردي', 'الأزرق', 'الأسود', 'الأحمر'], correct: 0 },
      { q: 'ما هي وجبة شهد المفضلة؟', options: ['بيتزا', 'باستا', 'سوشي', 'برجر'], correct: 1 },
      { q: 'ما هو مشروب شهد المفضل؟', options: ['قهوة', 'شاي', 'عصير فراولة', 'موكا'], correct: 2 },
      { q: 'أين تحب شهد قضاء الإجازة؟', options: ['الشاطئ', 'الجبل', 'المدينة', 'الريف'], correct: 0 },
      { q: 'ما هو فيلم شهد المفضل؟', options: ['رومانسي', 'أكشن', 'كوميدي', 'رعب'], correct: 0 },
      { q: 'ما الذي يجعل شهد تبتسم دائماً؟', options: ['الهدايا', 'كلمات الحب', 'المفاجآت', 'الضحك معاً'], correct: 3 },
      { q: 'ما هو حيوان شهد المفضل؟', options: ['قطة', 'كلب', 'أرنب', 'طائر'], correct: 0 },
      { q: 'ماذا تفعل شهد عندما تكون سعيدة؟', options: ['ترقص', 'تغني', 'تضحك بصوت عالي', 'تحتضنك'], correct: 2 },
      { q: 'ما هو موسم شهد المفضل؟', options: ['الربيع', 'الصيف', 'الخريف', 'الشتاء'], correct: 3 },
      { q: 'ما هي أغنية شهد المفضلة؟', options: ['رومانسية هادئة', 'بوب حماسية', 'كلاسيكية', 'شعبية'], correct: 0 },
    ],
    'شهد': [
      { q: 'ما هي هواية أمير المفضلة؟', options: ['البرمجة', 'الرياضة', 'القراءة', 'الألعاب'], correct: 0 },
      { q: 'ما هو أكل أمير المفضل؟', options: ['كشري', 'شاورما', 'إندومي', 'بيتزا'], correct: 2 },
      { q: 'ما الذي يزعج أمير أكثر شيء؟', options: ['الكذب', 'التأخير', 'الإهمال', 'الخيانة'], correct: 0 },
      { q: 'كيف يعبر أمير عن حبه؟', options: ['بالكلام', 'بالأفعال', 'بالهدايا', 'بكل الطرق'], correct: 3 },
      { q: 'ما هو لون أمير المفضل؟', options: ['الأسود', 'الأزرق', 'الأحمر', 'الأبيض'], correct: 0 },
      { q: 'ماذا يفعل أمير في وقت فراغه؟', options: ['ينام', 'يتصفح الموبايل', 'يشتغل على مشاريعه', 'يتمرن'], correct: 2 },
      { q: 'ما هو حلم أمير الأكبر؟', options: ['السفر حول العالم', 'بناء شركته', 'بيت الأحلام معكِ', 'كل ما سبق'], correct: 3 },
      { q: 'ما أكثر شيء يحبه أمير فيكِ؟', options: ['ابتسامتك', 'ذكائك', 'طيبة قلبك', 'كل شيء فيكِ'], correct: 3 },
      { q: 'ما هو مشروب أمير المفضل؟', options: ['قهوة سوداء', 'نسكافيه', 'شاي', 'عصير'], correct: 0 },
      { q: 'ما هو تطبيق أمير الأكثر استخداماً؟', options: ['واتساب', 'يوتيوب', 'VS Code', 'انستجرام'], correct: 2 },
    ]
  };

  let currentQuizPlayer = '';
  let currentQuizIndex = 0;
  let quizScore = 0;
  let currentQuestions = [];

  const quizStart = document.getElementById('quiz-start');
  const quizArea = document.getElementById('quiz-area');
  const quizResult = document.getElementById('quiz-result');
  const quizProgressFill = document.getElementById('quiz-progress-fill');
  const quizCurrentQ = document.getElementById('quiz-current-q');
  const quizTotalQ = document.getElementById('quiz-total-q');
  const quizQuestionText = document.getElementById('quiz-question-text');
  const quizOptions = document.getElementById('quiz-options');
  const quizResultIcon = document.getElementById('quiz-result-icon');
  const quizResultTitle = document.getElementById('quiz-result-title');
  const quizResultScore = document.getElementById('quiz-result-score');
  const quizResultMsg = document.getElementById('quiz-result-msg');
  const quizRetryBtn = document.getElementById('quiz-retry-btn');

  // Player selection
  document.querySelectorAll('.quiz-player-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentQuizPlayer = btn.dataset.player;
      currentQuestions = [...quizQuestions[currentQuizPlayer]];
      // Shuffle
      for (let i = currentQuestions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [currentQuestions[i], currentQuestions[j]] = [currentQuestions[j], currentQuestions[i]];
      }
      currentQuestions = currentQuestions.slice(0, 7); // Take 7 questions
      currentQuizIndex = 0;
      quizScore = 0;
      quizTotalQ.textContent = currentQuestions.length;
      
      quizStart.style.display = 'none';
      quizArea.style.display = 'block';
      quizResult.style.display = 'none';
      
      loadQuizQuestion();
    });
  });

  function loadQuizQuestion() {
    const q = currentQuestions[currentQuizIndex];
    quizCurrentQ.textContent = currentQuizIndex + 1;
    quizProgressFill.style.width = ((currentQuizIndex + 1) / currentQuestions.length * 100) + '%';
    quizQuestionText.textContent = q.q;
    
    quizOptions.innerHTML = '';
    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => handleQuizAnswer(idx, q.correct, btn));
      quizOptions.appendChild(btn);
    });
  }

  function handleQuizAnswer(selected, correct, btnEl) {
    const allBtns = quizOptions.querySelectorAll('.quiz-option-btn');
    allBtns.forEach(b => b.style.pointerEvents = 'none');
    
    if (selected === correct) {
      btnEl.classList.add('correct');
      quizScore++;
    } else {
      btnEl.classList.add('wrong');
      allBtns[correct].classList.add('correct');
    }

    setTimeout(() => {
      currentQuizIndex++;
      if (currentQuizIndex < currentQuestions.length) {
        loadQuizQuestion();
      } else {
        showQuizResult();
      }
    }, 1200);
  }

  function showQuizResult() {
    quizArea.style.display = 'none';
    quizResult.style.display = 'block';
    
    const percent = Math.round((quizScore / currentQuestions.length) * 100);
    quizResultScore.textContent = quizScore + ' / ' + currentQuestions.length;
    
    if (percent >= 85) {
      quizResultIcon.innerHTML = '🏆';
      quizResultTitle.textContent = 'ماشاء الله! معرفة مذهلة!';
      quizResultMsg.textContent = 'أنت تعرف شريكك أكثر من نفسه! حبكم واضح في كل تفصيل صغيرة 💖';
    } else if (percent >= 60) {
      quizResultIcon.innerHTML = '🌟';
      quizResultTitle.textContent = 'أداء رائع!';
      quizResultMsg.textContent = 'معرفتك جيدة بشريكك! استمر في اكتشاف المزيد عنه كل يوم 💕';
    } else if (percent >= 40) {
      quizResultIcon.innerHTML = '💪';
      quizResultTitle.textContent = 'لا بأس!';
      quizResultMsg.textContent = 'الحب رحلة اكتشاف مستمرة! اقضيا وقتاً أكثر معاً لتتعرفا على بعضكما 🌹';
    } else {
      quizResultIcon.innerHTML = '😅';
      quizResultTitle.textContent = 'تحتاج لمعرفة أكثر!';
      quizResultMsg.textContent = 'يبدو أنك تحتاج لقضاء وقت أكثر مع حبيبك! ابدأ بسؤاله عن أشيائه المفضلة 💝';
    }
  }

  if (quizRetryBtn) {
    quizRetryBtn.addEventListener('click', () => {
      quizResult.style.display = 'none';
      quizStart.style.display = 'block';
    });
  }

  // --- GAME 3: FORTUNE COOKIE ---
  const fortuneMessages = [
    'اليوم سيحمل لكما مفاجأة جميلة... انتظراها بقلب مفتوح 🎁',
    'حبكما سيزداد قوة هذا الأسبوع... استعدوا لأوقات لا تُنسى 💖',
    'النجوم تقول: رحلة رومانسية قريبة في انتظاركما 🌙✈️',
    'ستضحكان معاً اليوم ضحكة لن تنسوها أبداً 😂💕',
    'رسالة حب قادمة في طريقها إليكما... افتحا قلوبكما 💌',
    'هذا الشهر يحمل لكما ذكرى ستبقى في قلوبكما للأبد 📸',
    'أنتما أجمل ثنائي رأته النجوم... حبكما يضيء السماء ⭐',
    'موعد رومانسي على ضوء الشموع ينتظركما قريباً 🕯️🌹',
    'سرّ السعادة بينكما هو الابتسامة الصادقة كل صباح ☀️',
    'الحب الحقيقي لا يُقاس بالوقت بل بعمق المشاعر... وحبكما عميق جداً 💎',
    'قريباً ستحققان حلماً كنتما تخططان له منذ زمن 🌟',
    'اليوم هو يوم مثالي لقول \"أحبك\" بطريقة مختلفة 💋',
    'الكون يتآمر لصالح حبكما... ثقا بذلك 🌌',
    'وجبة مشتركة اليوم ستكون أطيب وجبة في حياتكما 🍕❤️',
    'رقم الحظ اليوم يحمل معنى خاصاً لعلاقتكما 🔮',
    'ابتسامة واحدة منك تكفي لإسعاد شريكك طوال اليوم 😊💗',
    'حضن دافئ الليلة سيمحو كل تعب اليوم 🤗',
    'صورة سيلفي معاً اليوم ستصبح من أجمل ذكرياتكما 📱💕',
    'مكالمة هاتفية طويلة الليلة ستقربكما أكثر 📞❤️',
    'أنتما دليل حي على أن الحب الحقيقي موجود في هذا العالم 🌍💖',
  ];

  const fortuneCookieWrapper = document.getElementById('fortune-cookie-wrapper');
  const fortuneCookie = document.getElementById('fortune-cookie');
  const fortuneMessageDisplay = document.getElementById('fortune-message-display');
  const fortuneText = document.getElementById('fortune-text');
  const fortuneLuckyNum = document.getElementById('fortune-lucky-num');
  const fortuneAgainBtn = document.getElementById('fortune-again-btn');
  const cookieSparkles = document.getElementById('cookie-sparkles');

  if (fortuneCookieWrapper) {
    fortuneCookieWrapper.addEventListener('click', () => {
      if (fortuneCookie.classList.contains('cracked')) return;
      
      // Crack animation
      fortuneCookie.classList.add('cracked');
      
      // Sparkle explosion
      for (let i = 0; i < 12; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'cookie-sparkle';
        const angle = (i / 12) * Math.PI * 2;
        const dist = 40 + Math.random() * 60;
        sparkle.style.setProperty('--sx', Math.cos(angle) * dist + 'px');
        sparkle.style.setProperty('--sy', Math.sin(angle) * dist + 'px');
        sparkle.style.background = Math.random() > 0.5 ? '#FFE07D' : '#FF758C';
        cookieSparkles.appendChild(sparkle);
        setTimeout(() => sparkle.remove(), 800);
      }

      // Show message after animation
      setTimeout(() => {
        fortuneCookieWrapper.style.display = 'none';
        fortuneMessageDisplay.style.display = 'block';
        
        const randomMsg = fortuneMessages[Math.floor(Math.random() * fortuneMessages.length)];
        fortuneText.textContent = randomMsg;
        fortuneLuckyNum.textContent = Math.floor(Math.random() * 99) + 1;
      }, 900);
    });
  }

  if (fortuneAgainBtn) {
    fortuneAgainBtn.addEventListener('click', () => {
      fortuneCookie.classList.remove('cracked');
      fortuneMessageDisplay.style.display = 'none';
      fortuneCookieWrapper.style.display = 'block';
    });
  }

  // --- GAME 4: LOVE WHEEL ---
  const wheelSegments = [
    { label: 'موعد عشاء 🍽️', color: '#FF758C' },
    { label: 'مشاهدة فيلم 🎬', color: '#C59B27' },
    { label: 'نزهة معاً 🚶', color: '#7B68EE' },
    { label: 'رسالة حب 💌', color: '#FF758C' },
    { label: 'هدية مفاجأة 🎁', color: '#20B2AA' },
    { label: 'طبخ معاً 👨‍🍳', color: '#DA70D6' },
    { label: 'صورة سيلفي 📸', color: '#FFE07D' },
    { label: 'مغامرة جديدة 🗺️', color: '#FF6B6B' },
  ];

  let wheelDrawn = false;
  let wheelSpinning = false;
  let wheelAngle = 0;
  const wheelCanvas = document.getElementById('love-wheel-canvas');
  const spinWheelBtn = document.getElementById('spin-wheel-btn');
  const wheelResultDisplay = document.getElementById('wheel-result-display');
  const wheelResultText = document.getElementById('wheel-result-text');

  function drawWheel(rotationAngle = 0) {
    if (!wheelCanvas) return;
    const ctx = wheelCanvas.getContext('2d');
    const size = wheelCanvas.width;
    const center = size / 2;
    const radius = center - 10;
    const segCount = wheelSegments.length;
    const segAngle = (2 * Math.PI) / segCount;

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(center, center);
    ctx.rotate(rotationAngle);
    ctx.translate(-center, -center);

    wheelSegments.forEach((seg, i) => {
      const startAngle = i * segAngle;
      const endAngle = startAngle + segAngle;

      // Draw segment
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, startAngle, endAngle);
      ctx.closePath();

      // Gradient fill
      const grad = ctx.createRadialGradient(center, center, 0, center, center, radius);
      grad.addColorStop(0, lightenColor(seg.color, 30));
      grad.addColorStop(1, seg.color);
      ctx.fillStyle = grad;
      ctx.fill();

      // Border
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Text
      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(startAngle + segAngle / 2);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px Cairo, sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 4;
      
      // Split label for emoji
      const text = seg.label;
      ctx.fillText(text, radius * 0.6, 0);
      ctx.restore();
    });

    // Outer ring decoration
    ctx.beginPath();
    ctx.arc(center, center, radius + 3, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(255, 224, 125, 0.4)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();
  }

  function lightenColor(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, (num >> 16) + amt);
    const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
    const B = Math.min(255, (num & 0x0000FF) + amt);
    return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
  }

  if (spinWheelBtn) {
    spinWheelBtn.addEventListener('click', () => {
      if (wheelSpinning) return;
      wheelSpinning = true;
      spinWheelBtn.style.pointerEvents = 'none';
      wheelResultDisplay.style.display = 'none';

      const spinDuration = 4000;
      const totalRotation = (Math.random() * 5 + 8) * Math.PI * 2; // 8-13 full spins
      const startTime = Date.now();
      const startAngle = wheelAngle;

      function animateSpin() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / spinDuration, 1);
        
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        wheelAngle = startAngle + totalRotation * eased;
        
        drawWheel(wheelAngle);

        if (progress < 1) {
          requestAnimationFrame(animateSpin);
        } else {
          // Determine result
          const segAngle = (2 * Math.PI) / wheelSegments.length;
          const normalizedAngle = ((2 * Math.PI) - (wheelAngle % (2 * Math.PI))) % (2 * Math.PI);
          const segIndex = Math.floor(normalizedAngle / segAngle) % wheelSegments.length;
          
          wheelResultText.textContent = wheelSegments[segIndex].label;
          wheelResultDisplay.style.display = 'block';
          wheelSpinning = false;
          spinWheelBtn.style.pointerEvents = 'auto';
        }
      }

      animateSpin();
    });
  }

  // Add game section to scroll reveal
  const gameSection = document.querySelector('.love-game-section');
  if (gameSection) {
    sectionObserver.observe(gameSection);
    gameSection.style.opacity = '0';
    gameSection.style.transform = 'translateY(40px)';
    gameSection.style.transition = 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.25,0.8,0.25,1)';
  }

});
