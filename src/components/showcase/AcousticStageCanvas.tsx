import { useEffect, useRef } from 'react';

interface AcousticStageCanvasProps {
  accentRgb: [number, number, number];
  scrollProgress: number;
  bassActive: boolean;
  pointer: { x: number; y: number };
}

interface Particle3D {
  x: number;
  y: number;
  z: number;
  size: number;
  speed: number;
}

export function AcousticStageCanvas({
  accentRgb,
  scrollProgress,
  bassActive,
  pointer,
}: AcousticStageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    targetRgb: accentRgb,
    currentRgb: [...accentRgb] as [number, number, number],
    scrollProgress,
    smoothScroll: scrollProgress,
    bassActive,
    pointer,
  });

  stateRef.current.targetRgb = accentRgb;
  stateRef.current.scrollProgress = scrollProgress;
  stateRef.current.bassActive = bassActive;
  stateRef.current.pointer = pointer;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const particleCount = width < 640 ? 48 : 88;
    const particles: Particle3D[] = Array.from({ length: particleCount }, () => ({
      x: (Math.random() - 0.5) * 1600,
      y: (Math.random() - 0.5) * 1000,
      z: Math.random() * 1100 + 120,
      size: Math.random() * 2.2 + 0.8,
      speed: Math.random() * 0.8 + 0.4,
    }));

    const startTime = performance.now();

    const draw = (now: number) => {
      const t = (now - startTime) * 0.001;
      const st = stateRef.current;

      // Interpolação suave da cor ambiente conforme muda de caixa no scroll
      for (let i = 0; i < 3; i++) {
        st.currentRgb[i] += (st.targetRgb[i] - st.currentRgb[i]) * 0.055;
      }
      const prevScroll = st.smoothScroll;
      st.smoothScroll += (st.scrollProgress - st.smoothScroll) * 0.09;
      const scrollVelocity = Math.min(Math.abs(st.smoothScroll - prevScroll) * 280, 14);

      const [r, g, b] = st.currentRgb.map((v) => Math.round(v));
      const beat = st.bassActive ? Math.pow(0.5 + 0.5 * Math.sin(t * 7.8), 3) : 0.12 * (0.5 + 0.5 * Math.sin(t * 2.2));

      // Fundo preto estúdio profundo
      ctx.fillStyle = '#050508';
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5 + st.pointer.x * 28;
      const cy = height * 0.48 + st.pointer.y * 18;

      // 1. Halo volumétrico central que acompanha a caixa
      const glowRadius = Math.max(width, height) * (0.42 + beat * 0.14);
      const radial = ctx.createRadialGradient(cx, cy, 10, cx, cy, glowRadius);
      radial.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.24 + beat * 0.18})`);
      radial.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${0.07 + beat * 0.05})`);
      radial.addColorStop(1, 'rgba(5, 5, 8, 0)');
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, width, height);

      // 2. Feixes de holofote de estúdio vindos do topo
      ctx.save();
      const beamSwing = Math.sin(t * 0.55 + st.smoothScroll * Math.PI * 3) * 0.14;
      for (let dir = -1; dir <= 1; dir += 2) {
        const originX = width * (dir < 0 ? 0.18 : 0.82);
        const beamGrad = ctx.createLinearGradient(originX, 0, cx + dir * 120, height * 0.85);
        beamGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.13 + beat * 0.08})`);
        beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(originX - 40, 0);
        ctx.lineTo(originX + 40, 0);
        ctx.lineTo(cx + dir * 180 + beamSwing * width, height);
        ctx.lineTo(cx - dir * 120 + beamSwing * width, height);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 3. Piso em perspectiva 3D (Studio Grid) que avança com o scroll
      const horizonY = height * (0.64 + Math.sin(st.smoothScroll * Math.PI * 2) * 0.04);
      const floorHeight = height - horizonY;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY, width, floorHeight);
      ctx.clip();

      const floorFade = ctx.createLinearGradient(0, horizonY, 0, height);
      floorFade.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.12)`);
      floorFade.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, 0.03)`);
      floorFade.addColorStop(1, 'rgba(5, 5, 8, 0.95)');
      ctx.fillStyle = floorFade;
      ctx.fillRect(0, horizonY, width, floorHeight);

      // Linhas longitudinais convergindo para o ponto de fuga
      const vanishX = width * 0.5 + st.pointer.x * 65;
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.18)`;
      ctx.lineWidth = 1;
      for (let i = -10; i <= 10; i++) {
        const bottomX = vanishX + i * (width * 0.13);
        ctx.beginPath();
        ctx.moveTo(vanishX + i * 16, horizonY);
        ctx.lineTo(bottomX, height + 20);
        ctx.stroke();
      }

      // Linhas horizontais com deslocamento controlado pelo scroll
      const gridOffset = ((st.smoothScroll * 18 + t * 0.28) % 1 + 1) % 1;
      for (let row = 0; row < 12; row++) {
        const depth = (row + gridOffset) / 12;
        const y = horizonY + Math.pow(depth, 2.2) * floorHeight;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${depth * 0.24})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Anéis acústicos 3D orbitais atrás da caixa
      ctx.save();
      const ringCount = 4;
      for (let i = 0; i < ringCount; i++) {
        const phase = ((t * (st.bassActive ? 0.65 : 0.22) + i / ringCount + st.smoothScroll * 1.4) % 1 + 1) % 1;
        const radiusX = (110 + phase * Math.min(width, height) * 0.44) * (1 + beat * 0.08);
        const radiusY = radiusX * (0.34 + 0.16 * Math.sin(st.smoothScroll * Math.PI * 3 + i));
        const alpha = (1 - phase) * (st.bassActive ? 0.42 : 0.2);

        ctx.save();
        ctx.translate(cx, cy + 20);
        ctx.rotate(Math.sin(st.smoothScroll * Math.PI * 4 + i * 0.7) * 0.28);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = st.bassActive ? 2.2 : 1.3;
        ctx.beginPath();
        ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // 5. Partículas 3D em profundidade (avançam quando rola)
      const focal = 420;
      for (const p of particles) {
        p.z -= p.speed * (1.2 + scrollVelocity * 1.6 + beat * 3.2);
        if (p.z < 40) {
          p.z = 1150;
          p.x = (Math.random() - 0.5) * 1600;
          p.y = (Math.random() - 0.5) * 1000;
        }
        const scale = focal / p.z;
        const sx = cx + p.x * scale;
        const sy = cy + p.y * scale;
        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue;

        const alpha = Math.min(1, (1 - p.z / 1150) * 0.85);
        const radius = Math.max(0.7, p.size * scale * 1.4);

        ctx.fillStyle = `rgba(${Math.min(255, r + 60)}, ${Math.min(255, g + 60)}, ${Math.min(255, b + 60)}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}
