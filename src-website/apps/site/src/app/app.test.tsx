import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { App } from "./App";

describe("landing page", () => {
  it("ürün hikâyesini ve mobil uygulama durumunu gösterir", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { level: 1, name: /Kod akıyor\. Sen de hareket et\./i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Sağlık takibini ikinci bir işe dönüştürme." }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Ohhike cebine geliyor." }),
    ).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(/self-host|instance|kaynak kod/i);
    expect(document.querySelector('a[href*="github.com"]')).toBeNull();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("tema seçimini değiştirir ve SSS cevaplarını erişilebilir HTML ile açar", async () => {
    const user = userEvent.setup();
    render(<App />);

    const themeButton = screen.getByRole("button", {
      name: /Sistem teması etkin\. Açık tema seçmek için tıkla\./i,
    });
    await user.click(themeButton);
    expect(document.documentElement).toHaveAttribute("data-theme", "light");

    const question = screen.getByText("Ohhike tıbbi bir uygulama mı?");
    await user.click(question);
    expect(screen.getByText(/tıbbi teşhis, tedavi/i)).toBeVisible();
  });

  it("demo hesabını dialog içinde gösterir ve hedef yoksa yönlendirmeyi açmaz", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getAllByRole("button", { name: "Demo'yu gör" })[0]!);

    expect(screen.getByRole("dialog", { name: "Ohhike demosunu aç" })).toBeVisible();
    expect(screen.getByText("test@ohhike.com")).toBeVisible();
    expect(screen.getByText("12345678Aa!.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Demo adresi yapılandırılmadı" })).toBeDisabled();
  });
});
