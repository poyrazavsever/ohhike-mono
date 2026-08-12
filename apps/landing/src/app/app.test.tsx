import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { App } from "./App";

describe("landing page", () => {
  it("ürün hikâyesini ve doğrulanmış self-host sınırını gösterir", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { level: 1, name: /Kod akıyor\. Sen de hareket et\./i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Sağlık takibini ikinci bir işe dönüştürme." }),
    ).toBeInTheDocument();
    expect(screen.getByText("pnpm db:backup")).toBeInTheDocument();
    expect(
      screen.getByText(/Docker Compose paketi yayın kapısından önce tamamlanacak/i),
    ).toBeInTheDocument();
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
});
