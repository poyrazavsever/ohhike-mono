import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Alert, Button, Dialog, Field, Input } from "@ohhike/ui";

describe("Ohhike UI primitives", () => {
  it("locks and announces a loading button", () => {
    render(<Button isLoading>Kaydet</Button>);

    expect(screen.getByRole("button", { name: "Kaydet" })).toBeDisabled();
  });

  it("connects field labels and error messages to the control", () => {
    render(
      <Field error="Bu alan zorunlu." htmlFor="activity-title" label="Aktivite adı">
        <Input />
      </Field>,
    );

    const input = screen.getByRole("textbox", { name: "Aktivite adı" });
    expect(input).toHaveAttribute("id", "activity-title");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Bu alan zorunlu.");
  });

  it("exposes destructive feedback as an alert", () => {
    render(
      <Alert title="Kayıt yapılamadı" tone="destructive">
        Lütfen tekrar dene.
      </Alert>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Kayıt yapılamadı");
  });

  it("closes a dialog with Escape and returns focus", async () => {
    const user = userEvent.setup();
    render(
      <Dialog title="Aktivite ekle" trigger={<Button>Formu aç</Button>}>
        Form içeriği
      </Dialog>,
    );

    const trigger = screen.getByRole("button", { name: "Formu aç" });
    await user.click(trigger);
    expect(screen.getByRole("dialog", { name: "Aktivite ekle" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Aktivite ekle" })).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
