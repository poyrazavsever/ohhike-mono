import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Badge, Button, Card, Field, Input, Section, Skeleton } from "@ohhike/ui";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, UserPlus, UsersRound } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate } from "react-router-dom";

import { useSession } from "@/features/auth/session-context";
import {
  managedUserFormSchema,
  type ManagedUserFormValues,
} from "@/features/settings/managed-user-form-schema";
import {
  createManagedUser,
  listManagedUsers,
  managedUsersQueryKey,
} from "@/features/settings/user-management-service";
import { ApiClientError } from "@/shared/api/client";

import "./settings-users-page.css";

function formatCreatedAt(value: string) {
  return new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium" }).format(new Date(value));
}

export function SettingsUsersPage() {
  const session = useSession();
  const queryClient = useQueryClient();
  const [createdName, setCreatedName] = useState<string>();
  const canManageUsers = session.me?.capabilities.manageUsers === true;
  const users = useQuery({
    enabled: canManageUsers,
    queryFn: listManagedUsers,
    queryKey: managedUsersQueryKey,
  });
  const form = useForm<ManagedUserFormValues>({
    defaultValues: { email: "", name: "", password: "", passwordConfirmation: "" },
    resolver: zodResolver(managedUserFormSchema),
  });

  if (!session.me) return null;
  if (!canManageUsers) return <Navigate replace to="/settings" />;

  const submit = form.handleSubmit(async ({ email, name, password }) => {
    form.clearErrors("root");
    setCreatedName(undefined);
    try {
      const createdUser = await createManagedUser({ email, name, password });
      await queryClient.invalidateQueries({ queryKey: managedUsersQueryKey });
      form.reset();
      setCreatedName(createdUser.name);
    } catch (error) {
      if (error instanceof ApiClientError) {
        for (const [field, message] of Object.entries(error.fieldErrors ?? {})) {
          if (field === "email" || field === "name" || field === "password") {
            form.setError(field, { message });
          }
        }
        form.setError("root", { message: error.message });
      } else {
        form.setError("root", { message: "Kullanıcı oluşturulamadı. Yeniden deneyin." });
      }
    }
  });

  return (
    <div className="settings-users-page">
      <Link className="settings-users-page__back" to="/settings">
        <ArrowLeft aria-hidden="true" size={16} />
        Ayarlara dön
      </Link>

      <Section
        description="Bu instance'a giriş yapabilecek yeni bir hesap oluştur. Her kullanıcının verileri birbirinden ayrı tutulur."
        title="Kullanıcı ekle"
      >
        <Card className="settings-user-form-card">
          <form noValidate onSubmit={(event) => void submit(event)}>
            {form.formState.errors.root?.message ? (
              <Alert title="Kullanıcı oluşturulamadı" tone="destructive">
                {form.formState.errors.root.message}
              </Alert>
            ) : null}
            {createdName ? (
              <Alert title="Kullanıcı oluşturuldu" tone="success">
                <span className="settings-user-saved-copy">
                  <CheckCircle2 aria-hidden="true" size={16} />
                  {createdName} artık kendi e-posta ve parolasıyla giriş yapabilir.
                </span>
              </Alert>
            ) : null}
            <div className="settings-user-form-grid">
              <Field
                error={form.formState.errors.name?.message}
                htmlFor="managed-user-name"
                label="Ad"
              >
                <Input autoComplete="off" placeholder="Kullanıcı adı" {...form.register("name")} />
              </Field>
              <Field
                error={form.formState.errors.email?.message}
                htmlFor="managed-user-email"
                label="E-posta"
              >
                <Input
                  autoComplete="off"
                  inputMode="email"
                  placeholder="kullanici@example.com"
                  type="email"
                  {...form.register("email")}
                />
              </Field>
              <Field
                error={form.formState.errors.password?.message}
                hint="En az 8 karakter."
                htmlFor="managed-user-password"
                label="Geçici parola"
              >
                <Input autoComplete="new-password" type="password" {...form.register("password")} />
              </Field>
              <Field
                error={form.formState.errors.passwordConfirmation?.message}
                htmlFor="managed-user-password-confirmation"
                label="Parola tekrar"
              >
                <Input
                  autoComplete="new-password"
                  type="password"
                  {...form.register("passwordConfirmation")}
                />
              </Field>
            </div>
            <div className="settings-user-form-actions">
              <Button isLoading={form.formState.isSubmitting} type="submit">
                <UserPlus aria-hidden="true" size={17} />
                Kullanıcıyı oluştur
              </Button>
            </div>
          </form>
        </Card>
      </Section>

      <Section
        description="Bu instance'a kayıtlı hesaplar. Kullanıcılar yalnızca kendi hareket, plan ve beslenme kayıtlarını görür."
        title="Kullanıcılar"
      >
        {users.isPending ? (
          <div aria-busy="true" aria-label="Kullanıcılar yükleniyor" className="settings-user-list">
            <Skeleton height="4.5rem" />
            <Skeleton height="4.5rem" />
          </div>
        ) : users.isError ? (
          <Alert title="Kullanıcılar alınamadı" tone="destructive">
            <span>Liste API servisinden alınamadı.</span>
            <Button onClick={() => void users.refetch()} size="sm" variant="secondary">
              Yeniden dene
            </Button>
          </Alert>
        ) : (
          <Card className="settings-user-list" padding="none">
            {users.data.map((managedUser, index) => (
              <div className="settings-user-row" key={managedUser.id}>
                <div className="settings-user-row__icon" aria-hidden="true">
                  <UsersRound size={18} />
                </div>
                <div className="settings-user-row__identity">
                  <span>
                    <strong>{managedUser.name}</strong>
                    {index === 0 ? <Badge tone="success">Instance sahibi</Badge> : null}
                  </span>
                  <small>{managedUser.email}</small>
                </div>
                <time dateTime={managedUser.createdAt}>
                  {formatCreatedAt(managedUser.createdAt)}
                </time>
              </div>
            ))}
          </Card>
        )}
      </Section>
    </div>
  );
}
