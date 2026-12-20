import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { describe, it, expect, vi } from "vitest";

import RatingStars from "./RatingStars";

describe("RatingStars", () => {
  it("отображение выбранного рейтинга", () => {
    render(<RatingStars value={4} />);

    const result = screen.getByText("4/5");
    const element = screen.queryAllByRole("button");

    expect(result).toBeInTheDocument();
    expect(element).toHaveLength(0);
  });

  it("находит кнопку третьей звезды", async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(<RatingStars value={0} onChange={handleChange} />);

    const result = screen.getByRole("button", { name: "Rating 3" });
    await user.click(result);

    expect(handleChange).toHaveBeenCalledWith(3);
  });
});
