import { baseline, models } from "@/content/claims";

const signed = (n: number) => `${n < 0 ? "\u2212" : "+"}${Math.abs(n).toFixed(1)}`;
export function ChurnChart() {
  return (
    <table className="chart" role="table">
      <caption>Accuracy compared with always predicting that a customer stays, which scores {baseline}%</caption>
      <thead role="rowgroup"><tr role="row">{["Model", "Accuracy", "Points above or below guessing", "Leavers found"].map((h) => <th key={h} role="columnheader" scope="col">{h}</th>)}</tr></thead>
      <tbody role="rowgroup">
        {models.map((m) => {
          const gain = Math.round((m.accuracy - baseline) * 10) / 10;
          return (
            <tr key={m.name} role="row">
              <th role="rowheader" scope="row">{m.name}</th>
              <td role="cell">{m.accuracy.toFixed(1)}%</td>
              <td role="cell" className="plot"><span className="track"><span className="mark" data-below={gain < 0} style={{ "--v": Math.abs(gain) } as React.CSSProperties}><span>{signed(gain)}</span></span></span></td>
              <td role="cell" className="recall">{m.recall}%</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
