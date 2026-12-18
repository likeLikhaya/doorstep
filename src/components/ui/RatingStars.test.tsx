import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RatingStars } from "./RatingStars";

describe("RatingStars", () => {
  it("gives screen readers a single, readable label", () => {
    render(<RatingStars rating={4.5} />);
    expect(screen.getByRole("img", { name: "4.5 out of 5 stars" })).toBeInTheDocument();
  });

  it("says when there are no reviews", () => {
    render(<RatingStars rating={null} />);
    expect(screen.getByText("No reviews yet")).toBeInTheDocument();
  });
});
