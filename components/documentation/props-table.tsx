export type PropRow = {
  name: string
  type: string
  default?: string
  description: string
}

export function PropsTable({ of, rows }: { of: string; rows: PropRow[] }) {
  return (
    <div
      role="region"
      aria-label={`${of} props`}
      tabIndex={0}
      className="overflow-x-auto rounded-xl border bg-card"
    >
      <table className="w-full min-w-xl text-left text-sm">
        <thead className="border-b bg-muted/60">
          <tr>
            {["Prop", "Type", "Default", "What it does"].map((heading) => (
              <th key={heading} scope="col" className="px-4 py-2.5 font-medium">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((row) => (
            <tr key={row.name} className="align-baseline">
              <th scope="row" className="px-4 py-3 font-mono text-[0.8125rem] font-medium">
                {row.name}
              </th>
              <td className="max-w-60 px-4 py-3 font-mono text-[0.8125rem] text-muted-foreground">
                {row.type}
              </td>
              <td className="px-4 py-3 font-mono text-[0.8125rem] text-muted-foreground">
                {row.default ?? "None"}
              </td>
              <td className="min-w-52 px-4 py-3 leading-6">{row.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
