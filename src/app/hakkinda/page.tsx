import Link from "next/link";
import { ArrowLeft, BookOpen, Shield, Sparkles, Image as ImageIcon } from "lucide-react";

export default function Hakkinda() {
  return (
    <div className="container" style={{ padding: "4rem 1.5rem" }}>
      <div style={{ marginBottom: "2rem" }}>
        <Link href="/hub" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--navy-blue)", fontWeight: "500" }}>
          <ArrowLeft size={18} />
          Ana Sayfaya Dön
        </Link>
      </div>

      <div className="card" style={{ maxWidth: "800px", margin: "0 auto", padding: "3rem" }}>
        <h1 style={{ fontSize: "2.5rem", textAlign: "center", marginBottom: "2rem" }}>Albüm Hakkında</h1>
        
        <div style={{ marginBottom: "3rem" }}>
          <p style={{ fontSize: "1.1rem", marginBottom: "1.5rem" }}>
            Yıllar sonra tekrar bir araya geldiğimiz bu özel projede, Mustafa Necati İlkokulu 1989 mezunları 5-F sınıfı olarak hatıralarımızı ölümsüzleştirmek istiyoruz.
          </p>
          <p style={{ fontSize: "1.1rem" }}>
            Bu platform, herkesin kolayca katılabileceği, anılarını, fotoğraflarını ve bugünkü hayatlarını paylaşabileceği güvenli bir dijital zaman kapsülü olarak tasarlandı.
          </p>
        </div>

        <div className="grid grid-cols-2" style={{ gap: "2rem", marginBottom: "3rem" }}>
          <div style={{ backgroundColor: "#FAFAFA", padding: "1.5rem", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
            <BookOpen size={28} className="text-gold" style={{ marginBottom: "1rem" }} />
            <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>Amacımız</h3>
            <p style={{ fontSize: "0.95rem", color: "var(--text-muted)" }}>
              Sadece bir iletişim rehberi değil, duygusal, nostaljik ve herkesin kendine ait bir sayfasının olduğu premium bir anılar kitabı oluşturmak.
            </p>
          </div>

          <div style={{ backgroundColor: "#FAFAFA", padding: "1.5rem", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
            <Shield size={28} className="text-gold" style={{ marginBottom: "1rem" }} />
            <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>Gizlilik & Güvenlik</h3>
            <p style={{ fontSize: "0.95rem", color: "var(--text-muted)" }}>
              Burada paylaşılan hiçbir bilgi halka açık olmayacaktır. Sadece katılımcıların görebileceği, şifreli ve güvenli bir ortamda saklanır.
            </p>
          </div>

          <div style={{ backgroundColor: "#FAFAFA", padding: "1.5rem", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
            <Sparkles size={28} className="text-gold" style={{ marginBottom: "1rem" }} />
            <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>Orijinal Anılar</h3>
            <p style={{ fontSize: "0.95rem", color: "var(--text-muted)" }}>
              Yazdığınız anılar hiçbir şekilde yapay zeka veya editör tarafından değiştirilmez. İmla hataları dahi o anki samimiyetinizin bir parçası olarak orijinal haliyle korunur.
            </p>
          </div>

          <div style={{ backgroundColor: "#FAFAFA", padding: "1.5rem", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
            <ImageIcon size={28} className="text-gold" style={{ marginBottom: "1rem" }} />
            <h3 style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>Ortak Arşiv</h3>
            <p style={{ fontSize: "0.95rem", color: "var(--text-muted)" }}>
              Sınıf fotoğrafları, geziler, törenler... Elinizdeki ortak hatıraları arşiv bölümüne yükleyerek albümü zenginleştirebilirsiniz.
            </p>
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: "4rem" }}>
          <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>Sen de Hatıralara Katıl</h2>
          <Link href="/katilim" className="btn btn-primary" style={{ padding: "0.75rem 2rem", fontSize: "1.1rem" }}>
            Formu Doldur
          </Link>
        </div>
      </div>
    </div>
  );
}
