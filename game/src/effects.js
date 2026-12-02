// Catch juice: particle bursts, floating score popups and dash dust.
// Pure presentation — it never changes the score, only shows it. The
// world raises the events, main.js turns them into effects, the renderer
// draws them.

export function createEffects() {
  const particles = [];
  const popups = [];

  function burst(x, y, kind) {
    // A catch bursts into orange juice drops and golden sparks.
    const count = kind === 'golden' ? 16 : 10;
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 180;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        life: 0.45 + Math.random() * 0.3,
        age: 0,
        size: 2.5 + Math.random() * 3.5,
        color: kind === 'golden' ? '#ffd94d' : '#ff9a2e',
      });
    }
  }

  function dust(x, y) {
    // A dash kicks up a little puff of grass dust behind Lulu.
    for (let i = 0; i < 8; i += 1) {
      particles.push({
        x: x + (Math.random() - 0.5) * 40,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 90,
        vy: -20 - Math.random() * 50,
        life: 0.35 + Math.random() * 0.2,
        age: 0,
        size: 3 + Math.random() * 4,
        color: '#cfe8b0',
      });
    }
  }

  function popup(x, y, text, color) {
    popups.push({ x, y, text, color: color || '#fff3c4', life: 0.9, age: 0 });
  }

  function update(dt) {
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += 420 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (let i = popups.length - 1; i >= 0; i -= 1) {
      const p = popups[i];
      p.age += dt;
      if (p.age >= p.life) popups.splice(i, 1);
      else p.y -= 46 * dt;
    }
  }

  function draw(ctx) {
    for (const p of particles) {
      ctx.globalAlpha = 1 - p.age / p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 24px system-ui, sans-serif';
    for (const p of popups) {
      ctx.globalAlpha = 1 - p.age / p.life;
      ctx.strokeStyle = 'rgba(58,42,18,0.85)';
      ctx.lineWidth = 4;
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  }

  return { burst, dust, popup, update, draw };
}
