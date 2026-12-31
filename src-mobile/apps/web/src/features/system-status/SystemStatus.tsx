import { useQuery } from "@tanstack/react-query";
import { Badge, Button, Card, Skeleton } from "@ohhike/ui";

import { getSystemStatus } from "./get-system-status";
import "./system-status.css";

export function SystemStatus() {
  const query = useQuery({
    queryFn: () => getSystemStatus(),
    queryKey: ["system-status"],
    retry: false,
  });

  if (query.isPending) {
    return (
      <Card aria-label="API durumu kontrol ediliyor" className="system-status" tone="subtle">
        <Skeleton height="1.5rem" width="7rem" />
        <Skeleton height="1rem" width="100%" />
      </Card>
    );
  }

  if (query.isError) {
    return (
      <Card aria-live="polite" className="system-status" tone="subtle">
        <div className="system-status__heading">
          <Badge tone="destructive">API bağlantısı yok</Badge>
        </div>
        <p>Servis kapalı olabilir. API başladıktan sonra yeniden kontrol edebilirsin.</p>
        <Button
          isLoading={query.isFetching}
          onClick={() => void query.refetch()}
          size="sm"
          variant="ghost"
        >
          Yeniden kontrol et
        </Button>
      </Card>
    );
  }

  const { compatibility, health, readiness } = query.data;
  if (compatibility.status === "unsupported") {
    return (
      <Card aria-live="polite" className="system-status" tone="subtle">
        <div className="system-status__heading">
          <Badge tone="destructive">Sürüm uyumsuz</Badge>
          <span>API v{health.apiVersion}</span>
        </div>
        <p>Bu web sürümü API'nin desteklediği minimum sürümün altında.</p>
      </Card>
    );
  }

  if (readiness.status === "not_ready") {
    return (
      <Card aria-live="polite" className="system-status" tone="tinted">
        <div className="system-status__heading">
          <Badge tone="warning">API hazırlanıyor</Badge>
          <span>API v{health.apiVersion}</span>
        </div>
        <p>Servis canlı fakat SQLite veya migration henüz hazır değil.</p>
      </Card>
    );
  }

  return (
    <Card aria-live="polite" className="system-status" tone="tinted">
      <div className="system-status__heading">
        <Badge tone="success">API hazır</Badge>
        <span>v{health.apiVersion}</span>
      </div>
      <p>Gerçek servis, SQLite ve istemci sözleşmesi uyumlu.</p>
    </Card>
  );
}
