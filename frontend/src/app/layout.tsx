import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "MBAS · Market Basket Analysis",
  description: "Analisis Association Rule menggunakan FP-Growth pada data penjualan retail.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
<link
  href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Inter:wght@400;500;600&display=swap"
  rel="stylesheet"
/>
      </head>
      <body className="antialiased">
        <div className="flex min-h-screen">
          <Sidebar />

          <div className="flex-1 min-w-0 flex flex-col">
            <Navbar />

            <main className="flex-1 p-6 md:p-10">
              <div className="mx-auto max-w-7xl">{children}</div>
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
