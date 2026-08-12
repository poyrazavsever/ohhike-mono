import {
  Check,
  Copy,
  Database,
  ExternalLink,
  HardDrive,
  ServerCog,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";

import { siteConfig } from "@/config/site";

import { SectionIntro } from "./SectionIntro";

const commands = ["pnpm db:migrate", "pnpm db:backup", "pnpm db:restore <yedek> <temiz-hedef>"];

const selfHostPoints = [
  {
    description:
      "Kullanıcı ve sağlık kayıtları instance sahibinin seçtiği SQLite dosyasında tutulur.",
    icon: Database,
    label: "Taşınabilir veri",
  },
  {
    description:
      "Migration, readiness, online backup ve güvenli restore akışları açık komutlardır.",
    icon: HardDrive,
    label: "Görünür operasyon",
  },
  {
    description:
      "Çekirdek kullanım için yönetilen bir veritabanı veya gizli telemetry servisi gerekmez.",
    icon: ShieldCheck,
    label: "Zorunlu dış servis yok",
  },
] as const;

export function SelfHost() {
  const [copyState, setCopyState] = useState<"idle" | "success" | "error">("idle");

  async function copyCommands() {
    try {
      await navigator.clipboard.writeText(commands.join("\n"));
      setCopyState("success");
      window.setTimeout(() => setCopyState("idle"), 1800);
    } catch {
      setCopyState("error");
    }
  }

  return (
    <section className="self-host landing-section" id="self-host">
      <div className="landing-container self-host__layout">
        <div className="self-host__copy">
          <SectionIntro
            description="Ohhike'ın farkı yalnız özellik listesi değil; kişisel hareket ve beslenme verinin nerede tutulduğunu senin seçebilmen."
            title="Verin nerede, kontrol sende."
          />

          <div className="self-host__points" data-reveal="left">
            {selfHostPoints.map(({ description, icon: Icon, label }) => (
              <div className="self-host__point" key={label}>
                <span aria-hidden="true">
                  <Icon size={19} strokeWidth={1.75} />
                </span>
                <div>
                  <strong>{label}</strong>
                  <p>{description}</p>
                </div>
              </div>
            ))}
          </div>

          <a
            className="self-host__source-link"
            href={siteConfig.repositoryUrl}
            rel="noreferrer"
            target="_blank"
          >
            Kurulum kaynaklarını incele
            <ExternalLink aria-hidden="true" size={16} strokeWidth={1.8} />
          </a>
        </div>

        <div className="self-host-terminal" data-reveal="right">
          <div className="self-host-terminal__header">
            <div>
              <span aria-hidden="true" className="self-host-terminal__icon">
                <ServerCog size={19} strokeWidth={1.75} />
              </span>
              <div>
                <strong>Çalışan veri araçları</strong>
                <span>Migration, backup ve restore</span>
              </div>
            </div>
            <button
              aria-label="Veri operasyon komutlarını kopyala"
              className="self-host-terminal__copy"
              onClick={() => void copyCommands()}
              type="button"
            >
              {copyState === "success" ? (
                <Check aria-hidden="true" size={17} />
              ) : (
                <Copy aria-hidden="true" size={17} />
              )}
            </button>
          </div>
          <div className="self-host-terminal__body">
            {commands.map((command) => (
              <code key={command}>
                <span aria-hidden="true">$</span> {command}
              </code>
            ))}
          </div>
          <p className="self-host-terminal__note">
            OCI image ve Docker Compose paketi yayın kapısından önce tamamlanacak. Buradaki komutlar
            bugün çalışan veri operasyonlarını gösterir.
          </p>
          <span aria-live="polite" className="self-host-terminal__status">
            {copyState === "success"
              ? "Komutlar kopyalandı."
              : copyState === "error"
                ? "Komutlar kopyalanamadı. Metni elle seçebilirsin."
                : ""}
          </span>
        </div>
      </div>
    </section>
  );
}
