"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, deleteDoc, doc, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import Link from "next/link";
import { ArrowLeft, Trash2, ShieldAlert, Users, Pencil } from "lucide-react";

export default function AdminPanel() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [alumni, setAlumni] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "1989admin") {
      setIsAuthenticated(true);
      fetchAlumni();
    } else {
      alert("Hatalı şifre!");
    }
  };

  const fetchAlumni = async () => {
    setIsLoading(true);
    try {
      const q = query(collection(db, "alumni"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const fetched: any[] = [];
      querySnapshot.forEach((doc) => {
        fetched.push({ id: doc.id, ...doc.data() });
      });
      setAlumni(fetched);
    } catch (error) {
      console.error("Veriler çekilirken hata:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Bu kaydı kalıcı olarak silmek istediğinize emin misiniz?")) {
      try {
        await deleteDoc(doc(db, "alumni", id));
        setAlumni(alumni.filter(a => a.id !== id));
      } catch (error) {
        console.error("Kayıt silinirken hata:", error);
        alert("Silme işlemi başarısız.");
      }
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ padding: "4rem 1.5rem", maxWidth: "500px", marginTop: "10vh" }}>
        <div className="card" style={{ padding: "3rem", textAlign: "center" }}>
          <ShieldAlert size={48} className="text-gold" style={{ margin: "0 auto 1.5rem auto" }} />
          <h1 style={{ fontSize: "1.8rem", marginBottom: "1.5rem", color: "var(--navy-blue)" }}>Yönetici Girişi</h1>
          <form onSubmit={handleLogin}>
            <input 
              type="password" 
              className="form-input" 
              placeholder="Yönetici Şifresi" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ marginBottom: "1rem", textAlign: "center" }}
            />
            <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>Giriş Yap</button>
          </form>
          <div style={{ marginTop: "2rem" }}>
            <Link href="/hub" style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Ana Sayfaya Dön</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "4rem 1.5rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "3rem" }}>
        <Link href="/hub" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--navy-blue)", fontWeight: "500" }}>
          <ArrowLeft size={18} />
          Ana Sayfaya Dön
        </Link>
        <div style={{ fontWeight: "600", color: "var(--gold-dark)" }}>
          Yönetici Paneli
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "2rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <Users size={28} className="text-gold" />
          Mezun Kayıtları ({alumni.length})
        </h1>
        <button onClick={fetchAlumni} className="btn btn-outline" disabled={isLoading}>
          {isLoading ? "Yenileniyor..." : "Listeyi Yenile"}
        </button>
      </div>

      <div className="card" style={{ padding: "0", overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "#FAFAFA", borderBottom: "2px solid var(--border-color)" }}>
                <th style={{ padding: "1rem 1.5rem", color: "var(--navy-blue)", fontWeight: "600" }}>Foto</th>
                <th style={{ padding: "1rem 1.5rem", color: "var(--navy-blue)", fontWeight: "600" }}>Ad Soyad</th>
                <th style={{ padding: "1rem 1.5rem", color: "var(--navy-blue)", fontWeight: "600" }}>E-posta</th>
                <th style={{ padding: "1rem 1.5rem", color: "var(--navy-blue)", fontWeight: "600" }}>Şehir</th>
                <th style={{ padding: "1rem 1.5rem", color: "var(--navy-blue)", fontWeight: "600" }}>Durum</th>
                <th style={{ padding: "1rem 1.5rem", color: "var(--navy-blue)", fontWeight: "600", textAlign: "right" }}>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {alumni.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>
                    Henüz kayıt bulunmuyor.
                  </td>
                </tr>
              ) : (
                alumni.map((person) => (
                  <tr key={person.id} style={{ borderBottom: "1px solid var(--border-color)" }}>
                    <td style={{ padding: "1rem 1.5rem" }}>
                      <div style={{ width: "40px", height: "40px", borderRadius: "50%", backgroundColor: "#EAE2D0", overflow: "hidden" }}>
                        {person.currentPhotoUrl ? (
                          <img src={person.currentPhotoUrl} alt="Foto" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          <span style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--sepia-light)" }}>
                            {person.fullName?.charAt(0) || "-"}
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: "1rem 1.5rem", fontWeight: "500" }}>{person.fullName || "İsimsiz"}</td>
                    <td style={{ padding: "1rem 1.5rem", color: "var(--text-muted)" }}>{person.email || "-"}</td>
                    <td style={{ padding: "1rem 1.5rem" }}>{person.location || "-"}</td>
                    <td style={{ padding: "1rem 1.5rem" }}>
                      <span style={{ 
                        padding: "0.25rem 0.5rem", 
                        borderRadius: "4px", 
                        fontSize: "0.75rem",
                        fontWeight: "600",
                        backgroundColor: person.status === "draft" ? "#FFFBE6" : "#F6FFED",
                        color: person.status === "draft" ? "#D48806" : "#52C41A",
                        border: `1px solid ${person.status === "draft" ? "#FFE58F" : "#B7EB8F"}`
                      }}>
                        {person.status === "draft" ? "Taslak" : "Yayında"}
                      </span>
                    </td>
                    <td style={{ padding: "1rem 1.5rem", textAlign: "right" }}>
                      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                        <Link 
                          href={`/katilim?edit=${person.id}`}
                          style={{ color: "var(--navy-blue)", padding: "0.5rem", borderRadius: "4px", display: "inline-flex", alignItems: "center" }}
                          title="Düzenle"
                        >
                          <Pencil size={18} />
                        </Link>
                        <button 
                          onClick={() => handleDelete(person.id)}
                          style={{ background: "none", border: "none", color: "red", cursor: "pointer", padding: "0.5rem", borderRadius: "4px", display: "inline-flex", alignItems: "center" }}
                          title="Sil"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
