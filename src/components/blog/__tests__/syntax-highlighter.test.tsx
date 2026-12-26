import { render } from "@testing-library/react";
import articles from "@/content/blog/articles.json";
import SyntaxHighlighter from "../syntax-highlighter";

const usedLanguages = [
  ...new Set(articles.flatMap(({ content }) => [...content.matchAll(/^```(\w+)/gm)].map((match) => match[1]))),
];

describe("SyntaxHighlighter", () => {
  it("finds code samples in the articles", () => {
    expect(usedLanguages).toContain("typescript");
  });

  it.each(usedLanguages)("colors %s, which an article uses", (language) => {
    const code = language === "html" ? '<a href="/">Home</a>' : 'return "hello";';
    const { container } = render(<SyntaxHighlighter language={language}>{code}</SyntaxHighlighter>);

    expect(container.querySelector(".token")).toBeInTheDocument();
  });

  it("colors methods in TypeScript, which needs the JavaScript extras", () => {
    const { container } = render(<SyntaxHighlighter language="typescript">{"list.map(render);"}</SyntaxHighlighter>);

    expect(container.querySelector(".method")).toHaveTextContent("map");
  });
});
