/** Heading over a list, with one line saying what tapping does. */
export default function SectionHeader({ id, title, hint }: { id?: string, title: string, hint: string }) {
  return (
    <header className="border-b-2 border-fg px-(--page-px) pt-6 pb-3">
      <h2 id={id} className="text-[1.375rem] font-bold">{title}</h2>
      <p className="text-[13px] text-muted">{hint}</p>
    </header>
  )
}
