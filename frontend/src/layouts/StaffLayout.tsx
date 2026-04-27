import { ReactNode } from "react";
import Navbar from "@/components/Navbar";

const StaffLayout = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen bg-secondary">
    <Navbar />
    <main>{children}</main>
  </div>
);

export default StaffLayout;
