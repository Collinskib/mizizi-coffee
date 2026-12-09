'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CoffeeCanvas = dynamic(() => import('@/components/CoffeeCanvas'), {
  ssr: false,
  loading: () => null,
});

const scenes = [
  {
    id: 'awakening',
    kicker: 'Scene 01 · Origin',
    title: 'IT BEGINS WITH A CHERRY.',
    copy: 'The journey of exceptional coffee.',
    align: '',
  },
  {
    id: 'harvest',
    kicker: 'Scene 02 · Harvest',
    title: 'NATURE TAKES ITS TIME.',
    copy: 'A great cup begins long before the first sip.',
    align: 'right',
  },
  {
    id: 'transformation',
    kicker: 'Scene 03 · Transformation',
    title: 'BEHIND EVERY BEAN, A STORY.',
    copy: '',
    align: 'center',
  },
  {
    id: 'roasting',
    kicker: 'Scene 04 · Roasting',
    title: 'WHERE CHARACTER TAKES SHAPE.',
    copy: 'The art of developing flavour through roasting.',
    align: '',
  },
  {
    id: 'grinding',
    kicker: 'Scene 05 · Grinding',
    title: 'PRECISION IN EVERY DETAIL.',
    copy: '',
    align: 'right',
  },
  {
    id: 'espresso',
    kicker: 'Scene 06 · Espresso',
    title: 'AND FINALLY, THE MOMENT.',
    copy: '',
    align: '',
  },
  {
    id: 'product',
    kicker: 'Scene 07 · MIZIZI',
    title: 'MIZIZI COFFEE.',
    copy: 'Rooted in the land. Crafted for the moment.',
    align: '',
    cta: true,
  },
] as const;

const sceneStart = [0, 0.125, 0.245, 0.405, 0.535, 0.66, 0.805];
const sceneEnd = [0.125, 0.245, 0.405, 0.535, 0.66, 0.805, 0.965];

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

function ReducedStory() {
  return (
    <section className="reduced-story" aria-labelledby="reduced-story-title">
      <p className="section-label" style={{ color: 'var(--gold)' }}>A cinematic coffee journey</p>
      <h1 id="reduced-story-title" className="section-title" style={{ color: 'var(--cream)', marginBottom: 42 }}>
        Rooted in the land.<br />Crafted for the moment.
      </h1>
      <div className="reduced-story-grid">
        {scenes.map((scene) => (
          <article className="reduced-card" key={scene.id}>
            <p className="scene-kicker">{scene.kicker}</p>
            <h2>{scene.title}</h2>
            {scene.copy ? <p>{scene.copy}</p> : null}
          </article>
        ))}
      </div>
    </section>
  );
}

export default function CinematicExperience() {
  const shellRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [ready, setReady] = useState(false);
  const [chapter, setChapter] = useState(1);

  useGSAP(
    () => {
      if (reduced || !shellRef.current) return;

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: shellRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.55,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progressRef.current = self.progress;
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress})`;
            }
            const nextChapter = self.progress < 0.125 ? 1 : self.progress < 0.245 ? 2 : self.progress < 0.405 ? 3 : self.progress < 0.535 ? 4 : self.progress < 0.66 ? 5 : self.progress < 0.805 ? 6 : 7;
            setChapter((current) => (current === nextChapter ? current : nextChapter));
          },
        },
      });

      timeline.addLabel('awakening', 0);
      timeline.addLabel('harvest', 12.5);
      timeline.addLabel('transformation', 24.5);
      timeline.addLabel('roasting', 40.5);
      timeline.addLabel('grinding', 53.5);
      timeline.addLabel('espresso', 66);
      timeline.addLabel('product', 80.5);
      timeline.addLabel('transition', 96.5);

      scenes.forEach((scene, index) => {
        const start = sceneStart[index] * 100;
        const end = sceneEnd[index] * 100;
        const element = `[data-scene="${scene.id}"]`;
        if (index > 0) {
          timeline.fromTo(
            element,
            { autoAlpha: 0, y: 52, filter: 'blur(12px)' },
            { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 2.8, ease: 'power2.out' },
            start + 0.55,
          );
        }
        timeline.to(
          element,
          { autoAlpha: 0, y: -42, filter: 'blur(9px)', duration: 2.4, ease: 'power2.in' },
          Math.max(start + 4.2, end - 3.2),
        );
      });

      timeline.to('.cinematic-vignette', { opacity: 0.28, duration: 4, ease: 'power1.inOut' }, 94);
      timeline.to('.cinematic-stage', { backgroundColor: '#e9e1d0', duration: 3.5, ease: 'power1.inOut' }, 96.5);

      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener('load', refresh);
      window.addEventListener('orientationchange', refresh);
      return () => {
        window.removeEventListener('load', refresh);
        window.removeEventListener('orientationchange', refresh);
      };
    },
    { scope: shellRef, dependencies: [reduced] },
  );

  if (reduced) return <ReducedStory />;

  return (
    <section className="cinematic-shell" ref={shellRef} aria-label="Scroll-driven coffee journey">
      <div className="cinematic-stage">
        <div className="cinematic-canvas" aria-hidden="true">
          <CoffeeCanvas progressRef={progressRef} onReady={() => setReady(true)} />
        </div>
        <div className="cinematic-vignette" aria-hidden="true" />
        {scenes.map((scene, index) => (
          <div className={`scene-copy ${scene.align}`} data-scene={scene.id} key={scene.id}>
            <p className="scene-kicker">{scene.kicker}</p>
            {index === 0 ? <h1>{scene.title}</h1> : <h2>{scene.title}</h2>}
            {scene.copy ? <p>{scene.copy}</p> : null}
            {'cta' in scene && scene.cta ? (
              <a className="scene-cta" href="#collection">
                Explore our coffee
                <span aria-hidden="true">→</span>
              </a>
            ) : null}
          </div>
        ))}
        <div className="cinema-ui" aria-hidden="true">
          <div className="scroll-hint">Scroll to begin</div>
          <div className="progress-rail"><div className="progress-bar" ref={progressBarRef} /></div>
          <div className="chapter-count">0{chapter} / 07</div>
        </div>
        <div className={`loading-veil${ready ? ' is-hidden' : ''}`}>
          <div className="loading-card">
            <strong>MIZIZI COFFEE</strong>
            <span>Preparing the journey</span>
          </div>
        </div>
      </div>
    </section>
  );
}
