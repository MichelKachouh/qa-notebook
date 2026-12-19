interface Props {
  value: string
  onChange: (value: string) => void
}

export function Notes({ value, onChange }: Props) {
  return (
    <section className="panel notes">
      <label htmlFor="notes">What did you find?</label>
      <p className="hint">Write it in plain words, the way you would tell a colleague. Suggestions appear as you type.</p>
      <textarea
        id="notes"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="For example: the discount is applied twice when I split the bill"
        rows={8}
      />
    </section>
  )
}
