import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { SyncProvider, SyncContext } from "./SyncContext";
import { useContext } from "react";

vi.mock("../../auth", () => ({
  useAuth: vi.fn(() => ({ user: null })),
}));

function TestConsumer() {
  const ctx = useContext(SyncContext);
  return (
    <div>
      <span data-testid="syncState">{ctx?.syncState}</span>
      <span data-testid="pending">{ctx?.pending}</span>
    </div>
  );
}

describe("SyncProvider", () => {
  it("provides default values", () => {
    render(
      <SyncProvider>
        <TestConsumer />
      </SyncProvider>,
    );
    expect(screen.getByTestId("syncState").textContent).toBe("idle");
    expect(screen.getByTestId("pending").textContent).toBe("0");
  });
});
