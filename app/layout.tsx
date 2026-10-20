import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { BLOCK_SELECTOR } from "@/lib/motion";
import { PageMotion } from "@/components/site/PageMotion";
import { PreviewBanner } from "@/components/site/PreviewBanner";
import { ScrollManager } from "@/components/site/ScrollManager";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { siteMetadata, siteViewport } from "@/lib/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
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
      </body>
    </html>
  );
}
