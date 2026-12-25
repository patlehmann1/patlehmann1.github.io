import { act, fireEvent, render, screen } from "@testing-library/react";
import { CAREER_STOPS } from "@/content/career";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { getAllPosts } from "@/lib/blog";
import { buildCareerMap } from "@/lib/build-career-map";
import { CareerMap } from "../career-map";
import { STEP_MS } from "../use-walker";

jest.mock("@/hooks/useReducedMotion", () => ({ useReducedMotion: jest.fn() }));

const layout = buildCareerMap(CAREER_STOPS, getAllPosts());
const mockReducedMotion = jest.mocked(useReducedMotion);
const walkerColumn = () => Number(screen.getByTestId("walker").getAttribute("data-column"));
const tab = (name: RegExp) => screen.getByRole("tab", { name });

function walk(steps: number) {
  for (let step = 0; step < steps; step++) {
    act(() => { jest.advanceTimersByTime(STEP_MS); });
  }
}

describe("CareerMap", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockReducedMotion.mockReturnValue(false);
  });

  afterEach(() => jest.useRealTimers());

  it("starts on the current job", () => {
    render(<CareerMap layout={layout} />);

    expect(tab(/OPM/)).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: /OPM/ })).not.toHaveClass("invisible");
  });

  it("shows a stop's story when it is clicked", () => {
    render(<CareerMap layout={layout} />);
    fireEvent.click(tab(/Natural Gas/));

    expect(screen.getByRole("tabpanel", { name: /Natural Gas/ })).not.toHaveClass("invisible");
    expect(screen.getByRole("tabpanel", { name: /OPM/ })).toHaveClass("invisible");
  });

  it("moves between stops with the keyboard and stops at each end", () => {
    render(<CareerMap layout={layout} />);

    fireEvent.keyDown(tab(/OPM/), { key: "ArrowRight" });
    expect(tab(/OPM/)).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(tab(/OPM/), { key: "ArrowLeft" });
    expect(tab(/Global Payments/)).toHaveFocus();

    fireEvent.keyDown(tab(/Global Payments/), { key: "Home" });
    expect(tab(/Natural Gas/)).toHaveFocus();

    fireEvent.keyDown(tab(/Natural Gas/), { key: "Tab" });
    expect(tab(/Natural Gas/)).toHaveAttribute("aria-selected", "true");
  });

  it("walks to the current job, then back to an earlier one", () => {
    render(<CareerMap layout={layout} />);
    expect(walkerColumn()).toBe(0);

    walk(10);
    expect(walkerColumn()).toBe(10);

    walk(layout.ground.length);
    expect(walkerColumn()).toBe(layout.stops[4].column);

    fireEvent.click(tab(/Homes\.com/));
    walk(1);
    expect(walkerColumn()).toBe(layout.stops[4].column - 1);
    expect(screen.getByTestId("walker")).toHaveClass("-scale-x-100");
  });

  it("places the walker immediately when reduced motion is preferred", () => {
    mockReducedMotion.mockReturnValue(true);
    render(<CareerMap layout={layout} />);

    expect(walkerColumn()).toBe(layout.stops[4].column);
  });

  it("links each blog post star to its post", () => {
    render(<CareerMap layout={layout} />);

    layout.stars.forEach(({ slug, title }) => {
      expect(screen.getByRole("link", { name: title })).toHaveAttribute("href", expect.stringContaining(`/blog/${slug}`));
    });
  });
});
