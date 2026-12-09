import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO } from "@/lib/invitation";

vi.mock("@tanstack/react-start", () => ({ useServerFn: <T,>(fn: T) => fn }));
vi.mock("@/lib/responses.functions", () => ({
  submitRsvp: vi.fn(),
  signGuestbook: vi.fn(),
  listGuestbook: vi.fn().mockResolvedValue([]),
}));

const { RsvpBlock } = await import("@/components/InvitationExtras");

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe("RsvpBlock — isolement et états", () => {
  it("affiche un aperçu sans formulaire quand l'invitation n'a pas d'identifiant", () => {
    const { id: _id, ...preview } = DEMO;
    render(<RsvpBlock inv={preview} />);
    expect(screen.getByText(/les réponses ne sont pas enregistrées/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /envoyer ma réponse/i })).toBeNull();
  });

  it("n'enregistre rien pour l'identifiant de démonstration", () => {
    render(<RsvpBlock inv={{ ...DEMO, id: "demo" }} />);
    expect(screen.getByText(/les réponses ne sont pas enregistrées/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /envoyer ma réponse/i })).toBeNull();
  });

  it("signale la fermeture des réponses après la date limite", () => {
    render(<RsvpBlock inv={{ ...DEMO, id: "abc123", rsvpDeadline: "2020-01-01" }} />);
    expect(screen.getByText(/réponses en ligne sont closes/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /envoyer ma réponse/i })).toBeNull();
  });

  it("retrouve une réponse enregistrée sur cet appareil", () => {
    localStorage.setItem("ecf-rsvp-abc123", JSON.stringify({ name: "Awa", attending: true, guests: 2, note: "" }));
    render(<RsvpBlock inv={{ ...DEMO, id: "abc123" }} />);
    expect(screen.getByText(/votre réponse est bien enregistrée/i)).toBeInTheDocument();
    expect(screen.getByText(/2 accompagnants/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /modifier ma réponse/i })).toBeInTheDocument();
  });
});
