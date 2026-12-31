import { ArrowRight, CalendarDays, Code2, Footprints, Salad } from "lucide-react";

import { DemoDialog } from "@/components/demo/DemoDialog";
import { siteConfig } from "@/config/site";

import "./hero.css";

const capabilityCards = [
  { icon: Footprints, label: "Hareketini kaydet", tone: "primary" },
  { icon: CalendarDays, label: "Haftanı planla", tone: "info" },
  { icon: Salad, label: "Öğününü ekle", tone: "secondary" },
] as const;

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="hero landing-section" id="urun">
      <div className="landing-container hero__inner">
        <div className="hero__copy">
          <h1 data-intro="1" id="hero-title">
            Kod akıyor.
            <span>Sen de hareket et.</span>
          </h1>
          <p data-intro="2">
            Yürüyüşünü, antrenmanını, öğünlerini ve haftalık planını tek yerde tut. Verin kendi
            instance'ında kalsın.
          </p>
          <div className="hero__actions" data-intro="3">
            {siteConfig.appUrl ? (
              <a className="landing-link-button" href={siteConfig.appUrl}>
                Ohhike'ı kullan
                <ArrowRight aria-hidden="true" size={17} strokeWidth={1.9} />
              </a>
            ) : null}
            <a
              className={`hero__source-link${siteConfig.appUrl ? "" : " hero__source-link--primary"}`}
              href={siteConfig.repositoryUrl}
              rel="noreferrer"
              target="_blank"
            >
              <Code2 aria-hidden="true" size={18} strokeWidth={1.8} />
              Kaynak kodu incele
            </a>
            <DemoDialog />
          </div>
        </div>

        <div aria-label="Ohhike ürün yetenekleri" className="hero-stage" data-intro="4">
          <div className="hero-stage__frame">
            <div aria-hidden="true" className="hero-stage__chrome">
              <span />
              <span />
              <span />
              <strong>Bugün</strong>
            </div>
            <div className="hero-stage__content">
              <div>
                <span className="hero-stage__kicker">Günlük ritmin tek yerde</span>
                <strong>Planını gör, hareketini kaydet.</strong>
                <p>Ohhike seni uygulamada tutmak için değil, masadan kaldırmak için tasarlandı.</p>
              </div>
              <img
                alt="Harekete hazırlanmış Ohhike panda maskotu"
                className="hero-stage__mascot"
                fetchPriority="high"
                height="512"
                src="/assets/mascot-ready.png"
                width="512"
              />
            </div>
          </div>

          {capabilityCards.map(({ icon: Icon, label, tone }, index) => (
            <div
              className="hero-stage__capability"
              data-position={index + 1}
              data-tone={tone}
              key={label}
            >
              <span aria-hidden="true">
                <Icon size={18} strokeWidth={1.8} />
              </span>
              <strong>{label}</strong>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
