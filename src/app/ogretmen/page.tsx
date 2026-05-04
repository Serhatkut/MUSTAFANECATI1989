import Link from "next/link";
import { ArrowLeft, MessageCircle, Heart, PenTool } from "lucide-react";

export default function Ogretmen() {
  return (
    <div className="container" style={{ padding: "4rem 1.5rem" }}>
      <div style={{ marginBottom: "2rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Link href="/hub" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--navy-blue)", fontWeight: "500" }}>
          <ArrowLeft size={18} />
          Ana Sayfaya Dön
        </Link>
        <Link href="/ogretmen/katilim" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem", color: "var(--text-muted)" }}>
          <PenTool size={14} />
          Mesajı Düzenle (Öğretmen Girişi)
        </Link>
      </div>

      <div className="card" style={{ maxWidth: "800px", margin: "0 auto", padding: "4rem 3rem", position: "relative", overflow: "hidden" }}>
        
        {/* Background texture and decoration */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, opacity: 0.05, backgroundImage: "url('/patterns/cream-paper.png')", pointerEvents: "none" }}></div>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "8px", background: "linear-gradient(90deg, var(--gold-dark), var(--gold), var(--gold-dark))" }}></div>

        <div style={{ display: "flex", justifyContent: "center", marginBottom: "2rem", position: "relative", zIndex: 1 }}>
          <div style={{ width: "80px", height: "80px", borderRadius: "50%", border: "3px solid var(--gold)", padding: "4px", backgroundColor: "#fff" }}>
             <img src="https://images.unsplash.com/photo-1544717305-2782549b5136?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80" alt="Öğretmenimiz" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
          </div>
        </div>

        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem", textAlign: "center", color: "var(--navy-blue)", fontFamily: "Georgia, serif" }}>Sevgili 5-F Ailem...</h1>
        <p style={{ textAlign: "center", color: "var(--gold-dark)", fontWeight: "600", marginBottom: "3rem", fontSize: "1.1rem", letterSpacing: "1px" }}>ÖĞRETMENİMİZDEN MEKTUP VAR</p>
        
        <div style={{ position: "relative", zIndex: 1, color: "var(--navy-blue)", fontSize: "1.2rem", lineHeight: "2", fontFamily: "Georgia, serif", textAlign: "justify" }}>
          
          <p style={{ marginBottom: "1.5rem" }}>
            Sevgili Çocuklarım,
          </p>
          <p style={{ marginBottom: "1.5rem" }}>
            Yıllar ne çabuk geçmiş... Hepiniz küçücük elleriyle önlüklerinin yakasını düzelten, gözlerinin içi gülen o çocuklardınız. Mustafa Necati İlkokulu&apos;nun koridorlarında yankılanan sesleriniz hâlâ kulaklarımda.
          </p>
          <p style={{ marginBottom: "1.5rem" }}>
            Şimdi görüyorum ki o minik çocuklar büyümüş, kocaman insanlar olmuşlar. Kimi doktor, kimi mühendis, kimi öğretmen, kimi de kendi yuvasını kurmuş harika anneler, babalar olmuş. Ama inanın bana, benim gözümde o tahtaya kalktığında yanakları kızaran, teneffüs zili çalınca bahçeye koşan çocuklardan hiç farkınız yok.
          </p>
          <p style={{ marginBottom: "1.5rem" }}>
            Bu albüm projesi beni öylesine duygulandırdı ki... Hepinizin bir araya geldiğini, o güzel yılları yâd ettiğinizi görmek bir öğretmenin hayatta alabileceği en büyük ödüldür. Her birinizin hayatında ufacık da olsa bir iz bırakabildiysem ne mutlu bana.
          </p>
          <p style={{ marginBottom: "2rem" }}>
            Hepinizi tek tek gözlerinizden öpüyorum. Sağlıkla, başarıyla, o güzel gülüşleriniz hiç solmadan geçecek bir ömür diliyorum. Sizi çok seviyorum 5-F!
          </p>
          
          <div style={{ textAlign: "right", marginTop: "3rem", paddingRight: "2rem" }}>
            <p style={{ fontStyle: "italic", marginBottom: "0.5rem" }}>Sevgi ve Hasretle,</p>
            <h3 style={{ fontSize: "1.5rem", color: "var(--gold-dark)", fontFamily: "Georgia, serif" }}>Yurdanur Yazıcı</h3>
            <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>Mustafa Necati İlkokulu, 1989</p>
          </div>
          
        </div>

        <div style={{ display: "flex", justifyContent: "center", marginTop: "3rem", color: "var(--gold)", opacity: 0.5 }}>
          <Heart size={24} />
        </div>
        
      </div>
    </div>
  );
}
