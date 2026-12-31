import { ExternalLink } from "lucide-react";

import { siteConfig } from "@/config/site";

export function LandingFooter() {
  return (
    <footer className="landing-footer">
      <div className="landing-container landing-footer__inner" data-reveal="up">
        <div className="landing-footer__brand">
          <a aria-label="Ohhike ana sayfa" href="#top">
            <span aria-hidden="true" className="landing-theme-logo">
              <img
                alt=""
                className="landing-theme-logo__light"
                height="70"
                src="/assets/logo-ohhike.png"
                width="240"
              />
              <img
                alt=""
                className="landing-theme-logo__dark"
                height="70"
                src="/assets/logo-ohhike-white.png"
                width="240"
              />
            </span>
          </a>
          <p>Yazılımcılar için self-host edilebilir hareket ve sağlık takibi.</p>
        </div>
        <nav aria-label="Footer bağlantıları" className="landing-footer__links">
          <a href="#ozellikler">Özellikler</a>
          <a href="#self-host">Self-host</a>
          <a href="#sss">SSS</a>
          <a href={siteConfig.documentationUrl} rel="noreferrer" target="_blank">
            Dokümantasyon
            <ExternalLink aria-hidden="true" size={14} />
          </a>
          <a href={siteConfig.repositoryUrl} rel="noreferrer" target="_blank">
            GitHub
            <ExternalLink aria-hidden="true" size={14} />
          </a>
        </nav>
      </div>
      <div
        className="landing-container landing-footer__bottom"
        data-reveal="up"
        data-reveal-delay="1"
      >
        <span>Ohhike MVP · Veri sende, kontrol sende.</span>
        <span>Tıbbi bir ürün değildir.</span>
      </div>
    </footer>
  );
}
