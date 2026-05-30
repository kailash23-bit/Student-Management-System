document.addEventListener('DOMContentLoaded', () => {
    // 1. Sidebar Toggle (Mobile)
    const menuToggle = document.querySelector('.menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');

    if (menuToggle && sidebar && overlay) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
            overlay.classList.toggle('active');
        });

        overlay.addEventListener('click', () => {
            sidebar.classList.remove('active');
            overlay.classList.remove('active');
        });
    }

    // 2. Alert Auto-dismiss
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(alert => {
        setTimeout(() => {
            alert.style.opacity = '0';
            alert.style.transform = 'translateY(-10px)';
            alert.style.transition = 'opacity 0.3s, transform 0.3s';
            setTimeout(() => alert.remove(), 300);
        }, 5000);
    });

    const dismissBtns = document.querySelectorAll('.alert-dismiss');
    dismissBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.alert').remove();
        });
    });

    // 3. Photo Preview
    const photoInput = document.querySelector('input[type="file"]');
    if (photoInput) {
        photoInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    let previewDiv = document.querySelector('.current-photo');
                    if (!previewDiv) {
                        previewDiv = document.createElement('div');
                        previewDiv.className = 'current-photo mt-2';
                        photoInput.parentNode.appendChild(previewDiv);
                    }
                    previewDiv.innerHTML = `<img src="${e.target.result}" class="avatar avatar-lg"><p class="text-muted mt-1">Preview</p>`;
                }
                reader.readAsDataURL(file);
            }
        });
    }

    // 4. Animated Counters
    const counters = document.querySelectorAll('.stat-number[data-count]');
    const speed = 1500;

    counters.forEach(counter => {
        const target = +counter.getAttribute('data-count');
        const start = performance.now();

        const easeOutQuad = t => t * (2 - t);

        const animate = (currentTime) => {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / speed, 1);
            
            counter.innerText = Math.floor(easeOutQuad(progress) * target);

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                counter.innerText = target;
            }
        };

        requestAnimationFrame(animate);
    });

    // 5. Search Debounce
    const searchForm = document.querySelector('form .search-input');
    if (searchForm) {
        let timeout = null;
        searchForm.addEventListener('input', function() {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                this.closest('form').submit();
            }, 500);
        });
    }

    // 6. Delete Confirmation
    const deleteBtns = document.querySelectorAll('.btn-danger[type="submit"]');
    deleteBtns.forEach(btn => {
        if (!btn.closest('.delete-card')) { // Skip if it's already a dedicated confirmation page
            btn.addEventListener('click', function(e) {
                if (!confirm('Are you sure you want to perform this action?')) {
                    e.preventDefault();
                }
            });
        }
    });

    // 7. Active Nav Link
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === '/' && currentPath === '/') {
            link.classList.add('active');
        } else if (href !== '/' && currentPath.startsWith(href)) {
            link.classList.add('active');
        }
    });

    // 8. Form Validation Enhancement
    const forms = document.querySelectorAll('.styled-form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            if (!form.checkValidity()) {
                e.preventDefault();
                e.stopPropagation();
            }
            form.classList.add('was-validated');
        });
    });

    // 9. Table Row Animation Staggering
    const tableRows = document.querySelectorAll('.data-table tbody tr');
    tableRows.forEach((row, index) => {
        row.style.animationDelay = `${index * 50}ms`;
    });
});
