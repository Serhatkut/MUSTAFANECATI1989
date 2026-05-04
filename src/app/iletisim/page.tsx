import Link from "next/link";
import { ArrowLeft, Mail, Info } from "lucide-react";

export default function Iletisim() {
  return (
    <div className="container" style={{ padding: "4rem 1.5rem" }}>
      <div style={{ marginBottom: "2rem" }}>
        <Link href="/hub" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--navy-blue)", fontWeight: "500" }}>
          <ArrowLeft size={18} />
          Ana Sayfaya Dön
        </Link>
      </div>

      <div className="card" style={{ maxWidth: "600px", margin: "0 auto", padding: "3rem", textAlign: "center" }}>
        
        <div style={{ display: "inline-block", backgroundColor: "var(--warm-cream)", padding: "1.5rem", borderRadius: "50%", marginBottom: "2rem", border: "2px solid var(--gold)" }}>
          <Mail size={48} className="text-navy" />
        </div>

        <h1 style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>İletişim</h1>
        
        <p style={{ fontSize: "1.1rem", color: "var(--text-muted)", marginBottom: "3rem" }}>
          Albüm projesiyle ilgili sorularınız, destek talepleriniz veya önerileriniz için proje yöneticisiyle iletişime geçebilirsiniz.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", alignItems: "center", marginBottom: "3rem" }}>
          <a href="mailto:iletisim@mustafanecati1989.com" className="btn btn-outline" style={{ display: "flex", alignItems: "center", gap: "0.75rem", width: "100%", maxWidth: "300px" }}>
            <Mail size={20} />
            E-posta Gönder
          </a>
        </div>

        <div style={{ backgroundColor: "#FAFAFA", padding: "1.5rem", borderRadius: "8px", border: "1px solid var(--border-color)", textAlign: "left" }}>
          <h3 style={{ fontSize: "1.1rem", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
            <Info size={18} className="text-gold" />
            Teknik Destek
          </h3>
          <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", margin: 0 }}>
            Eğer form doldururken veya fotoğraf yüklerken teknik bir sorun yaşarsanız, lütfen cihazınızı ve tarayıcınızı belirterek bize ulaşın.
          </p>
        </div>
        
      </div>
    </div>
  );
}
