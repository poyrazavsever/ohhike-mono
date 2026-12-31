import { Button, Card } from "@ohhike/ui";
import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("Ohhike UI error", error, info.componentStack);
    }
  }

  override render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="fatal-error" id="main-content">
        <Card className="fatal-error__card">
          <span className="fatal-error__eyebrow">Beklenmeyen hata</span>
          <h1>Bu ekranı açamadık.</h1>
          <p>Veri kaydedilmedi. Sayfayı yenileyip tekrar deneyebilirsin.</p>
          <Button onClick={() => window.location.reload()}>Sayfayı yenile</Button>
        </Card>
      </main>
    );
  }
}
