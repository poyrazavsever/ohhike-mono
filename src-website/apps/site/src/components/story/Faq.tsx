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
      "Web uygulaması bugün çalışıyor. Ödemeler yalnızca mobil uygulamanın içinden, App Store ve Google Play üzerinden alınacak; sitede ödeme alınmıyor. Fiyatlar henüz açıklanmadı.",
    question: "Ohhike ücretli mi?",
  },
  {
    answer:
      "Hesabın, aktivitelerin, planların ve öğünlerin Ohhike sunucusunda tutulur. Diğer kullanıcılar kayıtlarını göremez.",
    question: "Verilerim nerede tutuluyor?",
  },
  {
    answer:
      "Hayır. Ohhike tıbbi teşhis, tedavi, kişiselleştirilmiş diyet reçetesi veya sağlık skoru üretmez. Kişisel kayıt ve planlama aracıdır.",
    question: "Ohhike tıbbi bir uygulama mı?",
  },
  {
    answer:
      "Henüz değil. iOS ve Android uygulaması geliştiriliyor; yayınlandığında bağlantılar bu sayfada yer alacak.",
    question: "Mobil uygulama hazır mı?",
  },
  {
    answer: "Ohhike'ta üçüncü taraf analitik veya reklam servisi bulunmuyor.",
    question: "Kullanım verilerim dışarı gönderiliyor mu?",
  },
] as const;

export function Faq() {
  return (
    <section className="faq landing-section" id="sss">
      <div className="landing-container faq__layout">
        <SectionIntro
          description="Ürünün bugün ne yaptığını ve ne yapmadığını açıkça anlatalım."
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
