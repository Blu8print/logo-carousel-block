document.addEventListener('DOMContentLoaded', function() {

    class LogoCarouselBlock {
        constructor(container) {
            this.container = container;
            this.track = container.querySelector('.lcb-track');
            this.logos = container.querySelectorAll('.lcb-logo-item');
            this.wrapper = container.closest('.lcb-scroller-wrapper');

            // Settings from data attributes
            this.autoScroll = container.dataset.autoScroll === 'true';
            this.scrollSpeed = parseInt(container.dataset.scrollSpeed) || 30;
            this.logosDesktop = parseInt(container.dataset.logosDesktop) || 4;
            this.logosTablet = parseInt(container.dataset.logosTablet) || 3;
            this.logosMobile = parseInt(container.dataset.logosMobile) || 2;

            this.originalLogosCount = this.logos.length;
            this.logoWidth = 0;
            this.distance = 0;
            this.pxPerSecond = 0;

            // rAF animation state
            this.x = 0;
            this.rafId = null;
            this.lastTimestamp = null;
            this.manuallyPaused = false;
            this.isVisible = true;

            // Bind tick once to avoid creating a new function on every frame
            this._tick = this.tick.bind(this);

            this.init();
        }

        init() {
            if (this.originalLogosCount === 0) return;

            // Apply layout constraints inline before any CSS loads
            this.container.style.overflow = 'hidden';
            this.container.style.maxWidth = '100%';

            const blockEl = this.container.closest('.wp-block-logo-carousel-block-carousel');
            this.blockEl = blockEl || null;
            if (blockEl) {
                blockEl.style.minWidth = '0';
                blockEl.style.maxWidth = '100%';
                blockEl.style.overflow = 'hidden';
            }

            if (this.wrapper) {
                this.wrapper.style.overflow = 'hidden';
                this.wrapper.style.maxWidth = '100%';
            }

            // Walk up to find the nearest flex/grid ancestor and apply min-width:0.
            // Fixes overflow when the block is inside a Gutenberg Columns block.
            let flexItem = blockEl || this.container;
            while (flexItem.parentElement && flexItem.parentElement !== document.body) {
                const parentDisplay = getComputedStyle(flexItem.parentElement).display;
                if (parentDisplay === 'flex' || parentDisplay === 'grid' ||
                    parentDisplay === 'inline-flex' || parentDisplay === 'inline-grid') {
                    flexItem.style.minWidth = '0';
                    break;
                }
                flexItem = flexItem.parentElement;
            }

            this.duplicateLogos();

            // Resize: recalculate dimensions and restart from x=0
            const handleResize = this.debounce(() => {
                this.stopAnimation();

                this.logos.forEach(logo => {
                    logo.style.flex = '0 0 0px';
                    logo.style.width = '0px';
                });

                void this.track.offsetWidth; // force reflow

                this.setupResponsive();
                this.x = 0;
                this.track.style.transform = 'translateX(0)';

                if (this.autoScroll) {
                    this.startAnimation();
                }
            }, 250);

            window.addEventListener('resize', handleResize);

            // Pause on hover, resume on leave
            this.container.addEventListener('mouseenter', () => {
                if (this.autoScroll) {
                    this.manuallyPaused = true;
                    this.stopAnimation();
                }
            });

            this.container.addEventListener('mouseleave', () => {
                if (this.autoScroll) {
                    this.manuallyPaused = false;
                    this.startAnimation();
                }
            });

            // Pause when scrolled off screen, resume when back in view
            if ('IntersectionObserver' in window) {
                const observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            this.isVisible = true;
                            if (this.autoScroll && !this.manuallyPaused) {
                                this.startAnimation();
                            }
                        } else {
                            this.isVisible = false;
                            this.stopAnimation();
                        }
                    });
                }, { threshold: 0 });

                observer.observe(this.container);
            }

            // Double rAF ensures the browser has applied layout before measuring widths
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    this.setupResponsive();

                    if (this.autoScroll) {
                        this.startAnimation();
                    }
                });
            });
        }

        duplicateLogos() {
            // Clone enough sets so the track is always fully filled at the widest breakpoint.
            // The rAF loop scrolls exactly one original set, so the reset is seamless.
            const maxLogosPerView = Math.max(this.logosDesktop, this.logosTablet, this.logosMobile);
            const numClonesNeeded = Math.max(1, Math.ceil(maxLogosPerView / this.originalLogosCount));

            const originalLogos = Array.from(this.logos);
            for (let i = 0; i < numClonesNeeded; i++) {
                originalLogos.forEach(logo => {
                    const clone = logo.cloneNode(true);
                    this.track.appendChild(clone);
                });
            }

            this.logos = this.track.querySelectorAll('.lcb-logo-item');

            // Prevent natural image sizes from causing layout issues before setupResponsive runs
            this.logos.forEach(logo => {
                logo.style.flex = '0 0 0px';
                logo.style.width = '0px';
                logo.style.overflow = 'hidden';
            });
        }

        setupResponsive() {
            const width = this.container.offsetWidth;
            if (!width || width > 10000) return;

            let logosPerView;
            if (width <= 768) {
                logosPerView = this.logosMobile;
            } else if (width <= 1024) {
                logosPerView = this.logosTablet;
            } else {
                logosPerView = this.logosDesktop;
            }

            const logoWidth = width / logosPerView;

            this.logos.forEach(logo => {
                logo.style.flex = `0 0 ${logoWidth}px`;
                logo.style.width = `${logoWidth}px`;
            });

            this.logoWidth = logoWidth;
            this.distance = this.originalLogosCount * logoWidth;
            this.pxPerSecond = this.scrollSpeed * 5;
        }

        tick(timestamp) {
            // Skip movement until dimensions are calculated
            if (this.lastTimestamp !== null && this.distance && this.pxPerSecond) {
                const delta = timestamp - this.lastTimestamp;
                this.x -= this.pxPerSecond * (delta / 1000);

                // x += distance (not x = 0) preserves any sub-pixel overshoot
                if (this.x <= -this.distance) {
                    this.x += this.distance;
                }

                this.track.style.transform = `translateX(${this.x}px)`;
            }

            this.lastTimestamp = timestamp;
            this.rafId = requestAnimationFrame(this._tick);
        }

        startAnimation() {
            // Don't start if already running, manually paused, or off-screen
            if (this.rafId || this.manuallyPaused || !this.isVisible) return;
            this.lastTimestamp = null;
            this.rafId = requestAnimationFrame(this._tick);
        }

        stopAnimation() {
            if (this.rafId) {
                cancelAnimationFrame(this.rafId);
                this.rafId = null;
            }
            // Reset lastTimestamp so resume doesn't accumulate pause duration as movement
            this.lastTimestamp = null;
        }

        debounce(func, wait) {
            let timeout;
            return function(...args) {
                clearTimeout(timeout);
                timeout = setTimeout(() => func(...args), wait);
            };
        }
    }

    document.querySelectorAll('.lcb-container').forEach(container => {
        new LogoCarouselBlock(container);
    });

});
