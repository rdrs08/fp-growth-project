import type { Rule } from "@/types/rule";

interface Props {
  rules: Rule[];
  title?: string;
}

function liftBadge(lift: number) {
  if (lift >= 1.2) return "bg-green-100 text-green-700";
  if (lift >= 1) return "bg-amber-100 text-amber-700";
  return "bg-rose-100 text-rose-700";
}

export default function RulesTable({ rules, title }: Props) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      {title && <h2 className="text-xl font-semibold mb-6 text-slate-900">{title}</h2>}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-slate-500">
              <th className="text-left py-3 w-10">#</th>
              <th className="text-left py-3">Jika Membeli</th>
              <th className="text-left py-3">Maka Membeli</th>
              <th className="text-left py-3">Support</th>
              <th className="text-left py-3">Confidence</th>
              <th className="text-left py-3">Lift</th>
            </tr>
          </thead>
          <tbody>
            {rules.map((rule, index) => (
              <tr key={index} className="border-b hover:bg-slate-50">
                <td className="py-4 text-slate-400">{index + 1}</td>
                <td className="py-4 font-medium text-slate-900">
                  {rule.antecedent.join(", ")}
                </td>
                <td className="text-slate-900">{rule.consequent.join(", ")}</td>
                <td className="text-slate-700">{rule.support}</td>
                <td className="text-slate-700">
                  {(rule.confidence * 100).toFixed(2)}%
                </td>
                <td>
                  <span
                    className={`px-2 py-1 rounded-lg font-medium ${liftBadge(
                      rule.lift
                    )}`}
                  >
                    {rule.lift.toFixed(2)}
                  </span>
                </td>
              </tr>
            ))}

            {rules.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  Belum ada aturan. Jalankan analisis terlebih dahulu.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
