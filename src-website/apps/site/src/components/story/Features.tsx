import { CalendarRange, Dumbbell, Salad, SunMedium } from "lucide-react";

import { SectionIntro } from "./SectionIntro";

import "./story.css";

const features = [
  {
    description:
      "Bugünün planını ve tamamlanan hareketlerini aynı yerde gör. Yeni kaydı birkaç alanla ekle, gerektiğinde düzenle veya sil.",
    icon: SunMedium,
    label: "Bugün önce gelir",
    size: "large",
    tone: "primary",
  },
  {
    description:
      "Hareket, beslenme ve kişisel hedeflerini Pazartesi'den Pazar'a dağıt; günler arasında taşı ve tamamla.",
    icon: CalendarRange,
    label: "Haftanı gün gün planla",
    size: "standard",
    tone: "info",
  },
  {
    description:
      "Türkçe katalogda yiyeceğini ara, gramajını gir ve kaloriyi sunucunun hesapladığı öğüne kaydet.",
    icon: Salad,
    label: "Öğünlerini kaydet",
    size: "standard",
    tone: "secondary",
  },
  {
    description:
      "Yürüyüş, koşu, fitness, futbol ve basketbolu doğrudan; diğer sporları kendi adınla takip et.",
    icon: Dumbbell,
    label: "Tek bir spor kalıbına sığma",
    size: "wide",
    tone: "rose",
  },
] as const;

export function Features() {
  return (
    <section className="story-section landing-section" id="ozellikler">
      <div className="landing-container">
        <SectionIntro
          align="center"
          description="Günlük takip için gereken parçalar tek yerde; fazlası dikkatini dağıtmıyor."
          title="Sağlık takibini ikinci bir işe dönüştürme."
        />

        <div className="feature-grid">
          {features.map(({ description, icon: Icon, label, size, tone }, index) => (
            <article
              className="feature-card"
              data-reveal="up"
              data-reveal-delay={String(index % 3)}
              data-size={size}
              data-tone={tone}
              key={label}
            >
              <span aria-hidden="true" className="feature-card__icon">
                <Icon size={22} strokeWidth={1.75} />
              </span>
              <div>
                <h3>{label}</h3>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
