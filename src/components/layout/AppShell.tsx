import { Outlet } from 'react-router-dom';
import { Nav } from './Nav';

export function AppShell() {
  return (
    <div className="min-h-full bg-paper text-ink">
      <Nav />

      <main className="mx-auto max-w-page px-6 lg:px-gutter py-16">
        <Outlet />
      </main>

      <footer className="mt-24 border-t border-rule">
        <div className="mx-auto max-w-page px-6 lg:px-gutter py-6 flex items-baseline justify-between text-ink-faint">
          <span className="kicker">a personal instrument</span>
          <span className="caps">local · single user · no sync</span>
        </div>
      </footer>
    </div>
  );
}
