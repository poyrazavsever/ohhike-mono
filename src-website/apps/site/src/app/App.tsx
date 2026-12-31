import { HeartHandshake, ShieldCheck, TimerReset } from "lucide-react";

import { LandingHeader } from "@/components/header/LandingHeader";
import { Hero } from "@/components/hero/Hero";
import { Features } from "@/components/story/Features";
import { Faq } from "@/components/story/Faq";
import { FinalCta } from "@/components/story/FinalCta";
import { LandingFooter } from "@/components/story/LandingFooter";
import { MobileApp } from "@/components/story/MobileApp";
import { Workflow } from "@/components/story/Workflow";
import { ThemeToggle } from "@/app/theme/ThemeToggle";
import { ThemeProvider } from "@/app/theme/ThemeProvider";
import { useLandingMotion } from "@/app/motion/useLandingMotion";
import { SeoMeta } from "@/shared/seo/SeoMeta";

import "./app.css";

export function App() {
  useLandingMotion();

  return (
    <ThemeProvider>
      <SeoMeta />
      <a className="skip-link" href="#main-content">
        Ana içeriğe geç
      </a>

      <div className="landing-page">
        <LandingHeader themeControl={<ThemeToggle />} />
        <main id="main-content" tabIndex={-1}>
          <Hero />
          <section aria-label="Ohhike ürün ilkeleri" className="trust-strip" id="neden-ohhike">
            <div className="landing-container">
              <div className="trust-strip__inner">
                <div className="trust-strip__item" data-reveal="up">
                  <span aria-hidden="true" className="trust-strip__icon">
                    <ShieldCheck size={19} strokeWidth={1.8} />
                  </span>
                  <div>
                    <strong>Kayıtların sana ait</strong>
                    <span>Aktivitelerini ve öğünlerini yalnızca kendi hesabınla görürsün.</span>
                  </div>
                </div>
                <div className="trust-strip__item" data-reveal="up" data-reveal-delay="1">
                  <span aria-hidden="true" className="trust-strip__icon">
                    <TimerReset size={19} strokeWidth={1.8} />
                  </span>
                  <div>
                    <strong>Günlük kullanım için sade</strong>
                    <span>Kayıt işi hareketin kendisinden daha fazla zamanını almaz.</span>
                  </div>
                </div>
                <div className="trust-strip__item" data-reveal="up" data-reveal-delay="2">
                  <span aria-hidden="true" className="trust-strip__icon">
                    <HeartHandshake size={19} strokeWidth={1.8} />
                  </span>
                  <div>
                    <strong>Yargılamadan devam et</strong>
                    <span>Boş günler başarısızlık değildir; istediğin yerden yeniden başla.</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <Features />
          <Workflow />
          <MobileApp />
          <Faq />
          <FinalCta />
        </main>
        <LandingFooter />
      </div>
    </ThemeProvider>
  );
}
