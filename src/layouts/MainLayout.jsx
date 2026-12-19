import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function MainLayout({ children, className = "bg-white" }) {
  return (
    <div className={`flex min-h-screen flex-col ${className}`}>
      <Navbar />
      <main className="min-w-0 flex-1">{children}</main>
      <Footer />
    </div>
  );
}
