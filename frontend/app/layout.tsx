import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QueryMind — Ask your database anything",
  description: "Natural language to SQL. Plain English in. SQL out. Results on the table.",
  openGraph: {
    title: "QueryMind — Ask your database anything",
    description: "Plain English in. SQL out. Results on the table. No query syntax required.",
    url: "https://querymind.vercel.app",
    siteName: "QueryMind",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "QueryMind — Ask your database anything",
    description: "Plain English in. SQL out. Results on the table.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,900;1,400;1,700&family=IBM+Plex+Sans:wght@300;400;500;600&family=IBM+Plex+Mono:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ backgroundColor: '#F5F0E8', minHeight: '100vh' }}>
        {children}
      </body>
    </html>
  );
}
