import React from "react";
import { render, screen } from "@testing-library/react";
import { About } from "../about";
import "@testing-library/jest-dom";

describe("About", () => {
  it("renders the about section with proper id", () => {
    const { container } = render(<About />);
    const section = container.querySelector("section#about");
    expect(section).toBeInTheDocument();
  });

  it("displays section heading", () => {
    render(<About />);
    expect(screen.getByRole("heading", { name: "About Me" })).toBeInTheDocument();
  });

  it("displays subtitle text", () => {
    render(<About />);
    expect(screen.getByText(/Full-stack engineer with 7\+ years across fintech, enterprise, and federal government systems/i)).toBeInTheDocument();
  });

  it("renders 'How I Got Here' section", () => {
    render(<About />);
    expect(screen.getByText("How I Got Here")).toBeInTheDocument();
  });

  it("tells the career story without repeating Experience details", () => {
    render(<About />);
    expect(screen.getByText(/I started out writing Node.js microservices at Homes.com/i)).toBeInTheDocument();
    expect(screen.queryByText(/Pendo Analytics/i)).not.toBeInTheDocument();
  });

  it("displays 'Beyond Code' section with activities", () => {
    render(<About />);

    expect(screen.getByText("Beyond Code")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Disc golf strategy & precision" })).toHaveAttribute("href", "/discgolf");
    expect(screen.getByText(/Christian study & apologetics/i)).toBeInTheDocument();
    expect(screen.getByText(/Family time with Hillary, Adeline, and Eloise/i)).toBeInTheDocument();
  });

  it("displays 'What Drives Me' section with all items", () => {
    render(<About />);

    expect(screen.getByText("What Drives Me")).toBeInTheDocument();
    expect(screen.getByText(/Living out my Christian faith through work and service/i)).toBeInTheDocument();
    expect(screen.getByText(/Solving complex problems with elegant solutions/i)).toBeInTheDocument();
    expect(screen.getByText(/Mentoring teams through technological transitions/i)).toBeInTheDocument();
    expect(screen.getByText(/Shipping production systems that serve real businesses/i)).toBeInTheDocument();
    expect(screen.getByText(/Championing modern development practices/i)).toBeInTheDocument();
  });

  it("displays quick stats section", () => {
    render(<About />);

    expect(screen.getByText("Quick Stats")).toBeInTheDocument();
    expect(screen.getByText("7+")).toBeInTheDocument();
    expect(screen.getByText("Years of Experience")).toBeInTheDocument();
    expect(screen.getByText("22K+")).toBeInTheDocument();
    expect(screen.getByText("Merchants Served")).toBeInTheDocument();
    expect(screen.getByText("40%")).toBeInTheDocument();
    expect(screen.getByText("Faster PR Cycles")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("Organizations")).toBeInTheDocument();
  });

  it("has proper grid layout structure", () => {
    const { container } = render(<About />);
    const gridContainer = container.querySelector(".grid.grid-cols-1.lg\\:grid-cols-3");
    expect(gridContainer).toBeInTheDocument();
  });
});
