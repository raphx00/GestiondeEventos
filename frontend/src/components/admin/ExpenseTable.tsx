import { Trash2 } from "lucide-react";

interface Expense {
  id: number;
  category: string;
  amount: number;
  date: string;
  description: string;
}

const ExpenseTable = ({ expenses, onDelete }: { expenses: Expense[]; onDelete: (id: number) => void }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-sm font-body">
      <thead>
        <tr className="border-b border-border text-left text-muted-foreground">
          <th className="py-3 pr-4">Category</th>
          <th className="py-3 pr-4">Description</th>
          <th className="py-3 pr-4">Amount</th>
          <th className="py-3 pr-4">Date</th>
          <th className="py-3"></th>
        </tr>
      </thead>
      <tbody>
        {expenses.map((e) => (
          <tr key={e.id} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
            <td className="py-3 pr-4 text-foreground">{e.category}</td>
            <td className="py-3 pr-4 text-muted-foreground">{e.description}</td>
            <td className="py-3 pr-4 font-semibold text-foreground">${e.amount}</td>
            <td className="py-3 pr-4 text-muted-foreground">{e.date}</td>
            <td className="py-3">
              <button onClick={() => onDelete(e.id)} className="text-destructive hover:text-destructive/80 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default ExpenseTable;
