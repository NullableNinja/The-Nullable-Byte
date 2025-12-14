/**
 * Theme Manager for The Nullable Byte
 * Handles theme switching, persistence, and dynamic CSS loading
 */

class ThemeManager {
    constructor() {
        this.themes = {
            'zen-garden': {
                name: 'Zen Garden',
                description: 'Peaceful Japanese minimalism',
                colors: ['#7a9b76', '#a8836f', '#d4a5a5']
            },
            'modern-editorial': {
                name: 'Modern Editorial',
                description: 'Bold magazine style',
                colors: ['#3b82f6', '#f59e0b', '#8b5cf6']
            },
            'autumn-cabin': {
                name: 'Autumn Cabin',
                description: 'Cozy warm retreat',
                colors: ['#cc5500', '#f4a261', '#a8594f']
            },
            'neon-nights': {
                name: 'Neon Nights',
                description: 'Retro 80s/90s cyber',
                colors: ['#00d4ff', '#9d4edd', '#ff006e']
            },
            'true-dark': {
                name: 'True Dark',
                description: 'Cinematic monochrome',
                colors: ['#ffffff', '#808080', '#8b0000']
            }
        };
        
        this.currentTheme = this.getSavedTheme();
        this.init();
    }
    
    /**
     * Initialize theme system
     */
    init() {
        // Load theme CSS files
        this.loadThemeCSS();
        
        // Apply saved theme
        this.applyTheme(this.currentTheme);
        
        // Set up theme switcher UI
        this.setupThemeSwitcher();
        
        // Listen for theme change events
        window.addEventListener('themeChange', (e) => {
            this.handleThemeChange(e.detail.theme);
        });
    }
    
    /**
     * Load theme CSS files dynamically
     */
    loadThemeCSS() {
        const head = document.head;
        
        // Load all theme files
        Object.keys(this.themes).forEach(themeId => {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = `css/themes/${themeId}.css`;
            link.setAttribute('data-theme-css', themeId);
            head.appendChild(link);
        });
    }
    
    /**
     * Get saved theme from localStorage
     */
    getSavedTheme() {
        const saved = localStorage.getItem('nullable-byte-theme');
        return saved && this.themes[saved] ? saved : 'zen-garden';
    }
    
    /**
     * Apply a theme
     */
    applyTheme(themeId) {
        if (!this.themes[themeId]) {
            console.warn(`Theme "${themeId}" not found, using zen-garden`);
            themeId = 'zen-garden';
        }
        
        // Set data-theme attribute on html element
        document.documentElement.setAttribute('data-theme', themeId);
        
        // Save to localStorage
        localStorage.setItem('nullable-byte-theme', themeId);
        
        // Update current theme
        this.currentTheme = themeId;
        
        // Update UI if switcher exists
        this.updateSwitcherUI();
        
        // Dispatch event for other components
        window.dispatchEvent(new CustomEvent('themeApplied', {
            detail: { theme: themeId, themeData: this.themes[themeId] }
        }));
        
        console.log(`✨ Theme applied: ${this.themes[themeId].name}`);
    }
    
    /**
     * Switch to a new theme
     */
    switchTheme(themeId) {
        if (themeId === this.currentTheme) return;
        
        // Add transition class for smooth switching
        document.body.classList.add('theme-transitioning');
        
        // Apply new theme
        this.applyTheme(themeId);
        
        // Remove transition class after animation
        setTimeout(() => {
            document.body.classList.remove('theme-transitioning');
        }, 400);
    }
    
    /**
     * Set up theme switcher UI
     */
    setupThemeSwitcher() {
        const switcher = document.getElementById('theme-switcher');
        if (!switcher) return;
        
        // Create switcher HTML
        const switcherHTML = `
            <div class="theme-selector">
                <button class="theme-selector-trigger" aria-label="Choose theme">
                    <span class="theme-icon">🎨</span>
                    <span class="theme-label">${this.themes[this.currentTheme].name}</span>
                    <span class="theme-arrow">▼</span>
                </button>
                <div class="theme-dropdown">
                    ${Object.entries(this.themes).map(([id, theme]) => `
                        <button 
                            class="theme-option ${id === this.currentTheme ? 'active' : ''}" 
                            data-theme="${id}"
                            aria-label="Switch to ${theme.name}">
                            <div class="theme-preview">
                                ${theme.colors.map(color => 
                                    `<span class="theme-color" style="background: ${color}"></span>`
                                ).join('')}
                            </div>
                            <div class="theme-info">
                                <div class="theme-name">${theme.name}</div>
                                <div class="theme-description">${theme.description}</div>
                            </div>
                            ${id === this.currentTheme ? '<span class="theme-check">✓</span>' : ''}
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
        
        switcher.innerHTML = switcherHTML;
        
        // Add event listeners
        this.attachSwitcherEvents();
    }
    
    /**
     * Attach event listeners to switcher
     */
    attachSwitcherEvents() {
        const trigger = document.querySelector('.theme-selector-trigger');
        const dropdown = document.querySelector('.theme-dropdown');
        const options = document.querySelectorAll('.theme-option');
        
        if (!trigger || !dropdown) return;
        
        // Toggle dropdown
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.toggle('open');
            trigger.classList.toggle('active');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.theme-selector')) {
                dropdown.classList.remove('open');
                trigger.classList.remove('active');
            }
        });
        
        // Theme option clicks
        options.forEach(option => {
            option.addEventListener('click', () => {
                const themeId = option.dataset.theme;
                this.switchTheme(themeId);
                dropdown.classList.remove('open');
                trigger.classList.remove('active');
            });
        });
        
        // Keyboard navigation
        trigger.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                dropdown.classList.toggle('open');
            }
        });
    }
    
    /**
     * Update switcher UI to reflect current theme
     */
    updateSwitcherUI() {
        const label = document.querySelector('.theme-label');
        const options = document.querySelectorAll('.theme-option');
        
        if (label) {
            label.textContent = this.themes[this.currentTheme].name;
        }
        
        options.forEach(option => {
            const themeId = option.dataset.theme;
            const check = option.querySelector('.theme-check');
            
            if (themeId === this.currentTheme) {
                option.classList.add('active');
                if (!check) {
                    option.insertAdjacentHTML('beforeend', '<span class="theme-check">✓</span>');
                }
            } else {
                option.classList.remove('active');
                if (check) check.remove();
            }
        });
    }
    
    /**
     * Handle theme change events
     */
    handleThemeChange(themeId) {
        this.switchTheme(themeId);
    }
    
    /**
     * Get current theme
     */
    getCurrentTheme() {
        return this.currentTheme;
    }
    
    /**
     * Get theme data
     */
    getThemeData(themeId) {
        return this.themes[themeId] || null;
    }
    
    /**
     * Get all themes
     */
    getAllThemes() {
        return this.themes;
    }
}

// Initialize theme manager when DOM is ready
let themeManager;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        themeManager = new ThemeManager();
        window.themeManager = themeManager;
    });
} else {
    themeManager = new ThemeManager();
    window.themeManager = themeManager;
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThemeManager;
}

// --- True Dark Interactive Dust Particles ---
(function() {
    const PARTICLE_LAYERS = [
        { count: 8, size: 4, opacity: 0.22, speed: 0.12, blur: 3 }, // deep, more blur
        { count: 10, size: 2.5, opacity: 0.32, speed: 0.18, blur: 2 }, // mid, medium blur
        { count: 12, size: 1.5, opacity: 0.45, speed: 0.25, blur: 0.5 }, // front, slight blur
    ];
    const PARTICLE_COLOR = 'rgba(255,255,255,0.85)';
    const AVOID_RADIUS = 80; // px
    const AVOID_FORCE = 0.12; // how strongly particles avoid mouse
    let particles = [], canvas, ctx, mouse = {x:0, y:0, active:false}, animId;
    let parallax = {x:0, y:0}, targetParallax = {x:0, y:0};
    let glitchTimeout, glitchActive = false;
    let silhouettes = [], silhouetteTimeout;

    // --- Parallax ---
    function updateParallax(e) {
        // Mouse position as -1..1 for both axes
        const px = (e.clientX / window.innerWidth) * 2 - 1;
        const py = (e.clientY / window.innerHeight) * 2 - 1;
        targetParallax.x = px * 30; // max 30px shift
        targetParallax.y = py * 20; // max 20px shift
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
    }
    function animateParallax() {
        // Smoothly interpolate parallax
        parallax.x += (targetParallax.x - parallax.x) * 0.07;
        parallax.y += (targetParallax.y - parallax.y) * 0.07;
        // Move haze
        const haze = document.querySelector(':root[data-theme="true-dark"] body::before');
        if (haze) {
            document.body.style.setProperty('--haze-parallax-x', parallax.x+'px');
            document.body.style.setProperty('--haze-parallax-y', parallax.y+'px');
        }
        animId = requestAnimationFrame(animateParallax);
    }

    // --- Glitch/Flicker ---
    function triggerGlitch() {
        glitchActive = true;
        document.body.classList.add('true-dark-glitch');
        setTimeout(() => {
            document.body.classList.remove('true-dark-glitch');
            glitchActive = false;
            scheduleGlitch();
        }, 120 + Math.random()*120);
    }
    function scheduleGlitch() {
        glitchTimeout = setTimeout(triggerGlitch, 30000 + Math.random()*30000);
    }

    // --- Shadowy Silhouettes ---
    function createSilhouette() {
        // Pick a random type: branch or figure
        const type = Math.random() < 0.7 ? 'branch' : 'figure';
        const el = document.createElement('div');
        el.className = 'true-dark-silhouette ' + type;
        el.style.position = 'fixed';
        el.style.zIndex = 0;
        el.style.opacity = 0;
        el.style.pointerEvents = 'none';
        el.style.transition = 'opacity 2.5s cubic-bezier(.4,0,.2,1)';
        // Random position and size
        if (type === 'branch') {
            el.style.left = Math.random() < 0.5 ? '-8vw' : '80vw';
            el.style.top = (10 + Math.random()*60) + 'vh';
            el.style.width = (30+Math.random()*40)+'vw';
            el.style.height = (8+Math.random()*12)+'vw';
            el.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 200 50" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 40 Q 60 10 120 30 Q 180 50 200 10" stroke="rgba(255,255,255,0.07)" stroke-width="6" stroke-linecap="round"/><path d="M60 20 Q 80 5 100 20" stroke="rgba(255,255,255,0.05)" stroke-width="3"/></svg>`;
        } else {
            el.style.left = (20+Math.random()*60)+'vw';
            el.style.top = (60+Math.random()*20)+'vh';
            el.style.width = '7vw';
            el.style.height = '18vw';
            el.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 60 150" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="30" cy="40" rx="18" ry="28" fill="rgba(255,255,255,0.04)"/><rect x="18" y="68" width="24" height="60" rx="12" fill="rgba(255,255,255,0.05)"/></svg>`;
        }
        document.body.appendChild(el);
        setTimeout(()=>{el.style.opacity=0.18;}, 100);
        setTimeout(()=>{el.style.opacity=0; setTimeout(()=>el.remove(), 2500);}, 9000+Math.random()*4000);
        silhouettes.push(el);
    }
    function scheduleSilhouette() {
        silhouetteTimeout = setTimeout(()=>{
            createSilhouette();
            scheduleSilhouette();
        }, 18000 + Math.random()*18000);
    }

    // --- Particles (with parallax) ---
    function createCanvas() {
        canvas = document.createElement('canvas');
        canvas.id = 'true-dark-particles';
        canvas.style.position = 'fixed';
        canvas.style.left = 0;
        canvas.style.top = 0;
        canvas.style.width = '100vw';
        canvas.style.height = '100vh';
        canvas.style.pointerEvents = 'none';
        canvas.style.zIndex = 0;
        canvas.style.opacity = 1;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        document.body.appendChild(canvas);
        ctx = canvas.getContext('2d');
    }
    function removeCanvas() {
        if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
        canvas = null; ctx = null; particles = [];
        if (animId) cancelAnimationFrame(animId);
    }
    function randomDir() {
        const a = Math.random() * 2 * Math.PI;
        return {x: Math.cos(a), y: Math.sin(a)};
    }
    function spawnParticles() {
        particles = [];
        let layerIdx = 0;
        PARTICLE_LAYERS.forEach(layer => {
            for (let i=0; i<layer.count; ++i) {
                const pos = {
                    x: Math.random() * window.innerWidth,
                    y: Math.random() * window.innerHeight
                };
                const dir = randomDir();
                particles.push({
                    x: pos.x, y: pos.y,
                    vx: dir.x * layer.speed, vy: dir.y * layer.speed,
                    size: layer.size + Math.random()*1.5,
                    opacity: layer.opacity + Math.random()*0.08,
                    blur: layer.blur,
                    layer: layerIdx
                });
            }
            layerIdx++;
        });
    }
    function animateParticles() {
        if (!ctx) return;
        ctx.clearRect(0,0,canvas.width,canvas.height);
        for (let p of particles) {
            // Parallax offset by layer
            let px = p.x + parallax.x * (0.15 + 0.15*p.layer);
            let py = p.y + parallax.y * (0.15 + 0.15*p.layer);
            // Mouse avoidance
            if (mouse.active) {
                const dx = px - mouse.x, dy = py - mouse.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if (dist < AVOID_RADIUS) {
                    const avoid = (AVOID_RADIUS-dist)/AVOID_RADIUS * AVOID_FORCE;
                    p.vx += (dx/dist)*avoid;
                    p.vy += (dy/dist)*avoid;
                }
            }
            // Move
            p.x += p.vx;
            p.y += p.vy;
            // Wrap
            if (p.x < -20) p.x = canvas.width+20;
            if (p.x > canvas.width+20) p.x = -20;
            if (p.y < -20) p.y = canvas.height+20;
            if (p.y > canvas.height+20) p.y = -20;
            // Draw
            ctx.save();
            ctx.globalAlpha = Math.min(1, p.opacity * 1.05);
            if (p.blur) ctx.filter = `blur(${p.blur}px)`;
            ctx.beginPath();
            ctx.arc(px, py, p.size, 0, 2*Math.PI);
            ctx.fillStyle = PARTICLE_COLOR;
            ctx.fill();
            ctx.restore();
        }
        requestAnimationFrame(animateParticles);
    }
    function resizeCanvas() {
        if (!canvas) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        spawnParticles();
    }
    function mouseMove(e) {
        updateParallax(e);
        mouse.active = true;
    }
    function mouseLeave() { mouse.active = false; targetParallax.x = 0; targetParallax.y = 0; }

    // Theme activation/deactivation
    function enableEffects() {
        if (canvas) return;
        createCanvas();
        spawnParticles();
        animateParticles();
        animateParallax();
        scheduleGlitch();
        scheduleSilhouette();
        window.addEventListener('resize', resizeCanvas);
        window.addEventListener('mousemove', mouseMove);
        window.addEventListener('mouseleave', mouseLeave);
    }
    function disableEffects() {
        removeCanvas();
        if (glitchTimeout) clearTimeout(glitchTimeout);
        if (silhouetteTimeout) clearTimeout(silhouetteTimeout);
        document.body.classList.remove('true-dark-glitch');
        document.querySelectorAll('.true-dark-silhouette').forEach(el=>el.remove());
        window.removeEventListener('resize', resizeCanvas);
        window.removeEventListener('mousemove', mouseMove);
        window.removeEventListener('mouseleave', mouseLeave);
    }
    // Listen for theme changes
    window.addEventListener('themeApplied', e => {
        if (e.detail.theme === 'true-dark') {
            enableEffects();
        } else {
            disableEffects();
        }
    });
    // If already active on load
    if (document.documentElement.getAttribute('data-theme') === 'true-dark') {
        enableEffects();
    }
})();
