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
        // Editorial scale — display is tight, body is generous
        'kicker': ['0.6875rem', { lineHeight: '1', letterSpacing: '0.18em' }],
        'label': ['0.75rem', { lineHeight: '1.1', letterSpacing: '0.15em' }],
        'caption': ['0.8125rem', { lineHeight: '1.4' }],
        'body': ['0.9375rem', { lineHeight: '1.55' }],
        'lede': ['1.0625rem', { lineHeight: '1.5' }],
        'h3': ['1.375rem', { lineHeight: '1.2' }],
        'h2': ['2rem', { lineHeight: '1.1' }],
        'h1': ['3rem', { lineHeight: '1.05' }],
        'hero': ['7rem', { lineHeight: '0.95', letterSpacing: '-0.02em' }],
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
