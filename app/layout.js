import "./globals.css";

export const metadata = { title: "Request Lagu", description: "Request lagu dari meja kamu" };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
