"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Upload, CheckCircle, Image as ImageIcon, X } from "lucide-react";

export default function ArsivYukle() {
  const [photos, setPhotos] = useState<{ file: File; url: string }[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [description, setDescription] = useState("");
  const [uploaderName, setUploaderName] = useState("");

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newPhotos = Array.from(e.target.files).map(file => ({
        file,
        url: URL.createObjectURL(file)
      }));
      setPhotos([...photos, ...newPhotos]);
    }
  };

  const removePhoto = (index: number) => {
    const newPhotos = [...photos];
    newPhotos.splice(index, 1);
    setPhotos(newPhotos);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (photos.length === 0) {
      alert("Lütfen en az bir fotoğraf seçin.");
      return;
    }
    // Firebase connection will go here
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="container" style={{ padding: "4rem 1.5rem", textAlign: "center" }}>
        <div className="card" style={{ maxWidth: "600px", margin: "0 auto", padding: "3rem" }}>
          <CheckCircle size={64} className="text-gold" style={{ margin: "0 auto 1.5rem auto" }} />
          <h2 style={{ fontSize: "2rem", marginBottom: "1rem", color: "var(--navy-blue)" }}>Teşekkürler!</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: "2rem", lineHeight: "1.6" }}>
            Yüklediğiniz fotoğraflar ortak arşive başarıyla gönderildi. Sınıfımızın görsel hafızasına yaptığınız katkı için teşekkür ederiz.
          </p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
            <Link href="/arsiv" className="btn btn-outline">
              Arşive Git
            </Link>
            <Link href="/hub" className="btn btn-primary">
              Ana Sayfaya Dön
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "4rem 1.5rem" }}>
      <div style={{ marginBottom: "2rem" }}>
        <Link href="/arsiv" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--navy-blue)", fontWeight: "500" }}>
          <ArrowLeft size={18} />
          Arşive Geri Dön
        </Link>
      </div>

      <div className="card" style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
        <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "1rem" }}>
            <div style={{ width: "60px", height: "60px", backgroundColor: "rgba(197, 160, 89, 0.1)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--gold)" }}>
              <Upload size={30} />
            </div>
          </div>
          <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>Ortak Arşive Fotoğraf Ekle</h1>
          <p style={{ color: "var(--text-muted)" }}>Sınıf gezileri, okul bahçesindeki anılar veya toplu fotoğrafları buradan ortak arşive ekleyebilirsiniz.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Adınız Soyadınız *</label>
            <input 
              type="text" 
              className="form-input" 
              required 
              placeholder="Örn: Ahmet Yılmaz"
              value={uploaderName}
              onChange={(e) => setUploaderName(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: "2rem" }}>
            <label className="form-label">Fotoğraflar Hakkında Kısa Bir Not (İsteğe Bağlı)</label>
            <textarea 
              className="form-input" 
              placeholder="Bu fotoğraflar hangi günden veya etkinlikten kalma?..." 
              style={{ minHeight: "100px" }}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
          </div>

          <div className="form-group" style={{ marginBottom: "2rem" }}>
            <label className="form-label">Fotoğraflar *</label>
            
            <label style={{ display: "block", border: "2px dashed #D1D5DB", borderRadius: "8px", padding: "2.5rem", textAlign: "center", backgroundColor: "#FAFAFA", cursor: "pointer", transition: "all 0.2s", marginBottom: "1.5rem" }}>
              <input type="file" accept="image/*" multiple style={{ display: "none" }} onChange={handlePhotoUpload} />
              <ImageIcon size={36} style={{ margin: "0 auto 1rem auto", color: "var(--navy-blue)" }} />
              <h3 style={{ fontSize: "1.1rem", marginBottom: "0.5rem" }}>Tıkla ve Fotoğraf(lar) Seç</h3>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", margin: 0 }}>Birden fazla fotoğraf seçebilirsiniz.</p>
            </label>

            {photos.length > 0 && (
              <div>
                <h4 style={{ fontSize: "0.9rem", color: "var(--navy-blue)", marginBottom: "1rem" }}>Seçilen Fotoğraflar ({photos.length})</h4>
                <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                  {photos.map((photo, idx) => (
                    <div key={idx} style={{ position: "relative", width: "120px", height: "120px", borderRadius: "8px", overflow: "hidden", border: "2px solid var(--border-color)" }}>
                      <img src={photo.url} alt={`Yüklenen ${idx + 1}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      <button 
                        type="button" 
                        onClick={() => removePhoto(idx)} 
                        style={{ position: "absolute", top: "0.25rem", right: "0.25rem", backgroundColor: "rgba(0,0,0,0.6)", color: "#fff", border: "none", borderRadius: "50%", padding: "0.25rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "3rem", paddingTop: "1.5rem", borderTop: "1px solid #E5E7EB" }}>
            <button type="submit" className="btn btn-gold" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Upload size={18} />
              Fotoğrafları Arşive Gönder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
