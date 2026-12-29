import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import App from "./App";
import siteData from "./generated/site-data.json";

describe("App", () => {
  it("renders the title, leaderboard, and footer", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: "Harness-Bench" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("THIS IS A MOCK DATA");
    expect(
      screen.getByRole("heading", { name: "Contribute a result" }),
    ).toBeInTheDocument();

    const leaderboard = screen.getByRole("table", { name: "Leaderboard" });
    expect(within(leaderboard).getAllByText("Codex CLI").length).toBeGreaterThan(0);
    expect(within(leaderboard).getAllByText("Zed").length).toBeGreaterThan(0);
    expect(within(leaderboard).getAllByText("xhigh").length).toBeGreaterThan(0);
  });

  it("filters the leaderboard by model, harness, and intelligence", () => {
    render(<App />);

    const leaderboard = screen.getByRole("table", { name: "Leaderboard" });

    fireEvent.change(screen.getByLabelText("Model"), {
      target: { value: "gpt-5.2" },
    });
    expect(within(leaderboard).getByText("Aider")).toBeInTheDocument();
    expect(within(leaderboard).getByText("OpenHands")).toBeInTheDocument();
    expect(within(leaderboard).queryByText("Codex CLI")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Model"), {
      target: { value: "all" },
    });
    fireEvent.change(screen.getByLabelText("Harness"), {
      target: { value: "zed" },
    });
    expect(within(leaderboard).getByText("Zed")).toBeInTheDocument();
    expect(within(leaderboard).queryByText("Aider")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Harness"), {
      target: { value: "all" },
    });
    fireEvent.change(screen.getByLabelText("Intelligence"), {
      target: { value: "xhigh" },
    });
    expect(within(leaderboard).getByText("Codex CLI")).toBeInTheDocument();
    expect(within(leaderboard).queryByText("Zed")).not.toBeInTheDocument();
  });

  it("keeps max effort distinct from xhigh", () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText("Intelligence"), {
      target: { value: "max" },
    });
    const table = within(screen.getByRole("table", { name: "Leaderboard" }));
    expect(table.getAllByText("max")).toHaveLength(
      siteData.runs.filter((run) => run.model.intelligenceLevel === "max").length,
    );
    expect(table.queryByText("xhigh")).not.toBeInTheDocument();
  });

  it("removes dead artifact action links while keeping static panels lean", () => {
    render(<App />);

    expect(screen.queryByRole("link", { name: "Open" })).not.toBeInTheDocument();
    expect(screen.getAllByText("Listed")).toHaveLength(siteData.runs.length);
    expect(screen.queryByLabelText("Charts")).not.toBeInTheDocument();
    expect(screen.queryByText("Run details")).not.toBeInTheDocument();
  });
});
