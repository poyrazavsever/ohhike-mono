import { IconButton } from "@ohhike/ui";
import { Laptop, Moon, Sun } from "lucide-react";

import { type ThemePreference, useTheme } from "./theme-context";

import "./theme-toggle.css";

const order: ThemePreference[] = ["system", "light", "dark"];

const labels: Record<ThemePreference, string> = {
  system: "Sistem teması",
  light: "Açık tema",
  dark: "Koyu tema",
};

export function ThemeToggle() {
  const { preference, setPreference } = useTheme();
  const currentIndex = order.indexOf(preference);
  const nextPreference = order[(currentIndex + 1) % order.length] ?? "system";
  const Icon = preference === "light" ? Sun : preference === "dark" ? Moon : Laptop;

  return (
    <div className="landing-theme-toggle">
      <IconButton
        label={`${labels[preference]} etkin. ${labels[nextPreference]} seçmek için tıkla.`}
        onClick={() => setPreference(nextPreference)}
        variant="secondary"
      >
        <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
      </IconButton>
    </div>
  );
}
