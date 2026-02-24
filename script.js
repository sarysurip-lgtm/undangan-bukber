document.addEventListener('DOMContentLoaded', () => {

    // Prevent scrolling when on opening screen
    document.body.classList.add('no-scroll');

    // 1. Particle Generation
    const particlesContainer = document.getElementById('particles-container');
    const particleCount = 30;

    for (let i = 0; i < particleCount; i++) {
        createParticle();
    }

    function createParticle() {
        const particle = document.createElement('div');
        particle.classList.add('particle');

        // Random properties
        const size = Math.random() * 5 + 2; // 2px to 7px
        const left = Math.random() * 100; // 0% to 100%
        const duration = Math.random() * 10 + 5; // 5s to 15s
        const delay = Math.random() * 5; // 0s to 5s

        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${left}%`;
        particle.style.animationDuration = `${duration}s`;
        particle.style.animationDelay = `${delay}s`;

        particlesContainer.appendChild(particle);

        // Recreate after animation ends to keep them infinite but scattered
        setTimeout(() => {
            particle.remove();
            createParticle();
        }, (duration + delay) * 1000);
    }

    // 2. Opening Screen & Audio Control
    const btnOpen = document.getElementById('btn-open');
    const openingScreen = document.getElementById('opening-screen');
    const mainContent = document.getElementById('main-content');
    const bgMusic = document.getElementById('bg-music');
    const audioControl = document.getElementById('audio-control');
    const audioIcon = document.getElementById('audio-icon');

    let isPlaying = false;

    function toggleAudio() {
        if (isPlaying) {
            bgMusic.pause();
            audioControl.classList.remove('playing');
            audioIcon.classList.remove('fa-compact-disc');
            audioIcon.classList.add('fa-music');
        } else {
            bgMusic.play().catch(e => console.log('Audio play failed:', e));
            audioControl.classList.add('playing');
            audioIcon.classList.remove('fa-music');
            audioIcon.classList.add('fa-compact-disc');
        }
        isPlaying = !isPlaying;
    }

    btnOpen.addEventListener('click', () => {
        // Slide up opening screen
        openingScreen.classList.add('slide-up');

        // Show main content, remove scroll lock
        setTimeout(() => {
            openingScreen.classList.add('hidden');
            mainContent.classList.remove('hidden');
            document.body.classList.remove('no-scroll');
            // Trigger AOS manually for elements in viewport
            checkAOS();
        }, 800);

        // Play audio
        toggleAudio();
    });

    audioControl.addEventListener('click', toggleAudio);

    // 3. Countdown Timer (To 01 March 2026, 17:00:00)
    const countdownDate = new Date("March 1, 2026 17:00:00").getTime();

    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minsEl = document.getElementById('minutes');
    const secsEl = document.getElementById('seconds');

    function updateCountdown() {
        const now = new Date().getTime();
        const distance = countdownDate - now;

        if (distance < 0) {
            daysEl.innerText = "00";
            hoursEl.innerText = "00";
            minsEl.innerText = "00";
            secsEl.innerText = "00";
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        daysEl.innerText = days < 10 ? '0' + days : days;
        hoursEl.innerText = hours < 10 ? '0' + hours : hours;
        minsEl.innerText = minutes < 10 ? '0' + minutes : minutes;
        secsEl.innerText = seconds < 10 ? '0' + seconds : seconds;
    }

    setInterval(updateCountdown, 1000);
    updateCountdown(); // initial call

    // 4. Scroll Intersect Observer (AOS Simulator)
    const elementsToAnimate = document.querySelectorAll('[data-aos]');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('aos-animate');
                // Optional: stop observing once animated
                // observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    });

    function checkAOS() {
        elementsToAnimate.forEach(el => observer.observe(el));
    }

    // 5. Gallery Lightbox
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxClose = document.querySelector('.lightbox-close');

    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const imgSrc = item.querySelector('img').src;
            lightboxImg.src = imgSrc;
            lightbox.classList.add('active');
            document.body.classList.add('no-scroll');
        });
    });

    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target !== lightboxImg) {
            closeLightbox();
        }
    });

    function closeLightbox() {
        lightbox.classList.remove('active');
        // Only remove no-scroll if we are not on the opening screen
        if (openingScreen.classList.contains('hidden')) {
            document.body.classList.remove('no-scroll');
        }
    }

    // 6. Guestbook Form
    const rsvpForm = document.getElementById('rsvp-form');
    const messagesList = document.getElementById('messages-list');

    rsvpForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value;
        const message = document.getElementById('message').value;
        const attendance = document.getElementById('attendance').value;
        const submitBtn = rsvpForm.querySelector('button[type="submit"]');

        // Loading state
        const originalBtnText = submitBtn.innerText;
        submitBtn.innerText = 'Mengirim...';
        submitBtn.disabled = true;

        // URL Web App Google Apps Script
        const scriptURL = 'https://script.google.com/macros/s/AKfycbyFgr795QZgir1PvByYpcg25heipkd8XDwTM7J_06u6tCBqbp1Fp_H4QU92xy6GK7DL/exec';

        // Buat objek data yang akan dikirim
        const formData = new FormData();
        formData.append('name', name);
        formData.append('attendance', attendance);
        formData.append('message', message);

        fetch(scriptURL, { method: 'POST', body: formData })
            .then(response => {
                // Sembunyikan pesan kalau sukses, lalu tampilkan di website
                // Create new message item visually
                const messageDiv = document.createElement('div');
                messageDiv.classList.add('message-item');

                const badgeClass = attendance === 'Hadir' ? 'hadir' : 'tidak-hadir';

                messageDiv.innerHTML = `
                    <div class="message-header">
                        <span class="message-name">${sanitizeHTML(name)}</span>
                        <span class="message-badge ${badgeClass}">${sanitizeHTML(attendance)}</span>
                    </div>
                    <p class="message-text">${sanitizeHTML(message)}</p>
                `;

                // Prepend to list
                messagesList.prepend(messageDiv);

                // Reset form
                rsvpForm.reset();

                // Show success alert
                alert('Terima kasih! Pesan Anda telah terkirim dan tersimpan.');
            })
            .catch(error => {
                console.error('Error!', error.message);
                alert('Gagal mengirim pesan, silakan coba lagi.');
            })
            .finally(() => {
                // Kembalikan tombol ke semula
                submitBtn.innerText = originalBtnText;
                submitBtn.disabled = false;
            });
    });

    // Basic HTML sanitizer for form inputs
    function sanitizeHTML(str) {
        let temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    }
});
