import localFont from "next/font/local";
import Script from "next/script";
import { BLOCK_SELECTOR } from "@/lib/motion";
import { PageMotion } from "@/components/site/PageMotion";
import { PreviewBanner } from "@/components/site/PreviewBanner";
import { ScrollManager } from "@/components/site/ScrollManager";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { siteMetadata, siteViewport } from "@/lib/site";
import "./globals.css";

const bricolage = localFont({
  src: "./fonts/BricolageGrotesque.woff2",
  variable: "--font-bricolage",
  weight: "400 700",
});

const instrument = localFont({
  src: "./fonts/InstrumentSans.woff2",
  variable: "--font-instrument",
  weight: "400 600",
});

export const metadata = siteMetadata;
export const viewport = siteViewport;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-CA"
      className={`${bricolage.variable} ${instrument.variable} js`}
    >
      <body>
        <noscript>
          <style>{`.reveal,.appear,main ${BLOCK_SELECTOR},.faq-a p{opacity:1!important;translate:none!important}`}</style>
        </noscript>
        <ScrollManager />
        <PageMotion />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <div className="site-top">
          <PreviewBanner />
          <SiteHeader />
        </div>
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
        <Script src="/ops.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
