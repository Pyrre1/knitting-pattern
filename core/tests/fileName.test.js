import { patternFileName } from "../fileName.js"

// Local time, as the helper reads it
const date = new Date(2026, 0, 5, 9, 7)

describe("Pattern file name", () => {
  test("image name without extension, then date and time", () => {
    expect(patternFileName({ imageName: "logo.png", date })).toBe("knitting-pattern_logo_2026-01-05_09-07")
  })

  test("only the last extension is removed", () => {
    expect(patternFileName({ imageName: "logo.final.png", date })).toBe(
      "knitting-pattern_logo.final_2026-01-05_09-07",
    )
  })

  test("unsafe characters become one dash, trimmed at the edges", () => {
    expect(patternFileName({ imageName: '*my:logo?? "v2"|<x>.png', date })).toBe(
      "knitting-pattern_my-logo-v2-x_2026-01-05_09-07",
    )
  })

  test("long text is cut without a trailing dash", () => {
    // Cut at 24 lands right after a space
    expect(patternFileName({ text: "Happy birthday dear Anna and more", date })).toBe(
      "knitting-pattern_Happy-birthday-dear-Anna_2026-01-05_09-07",
    )
    expect(patternFileName({ text: "abcdefghijklmnopqrstuvw xyz", date })).toBe(
      "knitting-pattern_abcdefghijklmnopqrstuvw_2026-01-05_09-07",
    )
  })

  test("lines and spaces become single dashes", () => {
    expect(patternFileName({ text: "  Hello\n\n  world ", date })).toBe(
      "knitting-pattern_Hello-world_2026-01-05_09-07",
    )
  })

  test("keeps letters like å ä ö", () => {
    expect(patternFileName({ text: "Grön mössa", date })).toBe("knitting-pattern_Grön-mössa_2026-01-05_09-07")
  })

  test("nothing usable left → no source part", () => {
    expect(patternFileName({ text: "", date })).toBe("knitting-pattern_2026-01-05_09-07")
    expect(patternFileName({ imageName: "???.png", date })).toBe("knitting-pattern_2026-01-05_09-07")
    expect(patternFileName({ date })).toBe("knitting-pattern_2026-01-05_09-07")
  })

  test("image name wins over text", () => {
    expect(patternFileName({ imageName: "logo.png", text: "Hello", date })).toBe(
      "knitting-pattern_logo_2026-01-05_09-07",
    )
  })
})
