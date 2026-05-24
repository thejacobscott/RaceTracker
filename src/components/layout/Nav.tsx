import { NavLink } from 'react-router-dom';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];

const ITEMS = [
  { to: '/', label: 'Dashboard' },
  { to: '/sessions', label: 'Sessions' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/gear', label: 'Gear' },
  { to: '/milestones', label: 'Milestones' },
  { to: '/races', label: 'Race Finder' },
  { to: '/pacing', label: 'Pacing' },
  { to: '/nutrition', label: 'Nutrition' },
  { to: '/settings', label: 'Settings' },
];

export function Nav() {
  return (
    <nav className="border-b border-rule">
      <div className="mx-auto max-w-page px-6 lg:px-gutter py-5 flex items-baseline justify-between gap-8 flex-wrap">
        <div className="flex flex-col">
          <span className="caps text-accent">Tri Tracker</span>
          <span className="kicker text-ink-muted">an editorial training log</span>
        </div>

        <ul className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
          {ITEMS.map((item, i) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  [
                    'group inline-flex items-baseline gap-2 text-[0.8125rem] transition-colors',
                    'hover:text-ink',
                    isActive ? 'text-ink' : 'text-ink-muted',
                  ].join(' ')
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`font-display italic text-[0.75rem] ${
                        isActive ? 'text-accent' : 'text-ink-faint'
                      } group-hover:text-accent`}
                    >
                      {ROMAN[i]}.
                    </span>
                    <span className="font-sans">{item.label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
