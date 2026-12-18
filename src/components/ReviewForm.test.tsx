import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ReviewForm } from "./ReviewForm";

describe("ReviewForm", () => {
  it("shows errors, marks fields invalid and focuses the first problem", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ReviewForm buildingId="lumen-house" onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: "Post review" }));

    const name = screen.getByLabelText("First name");
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAccessibleDescription("Enter your first name.");
    expect(name).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits a valid review", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ReviewForm buildingId="lumen-house" onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("First name"), "Likhaya");
    await user.selectOptions(screen.getByLabelText("Rating"), "4");
    await user.type(screen.getByLabelText("Title"), "Sunny flat");
    await user.type(
      screen.getByLabelText("Your review"),
      "Lots of light and the lifts always work.",
    );
    await user.click(screen.getByRole("button", { name: "Post review" }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        buildingId: "lumen-house",
        author: "Likhaya",
        rating: 4,
        title: "Sunny flat",
      }),
    );
  });
});
