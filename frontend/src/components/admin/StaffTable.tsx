import { Trash2, Shield, User } from "lucide-react";

interface Staff {
  id: number;
  name: string;
  email: string;
  role: string;
}

const StaffTable = ({ staff, onDelete }: { staff: Staff[]; onDelete: (id: number) => void }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-sm font-body">
      <thead>
        <tr className="border-b border-border text-left text-muted-foreground">
          <th className="py-3 pr-4">Name</th>
          <th className="py-3 pr-4">Email</th>
          <th className="py-3 pr-4">Role</th>
          <th className="py-3"></th>
        </tr>
      </thead>
      <tbody>
        {staff.map((s) => (
          <tr key={s.id} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
            <td className="py-3 pr-4 text-foreground font-medium">{s.name}</td>
            <td className="py-3 pr-4 text-muted-foreground">{s.email}</td>
            <td className="py-3 pr-4">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                s.role === "admin"
                  ? "bg-accent/10 text-accent"
                  : "bg-muted text-muted-foreground"
              }`}>
                {s.role === "admin" ? <Shield className="w-3 h-3" /> : <User className="w-3 h-3" />}
                {s.role}
              </span>
            </td>
            <td className="py-3">
              <button onClick={() => onDelete(s.id)} className="text-destructive hover:text-destructive/80 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default StaffTable;
