/**
 * Innovexa Digital - Main JavaScript
 * Premium Interactions: Custom Cursor, 3D Network, FAQ, Mobile Menu
 */

document.addEventListener('DOMContentLoaded', () => {
    initIcons();
    initNavbar();
    initScrollReveals();
    initNetworkBackground();
    initMobileMenu();
    initCustomCursor();
    initFAQ();
    initChatbot();
});

// --- Icons (Lucide) ---
function initIcons() {
    if (window.lucide && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
    }
}

// --- Navbar Transition ---
function initNavbar() {
    const nav = document.getElementById('main-nav');
    if (!nav) return;
    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 50);
    }, { passive: true });
}

// --- Mobile Menu ---
function initMobileMenu() {
    const openBtn = document.getElementById('mobile-open');
    const menu = document.getElementById('mobile-menu');

    function openMenu() {
        menu.classList.add('active');
        document.body.classList.add('mobile-menu-open');
    }
    function closeMenu() {
        menu.classList.remove('active');
        document.body.classList.remove('mobile-menu-open');
    }

    if (openBtn && menu) {
        // The hamburger button toggles: opens when closed, closes when open.
        openBtn.addEventListener('click', () => {
            if (menu.classList.contains('active')) {
                closeMenu();
            } else {
                openMenu();
            }
        });
    }
}

function closeMobile() {
    document.getElementById('mobile-menu').classList.remove('active');
    document.body.classList.remove('mobile-menu-open');
}

// --- Scroll Reveal Animations ---
function initScrollReveals() {
    const reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    reveals.forEach(reveal => observer.observe(reveal));
}

// --- FAQ Accordion ---
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            // Close others
            faqItems.forEach(otherItem => {
                if (otherItem !== item) otherItem.classList.remove('active');
            });
            // Toggle current
            item.classList.toggle('active');
        });
    });
}

// --- Custom Cursor Logic ---
function initCustomCursor() {
    const cursorDot = document.getElementById('cursor-dot');
    const cursorOutline = document.getElementById('cursor-outline');
    const hoverTargets = document.querySelectorAll('.hover-target, a, button, input, textarea');

    // Only run on devices with fine pointer (mouse)
    if (window.matchMedia("(pointer: fine)").matches) {
        window.addEventListener('mousemove', (e) => {
            const posX = e.clientX;
            const posY = e.clientY;

            cursorDot.style.left = `${posX}px`;
            cursorDot.style.top = `${posY}px`;

            // Add slight delay to outline for fluid feel
            cursorOutline.animate({
                left: `${posX}px`,
                top: `${posY}px`
            }, { duration: 500, fill: "forwards" });
        });

        hoverTargets.forEach(target => {
            target.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
            target.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
        });
    }
}

// --- 3D Network Background (DataX Style) ---
function initNetworkBackground() {
    const canvas = document.getElementById('network-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    
    // Configuration
    const PARTICLE_COUNT = Math.min(window.innerWidth / 10, 150);
    const CONNECTION_DISTANCE = 120;
    const MOUSE_RADIUS = 250;
    let mouse = { x: -1000, y: -1000 };

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.size = Math.random() * 2 + 1;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;

            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < MOUSE_RADIUS) {
                const forceDirectionX = dx / distance;
                const forceDirectionY = dy / distance;
                const force = (MOUSE_RADIUS - distance) / MOUSE_RADIUS;
                const pushX = forceDirectionX * force * 3;
                const pushY = forceDirectionY * force * 3;
                this.x -= pushX;
                this.y -= pushY;
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(100, 255, 218, 0.5)';
            ctx.fill();
        }
    }

    function init() {
        resize();
        particles = [];
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            particles.push(new Particle());
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < CONNECTION_DISTANCE) {
                    const opacity = (1 - (distance / CONNECTION_DISTANCE)) * 0.2;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    const gradient = ctx.createLinearGradient(particles[i].x, particles[i].y, particles[j].x, particles[j].y);
                    gradient.addColorStop(0, `rgba(100, 255, 218, ${opacity})`);
                    gradient.addColorStop(1, `rgba(14, 165, 233, ${opacity})`);
                    ctx.strokeStyle = gradient;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }

        requestAnimationFrame(animate);
    }

    window.addEventListener('resize', () => { resize(); init(); });
    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mouseleave', () => { mouse.x = -1000; mouse.y = -1000; });

    init();
    animate();
}

// --- Innovexa Digital AI Assistant (lightweight FAQ chatbot, no external API) ---
function initChatbot() {
    const toggle = document.getElementById('chatbot-toggle');
    const panel = document.getElementById('chatbot-panel');
    const messages = document.getElementById('chatbot-messages');
    const form = document.getElementById('chatbot-form');
    const input = document.getElementById('chatbot-input');
    const tooltip = document.getElementById('chatbot-tooltip');
    const tooltipClose = document.getElementById('chatbot-tooltip-close');
    const minimizeBtn = document.getElementById('chatbot-minimize');
    if (!toggle || !panel || !messages) return;

    // Works from both the homepage (root) and /pages/*.html
    const inPagesDir = window.location.pathname.includes('/pages/');
    const prefix = inPagesDir ? '' : 'pages/';
    const whatsappUrl = 'https://wa.me/923344010031';

    const knowledgeBase = [
        { keys: ['hi', 'hello', 'hey', 'salam', 'assalam'], reply: "Hey there! \uD83D\uDC4B How can I help — services, pricing, or our past work?" },
        { keys: ['thank', 'shukriya', 'thanks'], reply: "You're welcome! Let me know if there's anything else you'd like to know." },
        { keys: ['service', 'offer', 'what do you do', 'help with'], reply: "We handle Web Development, SEO, AI Automation, and Branding & Design.", link: { text: 'View Services', href: prefix + 'services.html' } },
        { keys: ['price', 'pricing', 'cost', 'how much', 'budget'], reply: "Plans start from $199 (Starter) up to $3,000+ (Premium), depending on scope.", link: { text: 'View Pricing', href: prefix + 'pricing.html' } },
        { keys: ['work', 'portfolio', 'project', 'case stud', 'example'], reply: "Here's a look at what we've built, including Aura Finance and Kinetic Commerce.", link: { text: 'View Our Work', href: prefix + 'work.html' } },
        { keys: ['long', 'timeline', 'how fast', 'turnaround'], reply: "Most projects start within 5-7 business days after our discovery call. Timelines depend on scope." },
        { keys: ['location', 'office', 'based', 'where are you'], reply: "We're based in Lahore, Pakistan, and work with clients remotely worldwide." },
        { keys: ['contact', 'talk', 'call', 'reach', 'email', 'whatsapp'], reply: "You can message us directly on WhatsApp or use our contact form — we usually reply within a few hours.", link: { text: 'Contact Us', href: prefix + 'contact.html' } },
        { keys: ['faq', 'question'], reply: "Our FAQ page covers the most common questions about working with us.", link: { text: 'View FAQ', href: prefix + 'faq.html' } },
        { keys: ['about', 'who are you', 'team'], reply: "Innovexa Digital is a Lahore-based studio building websites, automations, and brands for growing businesses.", link: { text: 'About Us', href: prefix + 'about.html' } },
    ];

    function addMessage(text, sender) {
        const div = document.createElement('div');
        div.className = 'chat-msg ' + sender;
        div.textContent = text;
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
        return div;
    }

    function addLinkToMessage(bubble, link) {
        bubble.appendChild(document.createElement('br'));
        const a = document.createElement('a');
        a.href = link.href;
        a.textContent = link.text + ' \u2192';
        bubble.appendChild(a);
    }

    function addQuickReplies(options) {
        const wrap = document.createElement('div');
        wrap.className = 'chat-quick-replies';
        options.forEach((opt) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'chat-quick-reply hover-target';
            btn.textContent = opt;
            btn.addEventListener('click', () => handleUserInput(opt));
            wrap.appendChild(btn);
        });
        messages.appendChild(wrap);
        messages.scrollTop = messages.scrollHeight;
    }

    function showTyping() {
        const div = document.createElement('div');
        div.className = 'chat-typing';
        div.innerHTML = '<span></span><span></span><span></span>';
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
        return div;
    }

    function findAnswer(text) {
        const lower = text.toLowerCase();
        return knowledgeBase.find((entry) => entry.keys.some((k) => lower.includes(k)));
    }

    function handleUserInput(text) {
        addMessage(text, 'user');
        const typingEl = showTyping();
        const delay = 500 + Math.random() * 400;
        setTimeout(() => {
            typingEl.remove();
            const match = findAnswer(text);
            if (match) {
                const bubble = addMessage(match.reply, 'bot');
                if (match.link) addLinkToMessage(bubble, match.link);
            } else {
                addMessage("I might not have that one on hand — tap \"Continue on WhatsApp\" below and our team will help directly.", 'bot');
            }
        }, delay);
    }

    function openPanel() {
        panel.classList.add('open');
        hideTooltip();
        if (!messages.dataset.greeted) {
            messages.dataset.greeted = '1';
            const typingEl = showTyping();
            setTimeout(() => {
                typingEl.remove();
                addMessage("Hi! I'm the Innovexa Digital AI Assistant \uD83D\uDC4B Ask me about our services, pricing, or past work.", 'bot');
                addQuickReplies(['Our Services', 'Pricing', 'View Our Work', 'Contact Us']);
            }, 500);
        }
    }

    function closePanel() {
        panel.classList.remove('open');
    }

    function hideTooltip() {
        if (tooltip) tooltip.classList.remove('visible');
        try { sessionStorage.setItem('InnovexaChatPrompted', '1'); } catch (e) {}
    }

    toggle.addEventListener('click', () => {
        if (panel.classList.contains('open')) {
            closePanel();
        } else {
            openPanel();
        }
    });

    if (minimizeBtn) {
        minimizeBtn.addEventListener('click', () => closePanel());
    }

    // Proactive greeting tooltip — shows once per session if the chat hasn't been opened
    if (tooltip) {
        let alreadyPrompted = false;
        try { alreadyPrompted = sessionStorage.getItem('InnovexaChatPrompted') === '1'; } catch (e) {}
        if (!alreadyPrompted) {
            setTimeout(() => {
                if (!panel.classList.contains('open')) tooltip.classList.add('visible');
            }, 3500);
            setTimeout(() => { hideTooltip(); }, 12000);
        }
        if (tooltipClose) {
            tooltipClose.addEventListener('click', (e) => {
                e.stopPropagation();
                hideTooltip();
            });
        }
        tooltip.addEventListener('click', () => openPanel());
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const val = input.value.trim();
            if (!val) return;
            handleUserInput(val);
            input.value = '';
        });
    }
}
