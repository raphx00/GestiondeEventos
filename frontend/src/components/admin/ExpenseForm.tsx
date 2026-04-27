import { useState, useEffect } from "react";
import { getExpenseCategories } from "@/services/api";

interface ExpenseFormProps {
  onSubmit: (expense: { category: string; amount: number; date: string; description: string }) => void;
}

const ExpenseForm = ({ onSubmit }: ExpenseFormProps) => {
  const [categories, setCategories] = useState<string[]>([]);
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    getExpenseCategories().then((cats) => {
      setCategories(cats);
      if (cats.length > 0) setCategory(cats[0]);
    });
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ category, amount: parseFloat(amount), date, description });
    setAmount(""); setDate(""); setDescription("");
  };

  const inputClass = "w-full px-3 py-2 rounded-md border border-input bg-background text-foreground font-body text-sm focus:outline-none focus:ring-2 focus:ring-accent";

  return (
    <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4 mb-6 p-4 border border-border rounded-lg bg-muted/30">
      <div>
        <label className="block font-body text-xs text-muted-foreground mb-1">Category</label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div>
        <label className="block font-body text-xs text-muted-foreground mb-1">Amount ($)</label>
        <input type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass} placeholder="0.00" required />
      </div>
      <div>
        <label className="block font-body text-xs text-muted-foreground mb-1">Date</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} required />
      </div>
      <div>
        <label className="block font-body text-xs text-muted-foreground mb-1">Description</label>
        <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} placeholder="Brief description" />
      </div>
      <div className="sm:col-span-2">
        <button type="submit" disabled={!category} className="px-6 py-2 bg-primary text-primary-foreground font-body text-sm font-bold rounded-sm hover:brightness-110 transition-all disabled:opacity-50">
          Add Expense
        </button>
      </div>
    </form>
  );
};

export default ExpenseForm;
