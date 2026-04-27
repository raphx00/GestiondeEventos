import { useState, useEffect } from "react";
import { X, Plus, Minus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getTickets, buyTicket } from "@/services/api";
import { toast } from "sonner";

interface Ticket {
  id: number;
  name: string;
  price: number;
  description: string;
  available: number;
}

interface TicketModalProps {
  open: boolean;
  onClose: () => void;
}

const TicketModal = ({ open, onClose }: TicketModalProps) => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      getTickets().then((t) => {
        setTickets(t);
        setQuantities(Object.fromEntries(t.map((tk: Ticket) => [tk.id, 0])));
      });
    }
  }, [open]);

  const updateQty = (id: number, delta: number) => {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  const hasSelection = Object.values(quantities).some((q) => q > 0);

  const handleProceed = async () => {
    setLoading(true);
    try {
      for (const t of tickets) {
        if (quantities[t.id] > 0) {
          await buyTicket(t.id, quantities[t.id]);
        }
      }
      toast.success("Order placed! Redirecting to payment...");
      onClose();
    } catch (err: any) {
      const message = err?.response?.data?.detail || "Something went wrong.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3 }}
            className="bg-card rounded-lg shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="font-display text-2xl font-semibold text-foreground">Select Tickets</h2>
              <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tickets */}
            <div className="p-6 space-y-4">
              {tickets.map((ticket) => (
                <div key={ticket.id} className="border border-border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-foreground">{ticket.name}</h3>
                      <p className="text-sm text-muted-foreground font-body">{ticket.description}</p>
                    </div>
                    <span className="font-display text-xl font-bold text-accent">${ticket.price}</span>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-muted-foreground font-body">{ticket.available} left</span>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => updateQty(ticket.id, -1)}
                        className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-secondary transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-body font-bold text-foreground">
                        {quantities[ticket.id] || 0}
                      </span>
                      <button
                        onClick={() => updateQty(ticket.id, 1)}
                        className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-secondary transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-border">
              <button
                onClick={handleProceed}
                disabled={!hasSelection || loading}
                className="w-full py-3 bg-accent text-accent-foreground font-body font-bold text-sm tracking-wider uppercase rounded-sm hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Processing..." : "Proceed to payment"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TicketModal;
