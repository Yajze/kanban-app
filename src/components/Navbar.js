'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const closeMenu = () => setIsOpen(false);

  return (
    <nav className="navbar navbar-expand-md navbar-dark bg-dark shadow-sm">
      <div className="container">
        <Link
          href="/"
          className="navbar-brand fw-semibold"
          onClick={closeMenu}
          data-testid="nav-brand"
        >
          Tablica Kanban
        </Link>

        <button
          type="button"
          className="navbar-toggler"
          aria-controls="main-navbar"
          aria-expanded={isOpen}
          aria-label="Przełącz nawigację"
          onClick={() => setIsOpen((prev) => !prev)}
          data-testid="navbar-toggle"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div
          id="main-navbar"
          className={`collapse navbar-collapse ${isOpen ? 'show' : ''}`}
          data-testid="navbar-menu"
        >
          <ul className="navbar-nav ms-auto mb-2 mb-md-0 gap-md-2">
            <li className="nav-item">
              <Link
                href="/"
                className={`nav-link ${pathname === '/' ? 'active fw-semibold' : ''}`}
                aria-current={pathname === '/' ? 'page' : undefined}
                onClick={closeMenu}
                data-testid="nav-board"
              >
                Tablica
              </Link>
            </li>
            <li className="nav-item">
              <Link
                href="/zadania/nowe"
                className={`nav-link ${pathname === '/zadania/nowe' ? 'active fw-semibold' : ''}`}
                aria-current={pathname === '/zadania/nowe' ? 'page' : undefined}
                onClick={closeMenu}
                data-testid="nav-new-task"
              >
                Dodaj zadanie
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
