import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';

export const metadata = {
  title: 'Tablica Kanban — API REST',
  description: 'Część 1: Aplikacja Next.js, SQLite (better-sqlite3) oraz API REST dla zadań',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body>
        <main className="container py-4">{children}</main>
      </body>
    </html>
  );
}
