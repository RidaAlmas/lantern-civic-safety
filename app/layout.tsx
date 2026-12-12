import "./globals.css";
export const metadata = { title: "Lantern", description: "Safer streets are everyone's job." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
