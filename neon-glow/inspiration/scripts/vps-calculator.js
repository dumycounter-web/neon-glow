export function initializeVpsCalculator() {
    const cpuSlider = document.getElementById('cpu-slider');
    const ramSlider = document.getElementById('ram-slider');
    const diskSlider = document.getElementById('disk-slider');
    const osSelect = document.getElementById('os-select');
    const backupToggle = document.getElementById('backup-toggle');

    const cpuVal = document.getElementById('cpu-val');
    const ramVal = document.getElementById('ram-val');
    const diskVal = document.getElementById('disk-val');
    const totalPrice = document.getElementById('total-price');

    if (!cpuSlider) return;

    function calculatePrice() {
        const cpu = parseInt(cpuSlider.value);
        const ram = parseInt(ramSlider.value);
        const disk = parseInt(diskSlider.value);
        const osPrice = parseFloat(osSelect.value);
        const isBackup = backupToggle.checked;

        // Actualizare etichete vizuale
        cpuVal.textContent = cpu + (cpu === 1 ? ' Core' : ' Cores');
        ramVal.textContent = ram + ' GB RAM';
        diskVal.textContent = disk >= 1000 ? (disk/1000).toFixed(1) + ' TB NVMe' : disk + ' GB NVMe';

        // Logica de pret LUX si Competitiv
        // Base: 4 Euro
        // CPU: 1.2 Euro / core (discount la volum inclus implicit prin pret linear scazut fata de piata)
        // RAM: 0.4 Euro / GB
        // Disk: 0.04 Euro / GB
        let basePrice = 4 + (cpu * 1.2) + (ram * 0.4) + (disk * 0.04);
        
        basePrice += osPrice;

        if (isBackup) {
            basePrice *= 1.15; // +15% pentru backup enterprise
        }

        // Animatie numarare pret
        animatePrice(parseFloat(totalPrice.textContent), basePrice);
    }

    function animatePrice(start, end) {
        let current = start;
        const range = end - start;
        const duration = 300; // ms
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const value = start + (range * progress);
            totalPrice.textContent = value.toFixed(2);

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }
        requestAnimationFrame(update);
    }

    // Event Listeners
    [cpuSlider, ramSlider, diskSlider, osSelect, backupToggle].forEach(input => {
        input.addEventListener('input', calculatePrice);
    });

    // Initial calculation
    calculatePrice();

    // Link "Lansează Serverul" button to modal
    const orderBtn = document.querySelector('.vps-calculator .cyber-button');
    if (orderBtn) {
        orderBtn.addEventListener('click', (e) => {
            e.preventDefault();
            
            const cpu = cpuVal.textContent;
            const ram = ramVal.textContent;
            const disk = diskVal.textContent;
            const os = osSelect.options[osSelect.selectedIndex].text;
            const backup = backupToggle.checked ? 'Backup Activ' : 'Fara Backup';
            const price = '€' + totalPrice.textContent;
            
            const details = `${cpu}, ${ram}, ${disk}, OS: ${os}, ${backup}`;
            
            if (window.openOrderModal) {
                window.openOrderModal('VPS Custom Config', price, details);
            }
        });
    }
}
