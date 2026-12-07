import { focusInset, primaryButton } from "../styles"

/** Cancel and Save, pinned to the bottom of a form or editor. */
export default function ActionBar({ onCancel, onSave, submit = false, disabled = false }: {
  onCancel: () => void
  onSave?: () => void
  /** Save submits the surrounding form instead of calling onSave */
  submit?: boolean
  disabled?: boolean
}) {
  return (
    <div className="sticky bottom-0 z-10 grid shrink-0 grid-cols-[1fr_2fr] border-t-2 border-fg bg-bg pb-[env(safe-area-inset-bottom)]">
      <button type="button" onClick={onCancel} className={`min-h-16 font-bold hover:cursor-pointer hover:bg-panel ${focusInset}`}>
        Cancel
      </button>
      <button type={submit ? 'submit' : 'button'} onClick={onSave} disabled={disabled} className={`min-h-16 border-y-0 border-r-0 text-xl ${primaryButton}`}>
        Save
      </button>
    </div>
  )
}
