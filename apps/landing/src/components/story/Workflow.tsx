import { CheckCircle2, ListTodo, ScanLine } from "lucide-react";

import { SectionIntro } from "./SectionIntro";

const steps = [
  {
    description: "Haftanın günlerine hareketini, öğününü veya küçük hedefini yerleştir.",
    icon: ListTodo,
    label: "Planla",
  },
  {
    description: "Yaptığın aktiviteyi ya da öğünü gereksiz ayrıntıya boğulmadan kaydet.",
    icon: CheckCircle2,
    label: "Kaydet",
  },
  {
    description: "Bugün ve Haftam görünümünden ne yaptığını sakin, dürüst bir özetle gör.",
    icon: ScanLine,
    label: "Geri bak",
  },
] as const;

export function Workflow() {
  return (
    <section className="story-section story-section--workflow landing-section" id="nasil-calisir">
      <div className="landing-container workflow-layout">
        <div>
          <SectionIntro
            description="Ohhike'ın ana döngüsü kısa tutulur. Kayıt bittiğinde ekranı kapatıp gününe dönersin."
            title="Planla. Kaydet. Geri bak."
          />
          <ol className="workflow-steps" data-reveal="left">
            {steps.map(({ description, icon: Icon, label }, index) => (
              <li key={label}>
                <span aria-hidden="true" className="workflow-steps__number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span aria-hidden="true" className="workflow-steps__icon">
                  <Icon size={20} strokeWidth={1.75} />
                </span>
                <div>
                  <h3>{label}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div
          aria-label="Ohhike ile adım adım ilerleme"
          className="workflow-visual"
          data-reveal="right"
        >
          <img
            alt="Yeşil tepelerin arasından ilerleyen bir yol"
            className="workflow-visual__landscape"
            height="540"
            loading="lazy"
            src="/assets/landscape-path.png"
            width="960"
          />
          <img
            alt="Yol haritasını inceleyen Ohhike panda maskotu"
            className="workflow-visual__mascot"
            height="360"
            loading="lazy"
            src="/assets/mascot-map.png"
            width="360"
          />
          <div className="workflow-visual__message">
            <strong>Küçük adım yeter.</strong>
            <span>Bugün için bir şey planla ve devam et.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
