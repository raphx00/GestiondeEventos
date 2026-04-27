import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getUserTickets } from "@/services/api";
import { Ticket, CalendarDays, Clock, Hash, DollarSign, QrCode, ShoppingCart, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import TicketModal from "@/components/TicketModal";
import UserLayout from "@/layouts/UserLayout";

interface UserTicket {
  id: number;
  order_id: string;
  ticket_id: number;
  ticket_name: string;
  quantity: number;
  total_price: string;
  status: string;
  purchase_date: string;
  purchase_time: string;
}

const UserDashboard = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<UserTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);

  const fetchTickets = () => {
    setLoading(true);
    getUserTickets()
      .then((data) => {
        setTickets(Array.isArray(data) ? data : []);
        setError(null);
      })
      .catch((err: any) => {
        setError(err?.response?.data?.detail || "Failed to load your tickets.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const hasTicket = tickets.length > 0;

  const handleModalClose = () => {
    setTicketModalOpen(false);
    fetchTickets();
  };

  return (
    <UserLayout>
      <div className="pt-20 pb-12">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-3xl font-semibold text-foreground mb-8"
          >
            My Dashboard
          </motion.h1>

          {/* User Info */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-lg p-6 shadow-sm border border-border mb-6"
          >
            <h2 className="font-display text-lg font-semibold text-foreground mb-4">Personal Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <span className="font-body text-xs text-muted-foreground uppercase tracking-wider">Name</span>
                <p className="font-body text-foreground font-medium mt-1">{user?.name || "—"}</p>
              </div>
              <div>
                <span className="font-body text-xs text-muted-foreground uppercase tracking-wider">Email</span>
                <p className="font-body text-foreground font-medium mt-1">{user?.email || "—"}</p>
              </div>
            </div>
          </motion.div>

          {/* Ticket Status */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-lg shadow-sm border border-border overflow-hidden"
          >
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Ticket className="w-5 h-5 text-accent" />
                <h2 className="font-display text-lg font-semibold text-foreground">Ticket Status</h2>
              </div>

              {loading ? (
                <div className="flex flex-col items-center py-10 gap-3">
                  <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                  <p className="font-body text-sm text-muted-foreground">Loading tickets...</p>
                </div>
              ) : error ? (
                <div className="flex flex-col items-center py-10 gap-3">
                  <AlertCircle className="w-10 h-10 text-destructive" />
                  <p className="font-body text-sm text-destructive">{error}</p>
                </div>
              ) : !hasTicket ? (
                <div className="text-center py-10">
                  <Ticket className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                  <p className="font-body text-muted-foreground mb-6">You have not purchased a ticket yet</p>
                  <button
                    onClick={() => setTicketModalOpen(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-accent-foreground font-body font-bold text-sm uppercase tracking-wider rounded-sm hover:brightness-110 transition-all"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    Buy Ticket
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {tickets.map((ticket) => (
                    <div key={ticket.id} className="relative bg-gradient-to-br from-primary/5 to-accent/5 border border-border rounded-lg p-5">
                      <div className="absolute top-4 right-4">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold font-body uppercase tracking-wider ${
                            ticket.status === "paid"
                              ? "bg-green-100 text-green-700"
                              : ticket.status === "pending"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {ticket.status}
                        </span>
                      </div>

                      <p className="font-display text-xl font-semibold text-foreground mb-4">
                        {ticket.ticket_name}
                      </p>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        <Detail icon={CalendarDays} label="Purchase Date" value={ticket.purchase_date} />
                        <Detail icon={Clock} label="Purchase Time" value={ticket.purchase_time} />
                        <Detail icon={Ticket} label="Quantity" value={String(ticket.quantity)} />
                        <Detail icon={DollarSign} label="Total Price" value={`$${ticket.total_price}`} highlight />
                        <Detail icon={Hash} label="Order ID" value={ticket.order_id} />
                      </div>
                    </div>
                  ))}

                  {/* QR Placeholder */}
                  <div className="flex flex-col items-center py-6 border border-dashed border-border rounded-lg bg-muted/30">
                    <QrCode className="w-16 h-16 text-muted-foreground/30 mb-2" />
                    <p className="font-body text-xs text-muted-foreground">QR Code — coming soon</p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      <TicketModal open={ticketModalOpen} onClose={handleModalClose} />
    </UserLayout>
  );
};

const Detail = ({ icon: Icon, label, value, highlight }: { icon: any; label: string; value: string; highlight?: boolean }) => (
  <div>
    <div className="flex items-center gap-1 mb-1">
      <Icon className="w-3.5 h-3.5 text-muted-foreground" />
      <span className="font-body text-xs text-muted-foreground uppercase tracking-wider">{label}</span>
    </div>
    <p className={`font-body font-semibold ${highlight ? "text-accent" : "text-foreground"}`}>{value}</p>
  </div>
);

export default UserDashboard;
