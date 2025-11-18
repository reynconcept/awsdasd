// Petal Animation Canvas
class PetalAnimation {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.animationId = null;
        this.lastTime = 0;
        this.frameRate = 1000 / 30; // 30fps for mobile
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // Adaptive particle count based on screen size
        const width = window.innerWidth;
        let count = 6;
        if (width >= 768) count = 20;
        else if (width >= 480) count = 14;
        else if (width >= 360) count = 10;
        
        // Reduce on low-power devices
        if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) {
            count = Math.floor(count * 0.6);
        }
        
        this.initParticles(count);
        this.animate();
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    initParticles(count) {
        this.particles = [];
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: 3 + Math.random() * 4,
                speedX: -0.5 + Math.random() * 1,
                speedY: 0.5 + Math.random() * 1.5,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: -0.02 + Math.random() * 0.04,
                opacity: 0.3 + Math.random() * 0.4
            });
        }
    }
    
    animate(currentTime = 0) {
        if (currentTime - this.lastTime < this.frameRate) {
            this.animationId = requestAnimationFrame((t) => this.animate(t));
            return;
        }
        
        this.lastTime = currentTime;
        
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Update and draw particles
        this.particles.forEach(particle => {
            // Update position
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            particle.rotation += particle.rotationSpeed;
            
            // Reset if off screen
            if (particle.y > this.canvas.height) {
                particle.y = -10;
                particle.x = Math.random() * this.canvas.width;
            }
            if (particle.x < -10) particle.x = this.canvas.width + 10;
            if (particle.x > this.canvas.width + 10) particle.x = -10;
            
            // Draw petal (stylized green-tinted sakura)
            this.ctx.save();
            this.ctx.translate(particle.x, particle.y);
            this.ctx.rotate(particle.rotation);
            this.ctx.globalAlpha = particle.opacity;
            this.ctx.fillStyle = '#A9E7CE';
            this.ctx.beginPath();
            // Simple petal shape
            this.ctx.ellipse(0, 0, particle.size, particle.size * 1.5, 0, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
        
        this.animationId = requestAnimationFrame((t) => this.animate(t));
    }
    
    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
}

// Navbar scroll behavior
let lastScroll = 0;
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll <= 0) {
        navbar.classList.remove('hidden');
        return;
    }
    
    if (currentScroll > lastScroll && currentScroll > 100) {
        navbar.classList.add('hidden');
    } else {
        navbar.classList.remove('hidden');
    }
    
    lastScroll = currentScroll;
}, { passive: true });

// Mobile menu toggle
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close menu when clicking a link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// Scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('fade-in-up');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe elements for scroll animations
document.addEventListener('DOMContentLoaded', () => {
    const animateElements = document.querySelectorAll('.portfolio-frame, .service-card, .pricing-card, .gallery-item');
    animateElements.forEach(el => {
        el.style.opacity = '0';
        observer.observe(el);
    });
});

// Portfolio iframe handling
function initPortfolioIframes() {
    const iframeContainers = document.querySelectorAll('.portfolio-iframe-container');
    
    iframeContainers.forEach(container => {
        const iframe = container.querySelector('.portfolio-iframe');
        const loading = container.querySelector('.iframe-loading');
        const fallback = container.querySelector('.iframe-fallback');
        const url = container.getAttribute('data-url');
        
        if (!iframe) return;
        
        // Set iframe source if not already set
        if (!iframe.src && url) {
            iframe.src = url;
        }
        
        // Handle iframe load
        iframe.addEventListener('load', () => {
            setTimeout(() => {
                // Check if iframe actually loaded content
                try {
                    // Try to access iframe content (will fail if X-Frame-Options blocks)
                    const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                    if (iframeDoc) {
                        iframe.classList.add('loaded');
                        if (loading) loading.classList.add('hidden');
                        // Hide thumbnail when iframe loads
                        const thumbnail = container.querySelector('.portfolio-thumbnail');
                        if (thumbnail) thumbnail.style.opacity = '0';
                    }
                } catch (e) {
                    // X-Frame-Options blocked or cross-origin
                    showFallback(container, loading, fallback, url);
                }
            }, 500);
        });
        
        // Handle iframe error
        iframe.addEventListener('error', () => {
            showFallback(container, loading, fallback, url);
        });
        
        // Timeout fallback (if iframe doesn't load within 5 seconds)
        setTimeout(() => {
            if (!iframe.classList.contains('loaded') && !fallback.classList.contains('active')) {
                // Try one more check
                try {
                    const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                    if (!iframeDoc || iframeDoc.body.children.length === 0) {
                        showFallback(container, loading, fallback, url);
                    } else {
                        iframe.classList.add('loaded');
                        if (loading) loading.classList.add('hidden');
                        // Hide thumbnail when iframe loads
                        const thumbnail = container.querySelector('.portfolio-thumbnail');
                        if (thumbnail) thumbnail.style.opacity = '0';
                    }
                } catch (e) {
                    showFallback(container, loading, fallback, url);
                }
            }
        }, 5000);
    });
}

function showFallback(container, loading, fallback, url) {
    if (loading) loading.classList.add('hidden');
    // Hide thumbnail when showing fallback
    const thumbnail = container.querySelector('.portfolio-thumbnail');
    if (thumbnail) thumbnail.style.opacity = '0';
    if (fallback) {
        fallback.classList.add('active');
        fallback.style.display = 'flex';
        // Update fallback link
        const link = fallback.querySelector('a');
        if (link) link.href = url;
    }
}

// Initialize portfolio iframes on load
document.addEventListener('DOMContentLoaded', () => {
    initPortfolioIframes();
});

// Modal functionality
const modal = document.getElementById('portfolioModal');
const modalBody = document.getElementById('modalBody');
const modalClose = document.getElementById('modalClose');

document.querySelectorAll('.btn-view-demo').forEach(btn => {
    btn.addEventListener('click', () => {
        const url = btn.getAttribute('data-url') || 'https://greenwavemotors.com/';
        const title = btn.getAttribute('data-title') || 'Portfolio Preview';
        const desc = btn.getAttribute('data-desc') || '';
        
        modalBody.innerHTML = `
            <div style="margin-bottom: 20px;">
                <h3 style="font-size: 24px; color: #E7F3EE; margin-bottom: 8px; font-family: var(--font-display);">${title}</h3>
                ${desc ? `<p style="color: #C7D1CC; margin-bottom: 20px;">${desc}</p>` : ''}
            </div>
            <div style="position: relative; width: 100%; height: 70vh; border-radius: 8px; overflow: hidden; background: #0A0E0C; border: 1px solid rgba(169,231,206,0.2);">
                <iframe 
                    src="${url}" 
                    style="width: 100%; height: 100%; border: none;"
                    title="${title}"
                    allow="fullscreen"
                ></iframe>
                <div style="position: absolute; top: 12px; right: 12px;">
                    <a href="${url}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="text-decoration: none; padding: 8px 16px; font-size: 13px;">
                        Open in New Tab
                    </a>
                </div>
            </div>
        `;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });
});

modalClose.addEventListener('click', () => {
    modal.classList.remove('active');
    document.body.style.overflow = '';
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// Swipe to dismiss modal on mobile
let touchStartY = 0;
let touchEndY = 0;

modal.addEventListener('touchstart', (e) => {
    touchStartY = e.changedTouches[0].screenY;
}, { passive: true });

modal.addEventListener('touchend', (e) => {
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
}, { passive: true });

function handleSwipe() {
    const swipeThreshold = 100;
    if (touchEndY - touchStartY > swipeThreshold) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Contact form handling with Formspree
const contactForm = document.getElementById('contactForm');
const toast = document.getElementById('toast');

contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Show loading state
    contactForm.classList.add('loading');
    const submitButton = contactForm.querySelector('.btn-submit');
    const originalButtonText = submitButton.textContent;
    submitButton.textContent = 'Sending...';
    submitButton.disabled = true;
    
    try {
        // Get form data
        const formData = new FormData(contactForm);
        
        // Submit to Formspree
        const response = await fetch('https://formspree.io/f/mnnwjpvg', {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Success
            showToast('Message sent successfully! We\'ll get back to you soon.');
            contactForm.reset();
        } else {
            // Error from Formspree
            if (data.errors) {
                showToast('Error: ' + data.errors.map(error => error.message).join(', '));
            } else {
                showToast('Something went wrong. Please try again.');
            }
        }
    } catch (error) {
        // Network error or other issue
        console.error('Form submission error:', error);
        showToast('Network error. Please check your connection and try again.');
    } finally {
        // Reset loading state
        contactForm.classList.remove('loading');
        submitButton.textContent = originalButtonText;
        submitButton.disabled = false;
    }
});

function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Pricing card selection
document.querySelectorAll('.pricing-cta').forEach(btn => {
    btn.addEventListener('click', () => {
        const pack = btn.getAttribute('data-pack');
        // Scroll to contact form and pre-select pack
        document.getElementById('pack').value = pack;
        document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
        
        // Highlight the selected pack briefly
        btn.closest('.pricing-card').style.borderColor = '#A9E7CE';
        setTimeout(() => {
            btn.closest('.pricing-card').style.borderColor = '';
        }, 2000);
    });
});

// Scroll progress indicator
const scrollProgress = document.createElement('div');
scrollProgress.className = 'scroll-progress';
document.body.appendChild(scrollProgress);

window.addEventListener('scroll', () => {
    const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (window.pageYOffset / windowHeight) * 100;
    scrollProgress.style.width = scrolled + '%';
}, { passive: true });

// Keyboard navigation for modal
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// Gallery functionality
function initGallery() {
    const galleryItems = document.querySelectorAll('.gallery-item');
    const galleryModal = document.getElementById('galleryModal');
    const galleryModalImage = document.getElementById('galleryModalImage');
    const galleryModalClose = document.getElementById('galleryModalClose');
    
    // Handle image loading
    const galleryImages = document.querySelectorAll('.gallery-image');
    galleryImages.forEach(img => {
        const container = img.closest('.gallery-image-container');
        const placeholder = container ? container.querySelector('.gallery-placeholder') : null;
        
        if (img.complete && img.naturalHeight !== 0) {
            img.classList.add('loaded');
            if (placeholder) placeholder.style.opacity = '0';
        } else {
            img.addEventListener('load', () => {
                img.classList.add('loaded');
                if (placeholder) placeholder.style.opacity = '0';
            });
            img.addEventListener('error', () => {
                // Keep placeholder if image fails to load
            });
        }
    });
    
    // Open modal on gallery item click
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            const img = item.querySelector('.gallery-image');
            if (img && img.src) {
                galleryModalImage.src = img.src;
                galleryModalImage.alt = img.alt || `Gallery image ${index + 1}`;
                galleryModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });
    
    // Close modal
    galleryModalClose.addEventListener('click', () => {
        galleryModal.classList.remove('active');
        document.body.style.overflow = '';
    });
    
    galleryModal.addEventListener('click', (e) => {
        if (e.target === galleryModal) {
            galleryModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && galleryModal.classList.contains('active')) {
            galleryModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}

// Initialize gallery on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    initGallery();
});

// Initialize petal animation (only if not reduced motion)
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const petalCanvas = document.getElementById('petalCanvas');
    if (petalCanvas) {
        const petalAnim = new PetalAnimation(petalCanvas);
        
        // Cleanup on page unload
        window.addEventListener('beforeunload', () => {
            petalAnim.destroy();
        });
    }
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            const offsetTop = target.offsetTop - 56; // Account for fixed navbar
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Active section highlighting in navbar
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.pageYOffset >= sectionTop - 100) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}, { passive: true });

// Form field focus behavior (keyboard-aware on mobile)
const formFields = document.querySelectorAll('.contact-form input, .contact-form textarea, .contact-form select');
formFields.forEach(field => {
    field.addEventListener('focus', () => {
        // Scroll field into view with offset for mobile keyboard
        setTimeout(() => {
            field.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 300);
    });
});

// Performance: Reduce animations on low-end devices
if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) {
    document.documentElement.style.setProperty('--duration-default', '200ms');
}

// Battery saver detection (reduce animations)
if (navigator.getBattery) {
    navigator.getBattery().then(battery => {
        if (battery.level < 0.2 || !battery.charging) {
            // Reduce particle count or disable some animations
            const petalCanvas = document.getElementById('petalCanvas');
            if (petalCanvas) {
                petalCanvas.style.opacity = '0.3';
            }
        }
    });
}

