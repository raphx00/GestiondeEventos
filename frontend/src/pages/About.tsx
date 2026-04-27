import Navbar from "@/components/Navbar";

const About = () => (
  <>
    <Navbar />
    <div className="min-h-screen bg-secondary pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-3xl">
        <h1 className="font-display text-4xl font-semibold text-foreground mb-6">About GastroFest USFQ</h1>
        <div className="space-y-5 font-body text-muted-foreground leading-relaxed">
          <p>
            GastroFest USFQ is the premier gastronomic event hosted by Universidad San Francisco de Quito, bringing together
            culinary arts students, renowned chefs, and food enthusiasts for an unforgettable evening of fine dining and cultural celebration.
          </p>
          <p>
            Our mission is to showcase the extraordinary talent cultivated within USFQ's culinary program while offering
            guests a world-class dining experience that celebrates Ecuador's rich gastronomic heritage fused with global culinary traditions.
          </p>
          <p>
            From meticulously crafted tasting menus to live cooking demonstrations, wine pairings, and live entertainment,
            every detail is designed to create a sensory journey that delights and inspires.
          </p>
          <h2 className="font-display text-2xl font-semibold text-foreground pt-4">Contact</h2>
          <p>
            For inquiries, please reach out to <span className="text-accent">gastrofest@usfq.edu.ec</span>
          </p>
        </div>
      </div>
    </div>
  </>
);

export default About;
