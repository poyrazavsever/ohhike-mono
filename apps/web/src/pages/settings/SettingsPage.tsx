import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Button, Card, Field, Section, Select } from "@ohhike/ui";
import { ArrowRight, CheckCircle2, UserRound, UsersRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

import { useTheme } from "@/app/theme/theme-context";
import { useSession } from "@/features/auth/session-context";
import {
  getSupportedTimezones,
  settingsFormSchema,
  type SettingsFormValues,
} from "@/features/settings/settings-form-schema";
import { ApiClientError } from "@/shared/api/client";

import "./settings-page.css";

const themeLabels: Record<SettingsFormValues["theme"], string> = {
  dark: "Koyu",
  light: "Açık",
  system: "Sistem",
};

export function SettingsPage() {
  const session = useSession();
  const { setPreference } = useTheme();
  const [saved, setSaved] = useState(false);
  const me = session.me;
  const form = useForm<SettingsFormValues>({
    defaultValues: me?.preferences ?? { theme: "system", timezone: "UTC" },
    resolver: zodResolver(settingsFormSchema),
  });
  const currentTimezone = me?.preferences.timezone ?? "UTC";
  const timezones = useMemo(() => getSupportedTimezones(currentTimezone), [currentTimezone]);

  useEffect(() => {
    if (me) form.reset(me.preferences);
  }, [form, me]);

  if (!me) return null;

  const submit = form.handleSubmit(async (values) => {
    form.clearErrors("root");
    setSaved(false);
    try {
      const preferences = await session.updatePreferences(values);
      setPreference(preferences.theme);
      form.reset(preferences);
      setSaved(true);
    } catch (error) {
      if (error instanceof ApiClientError) {
        for (const [field, message] of Object.entries(error.fieldErrors ?? {})) {
          if (field === "theme" || field === "timezone") form.setError(field, { message });
        }
        form.setError("root", { message: error.message });
      } else {
        form.setError("root", { message: "Tercihler kaydedilemedi. Yeniden deneyin." });
      }
    }
  });

  return (
    <div className="settings-page">
      <Section description="Hesabın ve bu instance'a kaydedilen tercihlerin." title="Profil">
        <Card className="settings-profile" padding="compact">
          <div className="settings-profile__icon" aria-hidden="true">
            <UserRound size={20} />
          </div>
          <div>
            <strong>{me.user.name}</strong>
            <span>{me.user.email}</span>
          </div>
        </Card>
      </Section>

      {me.capabilities.manageUsers ? (
        <Section
          description="Bu instance'a erişebilecek hesapları yalnızca instance sahibi yönetir."
          title="Kullanıcı yönetimi"
        >
          <Card className="settings-management" padding="compact">
            <div className="settings-management__icon" aria-hidden="true">
              <UsersRound size={20} />
            </div>
            <div className="settings-management__copy">
              <strong>Kullanıcılar</strong>
              <span>Kayıtlı hesapları gör ve yeni kullanıcı oluştur.</span>
            </div>
            <Link className="settings-management__link" to="/settings/users">
              Yönet
              <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </Card>
        </Section>
      ) : null}

      <Section
        description="Tema ve saat dilimi hesabına kaydedilir; yeniden girişte aynı kalır."
        title="Görünüm ve zaman"
      >
        <Card className="settings-preferences">
          <form noValidate onSubmit={(event) => void submit(event)}>
            {form.formState.errors.root?.message ? (
              <Alert title="Tercihler kaydedilemedi" tone="destructive">
                {form.formState.errors.root.message}
              </Alert>
            ) : null}
            {saved ? (
              <Alert title="Tercihler kaydedildi" tone="success">
                <span className="settings-saved-copy">
                  <CheckCircle2 aria-hidden="true" size={16} />
                  Değişiklikler bu hesaba uygulandı.
                </span>
              </Alert>
            ) : null}
            <div className="settings-preferences__grid">
              <Field
                error={form.formState.errors.theme?.message}
                htmlFor="settings-theme"
                label="Tema"
              >
                <Select {...form.register("theme")}>
                  {Object.entries(themeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                error={form.formState.errors.timezone?.message}
                hint="Aktivitelerin Bugün ekranındaki yerel gününü belirler."
                htmlFor="settings-timezone"
                label="Saat dilimi"
              >
                <Select {...form.register("timezone")}>
                  {timezones.map((timezone) => (
                    <option key={timezone} value={timezone}>
                      {timezone}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <div className="settings-preferences__actions">
              <Button isLoading={form.formState.isSubmitting} type="submit">
                Tercihleri kaydet
              </Button>
            </div>
          </form>
        </Card>
      </Section>
    </div>
  );
}
