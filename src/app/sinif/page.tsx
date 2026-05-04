"use client";

import Link from "next/link";
import { ArrowLeft, Search, User, MapPin } from "lucide-react";
import { useState, useEffect } from "react";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function SinifListesi() {
  const [classmates, setClassmates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    async function fetchClassmates() {
      try {
        const q = query(collection(db, "alumni"), orderBy("fullName", "asc"));
        const snapshot = await getDocs(q);
        const fetched: any[] = [];
        snapshot.forEach((doc) => {
          fetched.push({ id: doc.id, ...doc.data() });
        });
        setClassmates(fetched);
      } catch (error) {
        console.error("Sınıf listesi yüklenirken hata:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchClassmates();
  }, []);

  const filteredClassmates = classmates.filter(person => 
    (person.fullName || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
    (person.nickname && person.nickname.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="container" style={{ padding: "4rem 1.5rem", paddingBottom: "100px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "3rem" }}>
        <Link href="/hub" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--navy-blue)", fontWeight: "500" }}>
          <ArrowLeft size={18} />
          Ana Ekrana Dön
        </Link>
      </div>

      <div style={{ textAlign: "center", marginBottom: "3rem" }}>
        <div style={{ display: "inline-block", backgroundColor: "var(--warm-cream)", padding: "1.5rem", borderRadius: "50%", marginBottom: "1.5rem", border: "2px solid var(--gold)" }}>
          <User size={40} className="text-navy" />
        </div>
        <h1 style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>Arkadaşlarım (Sınıf Listesi)</h1>
        <p style={{ fontSize: "1.1rem", color: "var(--text-muted)", maxWidth: "600px", margin: "0 auto" }}>
          Şimdiye kadar albüme katılan 5-F sınıfı arkadaşlarımız burada. İsimlerine tıklayarak albümdeki detaylı sayfalarına gidebilirsin.
        </p>
      </div>

      {/* Arama Kutusu */}
      <div style={{ maxWidth: "500px", margin: "0 auto 3rem auto", position: "relative" }}>
        <Search size={20} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
        <input 
          type="text" 
          placeholder="Arkadaşlarını isme veya lakaba göre ara..." 
          className="form-input"
          style={{ paddingLeft: "3rem", borderRadius: "50px" }}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "3rem" }}>Yükleniyor...</div>
      ) : (
        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "2rem" }}>
          {filteredClassmates.map(person => (
            <div key={person.id} className="card" style={{ padding: "0", overflow: "hidden", display: "flex", flexDirection: "column" }}>
              
              <div style={{ display: "flex", padding: "1.5rem", borderBottom: "1px solid var(--border-color)", backgroundColor: "#FAFAFA", alignItems: "center", gap: "1rem" }}>
                <div style={{ width: "70px", height: "70px", borderRadius: "50%", border: "2px solid var(--gold)", overflow: "hidden", backgroundColor: "var(--sepia)" }}>
                   {person.currentPhotoUrl ? (
                     <img src={person.currentPhotoUrl} alt={person.fullName} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                   ) : (
                     <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "1.5rem" }}>
                       {person.fullName?.charAt(0)}
                     </div>
                   )}
                </div>
                <div>
                  <h3 style={{ fontSize: "1.2rem", margin: "0 0 0.2rem 0", color: "var(--navy-blue)" }}>{person.fullName}</h3>
                  <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--gold-dark)", fontWeight: "600" }}>{person.nickname ? `"${person.nickname}"` : ""}</p>
                  <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "0.25rem", marginTop: "0.25rem" }}>
                    <MapPin size={12} /> {person.location}
                  </p>
                </div>
              </div>

              <div style={{ padding: "1.5rem", flex: 1 }}>
                <p style={{ fontStyle: "italic", color: "var(--text-muted)", fontSize: "0.95rem", lineHeight: "1.6", margin: 0 }}>
                  &quot;{person.schoolMemory}&quot;
                </p>
              </div>

              <div style={{ padding: "1rem 1.5rem", borderTop: "1px dashed var(--border-color)", textAlign: "center", backgroundColor: "rgba(197, 160, 89, 0.05)" }}>
                <Link href={`/album?index=${classmates.indexOf(person)}`} style={{ color: "var(--navy-blue)", fontSize: "0.9rem", fontWeight: "500", textDecoration: "none" }}>
                  Albüm Sayfasını Gör &rarr;
                </Link>
              </div>
            </div>
          ))}
          
          {filteredClassmates.length === 0 && (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
              Aramana uygun bir arkadaş bulunamadı.
            </div>
          )}
        </div>
      )}

    </div>
  );
}

