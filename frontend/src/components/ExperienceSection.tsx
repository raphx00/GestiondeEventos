import { motion } from "framer-motion";
import { ChefHat, Wine, Music } from "lucide-react";

const experiences = [
  {
    icon: ChefHat,
    title: "World-Class Chefs",
    description: "Renowned chefs and talented USFQ students showcase their culinary mastery with innovative dishes.",
  },
  {
    icon: Wine,
    title: "Curated Tastings",
    description: "Explore a selection of fine wines, craft cocktails, and artisanal beverages paired to perfection.",
  },
  {
    icon: Music,
    title: "Live Entertainment",
    description: "Enjoy live music and cultural performances that complement the gastronomic atmosphere.",
  },
];

const ExperienceSection = () => (
  <section className="py-24 bg-secondary">
    <div className="container mx-auto px-4">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="font-display text-3xl md:text-4xl font-semibold text-center text-foreground mb-16"
      >
        The Experience
      </motion.h2>
      <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {experiences.map((exp, i) => (
          <motion.div
            key={exp.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15, duration: 0.6 }}
            className="bg-card rounded-lg p-8 text-center shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="w-14 h-14 mx-auto mb-6 rounded-full bg-accent/10 flex items-center justify-center">
              <exp.icon className="w-7 h-7 text-accent" />
            </div>
            <h3 className="font-display text-xl font-semibold text-foreground mb-3">{exp.title}</h3>
            <p className="font-body text-sm text-muted-foreground leading-relaxed">{exp.description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default ExperienceSection;
