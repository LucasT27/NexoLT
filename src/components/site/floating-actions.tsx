'use client';

import { useEffect, useState } from 'react';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { whatsappHref, whatsappNumber } from '@/content/site';

const SHOW_AFTER = 600;

export function FloatingActions({ whatsapp = whatsappHref(whatsappNumber) }: { whatsapp?: string | null }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > SHOW_AFTER);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div className="floating-actions">
      <a className="floating-actions__up" href="#top" aria-label="Volver arriba" data-visible={scrolled}>
        <ArrowUp size={20} strokeWidth={2.25} aria-hidden="true" />
      </a>
      {whatsapp && (
        <a className="floating-actions__whatsapp" href={whatsapp} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={26} strokeWidth={2} aria-hidden="true" />
          <span className="visually-hidden">Escribir por WhatsApp (se abre en una pestaña nueva)</span>
        </a>
      )}
    </div>
  );
}
