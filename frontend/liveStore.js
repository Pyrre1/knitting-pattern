// Live view storage in the browser (localStorage). Only I/O here; callers catch errors
// (storage blocked, quota full) and tell the user.
import { pruneProgress } from "../core/liveSave.js"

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
