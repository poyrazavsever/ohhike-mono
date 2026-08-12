import { ChevronDown } from "lucide-react";

import { SectionIntro } from "./SectionIntro";

const questions = [
  {
    answer:
      "Ohhike, uzun süre ekran başında çalışan ve hareket, spor, beslenme ile haftalık planını sade bir yerde tutmak isteyen teknik kullanıcılar için geliştiriliyor.",
    question: "Ohhike tam olarak nedir?",
  },
  {
    answer:
      "Mevcut MVP self-host önceliklidir; yönetilen bir Ohhike bulut hizmeti vaat edilmiyor. Kendi sunucunda, NAS veya homelab ortamında çalıştırma hedeflenir. Yayınlanabilir container paketi release kapısında tamamlanacaktır.",
    question: "Self-host etmek zorunlu mu?",
  },
  {
    answer:
      "Kullanıcı, aktivite, plan ve beslenme kayıtları instance sahibinin belirlediği kalıcı SQLite dosyasında tutulur. Veritabanına yalnız backend erişir.",
    question: "Verilerim nerede tutuluyor?",
  },
  {
    answer:
      "Hayır. Ohhike tıbbi teşhis, tedavi, kişiselleştirilmiş diyet reçetesi veya sağlık skoru üretmez. Kişisel kayıt ve planlama aracıdır.",
    question: "Ohhike tıbbi bir uygulama mı?",
  },
  {
    answer:
      "Web ve API MVP çekirdeği çalışıyor. React Native mobile uygulama yol haritasında bir sonraki ana üründür; henüz indirilebilir veya yayınlanmış değildir.",
    question: "Mobil uygulama hazır mı?",
  },
  {
    answer:
      "Çekirdek kullanım zorunlu üçüncü taraf telemetry veya yönetilen veri servisi gerektirmez. Instance operatörü ileride kendi izleme araçlarını açıkça ekleyebilir.",
    question: "Kullanım verilerim dışarı gönderiliyor mu?",
  },
] as const;

export function Faq() {
  return (
    <section className="faq landing-section" id="sss">
      <div className="landing-container faq__layout">
        <SectionIntro
          description="Ürünün bugünkü sınırlarını ve self-host yaklaşımını açıkça anlatalım."
          title="Kısa ve net cevaplar."
        />
        <div className="faq__items" data-reveal="right">
          {questions.map(({ answer, question }) => (
            <details key={question}>
              <summary>
                <span>{question}</span>
                <ChevronDown aria-hidden="true" size={20} strokeWidth={1.8} />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
