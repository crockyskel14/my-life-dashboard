import "./globals.css";

export const metadata = {
  title: "My Life Dashboard — Personal, RISDA & UiTM",
  description: "Sistem pengurusan kehidupan peribadi, kerja RISDA dan pengajian UiTM",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ms">
      <body className="bg-slate-50 text-slate-900 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
