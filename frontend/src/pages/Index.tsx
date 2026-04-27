import { useState } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import DescriptionSection from "@/components/DescriptionSection";
import ExperienceSection from "@/components/ExperienceSection";
import CtaSection from "@/components/CtaSection";
import TicketModal from "@/components/TicketModal";

const Index = () => {
  const [ticketModalOpen, setTicketModalOpen] = useState(false);

  return (
    <>
      <Navbar />
      <HeroSection onBuyTicket={() => setTicketModalOpen(true)} />
      <DescriptionSection />
      <ExperienceSection />
      <CtaSection onBuyTicket={() => setTicketModalOpen(true)} />
      <footer className="py-8 bg-foreground text-primary-foreground text-center font-body text-sm">
        © 2026 GastroFest USFQ. All rights reserved.
      </footer>
      <TicketModal open={ticketModalOpen} onClose={() => setTicketModalOpen(false)} />
    </>
  );
};

export default Index;
