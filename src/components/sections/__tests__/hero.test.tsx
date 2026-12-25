import React from "react";
import { render, screen } from "@testing-library/react";
import { Hero } from "../hero";
import { CAREER_STOPS } from "@/content/career";
import { buildCareerMap } from "@/lib/build-career-map";
import "@testing-library/jest-dom";

const careerMap = buildCareerMap(CAREER_STOPS, []);

jest.mock("next-themes", () => ({
  useTheme: () => ({ theme: "light" }),
}));

jest.mock("@/hooks/useReducedMotion", () => ({
  useReducedMotion: () => false,
  createMotionVariants: () => ({
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  }),
}));

jest.mock("@/components/ui/typewriter", () => ({
  Typewriter: ({ texts }: { texts: string[] }) => (
    <span data-testid="typewriter">{texts[0]}</span>
  ),
}));

describe("Hero", () => {
  it("renders hero section with main content", () => {
    render(<Hero careerMap={careerMap} />);

    expect(screen.getByText("Patrick")).toBeInTheDocument();
    expect(screen.getByText("Lehmann")).toBeInTheDocument();
  });

  it("displays the tagline text", () => {
    render(<Hero careerMap={careerMap} />);

    expect(screen.getByText(/Full-stack engineer · Federal software engineer at OPM · Retirement Services/i)).toBeInTheDocument();
  });

  it("displays the introduction text", () => {
    render(<Hero careerMap={careerMap} />);

    expect(screen.getByText(/I like building software that people depend on every day/i)).toBeInTheDocument();
  });

  it("renders typewriter component with texts", () => {
    render(<Hero careerMap={careerMap} />);

    const typewriter = screen.getByTestId("typewriter");
    expect(typewriter).toBeInTheDocument();
    expect(typewriter).toHaveTextContent("Faith-Driven Developer");
  });

  it("renders social media links", () => {
    render(<Hero careerMap={careerMap} />);

    const githubLink = screen.getByLabelText("GitHub Profile");
    const linkedinLink = screen.getByLabelText("LinkedIn Profile");

    expect(githubLink).toHaveAttribute("href", "https://github.com/patlehmann1");
    expect(githubLink).toHaveAttribute("target", "_blank");
    expect(githubLink).toHaveAttribute("rel", "noopener noreferrer");

    expect(linkedinLink).toHaveAttribute("href", "https://linkedin.com/in/patlehmann");
    expect(linkedinLink).toHaveAttribute("target", "_blank");
    expect(linkedinLink).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("renders contact button with email link", () => {
    render(<Hero careerMap={careerMap} />);

    const contactButton = screen.getByRole("link", { name: /Let's Connect/i });
    expect(contactButton).toHaveAttribute("href", "mailto:contact@patricklehmann.io");
  });

  it("renders the career map", () => {
    render(<Hero careerMap={careerMap} />);

    expect(screen.getByRole("tablist", { name: "Career map" })).toBeInTheDocument();
  });

  it("has proper section structure", () => {
    const { container } = render(<Hero careerMap={careerMap} />);

    const section = container.querySelector("section");
    expect(section).toHaveClass("lg:min-h-screen");
    expect(section).toHaveClass("relative");
    expect(section).toHaveClass("overflow-hidden");
  });
});
