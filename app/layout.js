import "./globals.css";

export const metadata = {
  title: "Xiao Jiu Jia · Song Request",
  description: "Request a song from your table",
  icons: { icon: "/logo.png", apple: "/icon-192.png" },
  appleWebApp: { capable: true, title: "XJJ Admin", statusBarStyle: "black-translucent" },
};

export const viewport = { themeColor: "#07050a" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
