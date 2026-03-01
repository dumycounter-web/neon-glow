export function initializeStatsCounter() {
    const animateStats = () => {
        const stats = document.querySelectorAll('.stat-number');
        stats.forEach(stat => {
            const text = stat.textContent.trim();
            
            // Daca este 'NELIMITAT', facem o animatie de tip opacitate/glitch in loc de cifre
            if (text === 'NELIMITAT') {
                stat.style.opacity = '0';
                setTimeout(() => {
                    stat.style.transition = 'opacity 1s ease';
                    stat.style.opacity = '1';
                }, 100);
                return;
            }

            const target = parseFloat(text.replace(/[^\d.]/g, ''));
            if (isNaN(target)) return;

            let count = 0;
            const duration = 2000; // 2 secunde
            const startTime = performance.now();

            function update(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                const currentCount = progress * target;
                
                // Pastram sufixul (%, Gbps etc)
                const suffix = text.replace(/[\d.]/g, '');
                
                if (text.includes('.')) {
                    stat.textContent = currentCount.toFixed(1) + suffix;
                } else {
                    stat.textContent = Math.floor(currentCount) + suffix;
                }

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    stat.textContent = text; // Asiguram valoarea exacta la final
                }
            }
            requestAnimationFrame(update);
        });
    };

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateStats();
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    const statsSection = document.querySelector('.stats');
    if (statsSection) {
        statsObserver.observe(statsSection);
    }
}
