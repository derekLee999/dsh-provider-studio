/** Add/edit one model: id, limits, input formats and advanced knobs. */
import React from 'react'
import { Modal } from '../components/modal.jsx'
import { Alert, Field } from '../components/ui.jsx'
import { ModelDetailFields, ModelInputField, ModelAdvancedFields } from './model-fields.jsx'
import { buildModel, readModelForm } from '../lib/model-form.js'
import { readReasoning, readCompat } from '../fields.js'

export function ModelDialog({ t, model, api, showAdvanced, onSave, onCancel }) {
  const [form, setForm] = React.useState(() => readModelForm(model))
  const [thinking, setThinking] = React.useState(() => readReasoning(model))
  const [compat, setCompat] = React.useState(() => readCompat(model.compat, api))
  const [advancedOpen, setAdvancedOpen] = React.useState(() => (
    readCompat(model.compat, api).length > 0 || readReasoning(model).mode !== 'inherit'
  ))
  const [error, setError] = React.useState('')

  const submit = () => {
    const built = buildModel(model, form, thinking, compat, { showAdvanced })
    if (built.error !== undefined) {
      setError(t(built.error))
      return
    }
    onSave(built.model)
  }

  const reset = () => {
    setForm(readModelForm(model))
    setThinking(readReasoning(model))
    setCompat(readCompat(model.compat, api))
    setError('')
  }

  return (
    <Modal
      open
      onClose={onCancel}
      title={t('editModel')}
      closeLabel={t('close')}
      className="dpp-modalModel"
      footer={(
        <>
          <button type="button" className="dpp-btn dpp-btnGhost" onClick={reset}>
            {t('resetForm')}
          </button>
          <span className="dpp-footGap" />
          <button type="button" className="dpp-btn" onClick={onCancel}>{t('cancel')}</button>
          <button type="button" className="dpp-btn dpp-btnPrimary" onClick={submit} disabled={form.id.trim() === ''}>
            {t('save')}
          </button>
        </>
      )}
    >
      <div className="dpp-formGrid">
        <Field label={t('modelId')} wide>
          <input
            className="dpp-input dpp-inputMono"
            value={form.id}
            autoFocus
            placeholder="model-id"
            onChange={(event) => { setForm({ ...form, id: event.target.value }); setError('') }}
            onKeyDown={(event) => { if (event.key === 'Enter') submit() }}
          />
        </Field>
        <ModelDetailFields t={t} form={form} onChange={setForm} />
      </div>
      <ModelInputField
        t={t}
        input={form.input}
        onChange={(input) => setForm({ ...form, input })}
      />
      {showAdvanced ? (
        <ModelAdvancedFields
          t={t}
          api={api}
          thinking={thinking}
          onThinking={setThinking}
          compat={compat}
          onCompat={setCompat}
          open={advancedOpen}
          onToggle={() => setAdvancedOpen((value) => !value)}
        />
      ) : null}
      {error !== '' ? <Alert kind="err" text={error} /> : null}
    </Modal>
  )
}
