'use client';

import React from 'react';

const LERP_FACTOR = 0.09;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function InteractiveUinHeroStage() {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const logoWrapRef = React.useRef<HTMLDivElement>(null);
  const outerRingRef = React.useRef<HTMLDivElement>(null);
  const haloRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const stage = stageRef.current;
    const logoWrap = logoWrapRef.current;
    const outerRing = outerRingRef.current;
    const halo = haloRef.current;
    if (!stage || !logoWrap || !outerRing || !halo) return;

    const heroSection = stage.closest('.hero-band') as HTMLElement | null;
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointerMq = window.matchMedia('(min-width: 769px) and (pointer: fine)');

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let haloTargetX = 0;
    let haloTargetY = 0;
    let haloCurrentX = 0;
    let haloCurrentY = 0;
    let pointerActive = false;

    const resetTransforms = () => {
      logoWrap.style.transform = 'perspective(800px) translate3d(0px, 0px, 0px) rotateX(0deg) rotateY(0deg)';
      outerRing.style.transform = 'translate3d(0px, 0px, 0px)';
      halo.style.transform = 'translate3d(calc(-50% + 0px), calc(-50% + 0px), 0px)';
      halo.style.opacity = '0';
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!heroSection || !finePointerMq.matches || reducedMotionMq.matches) return;

      const heroRect = heroSection.getBoundingClientRect();
      if (heroRect.width <= 0 || heroRect.height <= 0) return;

      const nx = clamp(((e.clientX - heroRect.left) / heroRect.width) * 2 - 1, -1, 1);
      const ny = clamp(((e.clientY - heroRect.top) / heroRect.height) * 2 - 1, -1, 1);
      targetX = nx;
      targetY = ny;

      const stageRect = stage.getBoundingClientRect();
      const stageCenterX = stageRect.left + stageRect.width / 2;
      const stageCenterY = stageRect.top + stageRect.height / 2;
      haloTargetX = clamp(e.clientX - stageCenterX, -stageRect.width * 0.65, stageRect.width * 0.65);
      haloTargetY = clamp(e.clientY - stageCenterY, -stageRect.height * 0.65, stageRect.height * 0.65);
      pointerActive = true;
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
      haloTargetX = 0;
      haloTargetY = 0;
      pointerActive = false;
    };

    const tick = (time: number) => {
      if (reducedMotionMq.matches) {
        resetTransforms();
        return;
      }

      if (finePointerMq.matches) {
        currentX += (targetX - currentX) * LERP_FACTOR;
        currentY += (targetY - currentY) * LERP_FACTOR;
        haloCurrentX += (haloTargetX - haloCurrentX) * LERP_FACTOR;
        haloCurrentY += (haloTargetY - haloCurrentY) * LERP_FACTOR;

        const translateX = (currentX * 34).toFixed(2);
        const translateY = (currentY * 26).toFixed(2);
        const rotateX = (-currentY * 10).toFixed(2);
        const rotateY = (currentX * 12).toFixed(2);

        logoWrap.style.transform = `perspective(800px) translate3d(${translateX}px, ${translateY}px, 0) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

        const ringShiftX = (-currentX * 34 * 0.45).toFixed(2);
        const ringShiftY = (-currentY * 26 * 0.45).toFixed(2);
        outerRing.style.transform = `translate3d(${ringShiftX}px, ${ringShiftY}px, 0)`;

        halo.style.transform = `translate3d(calc(-50% + ${haloCurrentX.toFixed(2)}px), calc(-50% + ${haloCurrentY.toFixed(2)}px), 0)`;
        halo.style.opacity = pointerActive ? '1' : '0.45';
      } else {
        const floatY = Math.sin(time * 0.0018) * 6;
        logoWrap.style.transform = `translate3d(0px, ${floatY.toFixed(2)}px, 0px)`;
        outerRing.style.transform = `translate3d(0px, ${(-floatY * 0.35).toFixed(2)}px, 0px)`;
        halo.style.transform = 'translate3d(-50%, -50%, 0)';
        halo.style.opacity = '0.35';
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const restartLoop = () => {
      window.cancelAnimationFrame(rafId);
      if (reducedMotionMq.matches) {
        resetTransforms();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    heroSection?.addEventListener('pointermove', handlePointerMove, { passive: true });
    heroSection?.addEventListener('pointerleave', handlePointerLeave);
    reducedMotionMq.addEventListener('change', restartLoop);
    finePointerMq.addEventListener('change', restartLoop);

    restartLoop();

    return () => {
      window.cancelAnimationFrame(rafId);
      heroSection?.removeEventListener('pointermove', handlePointerMove);
      heroSection?.removeEventListener('pointerleave', handlePointerLeave);
      reducedMotionMq.removeEventListener('change', restartLoop);
      finePointerMq.removeEventListener('change', restartLoop);
    };
  }, []);

  return (
    <div ref={stageRef} className="hero-uin-stage" aria-hidden="true">
      <div className="hero-uin-radial-glow" />
      <div ref={haloRef} className="hero-uin-cursor-halo" />
      <div ref={outerRingRef} className="hero-uin-orbital-outer" />
      <div className="hero-uin-orbital-inner" />
      <div ref={logoWrapRef} className="hero-uin-emblem-wrap">
        <img
          src="/images/logo-uin.png"
          alt=""
          className="hero-uin-emblem"
        />
      </div>
    </div>
  );
}
