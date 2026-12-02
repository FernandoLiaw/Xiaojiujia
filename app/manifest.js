export default function manifest() {
  return {
    name: "Xiao Jiu Jia Admin",
    short_name: "XJJ Admin",
    description: "Song request admin for Xiao Jiu Jia",
    start_url: "/admin",
    scope: "/",
    display: "standalone",
    background_color: "#07050a",
    theme_color: "#07050a",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
