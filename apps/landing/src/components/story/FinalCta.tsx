import { ArrowRight, Code2 } from "lucide-react";

import { DemoDialog } from "@/components/demo/DemoDialog";
import { siteConfig } from "@/config/site";

export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-title" className="final-cta landing-section">
      <div className="landing-container">
        <div className="final-cta__panel" data-reveal="scale">
          <div className="final-cta__copy">
            <h2 id="final-cta-title">Kendin için küçük bir adım bırak.</h2>
            <p>Haftanı planla, yaptığını kaydet ve verinin kendi instance'ında kaldığını bil.</p>
            <div className="final-cta__actions">
              {siteConfig.appUrl ? (
                <a className="landing-link-button" href={siteConfig.appUrl}>
                  Ohhike'ı kullan
                  <ArrowRight aria-hidden="true" size={17} />
                </a>
              ) : null}
              <a
                className="final-cta__secondary"
                href={siteConfig.repositoryUrl}
                rel="noreferrer"
                target="_blank"
              >
                <Code2 aria-hidden="true" size={18} />
                Kaynak kodu incele
              </a>
              <DemoDialog />
            </div>
          </div>
          <img
            alt="Hareket etmeyi işaret eden Ohhike panda maskotu"
            className="final-cta__mascot"
            height="512"
            loading="lazy"
            src="/assets/mascot-point.png"
            width="512"
          />
        </div>
      </div>
    </section>
  );
}
