import { initializeMobileMenu } from './scripts/mobile-menu.js';
import { initializeBackgroundEffects } from './scripts/background-effects.js';
import { initializeAnimations } from './scripts/animations.js';
import { initializeStatsCounter } from './scripts/stats-counter.js';
import { initializeVpsCalculator } from './scripts/vps-calculator.js';
import { initializeOrderModal } from './scripts/order-handler.js';

document.addEventListener('DOMContentLoaded', () => {
    initializeMobileMenu();
    initializeBackgroundEffects();
    initializeAnimations();
    initializeVpsCalculator();
    initializeOrderModal();
    // Stats counter animation (with safety check)
    if (document.querySelector('.stats')) {
        initializeStatsCounter();
    }

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href && href.length > 1) {
                e.preventDefault();
                if (href === '#top') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                    const target = document.querySelector(href);
                    if (target) {
                        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                }
            }
        });
    });

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        const nav = document.querySelector('nav');
        if (window.scrollY > 100) {
            nav.style.background = 'rgba(15, 15, 35, 0.95)';
            nav.style.boxShadow = '0 0 30px rgba(0, 255, 255, 0.2)';
        } else {
            nav.style.background = 'rgba(15, 15, 35, 0.9)';
            nav.style.boxShadow = 'none';
        }
    });

    // Functional Contact Form with PHP & reCAPTCHA
    const contactFormBtn = document.querySelector('.btn-submit');
    if (contactFormBtn) {
        contactFormBtn.addEventListener('click', async function(e) {
            e.preventDefault();
            
            const nameInput = document.getElementById('name');
            const emailInput = document.getElementById('email');
            const messageInput = document.getElementById('message');
            const recaptchaToken = document.querySelector('.g-recaptcha-response')?.value;
            
            if (nameInput.value && emailInput.value && messageInput.value && recaptchaToken) {
                const originalText = this.textContent;
                this.textContent = 'SE TRANSMITE...';
                this.disabled = true;
                this.style.opacity = '0.7';

                const formData = new FormData();
                formData.append('nume', nameInput.value);
                formData.append('email', emailInput.value);
                formData.append('mesaj', messageInput.value);
                formData.append('g-recaptcha-response', recaptchaToken);

                try {
                    const response = await fetch('./send_mail.php', {
                        method: 'POST',
                        body: formData
                    });

                    const result = await response.json();

                    if (result.success) {
                        this.textContent = result.message.toUpperCase();
                        this.style.background = '#00ff00';
                        this.style.boxShadow = '0 0 20px #00ff00';
                        
                        nameInput.value = '';
                        emailInput.value = '';
                        messageInput.value = '';
                        // Reset reCAPTCHA
                        if (typeof grecaptcha !== 'undefined') {
                            grecaptcha.reset();
                        }
                    } else {
                        throw new Error(result.message || 'Eroare la server');
                    }
                } catch (error) {
                    this.textContent = error.message.toUpperCase() || 'EROARE TRANSMISIE';
                    this.style.background = '#ff0000';
                    this.style.boxShadow = '0 0 20px #ff0000';
                } finally {
                    setTimeout(() => {
                        this.textContent = originalText;
                        this.disabled = false;
                        this.style.opacity = '1';
                        this.style.background = '';
                        this.style.boxShadow = '';
                    }, 5000);
                }
            } else if (!recaptchaToken) {
                alert('Te rugam sa bifezi casuta reCAPTCHA.');
            } else {
                alert('Te rugam sa completezi toate campurile.');
            }
        });
    }
});
