/** Opens the full exercise details. */
export const InfoButton = ({ onClick, label, className = '' }: { onClick: () => void, label: string, className?: string }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={`Details for ${label}`}
    title="Exercise details"
    className={className}
  >
    <span aria-hidden="true">i</span>
  </button>
)
