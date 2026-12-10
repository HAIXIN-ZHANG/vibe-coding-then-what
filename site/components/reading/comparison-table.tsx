import { useId, type ReactNode } from 'react';
import { comparison } from '../../styled-system/recipes/comparison.js';

type ComparisonTableProps = {
  caption: string; captionAnchor?: string; columns: readonly { id: string; title: ReactNode }[];
  rows: readonly { id: string; cells: readonly ReactNode[] }[];
};

export function ComparisonTable({ caption, captionAnchor, columns, rows }: ComparisonTableProps) {
  const generatedId = useId();
  const captionId = captionAnchor ?? generatedId;
  const c = comparison();
  return <figure className={c.root}>
    <div className={c.region} tabIndex={0} role="region" aria-labelledby={captionId}>
      <table className={c.table} aria-labelledby={captionId}>
        <thead><tr>{columns.map(column => <th key={column.id} className={c.header} scope="col">{column.title}</th>)}</tr></thead>
        <tbody>{rows.map(row => <tr key={row.id}>{row.cells.map((cell, index) => <td key={columns[index]?.id ?? index} className={c.cell}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
    <figcaption className={c.caption} id={captionId}>{caption}</figcaption>
  </figure>;
}
