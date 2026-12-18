import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildings } from "@/data/buildings";
import { BuildingFeed } from "./BuildingFeed";

// The map uses Leaflet, which needs a real browser. Swap it for a stub in tests.
vi.mock("./MapPanel", () => ({ MapPanel: () => <div data-testid="map" /> }));

function mockFetch(...responses: Array<{ ok: boolean; body: unknown }>) {
  const fetchMock = vi.fn();
  for (const response of responses) {
    fetchMock.mockResolvedValueOnce({
      ok: response.ok,
      status: response.ok ? 200 : 500,
      json: async () => response.body,
    });
  }
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("BuildingFeed", () => {
  beforeEach(() => vi.useRealTimers());
  afterEach(() => vi.unstubAllGlobals());

  it("shows a loading state, then the buildings", async () => {
    mockFetch({ ok: true, body: { buildings: buildings.slice(0, 2) } });
    render(<BuildingFeed />);

    expect(screen.getByRole("status", { name: "Loading buildings" })).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: "Lumen House" })).toBeInTheDocument();
    expect(screen.getByText("2 buildings")).toBeInTheDocument();
  });

  it("shows an empty state when nothing matches", async () => {
    mockFetch({ ok: true, body: { buildings: [] } });
    render(<BuildingFeed />);
    expect(await screen.findByText("No buildings match")).toBeInTheDocument();
  });

  it("shows an error and loads again when you press Try again", async () => {
    const user = userEvent.setup();
    const fetchMock = mockFetch(
      { ok: false, body: { error: "Server error" } },
      { ok: true, body: { buildings: buildings.slice(0, 1) } },
    );
    render(<BuildingFeed />);

    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't load buildings");
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByRole("link", { name: "Lumen House" })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("sends the chosen area to the API", async () => {
    const user = userEvent.setup();
    const fetchMock = mockFetch(
      { ok: true, body: { buildings } },
      { ok: true, body: { buildings: [] } },
    );
    render(<BuildingFeed />);
    await screen.findByRole("link", { name: "Lumen House" });

    await user.selectOptions(screen.getByLabelText("Area"), "Woodstock");

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock.mock.lastCall?.[0]).toContain("area=Woodstock");
  });
});
