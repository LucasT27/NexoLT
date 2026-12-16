import type { ReactNode } from 'react';

// The shapes follow Magic UI's Safari and iPhone mockups (MIT,
// https://magicui.design): a window with a toolbar over the page, and a
// phone with a rounded bezel. Redrawn here in CSS ("Device frames" in
// globals.css) in the site's palette; none of their code or SVG is used.

/** A browser window: decorative toolbar with the address, then a 16:10 screen. */
export function BrowserFrame({ address, children }: { address: string; children: ReactNode }) {
  return (
    <div className="browser-frame">
      <div className="browser-frame__bar" aria-hidden="true">
        <span className="browser-frame__dots">
          <span className="browser-frame__dot" />
          <span className="browser-frame__dot" />
          <span className="browser-frame__dot" />
        </span>
        <span className="browser-frame__address">{address}</span>
      </div>
      <div className="browser-frame__screen">{children}</div>
    </div>
  );
}

/** A phone: rounded bezel with a speaker slot, then a 390:844 screen. */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="phone-frame">
      <div className="phone-frame__screen">{children}</div>
    </div>
  );
}
