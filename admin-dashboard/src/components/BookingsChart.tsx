interface Point {
  month: string;
  value: number;
}

/** Single-series bar chart: one hue, thin bars, value on hover, latest month labelled. */
export function BookingsChart({ data }: { data: Point[] }) {
  const max = Math.max(...data.map((d) => d.value));
  const ceiling = Math.max(25, Math.ceil(max / 25) * 25);
  const ticks = [0, ceiling / 2, ceiling];

  return (
    <figure className="flex flex-col gap-4">
      <figcaption className="text-lg font-extrabold">الحجوزات المؤكدة خلال آخر 6 أشهر</figcaption>
      <div className="relative h-60 ps-9">
        {ticks.map((t) => (
          <div key={t} className="absolute inset-x-0 flex items-center gap-2" style={{ bottom: `${(t / ceiling) * 100}%` }} aria-hidden="true">
            <span className="w-7 text-[0.75rem] text-ink-soft tabular-nums">{t}</span>
            <span className="h-px flex-1 bg-line" />
          </div>
        ))}
        <ul className="relative flex h-full items-end justify-around gap-2 ps-0">
          {data.map((d, i) => {
            const last = i === data.length - 1;
            return (
              <li key={d.month} className="group relative flex h-full w-full max-w-14 flex-col items-center justify-end">
                <span
                  className={`pointer-events-none absolute -top-1 rounded-md bg-pine px-2 py-0.5 text-[0.8rem] font-bold text-ivory tabular-nums transition ${last ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                  style={{ bottom: `calc(${(d.value / ceiling) * 100}% + 6px)`, top: 'auto' }}
                >
                  {d.value}
                </span>
                <span className="grow-bar block w-6 rounded-t-[4px] bg-accent transition group-hover:bg-pine" style={{ height: `${(d.value / ceiling) * 100}%`, animationDelay: `${i * 80}ms` }} />
              </li>
            );
          })}
        </ul>
      </div>
      <div className="flex justify-around ps-9 text-[0.8rem] text-ink-soft" aria-hidden="true">
        {data.map((d) => (
          <span key={d.month} className="w-full max-w-14 text-center">
            {d.month}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>عدد الحجوزات المؤكدة لكل شهر</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.month}>
              <th scope="row">{d.month}</th>
              <td>{d.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
