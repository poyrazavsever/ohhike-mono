import { IconButton } from "@ohhike/ui";
import { Laptop, Moon, Sun } from "lucide-react";
import { useState } from "react";

import { useSession } from "@/features/auth/session-context";

import { type ThemePreference, useTheme } from "./theme-context";

import "./theme-toggle.css";

const order: ThemePreference[] = ["system", "light", "dark"];

const labels: Record<ThemePreference, string> = {
  system: "Sistem temasını kullan",
  light: "Açık temayı kullan",
  dark: "Koyu temayı kullan",
};

export function ThemeToggle() {
  const { preference, setPreference } = useTheme();
  const session = useSession();
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);
  const currentIndex = order.indexOf(preference);
  const nextPreference = order[(currentIndex + 1) % order.length] ?? "system";
  const Icon = preference === "light" ? Sun : preference === "dark" ? Moon : Laptop;

  async function changeTheme() {
    const previous = preference;
    setError(false);
    setPreference(nextPreference);
    if (session.status !== "authenticated") return;

    setPending(true);
    try {
      await session.updatePreferences({ theme: nextPreference });
    } catch {
      setPreference(previous);
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="theme-toggle">
      <IconButton
        disabled={pending}
        label={`${labels[preference]}. Değiştirmek için tıkla.`}
        onClick={() => void changeTheme()}
        variant="secondary"
      >
        <Icon aria-hidden="true" size={18} />
      </IconButton>
      {error ? (
        <span className="theme-toggle__error" role="alert">
          Tema kaydedilemedi.
        </span>
      ) : null}
    </div>
  );
}
