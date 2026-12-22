import { savedEntry, cleanName, upsertSaved, removeSaved } from "../savedList.js"

const entry = (hash, yarns, name = "Hat") => savedEntry({ hash, name, savedAt: 1, data: { yarns } })

describe("cleanName", () => {
  test("one trimmed line, at most 60 characters", () => {
    expect(cleanName("  My\n  hat ")).toBe("My hat")
    expect(cleanName("a".repeat(80))).toHaveLength(60)
  })
})

describe("upsertSaved", () => {
  test("same pattern and colours replaces the entry and moves it first", () => {
    const list = [entry("b", ["#000000"]), entry("a", ["#000000"], "Old")]
    const updated = upsertSaved(list, entry("a", ["#000000"], "New"))
    expect(updated.map(({ name }) => name)).toEqual(["New", "Hat"])
  })

  test("another colour version is a new entry", () => {
    expect(upsertSaved([entry("a", ["#000000"])], entry("a", ["#ffffff"]))).toHaveLength(2)
  })
})

describe("removeSaved", () => {
  test("last version of a pattern frees its progress", () => {
    const only = entry("a", ["#000000"])
    expect(removeSaved([only], only.id)).toEqual({ list: [], unusedHash: "a" })
  })

  test("progress is kept while another colour version is saved", () => {
    const black = entry("a", ["#000000"])
    const white = entry("a", ["#ffffff"])
    expect(removeSaved([black, white], black.id)).toEqual({ list: [white], unusedHash: null })
  })

  test("unknown id changes nothing", () => {
    const only = entry("a", ["#000000"])
    expect(removeSaved([only], "x")).toEqual({ list: [only], unusedHash: null })
  })
})
