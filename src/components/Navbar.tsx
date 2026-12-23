import { useEffect, useState } from 'react';

const NAV_LINKS = [
  { label: 'LABS', href: '#labs' },
  { label: 'STUDIO', href: '#studio' },
  { label: 'OPENINGS', href: '#openings' },
  { label: 'SHOP', href: '#shop' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <header className="fixed left-0 right-0 top-0 z-10 flex flex-row items-center justify-between px-5 py-4 sm:px-8 sm:py-5">
        <div className="flex flex-row items-center gap-3">
          <span
            className="text-[21px] tracking-tight text-white sm:text-[26px]"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            MAINFRAME&reg;
          </span>
          <span
            className="select-none text-[25px] text-white sm:text-[30px]"
            style={{ letterSpacing: '-0.02em' }}
            aria-hidden="true"
          >
            &#10035;&#65038;
          </span>
        </div>

        <nav className="hidden flex-row items-center text-[23px] text-white md:flex">
          {NAV_LINKS.map((link, index) => (
            <span key={link.label}>
              <a href={link.href} className="transition-opacity hover:opacity-60">
                {link.label}
              </a>
              {index < NAV_LINKS.length - 1 ? ', ' : ''}
            </span>
          ))}
        </nav>

        <a
          href="mailto:hello@mainframe.co"
          className="hidden text-[23px] text-white underline underline-offset-2 transition-opacity hover:opacity-60 md:inline"
        >
          GET IN TOUCH
        </a>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="flex flex-col gap-[5px] md:hidden"
        >
          <span
            className={`h-[2px] w-6 bg-white transition-transform duration-300 ${
              open ? 'translate-y-[7px] rotate-45' : ''
            }`}
          />
          <span
            className={`h-[2px] w-6 bg-white transition-opacity duration-300 ${
              open ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <span
            className={`h-[2px] w-6 bg-white transition-transform duration-300 ${
              open ? '-translate-y-[7px] -rotate-45' : ''
            }`}
          />
        </button>
      </header>

      <div
        id="mobile-menu"
        aria-hidden={!open}
        style={{ pointerEvents: open ? 'auto' : 'none' }}
        className={`fixed inset-0 z-[9] flex flex-col items-start justify-center gap-8 bg-black/90 px-8 backdrop-blur-md transition-opacity duration-300 md:hidden ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {NAV_LINKS.map((link) => (
          <a
            key={link.label}
            href={link.href}
            onClick={() => setOpen(false)}
            className="text-[32px] font-medium text-white transition-opacity hover:opacity-60"
          >
            {link.label}
          </a>
        ))}
        <a
          href="mailto:hello@mainframe.co"
          onClick={() => setOpen(false)}
          className="text-[32px] font-medium text-white underline underline-offset-4 transition-opacity hover:opacity-60"
        >
          GET IN TOUCH
        </a>
      </div>
    </>
  );
}
