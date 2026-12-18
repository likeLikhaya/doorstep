"use client";

import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type RatingChartProps = {
  data: { stars: number; count: number }[];
};

/**
 * Horizontal bar chart of how many reviews gave each star score.
 * The chart is hidden from screen readers; the table underneath carries the same numbers.
 */
export function RatingChart({ data }: RatingChartProps) {
  const rows = data.map((row) => ({ ...row, label: `${row.stars} star` }));

  return (
    <figure>
      <div aria-hidden="true" className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={rows}
            layout="vertical"
            margin={{ top: 0, right: 32, bottom: 0, left: 0 }}
          >
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis
              type="category"
              dataKey="label"
              width={56}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#475569", fontSize: 13 }}
            />
            <Tooltip
              cursor={{ fill: "#f1f5f9" }}
              formatter={(value) => [`${value} ${value === 1 ? "review" : "reviews"}`, ""]}
              separator=""
            />
            <Bar dataKey="count" fill="#257de0" radius={[0, 4, 4, 0]} barSize={14} minPointSize={2}>
              <LabelList dataKey="count" position="right" fill="#191919" fontSize={13} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>Number of reviews for each star rating</caption>
        <thead>
          <tr>
            <th scope="col">Rating</th>
            <th scope="col">Reviews</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.stars}>
              <th scope="row">{row.label}</th>
              <td>{row.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
