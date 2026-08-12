import { Alert, Button, Card, Skeleton } from "@ohhike/ui";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useSession } from "./session-context";

import "./session-gate.css";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const location = useLocation();
  const session = useSession();

  if (session.status === "loading") {
    return (
      <main aria-busy="true" aria-label="Oturum kontrol ediliyor" className="session-gate">
        <Card className="session-gate__card">
          <Skeleton height="1rem" width="7rem" />
          <Skeleton height="2.25rem" width="14rem" />
          <Skeleton height="4.5rem" />
        </Card>
      </main>
    );
  }

  if (session.status === "error") {
    return (
      <main className="session-gate">
        <Card className="session-gate__card">
          <Alert title="Oturum kontrol edilemedi" tone="destructive">
            API servisine ulaşılamıyor. Bağlantıyı kontrol edip yeniden deneyin.
          </Alert>
          <Button onClick={() => void session.refreshSession()} variant="secondary">
            Yeniden dene
          </Button>
        </Card>
      </main>
    );
  }

  if (session.status === "anonymous") {
    return (
      <Navigate
        replace
        state={{
          from: `${location.pathname}${location.search}`,
          ...(session.expired
            ? { notice: "Oturum bulunamadı veya sona erdi. Giriş yapmalısın." }
            : {}),
        }}
        to="/auth/login"
      />
    );
  }

  return children;
}
