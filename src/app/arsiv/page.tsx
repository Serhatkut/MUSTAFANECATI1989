"use client";

import Link from "next/link";
import { ArrowLeft, Upload, Image as ImageIcon, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function Arsiv() {
  const [photos, setPhotos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState<any>(null);

  useEffect(() => {
    async function fetchArchive() {
      try {
        const q = query(collection(db, "archive"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const fetched: any[] = [];
        snapshot.forEach((doc) => {
          fetched.push({ id: doc.id, ...doc.data() });
        });
        setPhotos(fetched);
      } catch (error) {
        console.error("Arşiv yüklenirken hata:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchArchive();
  }, []);

  const filteredPhotos = photos.filter(photo => 
    (photo.caption || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (photo.description || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container" style={{ padding: "4rem 1.5rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "3rem" }}>
        <Link href="/hub" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--navy-blue)", fontWeight: "500" }}>
          <ArrowLeft size={18} />
          Ana Sayfaya Dön
        </Link>
        
        <Link href="/arsiv/yukle" className="btn btn-gold" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Upload size={18} />
          Fotoğraf Ekle
        </Link>
      </div>

      <div style={{ textAlign: "center", marginBottom: "3rem" }}>
        <h1 style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>Ortak Fotoğraf Arşivi</h1>
        <p style={{ fontSize: "1.1rem", color: "var(--text-muted)", maxWidth: "600px", margin: "0 auto" }}>
          Yıllar öncesinden kalan ortak anılarımızı burada topluyoruz. Sınıf fotoğrafları, geziler, törenler...
        </p>
      </div>

      <div style={{ display: "flex", justifyContent: "center", marginBottom: "3rem" }}>
        <div style={{ position: "relative", maxWidth: "400px", width: "100%" }}>
          <Search size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
          <input 
            type="text" 
            className="form-input" 
            style={{ paddingLeft: "2.5rem", borderRadius: "50px" }} 
            placeholder="Fotoğraflarda ara..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "3rem" }}>Yükleniyor...</div>
      ) : (
        <div className="grid grid-cols-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "2rem" }}>
          {filteredPhotos.length > 0 ? (
            filteredPhotos.map((photo) => (
              <div 
                key={photo.id} 
                className="card" 
                style={{ padding: "1rem", cursor: "pointer", transition: "transform 0.2s" }}
                onClick={() => setSelectedPhoto(photo)}
                onMouseOver={(e) => e.currentTarget.style.transform = "translateY(-5px)"}
                onMouseOut={(e) => e.currentTarget.style.transform = "translateY(0)"}
              >
                <div style={{ width: "100%", height: "200px", backgroundColor: "#EAE2D0", borderRadius: "4px", marginBottom: "1rem", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                  <img src={photo.url} alt={photo.caption} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
                <h3 style={{ fontSize: "1.1rem", marginBottom: "0.25rem" }}>{photo.caption || "İsimsiz Fotoğraf"}</h3>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                  <span style={{ fontSize: "0.85rem", color: "var(--gold-dark)", fontWeight: "600" }}>
                    {photo.createdAt ? new Date(photo.createdAt.seconds * 1000).getFullYear() : "1989"}
                  </span>
                </div>
                <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>{photo.description}</p>
              </div>
            ))
          ) : (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
              Henüz fotoğraf bulunamadı.
            </div>
          )}
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedPhoto && (
        <div 
          style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: "rgba(0,0,0,0.9)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}
          onClick={() => setSelectedPhoto(null)}
        >
          <button 
            style={{ position: "absolute", top: "1.5rem", right: "1.5rem", background: "none", border: "none", color: "white", cursor: "pointer" }}
            onClick={() => setSelectedPhoto(null)}
          >
            <X size={32} />
          </button>
          <div style={{ maxWidth: "1000px", width: "100%", textAlign: "center" }} onClick={e => e.stopPropagation()}>
            <img src={selectedPhoto.url} alt={selectedPhoto.caption} style={{ maxWidth: "100%", maxHeight: "80vh", borderRadius: "8px", boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }} />
            <div style={{ marginTop: "1.5rem", color: "white" }}>
              <h2 style={{ fontSize: "1.8rem", marginBottom: "0.5rem" }}>{selectedPhoto.caption}</h2>
              <p style={{ fontSize: "1.1rem", opacity: 0.8 }}>{selectedPhoto.description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
