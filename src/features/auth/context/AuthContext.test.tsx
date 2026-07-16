import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthProvider } from "./AuthContext";
import { useAuth } from "../hooks/useAuth";

vi.mock("../services/supabase-client", () => ({
  supabase: null,
  isSupabaseConfigured: () => false,
}));

function TestConsumer() {
  const { configured } = useAuth();
  return <div data-testid="configured">{String(configured)}</div>;
}

describe("AuthProvider", () => {
  it("provides default values", () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    );
    expect(screen.getByTestId("configured").textContent).toBe("false");
  });
});
