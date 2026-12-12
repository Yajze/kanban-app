import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata = {
  title: 'Tablica Kanban',
  description: 'Tablica zadań zespołu',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body>
        <Navbar />
        <main className="container py-4 flex-grow-1">{children}</main>
      </body>
    </html>
  );
}
