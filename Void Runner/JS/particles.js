(function (global) {
  "use strict";

  global.VoidRunnerParticles = {
    burst: function (state, reducedMotion, x, y, color, amount) {
      if (reducedMotion) return;
      const maximum = 120;
      const count = Math.min(amount || 24, maximum);
      for (let index = 0; index < count; index += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 55 + Math.random() * 190;
        state.particles.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1.5 + Math.random() * 3,
          age: 0,
          lifetime: 0.35 + Math.random() * 0.4,
          color: color
        });
      }
      if (state.particles.length > maximum) {
        state.particles.splice(0, state.particles.length - maximum);
      }
    },
    update: function (state, reducedMotion, deltaTime) {
      if (reducedMotion) {
        state.particles.length = 0;
        return;
      }
      for (let index = state.particles.length - 1; index >= 0; index -= 1) {
        const particle = state.particles[index];
        particle.age += deltaTime;
        particle.x += particle.vx * deltaTime;
        particle.y += particle.vy * deltaTime;
        particle.vx *= Math.pow(0.08, deltaTime);
        particle.vy *= Math.pow(0.08, deltaTime);
        if (particle.age >= particle.lifetime) state.particles.splice(index, 1);
      }
    },
    draw: function (context, state) {
      state.particles.forEach(function (particle) {
        context.globalAlpha = Math.max(0, 1 - particle.age / particle.lifetime);
        context.fillStyle = particle.color;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
      });
      context.globalAlpha = 1;
    }
  };
})(window);
