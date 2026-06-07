/**
 * Segregative — Rich Futuristic Graphics System
 * High-density, premium canvas + CSS effects
 * Designed to feel expensive, clean, and tech-forward
 */

(function () {
  // =====================================================
  // RICH HERO CANVAS — Data Segregation Field
  // =====================================================
  let heroCanvas = null;
  let heroCtx = null;
  let particles = [];
  let animationFrame = null;
  let isRunning = false;
  let mouse = { x: null, y: null, active: false };

  const HERO_CONFIG = {
    particleCount: 205,
    connectionDistance: 92,
    leadAttraction: 0.022,
    mouseForce: 0.065,
    noiseSpeed: 0.42,
    leadSpeed: 0.78,
    leadColor: '#10b981',
    brightLead: '#a3e635',
    noiseColor: '#3f3f46',
    hubColor: '#4ade80',
    lineLead: 'rgba(16, 185, 129, 0.32)',
    lineMixed: 'rgba(16, 185, 129, 0.13)',
    lineNoise: 'rgba(63, 63, 70, 0.22)',
    fieldColor: 'rgba(16, 185, 129, 0.06)',
  };

  class RichParticle {
    constructor(w, h) {
      this.reset(w, h, Math.random() > 0.71); // ~29% start clean
    }

    reset(w, h, forceLead = false) {
      this.x = Math.random() * w;
      this.y = Math.random() * h;
      this.isLead = forceLead || Math.random() < 0.29;
      this.isHub = this.isLead && Math.random() < 0.09; // rare bright hubs

      this.vx = (Math.random() - 0.5) * (this.isLead ? HERO_CONFIG.leadSpeed : HERO_CONFIG.noiseSpeed);
      this.vy = (Math.random() - 0.5) * (this.isLead ? HERO_CONFIG.leadSpeed : HERO_CONFIG.noiseSpeed);

      this.size = this.isHub ? (3.8 + Math.random() * 1.6) :
                  this.isLead ? (1.75 + Math.random() * 1.35) :
                                (1.0 + Math.random() * 1.55);

      this.alpha = this.isHub ? 0.95 : this.isLead ? 0.88 : 0.48 + Math.random() * 0.38;
      this.pulse = Math.random() * Math.PI * 2;
      this.hubPulseSpeed = 0.035 + Math.random() * 0.02;

      // Target zone (right side clean area)
      this.targetX = w * (0.61 + Math.random() * 0.29);
      this.targetY = h * (0.28 + Math.random() * 0.44);

      this.conversion = this.isLead ? 99999 : 140 + Math.random() * 380;
    }

    update(w, h, mouseX, mouseY) {
      const cfg = HERO_CONFIG;

      // === Segregation Field (center vertical band) ===
      const fieldCenter = w * 0.48;
      const fieldWidth = w * 0.11;
      const inField = Math.abs(this.x - fieldCenter) < fieldWidth;

      if (!this.isLead && inField && Math.random() < 0.055) {
        this.isLead = true;
        this.alpha = 0.86;
        this.size = Math.max(this.size, 1.9);
        this.targetX = w * (0.61 + Math.random() * 0.29);
        this.targetY = h * (0.28 + Math.random() * 0.44);
        this.conversion = 99999;
      }

      if (this.isLead) {
        // Leads strongly pulled to clean zone + slight upward flow
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y + Math.sin(Date.now() / 900 + this.x) * 6;
        this.vx = this.vx * 0.92 + dx * cfg.leadAttraction;
        this.vy = this.vy * 0.92 + dy * cfg.leadAttraction * 0.7;
      } else {
        // Noise — chaotic but slightly repelled from clean zone
        this.vx += (Math.random() - 0.5) * 0.16;
        this.vy += (Math.random() - 0.5) * 0.16;

        const distToField = Math.abs(this.x - fieldCenter);
        if (distToField < fieldWidth * 1.4) {
          this.vx += (this.x > fieldCenter ? 0.8 : -0.8) * 0.018;
        }
      }

      // === Mouse Interaction (rich premium feel) ===
      if (mouseX != null && mouseY != null) {
        const dx = this.x - mouseX;
        const dy = this.y - mouseY;
        const dist = Math.hypot(dx, dy) || 1;

        if (dist < 170) {
          const force = (1 - dist / 170) * cfg.mouseForce;
          this.vx += (dx / dist) * force * (this.isLead ? 0.6 : 1.1);
          this.vy += (dy / dist) * force * (this.isLead ? 0.6 : 1.1);
        }
      }

      this.x += this.vx;
      this.y += this.vy;

      // Soft containment
      const pad = 6;
      if (this.x < pad) { this.x = pad; this.vx = Math.abs(this.vx) * 0.6; }
      if (this.x > w - pad) { this.x = w - pad; this.vx = -Math.abs(this.vx) * 0.6; }
      if (this.y < pad) { this.y = pad; this.vy = Math.abs(this.vy) * 0.6; }
      if (this.y > h - pad) { this.y = h - pad; this.vy = -Math.abs(this.vy) * 0.6; }

      // Friction + slight lead flow
      const fric = this.isLead ? 0.978 : 0.986;
      this.vx *= fric;
      this.vy *= fric;

      if (this.isHub) {
        this.pulse = (this.pulse + this.hubPulseSpeed) % (Math.PI * 2);
      }
    }

    draw(ctx, w, h) {
      ctx.save();
      const cfg = HERO_CONFIG;

      // Stronger glow on hubs and leads
      if (this.isLead) {
        ctx.shadowColor = this.isHub ? cfg.hubColor : cfg.leadColor;
        ctx.shadowBlur = this.isHub ? 16 : 9;
      }

      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.isHub ? cfg.hubColor : (this.isLead ? cfg.leadColor : cfg.noiseColor);

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();

      // Bright core on leads
      if (this.isLead) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = this.isHub ? '#d9f99d' : cfg.brightLead;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * (this.isHub ? 0.42 : 0.36), 0, Math.PI * 2);
        ctx.fill();
      }

      // Pulsing ring on hubs
      if (this.isHub) {
        const ringSize = this.size * (1.9 + Math.sin(this.pulse) * 0.35);
        ctx.strokeStyle = 'rgba(163, 230, 53, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, ringSize, 0, Math.PI * 2);
        ctx.stroke();

        // Second outer ring occasionally
        if (Math.sin(this.pulse * 1.7) > 0.6) {
          ctx.strokeStyle = 'rgba(163, 230, 53, 0.22)';
          ctx.beginPath();
          ctx.arc(this.x, this.y, ringSize * 1.45, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  function drawRichBackground(ctx, w, h) {
    // Deep grid
    ctx.strokeStyle = 'rgba(63, 63, 70, 0.055)';
    ctx.lineWidth = 1;
    const g = 32;
    for (let x = g; x < w; x += g) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = g; y < h; y += g) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Holographic Segregation Field (center band)
    const fieldX = w * 0.48;
    const fieldW = w * 0.115;

    const grad = ctx.createLinearGradient(fieldX - fieldW, 0, fieldX + fieldW, 0);
    grad.addColorStop(0, 'rgba(16,185,129,0.00)');
    grad.addColorStop(0.5, HERO_CONFIG.fieldColor);
    grad.addColorStop(1, 'rgba(16,185,129,0.00)');

    ctx.fillStyle = grad;
    ctx.fillRect(fieldX - fieldW, 0, fieldW * 2, h);

    // Vertical energy lines inside the field
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.13)';
    ctx.lineWidth = 1.5;
    const t = Date.now() / 380;
    for (let i = -2; i <= 2; i++) {
      const lx = fieldX + i * 11;
      ctx.beginPath();
      ctx.moveTo(lx, (t * 18 + i * 60) % h);
      ctx.lineTo(lx, ((t * 18 + i * 60) % h) + h * 0.28);
      ctx.stroke();
    }
  }

  function drawConnections(ctx, w, h) {
    const maxDist = HERO_CONFIG.connectionDistance;

    for (let i = 0; i < particles.length; i++) {
      const p1 = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const d = Math.hypot(dx, dy);

        if (d > maxDist || d < 3) continue;

        const a = (1 - d / maxDist) * 0.85;

        if (p1.isLead && p2.isLead) {
          ctx.strokeStyle = HERO_CONFIG.lineLead;
          ctx.lineWidth = p1.isHub || p2.isHub ? 1.6 : 1.1;
          ctx.globalAlpha = a * (p1.isHub || p2.isHub ? 0.95 : 0.82);
        } else if (p1.isLead || p2.isLead) {
          ctx.strokeStyle = HERO_CONFIG.lineMixed;
          ctx.lineWidth = 0.85;
          ctx.globalAlpha = a * 0.55;
        } else {
          ctx.strokeStyle = HERO_CONFIG.lineNoise;
          ctx.lineWidth = 0.7;
          ctx.globalAlpha = a * 0.6;
        }

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1;
  }

  function animateHero() {
    if (!heroCtx || !heroCanvas || !isRunning) return;

    const w = heroCanvas.width;
    const h = heroCanvas.height;

    heroCtx.clearRect(0, 0, w, h);

    drawRichBackground(heroCtx, w, h);

    const mx = mouse.active ? mouse.x : null;
    const my = mouse.active ? mouse.y : null;

    // Update & draw particles
    for (let i = 0; i < particles.length; i++) {
      particles[i].update(w, h, mx, my);
      particles[i].draw(heroCtx, w, h);
    }

    drawConnections(heroCtx, w, h);

    // Occasional large clean-zone bloom
    if (Math.random() < 0.022) {
      const leads = particles.filter(p => p.isLead);
      if (leads.length) {
        const p = leads[Math.floor(Math.random() * leads.length)];
        heroCtx.save();
        heroCtx.strokeStyle = 'rgba(163, 230, 53, 0.18)';
        heroCtx.lineWidth = 2.5;
        heroCtx.beginPath();
        heroCtx.arc(p.x, p.y, 26 + Math.random() * 14, 0, Math.PI * 2);
        heroCtx.stroke();
        heroCtx.restore();
      }
    }

    animationFrame = requestAnimationFrame(animateHero);
  }

  function startHeroCanvas(canvasElement) {
    heroCanvas = canvasElement;
    if (!heroCanvas) return;

    heroCtx = heroCanvas.getContext('2d', { alpha: true, desynchronized: true });

    function resize() {
      const rect = heroCanvas.getBoundingClientRect();
      heroCanvas.width = Math.floor(rect.width * (window.devicePixelRatio || 1));
      heroCanvas.height = Math.floor(rect.height * (window.devicePixelRatio || 1));
      heroCtx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
    }
    resize();

    particles = [];
    for (let i = 0; i < HERO_CONFIG.particleCount; i++) {
      particles.push(new RichParticle(heroCanvas.width, heroCanvas.height));
    }

    isRunning = true;
    if (animationFrame) cancelAnimationFrame(animationFrame);
    animateHero();

    // Mouse interaction
    const rect = () => heroCanvas.getBoundingClientRect();

    heroCanvas.addEventListener('mousemove', (e) => {
      const r = rect();
      mouse.x = (e.clientX - r.left);
      mouse.y = (e.clientY - r.top);
      mouse.active = true;
    });

    heroCanvas.addEventListener('mouseleave', () => {
      mouse.active = false;
    });

    // Touch support
    heroCanvas.addEventListener('touchmove', (e) => {
      if (!e.touches.length) return;
      const r = rect();
      mouse.x = e.touches[0].clientX - r.left;
      mouse.y = e.touches[0].clientY - r.top;
      mouse.active = true;
      e.preventDefault();
    }, { passive: false });

    heroCanvas.addEventListener('touchend', () => { mouse.active = false; });

    // Resize handling
    let t;
    window.addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(() => {
        if (!heroCanvas || !isRunning) return;
        const oldW = heroCanvas.width;
        const oldH = heroCanvas.height;
        resize();

        const sx = heroCanvas.width / oldW;
        const sy = heroCanvas.height / oldH;

        particles.forEach(p => {
          p.x *= sx; p.y *= sy;
          p.targetX *= sx; p.targetY *= sy;
        });
      }, 90);
    });

    // Pause when hidden
    document.addEventListener('visibilitychange', () => {
      isRunning = !document.hidden;
      if (isRunning) animateHero();
    });
  }

  // =====================================================
  // RICH PROCESS FLOW CANVAS (for How It Works)
  // =====================================================
  function createProcessFlowCanvas(container) {
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.width = 920;
    canvas.height = 92;
    canvas.style.width = '100%';
    canvas.style.height = '92px';
    canvas.style.maxWidth = '920px';
    canvas.style.opacity = '0.95';
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let frame = 0;

    const stages = [
      { label: 'Select List', x: 140 },
      { label: 'Pay Securely', x: 460 },
      { label: 'Download', x: 780 }
    ];

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background track
      ctx.strokeStyle = 'rgba(63,63,70,0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(70, 46);
      ctx.lineTo(850, 46);
      ctx.stroke();

      // Flowing particles along the track
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.5;
      const t = frame * 0.9;

      for (let s = 0; s < 3; s++) {
        const progress = ((t + s * 110) % 780) / 780;
        const x = 70 + progress * 780;
        const y = 46 + Math.sin((t + s * 40) / 18) * 3.5;

        ctx.beginPath();
        ctx.moveTo(x - 18, y);
        ctx.lineTo(x + 9, y);
        ctx.stroke();

        // Head glow
        ctx.fillStyle = '#a3e635';
        ctx.beginPath();
        ctx.arc(x + 9, y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stage nodes
      stages.forEach((stage, i) => {
        const active = ((frame / 28) % 3) < i + 0.6;

        // Node
        ctx.fillStyle = active ? '#10b981' : '#3f3f46';
        ctx.beginPath();
        ctx.arc(stage.x, 46, 11, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.arc(stage.x, 46, 5.5, 0, Math.PI * 2);
        ctx.fill();

        // Label
        ctx.fillStyle = active ? '#e4e4e7' : '#52525b';
        ctx.font = '600 12px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(stage.label, stage.x, 78);
      });

      frame++;
      requestAnimationFrame(draw);
    }
    draw();
  }

  // =====================================================
  // MINI CONSTELLATION (rich lead visualization on cards)
  // =====================================================
  function createMiniConstellation(canvas, leadCount = 4200) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width = 92;
    const h = canvas.height = 42;

    const count = Math.min(14, Math.max(6, Math.floor(leadCount / 900)));
    const dots = [];

    for (let i = 0; i < count; i++) {
      dots.push({
        x: 8 + Math.random() * (w - 16),
        y: 6 + Math.random() * (h - 12),
        r: 1.1 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2
      });
    }

    function render() {
      ctx.clearRect(0, 0, w, h);

      // faint connections
      ctx.strokeStyle = 'rgba(16,185,129,0.25)';
      ctx.lineWidth = 0.7;
      for (let i = 0; i < dots.length; i++) {
        for (let j = i + 1; j < dots.length; j++) {
          const d = Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y);
          if (d < 38) {
            ctx.globalAlpha = (1 - d / 38) * 0.7;
            ctx.beginPath();
            ctx.moveTo(dots[i].x, dots[i].y);
            ctx.lineTo(dots[j].x, dots[j].y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;

      // dots
      const t = Date.now() / 420;
      dots.forEach((d, idx) => {
        const pulse = Math.sin(t + d.phase) * 0.5 + 1;
        ctx.fillStyle = idx % 3 === 0 ? '#a3e635' : '#10b981';
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * pulse * 0.9, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    const interval = setInterval(render, 110);
    render();

    // cleanup helper
    canvas._cleanup = () => clearInterval(interval);
    return canvas;
  }

  // =====================================================
  // RICH SUCCESS DELIVERY ANIMATION (in purchase modal)
  // =====================================================
  function createSuccessDelivery(container) {
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 110;
    canvas.style.width = '240px';
    canvas.style.height = '110px';
    canvas.style.margin = '8px auto 4px';
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let t = 0;
    let running = true;

    const fileX = 165;
    const fileY = 52;

    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background subtle grid
      ctx.strokeStyle = 'rgba(63,63,70,0.2)';
      ctx.lineWidth = 1;
      for (let x = 12; x < 110; x += 11) {
        ctx.beginPath(); ctx.moveTo(x, 12); ctx.lineTo(x, 98); ctx.stroke();
      }

      // Particles rushing toward file
      const speed = 2.8;
      for (let i = 0; i < 19; i++) {
        const phase = (t * 1.6 + i * 13) % 95;
        const px = 28 + (phase / 95) * (fileX - 38);
        const py = 22 + Math.sin(phase / 9 + i) * 19 + (i % 3) * 2;

        ctx.fillStyle = i % 4 === 0 ? '#a3e635' : '#10b981';
        ctx.globalAlpha = 0.7 + Math.sin(phase / 4) * 0.3;
        ctx.fillRect(px, py, 2.6, 2.6);
      }
      ctx.globalAlpha = 1;

      // Stylized file icon
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.rect(fileX - 22, fileY - 28, 46, 56);
      ctx.fill();
      ctx.stroke();

      // File lines (data rows)
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) {
        const ly = fileY - 16 + i * 9;
        ctx.beginPath();
        ctx.moveTo(fileX - 14, ly);
        ctx.lineTo(fileX + (i === 2 ? 3 : 13), ly);
        ctx.stroke();
      }

      // "XLS" badge
      ctx.fillStyle = '#10b981';
      ctx.font = '700 9px Inter, system-ui';
      ctx.fillText('.XLS', fileX - 11, fileY + 20);

      // Incoming data glow
      ctx.strokeStyle = 'rgba(163,230,53,0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(fileX - 8, fileY, 19 + Math.sin(t / 5) * 4, 0, Math.PI * 2);
      ctx.stroke();

      t += 1;
      requestAnimationFrame(draw);
    }

    draw();

    // Stop after some time
    setTimeout(() => { running = false; }, 5200);
  }

  // =====================================================
  // CSS INJECTION — Rich Premium Styles
  // =====================================================
  const richStyles = document.createElement('style');
  richStyles.textContent = `
    /* Rich holographic & depth effects */
    .holo-border {
      position: relative;
    }
    .holo-border::before {
      content: '';
      position: absolute;
      inset: -1px;
      border-radius: inherit;
      padding: 1px;
      background: linear-gradient(145deg, rgba(16,185,129,0.35), transparent 35%, rgba(163,230,53,0.18) 65%, transparent);
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      pointer-events: none;
    }

    .premium-card {
      transition: transform .2s cubic-bezier(.23,1,.32,1), box-shadow .2s ease;
      box-shadow: 0 4px 12px -2px rgb(0 0 0 / 0.2),
                  0 0 0 1px rgba(63,63,70,0.6);
    }
    .premium-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 18px 32px -12px rgb(0 0 0 / 0.35),
                  0 0 0 1px rgba(16,185,129,0.15);
    }

    .rich-glow {
      box-shadow: 0 0 0 1px rgba(16,185,129,.12),
                  0 0 45px -12px rgba(16,185,129,.22);
    }

    .data-stream {
      background: linear-gradient(
        90deg,
        transparent,
        rgba(16,185,129,0.07) 30%,
        rgba(163,230,53,0.11) 50%,
        rgba(16,185,129,0.07) 70%,
        transparent
      );
      background-size: 220% 100%;
      animation: data-stream 3.8s linear infinite;
    }

    @keyframes data-stream {
      0% { background-position: 180% 50%; }
      100% { background-position: -80% 50%; }
    }

    .section-glow {
      position: relative;
    }
    .section-glow::after {
      content: '';
      position: absolute;
      top: -40%;
      left: 10%;
      width: 80%;
      height: 70%;
      background: radial-gradient(circle at 50% 30%, rgba(16,185,129,0.035), transparent 70%);
      pointer-events: none;
      z-index: -1;
    }
  `;
  document.head.appendChild(richStyles);

  // =====================================================
  // RICH TEXT ANIMATIONS (Futuristic Premium)
  // =====================================================

  // Inject additional CSS for text animations
  const textAnimStyles = document.createElement('style');
  textAnimStyles.textContent = `
    .text-reveal-word,
    .text-reveal-char {
      display: inline-block;
      opacity: 0;
      transform: translateY(18px);
      transition: transform 0.6s cubic-bezier(0.23, 1, 0.32, 1),
                  opacity 0.5s ease;
      will-change: transform, opacity;
    }
    .text-reveal-word.revealed,
    .text-reveal-char.revealed {
      opacity: 1;
      transform: translateY(0);
    }

    .text-reveal-glow .text-reveal-word.revealed,
    .text-reveal-glow .text-reveal-char.revealed {
      text-shadow: 0 0 8px rgba(16, 185, 129, 0.45),
                   0 0 18px rgba(16, 185, 129, 0.25);
    }

    .text-glitch {
      position: relative;
      animation: subtle-glitch 420ms steps(1) forwards;
    }

    @keyframes subtle-glitch {
      0%   { transform: translate(0); }
      20%  { transform: translate(-1.5px, 1px); }
      40%  { transform: translate(1.5px, -1px); }
      60%  { transform: translate(-1px, 1.5px); }
      80%  { transform: translate(1px, -1px); }
      100% { transform: translate(0); }
    }

    .typewriter-caret::after {
      content: '▌';
      display: inline-block;
      margin-left: 2px;
      animation: typewriter-blink 650ms step-end infinite;
      color: #10b981;
    }
    @keyframes typewriter-blink {
      50% { opacity: 0; }
    }

    .stat-number {
      font-variant-numeric: tabular-nums;
      transition: color 0.2s ease;
    }
  `;
  document.head.appendChild(textAnimStyles);

  /**
   * Split text into words or characters and reveal with stagger
   */
  function animateTextReveal(element, options = {}) {
    if (!element) return;

    const {
      type = 'word',           // 'word' | 'char'
      delay = 35,              // ms between items
      duration = 620,
      glow = true,
      trigger = 'immediate'    // 'immediate' | 'scroll'
    } = options;

    const originalText = element.textContent.trim();
    element.textContent = ''; // clear

    const wrapperClass = type === 'word' ? 'text-reveal-word' : 'text-reveal-char';
    const items = [];

    if (type === 'word') {
      originalText.split(/\s+/).forEach((word, i) => {
        const span = document.createElement('span');
        span.className = wrapperClass;
        span.textContent = word + (i < originalText.split(/\s+/).length - 1 ? ' ' : '');
        span.style.transitionDelay = `${i * delay}ms`;
        element.appendChild(span);
        items.push(span);
      });
    } else {
      // character mode (great for taglines)
      [...originalText].forEach((char, i) => {
        const span = document.createElement('span');
        span.className = wrapperClass;
        span.textContent = char;
        span.style.transitionDelay = `${i * (delay / 1.6)}ms`;
        element.appendChild(span);
        items.push(span);
      });
    }

    if (glow) element.classList.add('text-reveal-glow');

    const reveal = () => {
      items.forEach((el, idx) => {
        setTimeout(() => {
          el.classList.add('revealed');
        }, idx * (type === 'word' ? delay : delay / 1.6));
      });
    };

    if (trigger === 'scroll') {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            reveal();
            observer.disconnect();
          }
        });
      }, { threshold: 0.6 });
      observer.observe(element);
    } else {
      // immediate
      // Use requestAnimationFrame so initial styles apply first
      requestAnimationFrame(() => {
        setTimeout(reveal, 80);
      });
    }

    // Store original for potential reset
    element._originalText = originalText;
  }

  /**
   * Smooth animated counter (for stats, lead counts, etc.)
   */
  function animateCounter(element, targetValue, options = {}) {
    if (!element) return;

    const {
      duration = 1350,
      prefix = '',
      suffix = '',
      easing = 'easeOut'
    } = options;

    const start = 0;
    const end = parseInt(String(targetValue).replace(/[^0-9]/g, ''), 10) || 0;
    const startTime = performance.now();

    const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easing === 'easeOut' ? easeOutCubic(progress) : progress;

      const current = Math.floor(start + (end - start) * eased);

      // Format with commas
      element.textContent = prefix + current.toLocaleString() + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = prefix + end.toLocaleString() + suffix;
        // Optional final glow pulse
        element.style.transition = 'color 180ms ease';
        element.style.color = '#a3e635';
        setTimeout(() => {
          element.style.color = '';
        }, 420);
      }
    }

    requestAnimationFrame(update);
  }

  /**
   * Typewriter effect (very cyber/futuristic)
   */
  function typewriterEffect(element, text, speed = 38) {
    if (!element) return;

    element.textContent = '';
    element.classList.add('typewriter-caret');

    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        element.textContent += text.charAt(i);
        i++;
      } else {
        clearInterval(interval);
        // Remove caret after a moment
        setTimeout(() => {
          element.classList.remove('typewriter-caret');
        }, 650);
      }
    }, speed);
  }

  /**
   * Subtle glitch on text (use sparingly for emphasis)
   */
  function subtleGlitch(element, duration = 420) {
    if (!element) return;
    element.classList.add('text-glitch');
    setTimeout(() => {
      element.classList.remove('text-glitch');
    }, duration);
  }

  // =====================================================
  // PUBLIC API
  // =====================================================
  window.SegFuturistic = {
    startHeroCanvas,
    createProcessFlowCanvas,
    createMiniConstellation,
    createSuccessDelivery,

    // Text animations
    animateTextReveal,
    animateCounter,
    typewriterEffect,
    subtleGlitch,

    addScanLine(element) {
      if (!element) return;
      element.style.position = element.style.position || 'relative';
      element.style.overflow = 'hidden';
      const scan = document.createElement('div');
      scan.className = 'futuristic-scanline';
      element.appendChild(scan);

      const trigger = () => {
        scan.style.transition = 'none';
        scan.style.transform = 'translateX(-140%)';
        void scan.offsetWidth;
        scan.style.transition = 'transform 780ms cubic-bezier(0.23,1,0.32,1)';
        scan.style.transform = 'translateX(320%)';
      };
      element.addEventListener('mouseenter', trigger);
      element.scan = trigger;
    },

    addShimmer(element) {
      if (element) element.classList.add('futuristic-shimmer');
    },

    triggerDataBurst(container) {
      if (!container) return;
      const burst = document.createElement('div');
      burst.className = 'data-burst-container';
      container.appendChild(burst);

      const colors = ['#10b981', '#a3e635', '#4ade80', '#86efac'];

      for (let i = 0; i < 32; i++) {
        const dot = document.createElement('div');
        dot.className = 'data-burst-dot';
        const angle = (i / 32) * Math.PI * 2 + (Math.random() - 0.5) * 0.9;
        const dist = 28 + Math.random() * 72;
        const tx = Math.cos(angle) * dist;
        const ty = Math.sin(angle) * dist * 0.82;

        dot.style.left = '50%';
        dot.style.top = '50%';
        dot.style.background = colors[i % colors.length];
        dot.style.boxShadow = `0 0 9px ${colors[i % colors.length]}`;
        dot.style.transition = `transform ${340 + Math.random() * 320}ms cubic-bezier(0.22,1,0.36,1), opacity 520ms linear`;

        burst.appendChild(dot);
        requestAnimationFrame(() => {
          dot.style.transform = `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px))`;
          dot.style.opacity = '0';
        });
      }
      setTimeout(() => burst.parentNode && burst.parentNode.removeChild(burst), 1300);
    },

    createFloatingNodes(container, count = 5) {
      if (!container) return;
      container.style.position = container.style.position || 'relative';
      for (let i = 0; i < count; i++) {
        const n = document.createElement('div');
        n.className = 'floating-data-node';
        n.style.left = Math.random() * 100 + '%';
        n.style.top = Math.random() * 100 + '%';
        n.style.animationDelay = `-${Math.random() * 11}s`;
        n.style.opacity = (0.12 + Math.random() * 0.28).toFixed(2);
        container.appendChild(n);
      }
    }
  };
})();
