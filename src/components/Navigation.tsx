"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, MapPin, Camera, Home, Users } from "lucide-react";

export default function Navigation() {
  const pathname = usePathname();

  // Şifre ekranında, admin panelinde veya form doldururken menüyü gizle
  if (pathname === "/" || pathname.startsWith("/admin") || pathname === "/katilim") {
    return null;
  }

  const navItems = [
    { name: "Ana Ekran", path: "/hub", icon: <Home size={22} /> },
    { name: "Sınıf", path: "/sinif", icon: <Users size={22} /> },
    { name: "Albüm", path: "/album", icon: <BookOpen size={22} /> },
    { name: "Arşiv", path: "/arsiv", icon: <Camera size={22} /> },
    { name: "Harita", path: "/harita", icon: <MapPin size={22} /> },
  ];

  return (
    <>
      {/* Spacer for mobile so content doesn't get hidden behind bottom nav */}
      <div style={{ height: "80px", display: "block" }} className="mobile-only-spacer"></div>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav" style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "var(--warm-cream)",
        borderTop: "1px solid var(--gold)",
        display: "flex",
        justifyContent: "space-around",
        padding: "0.75rem 0",
        paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
        zIndex: 1000,
        boxShadow: "0 -4px 10px rgba(0,0,0,0.05)"
      }}>
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link 
              key={item.path} 
              href={item.path}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "0.25rem",
                color: isActive ? "var(--navy-blue)" : "var(--text-muted)",
                textDecoration: "none",
                fontWeight: isActive ? "600" : "400",
                fontSize: "0.75rem",
                transition: "all 0.2s"
              }}
            >
              <div style={{ 
                color: isActive ? "var(--gold)" : "var(--text-muted)",
                transform: isActive ? "scale(1.1)" : "scale(1)"
              }}>
                {item.icon}
              </div>
              <span>{item.name}</span>
            </Link>
          )
        })}
      </nav>

      {/* Desktop Top/Sidebar Navigation could be added here, currently styled in layout or CSS */}
      <style jsx global>{`
        @media (min-width: 768px) {
          .mobile-bottom-nav {
            display: none !important;
          }
          .mobile-only-spacer {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}
