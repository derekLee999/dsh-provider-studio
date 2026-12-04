/**
 * The model editor's form state, and its translation back into a stored entry.
 *
 * README: two screens edit the same model entry — the model dialog on a saved
 * provider, and the first-model section of the create form. Both go through
 * these helpers, so a model created together with its provider is written
 * exactly the way a model added later is, and neither screen can drift into
 * its own idea of what an empty field or an undeclared level means.
 *
 * The refusals mirror what the Host (`lib/models.js`, `lib/profile.js`) and
 * the adapter (`dsh-llm-pi-ai`) would do with the same entry, so the user
 * learns about a bad value here instead of from a failed settings write.
 */
import { applyReasoning, reasoningProblem, writeCompat } from '../fields.js'

/** The modalities the editor offers, in the order the chips render. The adapter
 *  accepts no others (`MODALITIES` in its catalog), so neither does the UI. */
export const MODEL_INPUTS = Object.freeze([
  { kind: 'text', labelKey: 'inputText' },
  { kind: 'image', labelKey: 'inputImage' },
])

/** A blank form: a new model is text-only until the user says otherwise. */
export function emptyModelForm() {
  return { id: '', name: '', contextWindow: '', maxTokens: '', input: ['text'] }
}

/** Stored entry → form state. Capacities stay text, so a half-typed number is
 *  never rewritten under the cursor. */
export function readModelForm(model) {
  const source = model !== null && typeof model === 'object' ? model : {}
  return {
    id: typeof source.id === 'string' ? source.id : '',
    name: typeof source.name === 'string' ? source.name : '',
    contextWindow: numberText(source.contextWindow),
    maxTokens: numberText(source.maxTokens),
    input: Array.isArray(source.input) && source.input.length > 0 ? source.input : ['text'],
  }
}

function numberText(value) {
  return value === undefined || value === null ? '' : String(value)
}

/** Add or remove one modality. */
export function toggleModelInput(input, kind) {
  const current = Array.isArray(input) ? input : []
  return current.includes(kind)
    ? current.filter((item) => item !== kind)
    : current.concat([kind])
}

/** How many declarations the advanced fold carries (its badge). */
export function advancedCount(thinking, compat) {
  return (thinking.mode === 'inherit' ? 0 : 1) + (Array.isArray(compat) && compat.length > 0 ? 1 : 0)
}

/**
 * A capacity typed as text: a positive integer, blank (absent), or invalid.
 *
 * The adapter stores capacities with `z.number().step(1).min(1)` and refuses a
 * profile that carries anything else, so a typo must be reported here rather
 * than silently dropped (which would quietly hand the model the 1M default).
 */
function capacity(value) {
  const source = String(value === undefined || value === null ? '' : value).trim()
  if (source === '') return { value: undefined }
  const parsed = Number(source)
  if (!Number.isInteger(parsed) || parsed <= 0) return { error: 'needWholeNumber' }
  return { value: parsed }
}

/**
 * Form state → the stored model entry.
 *
 * `base` keeps every field the editor does not own. An empty name or capacity
 * is removed instead of written, so the adapter's own fallbacks apply: the
 * model id or installed catalog name, the installed catalog's capacities, the
 * route defaults.
 *
 * @param {object} base - the entry being edited, or `{}` for a new one.
 * @param {{ id: string, name: string, contextWindow: string, maxTokens: string, input: string[] }} form
 * @param {{ mode: string, rows: [string, string][] }} thinking
 * @param {[string, unknown][]} compat
 * @param {{ showAdvanced?: boolean }} [options] - `false` for the built-in
 *   DeepSeek route, whose models have no pi-ai thinking or compat fields.
 * @returns {{ model: object } | { error: string }} `error` is a locale key.
 */
export function buildModel(base, form, thinking, compat, { showAdvanced = true } = {}) {
  const id = form.id.trim()
  if (!id) return { error: 'needModelId' }
  if (showAdvanced) {
    const problem = reasoningProblem(thinking)
    if (problem !== '') return { error: problem }
  }
  const contextWindow = capacity(form.contextWindow)
  if (contextWindow.error !== undefined) return { error: contextWindow.error }
  const maxTokens = capacity(form.maxTokens)
  if (maxTokens.error !== undefined) return { error: maxTokens.error }

  const next = { ...(base !== null && typeof base === 'object' ? base : {}), id }
  const name = form.name.trim()
  if (name === '') delete next.name
  else next.name = name
  if (contextWindow.value === undefined) delete next.contextWindow
  else next.contextWindow = contextWindow.value
  if (maxTokens.value === undefined) delete next.maxTokens
  else next.maxTokens = maxTokens.value
  if (Array.isArray(form.input) && form.input.length > 0) next.input = form.input
  else delete next.input
  if (!showAdvanced) return { model: next }

  const withThinking = applyReasoning(next, thinking)
  const declared = writeCompat(compat)
  if (declared === undefined) delete withThinking.compat
  else withThinking.compat = declared
  return { model: withThinking }
}
