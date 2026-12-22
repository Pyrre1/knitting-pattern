// Live view storage in the browser (localStorage). Only I/O here; callers catch errors
// (storage blocked, quota full) and tell the user.
import { pruneProgress } from "../core/liveSave.js"
import { upsertSaved, removeSaved } from "../core/savedList.js"

const PROGRESS_KEY = "liveProgress"
// Progress for this many patterns, most recently used first
const MAX_PROGRESS = 50

// → saved { row, stitch, usedAt } for the pattern hash, or null
export function loadProgress(hash) {
  return readProgress()[hash] ?? null
}

export function saveProgress(hash, { row, stitch }) {
  let progress
  try {
    progress = readProgress()
  } catch (error) {
    // Broken data was already reported when loading; overwrite it rather than fail on every move
    if (!(error instanceof SyntaxError)) throw error
    progress = {}
  }
  progress[hash] = { row, stitch, usedAt: Date.now() }
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(pruneProgress(progress, MAX_PROGRESS)))
}

function readProgress() {
  const text = localStorage.getItem(PROGRESS_KEY)
  return text === null ? {} : JSON.parse(text)
}

const SETTINGS_KEY = "liveSettings"

// → saved { frame, fade } (missing fields = default), or null when nothing is saved
export function loadSettings() {
  const text = localStorage.getItem(SETTINGS_KEY)
  return text === null ? null : JSON.parse(text)
}

export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

const PATTERNS_KEY = "livePatterns"
// localStorage keeps text as UTF-16
const BYTES_PER_CHARACTER = 2

// → saved patterns, newest first (core/savedList.js)
export function loadPatterns() {
  const text = localStorage.getItem(PATTERNS_KEY)
  if (text === null) return []
  const list = JSON.parse(text)
  const valid = Array.isArray(list) && list.every((entry) => typeof entry?.id === "string")
  if (!valid) throw new SyntaxError("saved patterns are not a list of entries")
  return list
}

export function savePattern(entry) {
  writePatterns(upsertSaved(loadPatterns(), entry))
}

// Also deletes its progress, unless another colour version of the pattern is still saved
export function deletePattern(id) {
  const { list, unusedHash } = removeSaved(loadPatterns(), id)
  writePatterns(list)
  if (unusedHash) deleteProgress(unusedHash)
}

function writePatterns(list) {
  localStorage.setItem(PATTERNS_KEY, JSON.stringify(list))
}

function deleteProgress(hash) {
  const progress = readProgress()
  delete progress[hash]
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress))
}

// Everything this site has stored in the browser, language choice included
export function storedBytes() {
  return Object.entries(localStorage).reduce(
    (sum, [key, value]) => sum + (key.length + value.length) * BYTES_PER_CHARACTER,
    0,
  )
}

export function clearStorage() {
  localStorage.clear()
}
