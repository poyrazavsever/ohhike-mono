import { IconButton, Sheet } from "@ohhike/ui";
import { ArrowUpRight, Menu } from "lucide-react";
import { useState, type ReactNode } from "react";

import { siteConfig } from "@/config/site";

import "./landing-header.css";

const navigationItems = [
  { href: "#ozellikler", label: "Özellikler" },
  { href: "#nasil-calisir", label: "Nasıl çalışır?" },
  { href: "#self-host", label: "Self-host" },
  { href: "#sss", label: "SSS" },
] as const;

function Brand() {
  return (
    <a aria-label="Ohhike ana sayfa" className="landing-brand" href="#top">
      <span aria-hidden="true" className="landing-theme-logo">
        <img
          alt=""
          className="landing-brand__logo landing-theme-logo__light"
          height="70"
          src="/assets/logo-ohhike.png"
          width="240"
        />
        <img
          alt=""
          className="landing-brand__logo landing-theme-logo__dark"
          height="70"
          src="/assets/logo-ohhike-white.png"
          width="240"
        />
      </span>
    </a>
  );
}

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Landing navigasyonu" className="landing-navigation">
      {navigationItems.map((item) => (
        <a href={item.href} key={item.href} onClick={onNavigate}>
          {item.label}
        </a>
      ))}
    </nav>
  );
}

function HeaderCta({ compact = false }: { compact?: boolean }) {
  const href = siteConfig.appUrl ?? siteConfig.repositoryUrl;
  const label = siteConfig.appUrl ? "Uygulamayı aç" : "GitHub'da incele";

  return (
    <a
      className={`landing-link-button${compact ? " landing-link-button--compact" : ""}`}
      href={href}
      rel={href === siteConfig.repositoryUrl ? "noreferrer" : undefined}
      target={href === siteConfig.repositoryUrl ? "_blank" : undefined}
    >
      {label}
      <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.9} />
    </a>
  );
}

export function LandingHeader({ themeControl }: { themeControl: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="landing-header" data-intro="0" id="top">
      <div className="landing-container landing-header__inner">
        <Brand />
        <div className="landing-header__desktop-nav">
          <Navigation />
        </div>
        <div className="landing-header__actions">
          {themeControl}
          <div className="landing-header__desktop-cta">
            <HeaderCta compact />
          </div>
          <div className="landing-header__mobile-menu">
            <Sheet
              onOpenChange={setMenuOpen}
              open={menuOpen}
              title="Ohhike menü"
              trigger={
                <IconButton label="Menüyü aç" variant="secondary">
                  <Menu aria-hidden="true" size={19} strokeWidth={1.8} />
                </IconButton>
              }
            >
              <div className="landing-mobile-navigation">
                <Navigation onNavigate={() => setMenuOpen(false)} />
                <HeaderCta />
              </div>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
