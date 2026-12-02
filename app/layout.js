import "./globals.css";

export const metadata = {
  title: "Xiao Jiu Jia · Song Request",
  description: "Request a song from your table",
  icons: { icon: "/logo.png" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
