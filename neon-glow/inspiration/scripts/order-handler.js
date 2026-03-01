export function initializeOrderModal() {
    const modal = document.getElementById('orderModal');
    const closeBtn = document.getElementById('closeModal');
    const orderForm = document.getElementById('orderForm');
    const serviceSummary = document.getElementById('serviceSummary');
    
    if (!modal) return;

    // Open modal function
    window.openOrderModal = function(serviceName, price, details) {
        document.getElementById('selectedService').value = serviceName;
        document.getElementById('servicePrice').value = price;
        document.getElementById('serviceDetails').value = details;

        serviceSummary.innerHTML = `
            <div class="summary-title">${serviceName}</div>
            <div class="summary-price">Pret: ${price}</div>
            <div class="summary-details">${details}</div>
        `;

        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scroll
    };

    // Close modal
    const closeModal = () => {
        modal.classList.remove('active');
        document.body.style.overflow = '';
        if (typeof grecaptcha !== 'undefined') {
            grecaptcha.reset(window.orderCaptchaId);
        }
    };

    closeBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Handle form submission
    orderForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const submitBtn = document.getElementById('submitOrder');
        const formData = new FormData(orderForm);
        
        // Get reCAPTCHA response specifically for this widget
        const recaptchaResponse = document.querySelector('#order-recaptcha .g-recaptcha-response')?.value;
        
        if (!recaptchaResponse) {
            alert('Te rugam sa bifezi casuta reCAPTCHA.');
            return;
        }

        formData.append('g-recaptcha-response', recaptchaResponse);

        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'SE TRIMITE...';
        submitBtn.disabled = true;

        try {
            const response = await fetch('./order_service.php', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                submitBtn.textContent = 'CERERE TRIMISA!';
                submitBtn.style.background = '#00ff00';
                
                setTimeout(() => {
                    closeModal();
                    orderForm.reset();
                    submitBtn.textContent = originalText;
                    submitBtn.style.background = '';
                    submitBtn.disabled = false;
                }, 3000);
            } else {
                throw new Error(result.message);
            }
        } catch (error) {
            alert('Eroare: ' + error.message);
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });

    // Attach to pricing buttons
    document.querySelectorAll('.pricing-card .btn-primary, .pricing-card .btn-secondary').forEach(btn => {
        if (btn.getAttribute('href') === '#contact' || btn.textContent.includes('Comanda') || btn.textContent.includes('Aplica')) {
            btn.addEventListener('click', (e) => {
                const card = btn.closest('.pricing-card');
                if (!card) return;
                
                e.preventDefault();
                const name = card.querySelector('.plan-name').textContent;
                const price = card.querySelector('.plan-price').textContent;
                const features = Array.from(card.querySelectorAll('.plan-features li'))
                                    .map(li => li.textContent)
                                    .join(', ');
                
                window.openOrderModal(name, price, features);
            });
        }
    });
}
