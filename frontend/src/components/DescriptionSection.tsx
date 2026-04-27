import { motion } from "framer-motion";
import { CalendarDays, MapPin } from "lucide-react";

const DescriptionSection = () => (
  <section className="py-24 bg-background">
    <div className="container mx-auto px-4 max-w-3xl text-center">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
      >
        <h2 className="font-display text-3xl md:text-4xl font-semibold text-foreground mb-6">
          A Celebration of <span className="text-accent">Flavor</span>
        </h2>
        <p className="font-body text-muted-foreground leading-relaxed mb-10">
          Join us for an extraordinary evening where the finest culinary talents from USFQ come together
          to create an unforgettable dining experience. From artisanal appetizers to exquisite desserts,
          every dish tells a story of passion and creativity.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-8 text-sm font-body text-muted-foreground">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-accent" />
            <span>April 15, 2026 — 6:00 PM</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-accent" />
            <span>USFQ Main Campus, Quito</span>
          </div>
        </div>
      </motion.div>
    </div>
  </section>
);

export default DescriptionSection;
