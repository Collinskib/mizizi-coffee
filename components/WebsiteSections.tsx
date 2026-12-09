'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import EnquiryForm from '@/components/EnquiryForm';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const products = [
  {
    name: 'Whole Bean',
    copy: 'A concept whole-bean offering for people who want the full ritual from grinder to cup.',
    meta: ['Concept roast', 'Whole bean'],
    detail: 'Positioned as the flagship retail format in the MIZIZI concept range. No commercial specification is claimed.',
  },
  {
    name: 'Ground Coffee',
    copy: 'A convenient concept format for everyday brewing without losing the character of the brand story.',
    meta: ['Concept roast', 'Ground'],
    detail: 'Designed as a shelf-ready variation for filter-style home brewing. Grind size and pack weights are intentionally unspecified.',
  },
  {
    name: 'Espresso Blend',
    copy: 'A fictional blend direction built around depth, crema and a rounded finish in milk or black espresso.',
    meta: ['Concept blend', 'Espresso'],
    detail: 'Presented as a creative product direction only. Flavour notes are illustrative, not verified sensory claims.',
  },
  {
    name: 'Signature Blend',
    copy: 'The premium concept expression of MIZIZI: restrained, elegant and made for a slower coffee moment.',
    meta: ['Concept blend', 'Signature'],
    detail: 'A portfolio product concept exploring how a premium Kenyan-inspired blend could be presented.',
  },
];

const brews = [
  ['01', 'Espresso', 'Fine grind, compacted evenly, brewed as a short concentrated extraction with a golden crema.', ['Fine grind', 'Short extraction', 'Serve immediately']],
  ['02', 'French Press', 'Coarse grounds steeped gently, then separated for a rounded cup with weight and texture.', ['Coarse grind', 'Full immersion', 'Slow plunge']],
  ['03', 'Pour Over', 'A controlled pour over a paper bed for clarity, fragrance and a lighter-bodied cup.', ['Medium grind', 'Controlled pour', 'Clean finish']],
  ['04', 'AeroPress', 'A compact, flexible method for a smooth cup, whether brewed short and rich or longer and lighter.', ['Medium-fine', 'Immersion + pressure', 'Highly adaptable']],
] as const;

const gallery = [
  ['/images/gallery-cherry.jpg', 'Coffee cherries in morning light', 'Origin'],
  ['/images/gallery-roast.jpg', 'Roasted coffee beans in motion', 'Roast'],
  ['/images/gallery-espresso.jpg', 'Espresso extraction close-up', 'Espresso'],
  ['/images/gallery-pour.jpg', 'Pour-over brewing ritual', 'Brew'],
  ['/images/gallery-product.jpg', 'MIZIZI concept packaging composition', 'Product'],
] as const;

export default function WebsiteSections() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('.reveal').forEach((element) => {
          gsap.fromTo(
            element,
            { autoAlpha: 0, y: 34 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.9,
              ease: 'power3.out',
              scrollTrigger: { trigger: element, start: 'top 84%', once: true },
            },
          );
        });
        gsap.utils.toArray<HTMLElement>('.parallax-image').forEach((element) => {
          gsap.fromTo(
            element,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: 'none',
              scrollTrigger: { trigger: element.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div className="website-content" ref={root}>
      <section className="section" id="story" aria-labelledby="story-title">
        <div className="section-inner">
          <div className="intro-block">
            <div className="reveal">
              <p className="section-label">Our story</p>
              <h2 className="section-title" id="story-title">Rooted in the land.</h2>
            </div>
            <p className="section-copy reveal">
              MIZIZI is a fictional premium coffee brand created as a design study in modern African luxury. The name draws from the Swahili word for roots, grounding the concept in origin, patience and craft.
            </p>
          </div>
          <div className="editorial-grid">
            <figure className="editorial-image reveal">
              <img className="parallax-image" src="/images/story-plant.jpg" alt="Coffee cherries ripening among deep green leaves" loading="lazy" />
              <figcaption className="editorial-caption">Concept visual · Kenyan coffee inspiration</figcaption>
            </figure>
            <div className="reveal">
              <p className="story-pull">A brand built around the quiet drama of transformation.</p>
              <p className="section-copy">
                The concept follows coffee as a living material: cherry, seed, roast, grind and cup. Every design decision — the forest-green palette, the gold typography, the measured spacing — is meant to feel deliberate rather than decorative.
              </p>
              <div className="story-list">
                <div className="story-item">
                  <strong>01</strong>
                  <div><h3>Origin as atmosphere</h3><p>Kenyan coffee inspires the visual world, but this project does not claim a real farm, cooperative or supply chain.</p></div>
                </div>
                <div className="story-item">
                  <strong>02</strong>
                  <div><h3>Craft as theatre</h3><p>The scroll sequence treats production as cinematic choreography rather than a list of technical claims.</p></div>
                </div>
                <div className="story-item">
                  <strong>03</strong>
                  <div><h3>Luxury through restraint</h3><p>Muted colour, editorial type and carefully composed negative space replace generic cafe-template decoration.</p></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section collection-section" id="collection" aria-labelledby="collection-title">
        <div className="section-inner">
          <div className="intro-block">
            <div className="reveal">
              <p className="section-label">Coffee collection</p>
              <h2 className="section-title" id="collection-title">A composed range.</h2>
            </div>
            <p className="section-copy reveal">
              Four concept products demonstrate how MIZIZI could extend across a retail shelf while remaining visually restrained. These are fictional products, not commercial offers.
            </p>
          </div>
          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card reveal" key={product.name}>
                <div className="product-visual" aria-hidden="true"><div className="bag-illustration" /></div>
                <h3>{product.name}</h3>
                <p>{product.copy}</p>
                <div className="product-meta"><span>{product.meta[0]}</span><span>{product.meta[1]}</span></div>
                <details className="product-details">
                  <summary className="product-button">Product notes</summary>
                  <p>{product.detail}</p>
                </details>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section brewing-section" id="brewing" aria-labelledby="brewing-title">
        <div className="section-inner">
          <div className="intro-block">
            <div className="reveal">
              <p className="section-label">Brewing experience</p>
              <h2 className="section-title" id="brewing-title">Choose the ritual.</h2>
            </div>
            <p className="section-copy reveal">
              Four brewing paths, each with a distinct texture and pace. Guidance is intentionally general and educational rather than a fabricated product specification.
            </p>
          </div>
          <div className="brew-grid">
            {brews.map(([number, title, copy, specs]) => (
              <article className="brew-card reveal" key={title}>
                <div>
                  <div className="brew-number">{number}</div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
                <div className="brew-specs">
                  {specs.map((spec) => <span key={spec}>{spec}</span>)}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section gallery-section" aria-labelledby="gallery-title">
        <div className="gallery-head section-inner">
          <div className="intro-block" style={{ marginBottom: 0 }}>
            <div className="reveal">
              <p className="section-label">Gallery</p>
              <h2 className="section-title" id="gallery-title">Texture, heat, light.</h2>
            </div>
            <p className="section-copy reveal">
              Editorial imagery extends the cinematic system into a quieter photographic rhythm.
            </p>
          </div>
        </div>
        <div className="gallery-grid">
          {gallery.map(([src, alt, caption]) => (
            <figure className="gallery-item reveal" key={src}>
              <img src={src} alt={alt} loading="lazy" />
              <figcaption>{caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="section wholesale-section" id="wholesale" aria-labelledby="wholesale-title">
        <div className="section-inner wholesale-grid">
          <div className="reveal">
            <p className="section-label">Wholesale enquiries</p>
            <h2 className="section-title" id="wholesale-title">For cafes, hotels and considered spaces.</h2>
            <p className="section-copy" style={{ marginTop: 30 }}>
              This section demonstrates how a premium coffee brand could present trade enquiries. MIZIZI is fictional, so the form does not contact a real wholesaler or imply active supply.
            </p>
            <ul className="check-list">
              <li>Hospitality and cafe partnership presentation</li>
              <li>Retail and shelf-ready concept range</li>
              <li>Professional enquiry flow with validation</li>
            </ul>
          </div>
          <div className="reveal"><EnquiryForm wholesale /></div>
        </div>
      </section>

      <section className="section contact-section" id="contact" aria-labelledby="contact-title">
        <div className="section-inner contact-grid">
          <div className="reveal">
            <p className="section-label">Contact</p>
            <h2 className="section-title" id="contact-title">Begin the conversation.</h2>
            <div className="contact-list">
              <div className="contact-item">
                <strong>Project type</strong>
                <span>Fictional brand and portfolio concept. No physical roastery, retail location or operating business is represented.</span>
              </div>
              <div className="contact-item">
                <strong>Contact details</strong>
                <span>Intentionally withheld for this concept project. Replace these placeholders only if a real brand owner supplies verified details.</span>
              </div>
              <div className="contact-item">
                <strong>Social</strong>
                <div className="social-links" aria-label="Concept social links">
                  <a href="#contact">Instagram</a>
                  <a href="#contact">TikTok</a>
                  <a href="#contact">LinkedIn</a>
                </div>
              </div>
            </div>
          </div>
          <div className="reveal"><EnquiryForm /></div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <h2>MIZIZI</h2>
            <p>Rooted in the land. Crafted for the moment. A cinematic concept website for a fictional Kenyan specialty coffee brand.</p>
          </div>
          <div className="footer-col">
            <h3>Navigate</h3>
            <ul>
              <li><a href="#story">Our story</a></li>
              <li><a href="#collection">Coffee collection</a></li>
              <li><a href="#brewing">Brewing</a></li>
              <li><a href="#wholesale">Wholesale</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h3>Concept</h3>
            <ul>
              <li><span>Scroll storytelling</span></li>
              <li><span>3D product direction</span></li>
              <li><span>Premium editorial design</span></li>
            </ul>
          </div>
          <div className="footer-col">
            <h3>Disclosure</h3>
            <ul>
              <li><span>Fictional portfolio brand</span></li>
              <li><span>No commercial claims</span></li>
              <li><span>Assets documented in the licence register</span></li>
              <li><span>Coffee harvest model © Open 3D Models, CC BY 4.0</span></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 MIZIZI COFFEE concept project. All rights reserved for the demonstration design; third-party assets remain under their documented licences.</span>
          <span>Designed as a cinematic web portfolio piece.</span>
        </div>
      </footer>
    </div>
  );
}
