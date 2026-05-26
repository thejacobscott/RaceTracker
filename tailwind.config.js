/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'var(--paper)',
        'paper-2': 'var(--paper-2)',
        ink: 'var(--ink)',
        'ink-muted': 'var(--ink-muted)',
        'ink-faint': 'var(--ink-faint)',
        rule: 'var(--rule)',
        accent: 'var(--accent)',
        'accent-soft': 'var(--accent-soft)',
        // Status — dedicated semantic colors. Use these for ok/warn/danger
        // states. Discipline tints (swim/bike/run) are for disciplines only.
        ok: 'var(--ok)',
        warn: 'var(--warn)',
        danger: 'var(--danger)',
        swim: 'var(--swim)',
        bike: 'var(--bike)',
        run: 'var(--run)',
        brick: 'var(--brick)',
        strength: 'var(--strength)',
      },
      fontFamily: {
        display: ['Newsreader', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"IBM Plex Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        numeric: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Editorial scale — display is tight, body is generous.
        // Every size in use across components has a named slot here;
        // no arbitrary `text-[Xrem]` should be left after the v1.1 sweep.

        // Micro-type
        'kicker':     ['0.6875rem', { lineHeight: '1', letterSpacing: '0.18em' }],
        'label':      ['0.75rem',   { lineHeight: '1.1', letterSpacing: '0.15em' }],
        'caption':    ['0.8125rem', { lineHeight: '1.4' }],
        'caption-lg': ['0.875rem',  { lineHeight: '1.4' }],

        // Body / lede
        'body':       ['0.9375rem', { lineHeight: '1.55' }],
        'body-lg':    ['1rem',      { lineHeight: '1.55' }],
        'lede':       ['1.0625rem', { lineHeight: '1.5' }],
        'lede-lg':    ['1.125rem',  { lineHeight: '1.5' }],

        // Headings — sentence-case serif (Newsreader)
        'h4':         ['1.25rem',   { lineHeight: '1.2' }],
        'h3':         ['1.375rem',  { lineHeight: '1.2' }],
        'h3-lg':      ['1.5rem',    { lineHeight: '1.2' }],
        'h2-sm':      ['1.75rem',   { lineHeight: '1.15' }],
        'h2':         ['2rem',      { lineHeight: '1.1' }],
        'h1':         ['3rem',      { lineHeight: '1.05' }],

        // Display numerals — large serif or Sora; one-per-spread emphasis
        'display-md': ['2.75rem',   { lineHeight: '1.05', letterSpacing: '-0.01em' }],
        'display-lg': ['3.5rem',    { lineHeight: '1.05', letterSpacing: '-0.015em' }],
        'display-xl': ['4.5rem',    { lineHeight: '1.0',  letterSpacing: '-0.015em' }],

        // Hero numerals — page-anchoring sizes (Sora, light)
        'hero-xs':    ['5.5rem',    { lineHeight: '0.95', letterSpacing: '-0.02em' }],
        'hero-sm':    ['6rem',      { lineHeight: '0.95', letterSpacing: '-0.02em' }],
        'hero-md':    ['6.5rem',    { lineHeight: '0.95', letterSpacing: '-0.02em' }],
        'hero':       ['7rem',      { lineHeight: '0.95', letterSpacing: '-0.02em' }],
        'hero-lg':    ['7.5rem',    { lineHeight: '0.95', letterSpacing: '-0.02em' }],
      },
      letterSpacing: {
        'caps': '0.15em',
        'caps-wide': '0.2em',
      },
      maxWidth: {
        'page': '1280px',
        'reading': '70ch',
      },
      spacing: {
        'gutter': '6rem',
      },
    },
  },
  plugins: [],
};
