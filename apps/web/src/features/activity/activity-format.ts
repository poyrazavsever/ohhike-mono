import type { Activity, ActivityKind } from "@ohhike/contracts";

export const activityKindLabels: Record<ActivityKind, string> = {
  basketball: "Basketbol",
  custom: "Serbest spor",
  fitness: "Fitness",
  football: "Futbol",
  run: "Koşu",
  walk: "Yürüyüş",
};

export function getActivityTitle(activity: Pick<Activity, "customKind" | "kind">) {
  return activity.kind === "custom"
    ? (activity.customKind ?? "Serbest spor")
    : activityKindLabels[activity.kind];
}

export function formatDuration(seconds: number) {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} dk`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes ? `${hours} sa ${remainingMinutes} dk` : `${hours} sa`;
}

export function formatDistance(meters: number | null) {
  if (!meters) return "Mesafe yok";
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toLocaleString("tr-TR", { maximumFractionDigits: 2 })} km`;
}

export function formatActivityTime(isoValue: string, timeZone: string) {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
    timeZone,
  }).format(new Date(isoValue));
}
