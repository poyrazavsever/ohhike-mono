import { ShieldCheck, Smartphone, Wallet } from "lucide-react";

import { SectionIntro } from "./SectionIntro";

const points = [
  {
    description: "Hareketini, öğününü ve planını kalktığın anda telefonundan kaydet.",
    icon: Smartphone,
    label: "Önce telefon",
  },
  {
    description: "Kayıtlarını yalnızca kendi hesabınla görürsün; diğer kullanıcılara gösterilmez.",
    icon: ShieldCheck,
    label: "Kayıtların sana ait",
  },
  {
    description: "Ödemeler yalnızca App Store ve Google Play üzerinden alınacak.",
    icon: Wallet,
    label: "Ödeme mağazadan",
  },
] as const;

export function MobileApp() {
  return (
    <section className="mobile-app landing-section" id="mobil">
      <div className="landing-container mobile-app__layout">
        <SectionIntro
          description="Ohhike'ın iOS ve Android uygulaması geliştiriliyor. Web uygulamasında açtığın hesabı mobilde de kullanacaksın."
          title="Ohhike cebine geliyor."
        />
        <div className="mobile-app__points" data-reveal="right">
          {points.map(({ description, icon: Icon, label }) => (
            <div className="mobile-app__point" key={label}>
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
      </div>
    </section>
  );
}
