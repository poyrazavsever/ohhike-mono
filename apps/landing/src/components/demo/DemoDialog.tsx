import { Button, Dialog } from "@ohhike/ui";
import { ArrowRight, MonitorPlay } from "lucide-react";

import { siteConfig } from "@/config/site";

import "./demo-dialog.css";

interface DemoDialogProps {
  compact?: boolean;
}

const demoCredentials = {
  email: "test@ohhike.com",
  password: "12345678Aa!.",
} as const;

export function DemoDialog({ compact = false }: DemoDialogProps) {
  return (
    <Dialog
      className="demo-dialog"
      description="Demo hesabıyla Ohhike'ın gerçek Web App akışını inceleyebilirsin."
      footer={
        siteConfig.appSiteUrl ? (
          <a className="landing-link-button" href={siteConfig.appSiteUrl}>
            Devam et
            <ArrowRight aria-hidden="true" size={17} strokeWidth={1.9} />
          </a>
        ) : (
          <Button disabled>Demo adresi yapılandırılmadı</Button>
        )
      }
      title="Ohhike demosunu aç"
      trigger={
        <Button className="landing-demo-trigger" size={compact ? "md" : "lg"} variant="secondary">
          <MonitorPlay aria-hidden="true" size={compact ? 16 : 18} strokeWidth={1.9} />
          Demo'yu gör
        </Button>
      }
    >
      <p className="demo-dialog__notice">
        Bu bilgiler herkese açık demo hesabına aittir. Kişisel veri eklememeni öneririz.
      </p>
      <dl className="demo-dialog__credentials">
        <div>
          <dt>E-posta</dt>
          <dd>{demoCredentials.email}</dd>
        </div>
        <div>
          <dt>Şifre</dt>
          <dd>{demoCredentials.password}</dd>
        </div>
      </dl>
    </Dialog>
  );
}
