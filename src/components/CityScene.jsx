import { useEffect, useRef } from 'react';
import './CityScene.css';

const CITY_IMAGE = `${import.meta.env.BASE_URL}assets/city-night.png`;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/** An original city matte painting with independent, live atmospheric layers. */
export default function CityScene({ reducedMotion = false, district = 'overview', activeDistrict = null, immersive = false }) {
  const sceneRef = useRef(null);
  const canvasRef = useRef(null);
  const districtRef = useRef(district);

  useEffect(() => { districtRef.current = activeDistrict || district; }, [district, activeDistrict]);

  useEffect(() => {
    const scene = sceneRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!scene || !canvas || !context) return undefined;

    let width = 1;
    let height = 1;
    let frame = null;
    let lastFrame = 0;
    let visible = true;
    let pointerX = 0;
    let pointerY = 0;
    let currentX = 0;
    let currentY = 0;
    let scrollY = 0;
    let drops = [];
    let motes = [];

    function resize() {
      const bounds = scene.getBoundingClientRect();
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      const count = width < 650 ? 35 : 70;
      drops = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        speed: 110 + Math.random() * 230,
        length: 4 + Math.random() * 11,
        alpha: 0.025 + Math.random() * 0.09,
      }));
      motes = Array.from({ length: width < 650 ? 12 : 25 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.5 + Math.random() * 1.1,
        speed: 2 + Math.random() * 8,
        phase: Math.random() * Math.PI * 2,
      }));
      context.clearRect(0, 0, width, height);
    }

    function onPointer(event) {
      if (event.pointerType === 'touch') return;
      const bounds = scene.getBoundingClientRect();
      pointerX = clamp((event.clientX - bounds.left) / width - 0.5, -0.5, 0.5);
      pointerY = clamp((event.clientY - bounds.top) / height - 0.5, -0.5, 0.5);
    }

    function onPointerLeave() { pointerX = 0; pointerY = 0; }
    function onScroll() {
      scrollY = clamp(-scene.getBoundingClientRect().top / height, -0.4, 1);
    }

    function startDrawing() {
      if (!reducedMotion && visible && !document.hidden && frame === null) {
        frame = requestAnimationFrame(draw);
      }
    }

    function onVisibilityChange() {
      if (document.hidden || !visible) {
        cancelAnimationFrame(frame);
        frame = null;
        lastFrame = 0;
      } else startDrawing();
    }

    function draw(time) {
      frame = null;
      if (!visible || document.hidden) { lastFrame = 0; return; }
      const delta = Math.min((time - (lastFrame || time)) / 1000, 0.05);
      lastFrame = time;
      currentX += (pointerX - currentX) * 0.035;
      currentY += (pointerY - currentY) * 0.035;
      scene.style.setProperty('--city-pan-x', `${-currentX * 17}px`);
      scene.style.setProperty('--city-pan-y', `${-currentY * 12 + scrollY * 38}px`);
      scene.style.setProperty('--city-haze-x', `${currentX * 30}px`);
      context.clearRect(0, 0, width, height);

      for (const drop of drops) {
        drop.y += drop.speed * delta;
        drop.x -= drop.speed * 0.07 * delta;
        if (drop.y > height + 20) { drop.y = -20; drop.x = Math.random() * width; }
        context.strokeStyle = `rgba(210, 188, 255, ${drop.alpha})`;
        context.lineWidth = 0.65;
        context.beginPath();
        context.moveTo(drop.x, drop.y);
        context.lineTo(drop.x - drop.length * 0.07, drop.y + drop.length);
        context.stroke();
      }

      const cyan = districtRef.current === 'family';
      for (const mote of motes) {
        mote.y -= mote.speed * delta;
        mote.x += Math.sin(time * 0.0003 + mote.phase) * delta * 2;
        if (mote.y < -5) { mote.y = height + 5; mote.x = Math.random() * width; }
        const glow = 0.13 + (Math.sin(time * 0.0009 + mote.phase) + 1) * 0.12;
        context.fillStyle = cyan ? `rgba(134, 238, 239, ${glow})` : `rgba(216, 164, 255, ${glow})`;
        context.beginPath();
        context.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
        context.fill();
      }
      startDrawing();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(scene);
    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; onVisibilityChange(); }, { rootMargin: '50px' });
    visibility.observe(scene);
    resize();
    if (!reducedMotion) {
      window.addEventListener('pointermove', onPointer, { passive: true });
      window.addEventListener('pointerout', onPointerLeave);
      window.addEventListener('scroll', onScroll, { passive: true });
      document.addEventListener('visibilitychange', onVisibilityChange);
      startDrawing();
    } else {
      scene.style.setProperty('--city-pan-x', '0px');
      scene.style.setProperty('--city-pan-y', '0px');
      scene.style.setProperty('--city-haze-x', '0px');
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerout', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [reducedMotion]);

  return (
    <div ref={sceneRef} className={`city-scene${reducedMotion ? ' city-scene--still' : ''}${immersive ? ' city-scene--immersive' : ''}`} data-district={activeDistrict || district} aria-hidden="true">
      <img className="city-scene__city" src={CITY_IMAGE} alt="" fetchPriority="high" draggable="false" />
      <div className="city-scene__light" />
      <div className="city-scene__haze city-scene__haze--back" />
      <div className="city-scene__haze city-scene__haze--front" />
      <canvas ref={canvasRef} className="city-scene__weather" />
      <div className="city-scene__vignette" />
      <div className="city-scene__grain" />
    </div>
  );
}
