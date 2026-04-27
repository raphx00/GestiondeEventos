import { motion } from "framer-motion";

interface CtaSectionProps {
  onBuyTicket: () => void;
}

const CtaSection = ({ onBuyTicket }: CtaSectionProps) => (
  <section className="py-24 bg-primary text-primary-foreground text-center">
    <div className="container mx-auto px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="font-display text-3xl md:text-4xl font-semibold mb-4">Don't Miss Out</h2>
        <p className="font-body text-primary-foreground/75 mb-10 max-w-lg mx-auto">
          Secure your spot at the most anticipated gastronomic event of the year.
        </p>
        <button
          onClick={onBuyTicket}
          className="px-10 py-4 bg-accent text-accent-foreground font-body font-bold text-sm tracking-wider uppercase rounded-sm hover:brightness-110 transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-0.5"
        >
          Buy Ticket
        </button>
      </motion.div>
    </div>
  </section>
);

export default CtaSection;
