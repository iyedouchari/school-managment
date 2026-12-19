import { useState, type ReactNode as Node } from 'react'
import { design, Action, Empty } from './index'
export function Table({
  i,
  index = 0,
  rows,
  headers,
  pageSize = 15,
}: {
  i: number
  index?: number
  rows: Node[][]
  headers?: string[]
  pageSize?: number
}) {
  const [page, set] = useState(0)
  const spec = design(i).tables[index]
  const columns = headers || spec.headers
  const count = Math.ceil(rows.length / pageSize),
    p = Math.max(0, Math.min(page, count - 1))
  return (
    <>
      <div className="overflow-x-auto">
        <table className={spec.table}>
          <thead className={spec.thead}>
            <tr>
              {columns.map((x, j) => (
                <th className={spec.th[j]} key={j}>
                  {x}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(p * pageSize, (p + 1) * pageSize).map((r, k) => (
              <tr key={k} className={spec.tr}>
                {r.map((x, j) => (
                  <td className={spec.td[j]} key={j}>
                    {x}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <Empty />}
      </div>
      {count > 1 && (
        <div className="flex items-center justify-between">
          <span>
            Page {p + 1} sur {count}
          </span>
          <div className="flex gap-2">
            <Action outline disabled={!p} onClick={() => set(p - 1)}>
              Précédent
            </Action>
            <Action
              outline
              disabled={p + 1 === count}
              onClick={() => set(p + 1)}
            >
              Suivant
            </Action>
          </div>
        </div>
      )}
    </>
  )
}
