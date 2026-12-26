import oneLight from "react-syntax-highlighter/dist/esm/styles/prism/one-light";
import { lightPrism } from "../light-prism";

describe("light prism style", () => {
  it("darkens the colors that were too faint to read", () => {
    expect(oneLight.comment.color).toBe("hsl(230, 4%, 64%)");
    expect(lightPrism.comment).toEqual({ ...oneLight.comment, color: "hsl(230, 4%, 45%)" });
  });

  it("leaves readable colors and every other token alone", () => {
    expect(lightPrism.keyword).toEqual(oneLight.keyword);
    expect(Object.keys(lightPrism)).toEqual(Object.keys(oneLight));
  });
});
