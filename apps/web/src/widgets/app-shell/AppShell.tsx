import logoWithText from "@brand/logo/logoWtext-web.png";
import { Button, IconButton, Sheet } from "@ohhike/ui";
import { LogOut, Menu } from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import { ThemeToggle } from "@/app/theme/ThemeToggle";
import { authClient } from "@/features/auth/auth-client";
import { getAuthErrorMessage } from "@/features/auth/auth-errors";
import { useSession } from "@/features/auth/session-context";
import { ConnectionStatus } from "@/features/connectivity/ConnectionStatus";
import { getRouteTitle, navigationItems } from "@/shared/navigation/navigation";

import "./app-shell.css";

function Brand() {
  return (
    <NavLink aria-label="Ohhike ana sayfa" className="app-brand" to="/">
      <img alt="" className="app-brand__logo" src={logoWithText} />
    </NavLink>
  );
}

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate();
  const session = useSession();
  const [logoutError, setLogoutError] = useState<string>();
  const [logoutPending, setLogoutPending] = useState(false);
  const userName = session.me?.user.name ?? "Hesap";
  const userEmail = session.me?.user.email ?? "";

  async function logout() {
    setLogoutError(undefined);
    setLogoutPending(true);
    try {
      const result = await authClient.signOut();
      if (result.error) {
        setLogoutError(getAuthErrorMessage(result.error));
        return;
      }
      session.clearSession();
      onNavigate?.();
      navigate("/auth/login", {
        replace: true,
        state: { notice: "Oturumun güvenle kapatıldı." },
      });
    } catch {
      setLogoutError("Oturum kapatılamadı. Lütfen yeniden deneyin.");
    } finally {
      setLogoutPending(false);
    }
  }

  return (
    <nav aria-label="Ana navigasyon" className="app-navigation">
      <span className="app-navigation__label">Günlük alan</span>
      <div className="app-navigation__group">
        {navigationItems.map(({ end, icon: Icon, label, to }) => (
          <NavLink
            className={({ isActive }) =>
              `app-navigation__item${isActive ? " app-navigation__item--active" : ""}`
            }
            end={end}
            key={to}
            onClick={onNavigate}
            to={to}
          >
            <Icon aria-hidden="true" size={19} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
      <div className="app-navigation__footer">
        <NavLink
          className={({ isActive }) =>
            `app-account__button${isActive ? " app-account__button--active" : ""}`
          }
          onClick={onNavigate}
          to="/settings"
        >
          <strong>{userName}</strong>
          <span>{userEmail}</span>
        </NavLink>
        <div className="app-account">
          <Button
            fullWidth
            isLoading={logoutPending}
            onClick={() => void logout()}
            size="sm"
            variant="destructive-soft"
          >
            <LogOut aria-hidden="true" size={17} />
            Çıkış yap
          </Button>
          {logoutError ? (
            <p className="app-account__error" role="alert">
              {logoutError}
            </p>
          ) : null}
        </div>
      </div>
    </nav>
  );
}

function Sidebar() {
  return (
    <aside className="app-sidebar">
      <Brand />
      <Navigation />
    </aside>
  );
}

export function AppShell() {
  const [navigationOpen, setNavigationOpen] = useState(false);
  const location = useLocation();
  const pageTitle = getRouteTitle(location.pathname);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Ana içeriğe geç
      </a>
      <Sidebar />
      <div className="app-shell__body">
        <header className="app-header">
          <div className="app-header__inner">
            <div className="app-header__leading">
              <div className="app-header__mobile-menu">
                <Sheet
                  onOpenChange={setNavigationOpen}
                  open={navigationOpen}
                  title="Ohhike menü"
                  trigger={
                    <IconButton label="Menüyü aç" variant="secondary">
                      <Menu aria-hidden="true" size={19} />
                    </IconButton>
                  }
                >
                  <div className="app-header__sheet-brand">
                    <Brand />
                  </div>
                  <Navigation onNavigate={() => setNavigationOpen(false)} />
                </Sheet>
              </div>
              <h1 className="app-header__title">{pageTitle}</h1>
            </div>
            <div className="app-header__actions">
              <ThemeToggle />
            </div>
          </div>
        </header>
        <ConnectionStatus />
        <main className="app-main" id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
