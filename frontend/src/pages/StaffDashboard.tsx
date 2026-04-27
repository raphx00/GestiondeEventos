import { useState, useEffect, useCallback } from "react";
import { getDashboardData, getExpenses, createExpense, deleteExpense } from "@/services/api";
import { DollarSign, TrendingUp, TrendingDown, Ticket, AlertCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import ExpenseTable from "@/components/admin/ExpenseTable";
import ExpenseForm from "@/components/admin/ExpenseForm";
import StaffLayout from "@/layouts/StaffLayout";
import { motion } from "framer-motion";
import { toast } from "sonner";

const CHART_COLORS = ["#8B0000", "#D4AF37", "#1A1A1A", "#888888", "#C0392B"];

interface DashboardData {
  totalIncome: number;
  totalExpenses: number;
  profit: number;
  ticketsSold: number;
  incomeByMonth: { month: string; income: number; expenses: number }[];
  expenseDistribution: { category: string; amount: number }[];
}

interface Expense {
  id: number;
  category: string;
  amount: number;
  date: string;
  description: string;
}

const StaffDashboard = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      const [dashboardData, expensesData] = await Promise.all([
        getDashboardData(),
        getExpenses(),
      ]);
      setData(dashboardData);
      setExpenses(expensesData);
      setError(null);
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleDeleteExpense = async (id: number) => {
    try {
      await deleteExpense(id);
      toast.success("Expense deleted.");
      await fetchAll();
    } catch {
      toast.error("Failed to delete expense.");
    }
  };

  const handleAddExpense = async (expense: { category: string; amount: number; date: string; description: string }) => {
    try {
      await createExpense(expense);
      setShowExpenseForm(false);
      toast.success("Expense added.");
      await fetchAll();
    } catch {
      toast.error("Failed to add expense.");
    }
  };

  if (loading) {
    return (
      <StaffLayout>
        <div className="min-h-screen flex items-center justify-center pt-16">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            <p className="font-body text-sm text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </StaffLayout>
    );
  }

  if (error || !data) {
    return (
      <StaffLayout>
        <div className="min-h-screen flex items-center justify-center pt-16">
          <div className="flex flex-col items-center gap-3 text-center px-4">
            <AlertCircle className="w-10 h-10 text-destructive" />
            <p className="font-body text-sm text-destructive">{error || "Something went wrong."}</p>
          </div>
        </div>
      </StaffLayout>
    );
  }

  const statCards = [
    { label: "Total Income", value: `$${data.totalIncome.toLocaleString()}`, icon: DollarSign, accent: true },
    { label: "Total Expenses", value: `$${data.totalExpenses.toLocaleString()}`, icon: TrendingDown, accent: false },
    { label: "Profit", value: `$${data.profit.toLocaleString()}`, icon: TrendingUp, accent: true },
    { label: "Tickets Sold", value: data.ticketsSold.toString(), icon: Ticket, accent: false },
  ];

  return (
    <StaffLayout>
      <div className="pt-20 pb-12">
        <div className="container mx-auto px-4">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-3xl font-semibold text-foreground mb-8"
          >
            Staff Dashboard
          </motion.h1>

          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {statCards.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-card rounded-lg p-6 shadow-sm border border-border"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${s.accent ? "bg-accent/10" : "bg-muted"}`}>
                    <s.icon className={`w-5 h-5 ${s.accent ? "text-accent" : "text-muted-foreground"}`} />
                  </div>
                  <span className="font-body text-sm text-muted-foreground">{s.label}</span>
                </div>
                <p className="font-display text-2xl font-bold text-foreground">{s.value}</p>
              </motion.div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid lg:grid-cols-2 gap-6 mb-10">
            <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
              <h3 className="font-display text-lg font-semibold text-foreground mb-4">Income vs Expenses</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={data.incomeByMonth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 90%)" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="income" fill="#D4AF37" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses" fill="#8B0000" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
              <h3 className="font-display text-lg font-semibold text-foreground mb-4">Expense Distribution</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={data.expenseDistribution} dataKey="amount" nameKey="category" cx="50%" cy="50%" outerRadius={100} label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}>
                    {data.expenseDistribution.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Expenses */}
          <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-foreground">Expenses</h3>
              <button
                onClick={() => setShowExpenseForm(!showExpenseForm)}
                className="px-4 py-2 bg-accent text-accent-foreground font-body text-sm font-bold rounded-sm hover:brightness-110 transition-all"
              >
                {showExpenseForm ? "Cancel" : "Add Expense"}
              </button>
            </div>
            {showExpenseForm && <ExpenseForm onSubmit={handleAddExpense} />}
            <ExpenseTable expenses={expenses} onDelete={handleDeleteExpense} />
          </div>

          <div className="mt-6 px-4 py-3 bg-muted/50 rounded-lg border border-border">
            <p className="font-body text-xs text-muted-foreground">
              Staff members can add and delete expenses. User management is restricted to administrators.
            </p>
          </div>
        </div>
      </div>
    </StaffLayout>
  );
};

export default StaffDashboard;
