import { Skeleton } from "@ohhike/ui";

export function RouteLoading() {
  return (
    <div aria-busy="true" aria-label="Sayfa yükleniyor" className="route-loading">
      <Skeleton height="7rem" />
      <Skeleton height="14rem" />
    </div>
  );
}
