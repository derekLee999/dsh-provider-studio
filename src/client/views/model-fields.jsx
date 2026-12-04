/** The fields one model entry owns beyond its id: display name, capacities,
 *  input formats, and the advanced thinking / compatibility editors.
 *
 *  The model dialog and the create form's first-model section render these, so
 *  a model created together with its provider is configured exactly the way a
 *  model added later is. The id field stays with each caller: the dialog types
 *  it, the create form also offers the endpoint's model list.
 */
import React from 'react'
import { Icon } from '../ui-icons.jsx'
import { Field } from '../components/ui.jsx'
import { ThinkingEditor, CompatEditor } from './editors.jsx'
import { MODEL_INPUTS, advancedCount, toggleModelInput } from '../lib/model-form.js'

/** Display name, context window and output cap — the plain inputs. */
export function ModelDetailFields({ t, form, onChange, disabled }) {
  const set = (patch) => onChange({ ...form, ...patch })
  return (
    <>
      <Field label={t('modelName')} hint={t('modelNameHint')} wide>
        <input
          className="dpp-input"
          value={form.name}
          placeholder={t('modelName')}
          disabled={disabled}
          onChange={(event) => set({ name: event.target.value })}
        />
      </Field>
      <Field label={t('contextWindow')}>
        <input
          className="dpp-input dpp-inputMono"
          inputMode="numeric"
          value={form.contextWindow}
          placeholder="131072"
          disabled={disabled}
          onChange={(event) => set({ contextWindow: event.target.value })}
        />
      </Field>
      <Field label={t('maxTokens')}>
        <input
          className="dpp-input dpp-inputMono"
          inputMode="numeric"
          value={form.maxTokens}
          placeholder="8192"
          disabled={disabled}
          onChange={(event) => set({ maxTokens: event.target.value })}
        />
      </Field>
    </>
  )
}

/** Which request modalities the model accepts. */
export function ModelInputField({ t, input, onChange, disabled }) {
  const current = Array.isArray(input) ? input : []
  return (
    <div className="dpp-field">
      <span className="dpp-fieldLabel">{t('modelInputs')}</span>
      <div className="dpp-chipRow">
        {MODEL_INPUTS.map((item) => {
          const on = current.includes(item.kind)
          return (
            <button
              key={item.kind}
              type="button"
              className={`dpp-chip${on ? ' is-on' : ''}`}
              aria-pressed={on}
              disabled={disabled}
              onClick={() => onChange(toggleModelInput(current, item.kind))}
            >
              {on ? <Icon name="check" size={12} strokeWidth={2.6} /> : null}
              {t(item.labelKey)}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Thinking levels and wire-compatibility switches, behind one fold. */
export function ModelAdvancedFields({
  t,
  api,
  thinking,
  onThinking,
  compat,
  onCompat,
  open,
  onToggle,
  disabled,
  thinkingHint,
}) {
  const declared = advancedCount(thinking, compat)
  return (
    <div className="dpp-modelAdvanced">
      <button
        type="button"
        className="dpp-advToggle"
        aria-expanded={open}
        onClick={onToggle}
      >
        <Icon name={open ? 'chevron-down' : 'chevron-right'} size={13} />
        {t('advanced')}
        {declared !== 0 ? <span className="dpp-badge">{declared}</span> : null}
      </button>
      {open ? (
        <div className="dpp-advPanel">
          <div className="dpp-field">
            <span className="dpp-fieldLabel">
              <Icon name="sparkles" size={13} className="dpp-fieldIcon" />
              {t('thinking')}
              {thinkingHint ? <span className="dpp-fieldHint">{thinkingHint}</span> : null}
            </span>
            <ThinkingEditor t={t} state={thinking} onChange={onThinking} disabled={disabled} />
          </div>
          <div className="dpp-field">
            <span className="dpp-fieldLabel">{t('compat')}</span>
            <CompatEditor t={t} api={api} rows={compat} onChange={onCompat} disabled={disabled} />
          </div>
        </div>
      ) : null}
    </div>
  )
}
