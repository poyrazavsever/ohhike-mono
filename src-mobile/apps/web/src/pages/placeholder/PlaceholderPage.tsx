import mascotMap from "@brand/maskotlar/harita.png";
import { Badge, Card, EmptyState } from "@ohhike/ui";

import { SystemStatus } from "@/features/system-status/SystemStatus";

import "./placeholder-page.css";

interface PlaceholderPageProps {
  description: string;
  eyebrow: string;
  title: string;
}

export function PlaceholderPage({ description, eyebrow, title }: PlaceholderPageProps) {
  return (
    <div className="placeholder-page">
      <div className="placeholder-page__primary">
        <Card className="placeholder-page__canvas">
          <EmptyState
            description={description}
            eyebrow="Gerçek servis bekleniyor"
            illustration={<img alt="Haritaya bakan Ohhike pandası" src={mascotMap} />}
            title={`${title} alanı hazır`}
          />
        </Card>
      </div>
      <aside aria-label="Uygulama durumu" className="placeholder-page__aside">
        <SystemStatus />
        <Card>
          <div className="placeholder-page__status-heading">
            <Badge tone="primary">{eyebrow}</Badge>
            <span>Gerçek veri politikası</span>
          </div>
          <p>Bu ürün alanı yalnız ilgili gerçek API dilimi hazır olduğunda kayıt gösterecek.</p>
        </Card>
      </aside>
    </div>
  );
}
