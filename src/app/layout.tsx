import "./globals.css";

export const metadata = {
  title: "Sistema Escolar",
  description: "Gestão Escolar com Next.js e Supabase",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
