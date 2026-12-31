import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Button, Card, Field, Input, Skeleton } from "@ohhike/ui";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import { ThemeToggle } from "@/app/theme/ThemeToggle";
import { authClient } from "@/features/auth/auth-client";
import { getAuthErrorMessage } from "@/features/auth/auth-errors";
import {
  loginFormSchema,
  signUpFormSchema,
  type LoginFormValues,
  type SignUpFormValues,
} from "@/features/auth/auth-form-schema";
import { getAuthPolicy } from "@/features/auth/auth-service";
import { useSession } from "@/features/auth/session-context";
import { BrandLogo } from "@/shared/brand/BrandLogo";

import "./auth-page.css";

interface AuthPageProps {
  mode: "login" | "sign-up";
}

interface AuthLocationState {
  from?: string;
  notice?: string;
}

function safeDestination(value?: string) {
  return value?.startsWith("/") && !value.startsWith("//") ? value : "/";
}

function LoginForm({ destination }: { destination: string }) {
  const navigate = useNavigate();
  const session = useSession();
  const form = useForm<LoginFormValues>({
    defaultValues: { email: "", password: "" },
    resolver: zodResolver(loginFormSchema),
  });

  const submit = form.handleSubmit(async (values) => {
    form.clearErrors("root");
    try {
      const result = await authClient.signIn.email(values);
      if (result.error) {
        form.setError("root", { message: getAuthErrorMessage(result.error) });
        return;
      }

      await session.refreshSession();
      navigate(destination, { replace: true });
    } catch {
      form.setError("root", { message: getAuthErrorMessage() });
    }
  });

  return (
    <form className="auth-form" noValidate onSubmit={(event) => void submit(event)}>
      {form.formState.errors.root?.message ? (
        <Alert title="Giriş yapılamadı" tone="destructive">
          {form.formState.errors.root.message}
        </Alert>
      ) : null}
      <Field error={form.formState.errors.email?.message} htmlFor="login-email" label="E-posta">
        <Input
          autoComplete="email"
          inputMode="email"
          placeholder="sen@example.com"
          type="email"
          {...form.register("email")}
        />
      </Field>
      <Field
        error={form.formState.errors.password?.message}
        htmlFor="login-password"
        label="Parola"
      >
        <Input autoComplete="current-password" type="password" {...form.register("password")} />
      </Field>
      <Button fullWidth isLoading={form.formState.isSubmitting} size="lg" type="submit">
        Giriş yap
        <ArrowRight aria-hidden="true" size={18} />
      </Button>
    </form>
  );
}

function SignUpForm({ destination }: { destination: string }) {
  const navigate = useNavigate();
  const session = useSession();
  const [serviceError, setServiceError] = useState<string>();
  const policy = useQuery({
    queryFn: getAuthPolicy,
    queryKey: ["auth", "policy"],
    retry: 1,
    staleTime: Number.POSITIVE_INFINITY,
  });
  const form = useForm<SignUpFormValues>({
    defaultValues: { email: "", name: "", password: "", passwordConfirmation: "" },
    resolver: zodResolver(signUpFormSchema),
  });

  if (policy.isPending) {
    return (
      <div aria-busy="true" aria-label="Kayıt politikası yükleniyor" className="auth-form">
        <Skeleton height="4.5rem" />
        <Skeleton height="4.5rem" />
        <Skeleton height="3rem" />
      </div>
    );
  }

  if (policy.isError) {
    return (
      <div className="auth-form">
        <Alert title="Kayıt bilgisi alınamadı" tone="destructive">
          API servisine ulaşılamıyor. Formu açmadan önce instance politikası doğrulanmalı.
        </Alert>
        <Button onClick={() => void policy.refetch()} variant="secondary">
          Yeniden dene
        </Button>
      </div>
    );
  }

  if (!policy.data.signUpEnabled) {
    return (
      <Alert title="Yeni hesap kaydı kapalı" tone="warning">
        Bu Ohhike instance'ına yalnızca mevcut bir hesapla giriş yapılabilir.
      </Alert>
    );
  }

  const submit = form.handleSubmit(async ({ email, name, password }) => {
    setServiceError(undefined);
    try {
      const result = await authClient.signUp.email({ email, name, password });
      if (result.error) {
        setServiceError(getAuthErrorMessage(result.error));
        return;
      }

      await session.refreshSession();
      navigate(destination, { replace: true });
    } catch {
      setServiceError(getAuthErrorMessage());
    }
  });

  return (
    <form className="auth-form" noValidate onSubmit={(event) => void submit(event)}>
      {serviceError ? (
        <Alert title="Hesap oluşturulamadı" tone="destructive">
          {serviceError}
        </Alert>
      ) : null}
      <Field error={form.formState.errors.name?.message} htmlFor="signup-name" label="Ad">
        <Input autoComplete="name" placeholder="Adın" {...form.register("name")} />
      </Field>
      <Field error={form.formState.errors.email?.message} htmlFor="signup-email" label="E-posta">
        <Input
          autoComplete="email"
          inputMode="email"
          placeholder="sen@example.com"
          type="email"
          {...form.register("email")}
        />
      </Field>
      <Field
        error={form.formState.errors.password?.message}
        hint={`En az ${policy.data.password.minLength} karakter.`}
        htmlFor="signup-password"
        label="Parola"
      >
        <Input autoComplete="new-password" type="password" {...form.register("password")} />
      </Field>
      <Field
        error={form.formState.errors.passwordConfirmation?.message}
        htmlFor="signup-password-confirmation"
        label="Parola tekrar"
      >
        <Input
          autoComplete="new-password"
          type="password"
          {...form.register("passwordConfirmation")}
        />
      </Field>
      <Button fullWidth isLoading={form.formState.isSubmitting} size="lg" type="submit">
        Hesabı oluştur
        <ArrowRight aria-hidden="true" size={18} />
      </Button>
    </form>
  );
}

export function AuthPage({ mode }: AuthPageProps) {
  const location = useLocation();
  const session = useSession();
  const state = location.state as AuthLocationState | null;
  const destination = safeDestination(state?.from);
  const isLogin = mode === "login";
  const policy = useQuery({
    queryFn: getAuthPolicy,
    queryKey: ["auth", "policy"],
    retry: 1,
    staleTime: 15_000,
  });

  if (session.status === "authenticated") return <Navigate replace to={destination} />;

  return (
    <main className="auth-page" id="main-content">
      <header className="auth-page__header">
        <Link aria-label="Ohhike" className="auth-page__brand" to="/">
          <BrandLogo />
        </Link>
        <ThemeToggle />
      </header>
      <div className="auth-page__content">
        <Card className="auth-card">
          <div className="auth-card__heading">
            <div>
              <h1>{isLogin ? "Tekrar hoş geldin" : "Ohhike'a başla"}</h1>
              <p>
                {isLogin
                  ? "Günlük hareket planına kaldığın yerden devam et."
                  : "Kendi verinle, kendi instance'ında daha hareketli bir rutin kur."}
              </p>
            </div>
          </div>
          {state?.notice ? (
            <Alert title="Oturum bilgisi" tone="info">
              {state.notice}
            </Alert>
          ) : null}
          {isLogin ? (
            <LoginForm destination={destination} />
          ) : (
            <SignUpForm destination={destination} />
          )}
          {!isLogin || policy.data?.signUpEnabled ? (
            <p className="auth-card__switch">
              {isLogin ? "Henüz hesabın yok mu?" : "Zaten hesabın var mı?"}{" "}
              <Link to={isLogin ? "/auth/sign-up" : "/auth/login"}>
                {isLogin ? "Hesap oluştur" : "Giriş yap"}
              </Link>
            </p>
          ) : null}
        </Card>
      </div>
    </main>
  );
}
