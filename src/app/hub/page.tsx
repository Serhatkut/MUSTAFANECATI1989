"use client";

import Link from "next/link";
import { BookOpen, Camera, Info, MessageCircle, Mail, MapPin, Users, User } from "lucide-react";
import { useEffect, useState } from "react";

export default function Home() {
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    const profileId = localStorage.getItem("myProfileId");
    if (profileId) {
      setHasProfile(true);
    }
  }, []);

  return (
    <div className="container" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "4rem 1.5rem" }}>
      
      <div className="card" style={{ maxWidth: "800px", width: "100%", textAlign: "center", position: "relative", overflow: "hidden" }}>
        
        {/* Decorative elements */}
        <div style={{ position: "absolute", top: "0", left: "0", width: "100%", height: "8px", background: "linear-gradient(90deg, var(--gold-dark), var(--gold), var(--gold-dark))" }}></div>
        <div style={{ position: "absolute", bottom: "0", left: "0", width: "100%", height: "8px", background: "linear-gradient(90deg, var(--gold-dark), var(--gold), var(--gold-dark))" }}></div>
        
        <div style={{ marginBottom: "2rem" }}>
          <h2 className="text-gold" style={{ letterSpacing: "2px", textTransform: "uppercase", fontSize: "0.9rem", marginBottom: "1rem" }}>
            Yıllar Geçse de Hatıralar Bizimle
          </h2>
          <h1 style={{ fontSize: "2.5rem", lineHeight: "1.2", marginBottom: "1.5rem" }}>
            Mustafa Necati İlkokulu<br />5-F (1989)
          </h1>
          <div style={{ width: "60px", height: "2px", backgroundColor: "var(--gold)", margin: "0 auto 1.5rem auto" }}></div>
          
          <p style={{ fontSize: "1.1rem", color: "var(--text-muted)", maxWidth: "600px", margin: "0 auto" }}>
            Bu özel albüm, 1989 yılında aynı sınıfı paylaşan arkadaşlarımızın geçmişini, bugününü ve güzel hatıralarını bir araya getirmek için hazırlanıyor.
          </p>
        </div>

        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem", marginTop: "3rem" }}>
          
          <Link href="/katilim" className="btn btn-primary" style={{ display: "flex", gap: "0.75rem", padding: "1rem", backgroundColor: hasProfile ? "var(--navy-blue)" : "var(--gold-dark)" }}>
            {hasProfile ? <User size={20} /> : <BookOpen size={20} />}
            <span>{hasProfile ? "Profilimi Güncelle" : "Formu Doldur (Profilini Yarat)"}</span>
          </Link>

          <Link href="/album" className="btn btn-outline" style={{ display: "flex", gap: "0.75rem", padding: "1rem", backgroundColor: "var(--warm-cream)", border: "2px solid var(--gold)", color: "var(--navy-blue)" }}>
            <BookOpen size={20} />
            <span>Hatıra Albümü</span>
          </Link>

          <Link href="/arsiv" className="btn btn-outline" style={{ display: "flex", gap: "0.75rem", padding: "1rem" }}>
            <Camera size={20} />
            <span>Ortak Fotoğraf Arşivi</span>
          </Link>

          <Link href="/harita" className="btn btn-outline" style={{ display: "flex", gap: "0.75rem", padding: "1rem" }}>
            <MapPin size={20} />
            <span>Mezunlar Haritası</span>
          </Link>
          
          <Link href="/hakkinda" className="btn btn-outline" style={{ display: "flex", gap: "0.75rem", padding: "1rem" }}>
            <Info size={20} />
            <span>Albüm Hakkında</span>
          </Link>
          
          <Link href="/ogretmen" className="btn btn-outline" style={{ display: "flex", gap: "0.75rem", padding: "1rem" }}>
            <MessageCircle size={20} />
            <span>Öğretmenimizden Mesaj</span>
          </Link>

          <Link href="/iletisim" className="btn btn-outline" style={{ display: "flex", gap: "0.75rem", padding: "1rem" }}>
            <Mail size={20} />
            <span>İletişim</span>
          </Link>
          
        </div>
        
        <div style={{ marginTop: "3rem", fontSize: "0.85rem", color: "var(--text-muted)", fontStyle: "italic" }}>
          "Yıllar geçti, yollar değişti; ama 5-F hatıraları hep bizimle kaldı."
        </div>
      </div>

    </div>
  );
}

