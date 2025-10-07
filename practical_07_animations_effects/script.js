// Made by Hitansh Parikh - 23CS054

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeAnimationStudio();
});

function initializeAnimationStudio() {
    console.log('🎨 CSS Animation Studio - Initializing...');
    
    // Initialize all components
    initNavigation();
    initScrollAnimations();
    initPlayground();
    initParticleSystem();
    initTypewriter();
    initGalleryInteractions();
    
    console.log('✨ Animation Studio ready!');
}

// Navigation functionality
function initNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Mobile menu toggle
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            this.classList.toggle('active');
        });
        
        // Close menu when clicking on links
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            });
        });
    }
    
    // Smooth scrolling
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const offsetTop = target.offsetTop - 80;
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
    
    // Navbar background on scroll
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
        }
    });
}

// Scroll-triggered animations
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.fade-in-up');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.getAttribute('data-delay') || 0;
                setTimeout(() => {
                    entry.target.style.animationPlayState = 'running';
                }, delay);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.2,
        rootMargin: '0px 0px -50px 0px'
    });
    
    animatedElements.forEach(element => {
        element.style.animationPlayState = 'paused';
        observer.observe(element);
    });
}

// Animation Playground functionality
function initPlayground() {
    const speedSlider = document.getElementById('animationSpeed');
    const animationType = document.getElementById('animationType');
    const easing = document.getElementById('easing');
    const speedValue = document.getElementById('speedValue');
    const playgroundElement = document.getElementById('playgroundElement');
    const generatedCSS = document.getElementById('generatedCSS');
    
    if (!speedSlider || !animationType || !easing || !playgroundElement) {
        return;
    }
    
    // Update speed display
    speedSlider.addEventListener('input', function() {
        speedValue.textContent = this.value + 'x';
        updateAnimation();
    });
    
    // Update animation when controls change
    animationType.addEventListener('change', updateAnimation);
    easing.addEventListener('change', updateAnimation);
    
    function updateAnimation() {
        const speed = speedSlider.value;
        const type = animationType.value;
        const easingValue = easing.value;
        
        // Remove all animation classes
        playgroundElement.className = 'demo-element';
        
        // Add new animation class
        playgroundElement.classList.add(`playground-${type}`);
        
        // Apply animation properties
        playgroundElement.style.animationDuration = `${1/speed}s`;
        playgroundElement.style.animationTimingFunction = easingValue;
        
        // Update CSS display
        const cssCode = `
.demo-element {
    animation: ${type} ${1/speed}s ${easingValue} infinite;
}

@keyframes ${type} {
    ${getKeyframes(type)}
}`;
        
        if (generatedCSS) {
            generatedCSS.textContent = cssCode.trim();
        }
    }
    
    function getKeyframes(type) {
        const keyframes = {
            bounce: `
    0%, 20%, 53%, 80%, 100% { transform: translateY(0); }
    40%, 43% { transform: translateY(-30px); }
    70% { transform: translateY(-15px); }
    90% { transform: translateY(-4px); }`,
            rotate: `
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }`,
            scale: `
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.2); }`,
            fade: `
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }`,
            slide: `
    0%, 100% { transform: translateX(0); }
    50% { transform: translateX(30px); }`
        };
        
        return keyframes[type] || keyframes.bounce;
    }
    
    // Initial setup
    updateAnimation();
}

// Animation control functions
function playAnimation() {
    const element = document.getElementById('playgroundElement');
    if (element) {
        element.style.animationPlayState = 'running';
        showNotification('Animation playing', 'success');
    }
}

function pauseAnimation() {
    const element = document.getElementById('playgroundElement');
    if (element) {
        element.style.animationPlayState = 'paused';
        showNotification('Animation paused', 'info');
    }
}

function resetAnimation() {
    const element = document.getElementById('playgroundElement');
    if (element) {
        element.style.animation = 'none';
        element.offsetHeight; // Trigger reflow
        
        // Restore animation
        setTimeout(() => {
            const speedSlider = document.getElementById('animationSpeed');
            const animationType = document.getElementById('animationType');
            const easing = document.getElementById('easing');
            
            if (speedSlider && animationType && easing) {
                const speed = speedSlider.value;
                const type = animationType.value;
                const easingValue = easing.value;
                
                element.className = 'demo-element';
                element.classList.add(`playground-${type}`);
                element.style.animationDuration = `${1/speed}s`;
                element.style.animationTimingFunction = easingValue;
                element.style.animationPlayState = 'running';
            }
        }, 50);
        
        showNotification('Animation reset', 'warning');
    }
}

// Particle system
function initParticleSystem() {
    const particleContainer = document.getElementById('particles');
    if (!particleContainer) return;
    
    // Auto-generate particles on load
    setTimeout(() => {
        createParticles();
    }, 1000);
}

function createParticles() {
    const particleContainer = document.getElementById('particles');
    if (!particleContainer) return;
    
    // Clear existing particles
    particleContainer.innerHTML = '';
    
    const colors = ['#6c5ce7', '#a29bfe', '#fd79a8', '#00b894', '#fdcb6e'];
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        createParticle(particleContainer, colors);
    }
    
    showNotification('Particles generated!', 'success');
}

function createParticle(container, colors) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    
    // Random properties
    const size = Math.random() * 6 + 2;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const startX = Math.random() * container.offsetWidth;
    const startY = Math.random() * container.offsetHeight;
    const endX = Math.random() * container.offsetWidth;
    const endY = Math.random() * container.offsetHeight;
    const duration = Math.random() * 3 + 2;
    const delay = Math.random() * 2;
    
    // Set styles
    particle.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        background: ${color};
        left: ${startX}px;
        top: ${startY}px;
        animation: particleMove${i} ${duration}s ${delay}s ease-in-out infinite;
        box-shadow: 0 0 ${size * 2}px ${color};
    `;
    
    // Create unique keyframe animation
    const keyframes = `
        @keyframes particleMove${i} {
            0% {
                transform: translate(0, 0) scale(0);
                opacity: 0;
            }
            10% {
                opacity: 1;
                transform: scale(1);
            }
            90% {
                opacity: 1;
            }
            100% {
                transform: translate(${endX - startX}px, ${endY - startY}px) scale(0);
                opacity: 0;
            }
        }
    `;
    
    // Add keyframes to document
    const style = document.createElement('style');
    style.textContent = keyframes;
    document.head.appendChild(style);
    
    container.appendChild(particle);
    
    // Remove particle and styles after animation
    setTimeout(() => {
        if (particle.parentNode) {
            particle.parentNode.removeChild(particle);
        }
        if (style.parentNode) {
            style.parentNode.removeChild(style);
        }
    }, (duration + delay) * 1000);
}

// Typewriter effect
function initTypewriter() {
    const typewriterElement = document.querySelector('.typewriter');
    if (!typewriterElement) return;
    
    const text = 'Explore the power of CSS animations and effects';
    const speed = 100;
    
    typewriterElement.textContent = '';
    
    let i = 0;
    function typeText() {
        if (i < text.length) {
            typewriterElement.textContent += text.charAt(i);
            i++;
            setTimeout(typeText, speed);
        } else {
            // Add blinking cursor
            typewriterElement.style.borderRight = '0.15em solid #6c5ce7';
            typewriterElement.style.animation = 'blink-caret 0.75s step-end infinite';
        }
    }
    
    // Start typing after hero animation
    setTimeout(typeText, 1500);
}

// Gallery interactions
function initGalleryInteractions() {
    const galleryCards = document.querySelectorAll('.gallery-card');
    
    galleryCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            const animation = this.querySelector('.demo-animation');
            if (animation) {
                animation.style.animationPlayState = 'running';
            }
        });
        
        card.addEventListener('mouseleave', function() {
            const animation = this.querySelector('.demo-animation');
            if (animation) {
                animation.style.animationPlayState = 'paused';
            }
        });
        
        card.addEventListener('click', function() {
            const title = this.querySelector('.gallery-info h4').textContent;
            showNotification(`Viewing: ${title}`, 'info');
        });
    });
}

// Hero word animation
document.addEventListener('DOMContentLoaded', function() {
    const words = document.querySelectorAll('.hero-title .word');
    
    words.forEach((word, index) => {
        const delay = word.getAttribute('data-delay') || 0;
        word.style.animationDelay = delay + 'ms';
    });
});

// Button interactions
document.addEventListener('DOMContentLoaded', function() {
    const buttons = document.querySelectorAll('.btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            // Create ripple effect
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                background: rgba(255, 255, 255, 0.5);
                border-radius: 50%;
                left: ${x}px;
                top: ${y}px;
                transform: scale(0);
                animation: ripple 0.6s linear;
                pointer-events: none;
            `;
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
});

// Add ripple animation
const rippleCSS = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;

const style = document.createElement('style');
style.textContent = rippleCSS;
document.head.appendChild(style);

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    const colors = {
        success: '#00b894',
        error: '#e17055',
        warning: '#fdcb6e',
        info: '#6c5ce7'
    };
    
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };
    
    notification.innerHTML = `
        <i class="${icons[type]}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${colors[type]};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        z-index: 9999;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        max-width: 300px;
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto remove
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }
    }, 3000);
}

// Add playground animation classes
const playgroundCSS = `
    .playground-bounce {
        animation: playgroundBounce 1s ease infinite;
    }
    
    .playground-rotate {
        animation: playgroundRotate 1s linear infinite;
    }
    
    .playground-scale {
        animation: playgroundScale 1s ease-in-out infinite;
    }
    
    .playground-fade {
        animation: playgroundFade 1s ease-in-out infinite;
    }
    
    .playground-slide {
        animation: playgroundSlide 1s ease-in-out infinite;
    }
    
    @keyframes playgroundBounce {
        0%, 20%, 53%, 80%, 100% { transform: translateY(0); }
        40%, 43% { transform: translateY(-30px); }
        70% { transform: translateY(-15px); }
        90% { transform: translateY(-4px); }
    }
    
    @keyframes playgroundRotate {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
    
    @keyframes playgroundScale {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.2); }
    }
    
    @keyframes playgroundFade {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.3; }
    }
    
    @keyframes playgroundSlide {
        0%, 100% { transform: translateX(0); }
        50% { transform: translateX(30px); }
    }
`;

const playgroundStyle = document.createElement('style');
playgroundStyle.textContent = playgroundCSS;
document.head.appendChild(playgroundStyle);

// Performance monitoring
let performanceData = {
    loadTime: 0,
    animationCount: 0,
    particleCount: 0
};

window.addEventListener('load', function() {
    performanceData.loadTime = performance.now();
    console.log(`⚡ Page loaded in ${performanceData.loadTime.toFixed(2)}ms`);
});

// Animation performance tracking
function trackAnimation(name) {
    performanceData.animationCount++;
    console.log(`🎬 Animation triggered: ${name} (Total: ${performanceData.animationCount})`);
}

// Scroll performance optimization
let scrollTimeout;
window.addEventListener('scroll', function() {
    if (scrollTimeout) {
        clearTimeout(scrollTimeout);
    }
    
    scrollTimeout = setTimeout(function() {
        // Optimized scroll handling
    }, 10);
});

// Resize handling
function handleResize() {
    const particles = document.getElementById('particles');
    if (particles && particles.children.length > 0) {
        // Recreate particles on resize for better positioning
        setTimeout(createParticles, 100);
    }
}

let resizeTimeout;
window.addEventListener('resize', function() {
    if (resizeTimeout) {
        clearTimeout(resizeTimeout);
    }
    
    resizeTimeout = setTimeout(handleResize, 250);
});

// Easter egg - Konami code
let konamiCode = [];
const konamiSequence = [
    'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
    'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
    'KeyB', 'KeyA'
];

document.addEventListener('keydown', function(e) {
    konamiCode.push(e.code);
    
    if (konamiCode.length > konamiSequence.length) {
        konamiCode.shift();
    }
    
    if (konamiCode.join(',') === konamiSequence.join(',')) {
        activateEasterEgg();
        konamiCode = [];
    }
});

function activateEasterEgg() {
    document.body.style.animation = 'rainbow 2s infinite linear';
    showNotification('🎉 Easter egg activated! Rainbow mode!', 'success');
    
    const rainbowCSS = `
        @keyframes rainbow {
            0% { filter: hue-rotate(0deg); }
            100% { filter: hue-rotate(360deg); }
        }
    `;
    
    const easterEggStyle = document.createElement('style');
    easterEggStyle.textContent = rainbowCSS;
    document.head.appendChild(easterEggStyle);
    
    setTimeout(() => {
        document.body.style.animation = '';
        easterEggStyle.remove();
    }, 10000);
}

// Console welcome message
console.log(`
%c🎨 CSS Animation Studio %c
%cWelcome to the magical world of CSS animations!
Created with ❤️ by Hitansh Parikh (23CS054)
%c
🚀 Features:
• Advanced CSS Animations
• Interactive Playground  
• Particle Effects
• Responsive Design
• Performance Optimized

Try the Konami code for a surprise! ↑↑↓↓←→←→BA
`, 
'background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 10px; border-radius: 5px; font-weight: bold; font-size: 16px;',
'',
'color: #333; font-size: 14px; margin: 10px 0;',
'color: #666; font-size: 12px;'
);