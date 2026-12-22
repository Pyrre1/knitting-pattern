// Saved patterns for live view: [{ id, hash, name, savedAt, data }], newest first.
// data = encodePattern output; hash = patternHash, the key of its progress.

const MAX_NAME_LENGTH = 60

// Same stitches, knitting order and colours = same entry. Colour versions get their own entry,
// but share the hash and so the progress.
export function savedEntry({ hash, name, savedAt, data }) {
  return { id: `${hash}-${data.yarns.join("")}`, hash, name: cleanName(name), savedAt, data }
}

// One line, trimmed, limited; also used for the suggested name
export function cleanName(name) {
  return name.replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH).trim()
}

// Adds the entry first, replacing one with the same id
export function upsertSaved(list, entry) {
  return [entry, ...list.filter(({ id }) => id !== entry.id)]
}

// → { list, unusedHash }: unusedHash = progress no saved pattern uses any more, or null
export function removeSaved(list, id) {
  const removed = list.find((entry) => entry.id === id)
  const rest = list.filter((entry) => entry.id !== id)
  const stillUsed = rest.some((entry) => entry.hash === removed?.hash)
  return { list: rest, unusedHash: removed && !stillUsed ? removed.hash : null }
}
