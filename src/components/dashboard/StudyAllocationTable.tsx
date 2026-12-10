export function StudyAllocationTable({ labels, minutes }: { labels: string[]; minutes: number[] }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr>
          <th className="text-left">Practice area</th>
          <th className="text-right">Minutes/week</th>
        </tr>
      </thead>
      <tbody>
        {labels.map((label, i) => (
          <tr key={label}>
            <td className="py-2">{label}</td>
            <td className="text-right">{minutes[i] ?? 0}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
