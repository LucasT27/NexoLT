'use client';

import { Pause, Play } from 'lucide-react';
import Image from 'next/image';
import { Fragment, useEffect, useState } from 'react';
import { Kicker } from '@/components/site/kicker';
import { heroSlides } from '@/content/site';
import { solutions } from '@/content/solutions';
import { useMotionAllowed } from '@/lib/use-motion-allowed';
import { TypedKicker } from './typed-kicker';

const SLIDE_MS = 7000;

/** The first slide's kicker types these, one after another. */
const KICKER_WORDS = [heroSlides[0].kicker, ...solutions.map((solution) => solution.title.toLowerCase())];

/**
 * Home hero: two photo slides that crossfade. The first title is the page's
 * <h1>. Autoplay runs only with motion allowed, and stops while the visitor
 * pauses it or has the pointer or the focus inside. The inactive slide is
 * aria-hidden and inert, so nothing in it can take focus.
 */
export function HeroSection() {
  const motionAllowed = useMotionAllowed();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const playing = motionAllowed && !paused && !hovered && !focused;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setActive((current) => (current + 1) % heroSlides.length), SLIDE_MS);
    return () => window.clearInterval(id);
  }, [playing]);

  return (
    <section
      id="inicio"
      className="hero on-dark"
      aria-roledescription="carrusel"
      aria-labelledby="hero-title"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <div className="hero__slides" aria-live={playing ? 'off' : 'polite'}>
        {heroSlides.map((slide, index) => {
          const isActive = index === active;
          const Title = index === 0 ? 'h1' : 'p';
          return (
            <div
              key={slide.kicker}
              className={isActive ? 'hero__slide hero__slide--active' : 'hero__slide'}
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${index + 1} de ${heroSlides.length}`}
              aria-hidden={isActive ? undefined : true}
              inert={!isActive}
            >
              <Image className="hero__photo" src={slide.photo} alt="" fill sizes="100vw" priority={index === 0} fetchPriority={index === 0 ? 'high' : undefined} />
              <div className="hero__content">
                {index === 0 ? (
                  <TypedKicker words={KICKER_WORDS} running={isActive && motionAllowed && !paused} />
                ) : (
                  <Kicker className="hero__kicker">{slide.kicker}</Kicker>
                )}
                <Title id={index === 0 ? 'hero-title' : undefined} className="hero__title">
                  {slide.lines.map((line, lineIndex) => (
                    <Fragment key={line}>
                      {lineIndex > 0 ? ' ' : null}
                      <span className="hero__title-line">{line}</span>
                    </Fragment>
                  ))}
                </Title>
                <p className="hero__intro">{slide.intro}</p>
                <div className="hero__actions">
                  <a className="btn btn--primary" href={slide.actions[0].href}>
                    {slide.actions[0].label}
                  </a>
                  <a className="btn btn--ghost" href={slide.actions[1].href}>
                    {slide.actions[1].label}
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="hero__controls">
        <div className="hero__dots">
          {heroSlides.map((slide, index) => (
            <button
              key={slide.kicker}
              type="button"
              className="hero__dot"
              aria-label={`Diapositiva ${index + 1} de ${heroSlides.length}`}
              aria-current={index === active ? 'true' : undefined}
              onClick={() => setActive(index)}
            />
          ))}
        </div>
        {motionAllowed ? (
          <button
            type="button"
            className="hero__pause"
            aria-label={paused ? 'Reanudar el carrusel' : 'Pausar el carrusel'}
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
          </button>
        ) : null}
      </div>
    </section>
  );
}
