"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, GraduationCap } from "lucide-react";

export default function WelcomeGateway() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple password check: 1989
    if (password === "1989") {
      router.push("/hub");
    } else {
      setError("Hatalı şifre. İpucu: Mezuniyet yılımız :)");
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "1.5rem",
      backgroundColor: "var(--warm-cream)",
      backgroundImage: "radial-gradient(circle at center, rgba(197, 160, 89, 0.1) 0%, transparent 100%)"
    }}>
      <div className="card" style={{ maxWidth: "450px", width: "100%", textAlign: "center", padding: "3rem 2rem", boxShadow: "0 20px 40px rgba(0,0,0,0.08)" }}>
        
        <div style={{ display: "inline-block", backgroundColor: "var(--navy-blue)", padding: "1.5rem", borderRadius: "50%", marginBottom: "1.5rem", color: "var(--gold)" }}>
          <GraduationCap size={48} />
        </div>

        <h1 style={{ fontSize: "2rem", color: "var(--navy-blue)", marginBottom: "0.5rem" }}>
          Mustafa Necati İlkokulu
        </h1>
        <h2 style={{ fontSize: "1.5rem", color: "var(--gold-dark)", marginBottom: "2rem", fontWeight: "600" }}>
          5-F Sınıfı (1989)
        </h2>
        
        <p style={{ color: "var(--text-muted)", marginBottom: "2rem", lineHeight: "1.6" }}>
          Hoş geldin! Anılar albümüne giriş yapmak ve sınıf arkadaşlarınla hasret gidermek için sınıf şifremizi girmen gerekiyor.
        </p>

        <form onSubmit={handleLogin}>
          <div className="form-group" style={{ textAlign: "left", marginBottom: "1.5rem" }}>
            <label className="form-label" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Lock size={16} /> Giriş Şifresi
            </label>
            <input 
              type="password" 
              className="form-input" 
              placeholder="Şifreyi Girin"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              style={{ textAlign: "center", letterSpacing: "2px", fontSize: "1.2rem", padding: "1rem" }}
              required
            />
            {error && <p style={{ color: "red", fontSize: "0.9rem", marginTop: "0.5rem", textAlign: "center" }}>{error}</p>}
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%", padding: "1rem", fontSize: "1.1rem" }}>
            Albüm&apos;e Giriş Yap
          </button>
        </form>

        <div style={{ marginTop: "2rem", borderTop: "1px solid var(--border-color)", paddingTop: "1.5rem" }}>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
            Bu platform sadece 5-F sınıfı mezunlarına özeldir. Lütfen bilgileri üçüncü kişilerle paylaşmayınız.
          </p>
        </div>
      </div>
    </div>
  );
}
