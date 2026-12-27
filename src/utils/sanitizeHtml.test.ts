import { describe, expect, it } from "vitest";
import { sanitizeHtml } from "./sanitizeHtml";

describe("sanitizeHtml", () => {
  it("removes scripts", () => {
    expect(sanitizeHtml("<p>ok</p><script>alert(1)</script>")).toBe("<p>ok</p>");
  });

  it("removes event handler attributes", () => {
    expect(sanitizeHtml('<img src="a.jpg" onerror="alert(1)">')).toBe(
      '<img src="a.jpg">',
    );
  });

  it("removes javascript: links", () => {
    expect(sanitizeHtml('<a href="javascript:alert(1)">x</a>')).toBe("<a>x</a>");
  });

  it("keeps link target and rel", () => {
    const result = sanitizeHtml(
      '<a href="https://example.com" target="_blank" rel="noopener">x</a>',
    );

    expect(result).toContain('target="_blank"');
    expect(result).toContain('rel="noopener"');
  });

  it("keeps inline styles and tables", () => {
    const html =
      '<p style="text-align: center">a</p><table><tbody><tr><td colspan="2">b</td></tr></tbody></table>';

    expect(sanitizeHtml(html)).toBe(html);
  });
});
