/* ========================================
   WILL YOU MARRY ME - JAVASCRIPT
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
    // ---- State ----
    let currentSlide = 0;
    const totalSlides = 5;
    let isTransitioning = false;

    // ---- DOM Elements ----
    const slides = document.querySelectorAll('.slide');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const progressFill = document.getElementById('progressFill');
    const btnYes = document.getElementById('btnYes');
    const btnNo = document.getElementById('btnNo');
    const buttonsContainer = document.getElementById('buttonsContainer');
    const celebration = document.getElementById('celebration');
    const heartsContainer = document.getElementById('heartsContainer');
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');

    // ---- Particle System ----
    let particles = [];
    const particleCount = 60;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random() * 0.5 + 0.1;
            this.hue = Math.random() > 0.5 ? 340 : 45; // pink or gold
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.opacity += (Math.random() - 0.5) * 0.02;
            this.opacity = Math.max(0.05, Math.min(0.6, this.opacity));

            if (this.x < 0 || this.x > canvas.width ||
                this.y < 0 || this.y > canvas.height) {
                this.reset();
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${this.hue}, 80%, 70%, ${this.opacity})`;
            ctx.fill();
        }
    }

    function initParticles() {
        resizeCanvas();
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        // Draw connections
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(232, 67, 147, ${0.05 * (1 - dist / 120)})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(animateParticles);
    }

    initParticles();
    animateParticles();
    window.addEventListener('resize', () => {
        resizeCanvas();
    });

    // ---- Floating Hearts ----
    const heartEmojis = ['❤️', '💕', '💗', '💖', '💘', '💝', '🌹', '✨'];

    function createFloatingHeart() {
        const heart = document.createElement('span');
        heart.classList.add('floating-heart');
        heart.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
        heart.style.left = Math.random() * 100 + '%';
        heart.style.fontSize = (Math.random() * 1.5 + 0.8) + 'rem';
        heart.style.animationDuration = (Math.random() * 6 + 6) + 's';
        heart.style.animationDelay = Math.random() * 2 + 's';
        heartsContainer.appendChild(heart);

        setTimeout(() => {
            heart.remove();
        }, 14000);
    }

    setInterval(createFloatingHeart, 1500);

    // ---- Slide Navigation ----
    function goToSlide(index) {
        if (isTransitioning || index < 0 || index >= totalSlides) return;
        isTransitioning = true;

        const currentEl = slides[currentSlide];
        const nextEl = slides[index];

        // Determine direction
        const goingForward = index > currentSlide;

        // Remove all transition classes
        slides.forEach(s => {
            s.classList.remove('active', 'exit-left');
        });

        if (goingForward) {
            currentEl.classList.add('exit-left');
            nextEl.style.transform = 'translateX(100%)';
        } else {
            currentEl.style.transform = 'translateX(100%)';
            nextEl.classList.add('exit-left');
        }

        // Force reflow
        void nextEl.offsetWidth;

        nextEl.classList.add('active');
        nextEl.style.transform = '';
        if (!goingForward) {
            nextEl.classList.remove('exit-left');
        }

        currentSlide = index;
        updateUI();

        setTimeout(() => {
            isTransitioning = false;
        }, 800);
    }

    function updateUI() {
        // Progress bar
        const progress = ((currentSlide + 1) / totalSlides) * 100;
        progressFill.style.width = progress + '%';

        // Nav buttons
        prevBtn.disabled = currentSlide === 0;
        nextBtn.disabled = currentSlide === totalSlides - 1;
    }

    prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
    nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            goToSlide(currentSlide + 1);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            goToSlide(currentSlide - 1);
        }
    });

    // Touch / Swipe support
    let touchStartX = 0;
    let touchStartY = 0;

    document.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;

        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
            if (dx < 0) {
                goToSlide(currentSlide + 1);
            } else {
                goToSlide(currentSlide - 1);
            }
        }
    }, { passive: true });

    // Mouse wheel
    let wheelTimeout;
    document.addEventListener('wheel', (e) => {
        clearTimeout(wheelTimeout);
        wheelTimeout = setTimeout(() => {
            if (e.deltaY > 0) {
                goToSlide(currentSlide + 1);
            } else if (e.deltaY < 0) {
                goToSlide(currentSlide - 1);
            }
        }, 100);
    }, { passive: true });

    // ---- Yes / No Buttons ----
    btnYes.addEventListener('click', () => {
        buttonsContainer.classList.add('hidden');
        buttonsContainer.style.display = 'none';
        celebration.classList.remove('hidden');
        launchCelebration();
    });

    // No button runs away on hover, shows "Too Late" overlay on click
    const tooLateOverlay = document.getElementById('tooLateOverlay');
    const btnFineYes = document.getElementById('btnFineYes');
    let noClickCount = 0;

    btnNo.addEventListener('mouseover', () => {
        noClickCount++;
        const maxOffset = Math.min(noClickCount * 30, 200);
        const randomX = (Math.random() - 0.5) * maxOffset * 2;
        const randomY = (Math.random() - 0.5) * maxOffset * 2;
        btnNo.style.transform = `translate(${randomX}px, ${randomY}px) scale(${Math.max(0.5, 1 - noClickCount * 0.05)})`;
        btnNo.style.opacity = Math.max(0.3, 1 - noClickCount * 0.1);

        if (noClickCount > 5) {
            btnNo.textContent = 'Please? 🥺';
        }
        if (noClickCount > 8) {
            btnNo.textContent = 'Say Yes! 💕';
        }
    });

    btnNo.addEventListener('click', () => {
        // Show the "Too Late" overlay
        tooLateOverlay.classList.remove('hidden');
    });

    // "Fine... Yes!" button on the Too Late overlay
    btnFineYes.addEventListener('click', () => {
        tooLateOverlay.classList.add('hidden');
        buttonsContainer.classList.add('hidden');
        buttonsContainer.style.display = 'none';
        celebration.classList.remove('hidden');
        launchCelebration();
    });

    // ---- Celebration Effects ----
    function launchCelebration() {
        // Confetti
        const colors = ['#e84393', '#fd79a8', '#f9ca24', '#fab1a0', '#ff6b6b', '#ffd93d', '#6c5ce7', '#a29bfe'];
        const shapes = ['❤️', '💍', '🎉', '✨', '💕', '🌟', '💖', '🎊'];

        for (let i = 0; i < 80; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.classList.add('confetti');
                const isEmoji = Math.random() > 0.4;

                if (isEmoji) {
                    confetti.textContent = shapes[Math.floor(Math.random() * shapes.length)];
                    confetti.style.fontSize = (Math.random() * 1.5 + 1) + 'rem';
                } else {
                    confetti.style.width = (Math.random() * 10 + 5) + 'px';
                    confetti.style.height = (Math.random() * 10 + 5) + 'px';
                    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                    confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
                }

                confetti.style.left = Math.random() * 100 + '%';
                confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
                confetti.style.animationDelay = Math.random() * 0.5 + 's';
                document.body.appendChild(confetti);

                setTimeout(() => confetti.remove(), 6000);
            }, i * 50);
        }

        // Extra hearts burst
        for (let i = 0; i < 20; i++) {
            setTimeout(createFloatingHeart, i * 200);
        }
    }

    // ---- YouTube Music Player (postMessage approach) ----
    let isPlaying = false;
    const audioToggle = document.getElementById('audioToggle');
    const audioIcon = document.getElementById('audioIcon');
    const ytFrame = document.getElementById('ytFrame');

    function sendYTCommand(command) {
        if (!ytFrame || !ytFrame.contentWindow) return;
        ytFrame.contentWindow.postMessage(JSON.stringify({
            event: 'command',
            func: command,
            args: []
        }), '*');
    }

    audioToggle.addEventListener('click', () => {
        if (!isPlaying) {
            sendYTCommand('playVideo');
            isPlaying = true;
            audioIcon.textContent = '🔊';
        } else {
            sendYTCommand('pauseVideo');
            isPlaying = false;
            audioIcon.textContent = '🔇';
        }
    });

    // ---- Initialize ----
    updateUI();
});
