import { type Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import { Playfair_Display, Lato } from 'next/font/google'
import './globals.css'
import LayoutWrapper from '@/components/LayoutWrapper'
import { Toaster } from "@/components/ui/sonner"

const playfair = Playfair_Display({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-playfair'
})

const lato = Lato({ 
  weight: ['100', '300', '400', '700', '900'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-lato'
})

export const metadata: Metadata = {
  title: "W&D",
  description: "A blog about web development and design.",
  icons: {
    icon: [
      { url: "/logo.png", sizes: "32x32", type: "image/png" },
      { url: "/logo.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`antialiased ${playfair.variable} ${lato.variable}`}>
          <LayoutWrapper>{children}</LayoutWrapper>
          <Toaster/>
        </body>
      </html>
    </ClerkProvider>
  )
}
