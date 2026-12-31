import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";

import { SessionProvider } from "@/features/auth/SessionProvider";

import { appRoutes } from "./router";
import { ThemeProvider } from "./theme/ThemeProvider";

function renderRoute(path = "/") {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <SessionProvider>
          <RouterProvider router={router} />
        </SessionProvider>
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

describe("Ohhike web shell", () => {
  it("renders the real login surface without fake product records", () => {
    renderRoute("/auth/login");

    expect(
      screen.getByRole("heading", { level: 1, name: "Tekrar hoş geldin" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Ohhike Web")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "E-posta" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Giriş yap/ })).toBeInTheDocument();
  });

  it("does not render protected content while the real session request is unresolved", () => {
    renderRoute();

    expect(screen.getByRole("main", { name: "Oturum kontrol ediliyor" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1, name: "Bugün" })).not.toBeInTheDocument();
  });

  it("cycles the persisted theme preference", async () => {
    const user = userEvent.setup();
    renderRoute("/auth/login");

    const toggle = screen.getByRole("button", { name: /Sistem temasını kullan/ });
    await user.click(toggle);

    expect(document.documentElement.dataset.themePreference).toBe("light");
    expect(window.localStorage.getItem("ohhike-theme")).toBe("light");
  });

  it("renders a clear not found route", () => {
    renderRoute("/missing-page");
    expect(screen.getByRole("heading", { name: "Bu sayfayı bulamadık." })).toBeInTheDocument();
  });
});
