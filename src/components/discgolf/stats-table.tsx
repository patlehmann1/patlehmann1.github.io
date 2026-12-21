interface StatsTableProps {
  label: string;
  headers: string[];
  rows: string[][];
}

const cellClasses = "py-2 pr-4 last:pr-0 whitespace-nowrap";

export function StatsTable({ label, headers, rows }: StatsTableProps) {
  return (
    <div className="overflow-x-auto" role="region" aria-label={label} tabIndex={0}>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b">
            {headers.map((header) => (
              <th key={header} scope="col" className={`${cellClasses} font-semibold text-primary`}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={row.join("|")}>
              {row.map((cell, index) => (
                <td key={headers[index]} className={cellClasses}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
