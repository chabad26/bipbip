import "maplibre-gl/dist/maplibre-gl.css";
import "./style.css";
export const metadata = {
  title: "BipBip | Bons plans accessibles",
  robots: { index: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
