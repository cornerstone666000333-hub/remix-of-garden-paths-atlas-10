import { describe, expect, it } from "vitest";
import { textbookAtlas } from "../../lib/bookshop/textbook-covers";

describe("textbook animation", () => {
  it("uses an absolute public address so static exports need no foreign project pointer", () => {
    expect(textbookAtlas.url.startsWith("https://")).toBe(true);
    expect(textbookAtlas.url.endsWith("/textbook-animation.webp")).toBe(true);
  });
});
