"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Send, Image as ImageIcon, MessageCircle } from "lucide-react";

export default function OgretmenFormu() {
  const [formData, setFormData] = useState({
    name: "Aysel Öğretmen", // default or can be typed
    message: "",
    photo: null as null | { file: File; url: string },
    specificNotes: [] as { studentName: string; note: string }[],
  });

  const [selectedStudent, setSelectedStudent] = useState("");
  const [studentNote, setStudentNote] = useState("");

  const studentList = ["Ahmet Yılmaz", "Ayşe Kaya", "Mehmet Demir", "Elif Şahin"];

  const [submitted, setSubmitted] = useState(false);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      setFormData({ ...formData, photo: { file, url } });
    }
  };

  const removePhoto = () => {
    setFormData({ ...formData, photo: null });
  };

  const addSpecificNote = () => {
    if (selectedStudent && studentNote) {
      setFormData(prev => ({
        ...prev,
        specificNotes: [...prev.specificNotes, { studentName: selectedStudent, note: studentNote }]
      }));
      setSelectedStudent("");
      setStudentNote("");
    }
  };

  const removeSpecificNote = (index: number) => {
    const newNotes = [...formData.specificNotes];
    newNotes.splice(index, 1);
    setFormData({ ...formData, specificNotes: newNotes });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Connect to Firebase
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="container" style={{ padding: "4rem 1.5rem", textAlign: "center" }}>
        <div className="card" style={{ maxWidth: "600px", margin: "0 auto", padding: "3rem" }}>
          <MessageCircle size={48} className="text-gold" style={{ margin: "0 auto 1.5rem auto" }} />
          <h2 style={{ fontSize: "2rem", marginBottom: "1rem", color: "var(--navy-blue)" }}>Mesajınız Alındı!</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>
            Değerli öğretmenimiz, kıymetli mesajınız ve fotoğrafınız albüme eklenmek üzere kaydedildi. Ellerinize sağlık.
          </p>
          <Link href="/hub" className="btn btn-primary">
            Ana Sayfaya Dön
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "4rem 1.5rem" }}>
      <div style={{ marginBottom: "2rem" }}>
        <Link href="/ogretmen" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--navy-blue)", fontWeight: "500" }}>
          <ArrowLeft size={18} />
          Geri Dön
        </Link>
      </div>

      <div className="card" style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
        <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>Öğretmen Mesaj Formu</h1>
          <p style={{ color: "var(--text-muted)" }}>Lütfen öğrencilerinize iletmek istediğiniz mesajı ve varsa fotoğrafınızı ekleyin.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Adınız Soyadınız *</label>
            <input 
              type="text" 
              className="form-input" 
              value={formData.name} 
              onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
              required 
            />
          </div>

          <div className="form-group" style={{ marginBottom: "2rem" }}>
            <label className="form-label">Öğrencilerinize Mesajınız *</label>
            <textarea 
              className="form-input" 
              placeholder="Yıllar sonra bir araya gelen öğrencilerinize neler söylemek istersiniz?..." 
              required 
              style={{ minHeight: "150px" }}
              value={formData.message} 
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            ></textarea>
          </div>

          <div className="form-group" style={{ marginBottom: "2rem" }}>
            <label className="form-label">Fotoğrafınız (İsteğe Bağlı)</label>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
              Eski bir anı veya güncel bir fotoğrafınızı ekleyebilirsiniz.
            </p>
            
            {!formData.photo ? (
              <label style={{ display: "block", border: "2px dashed #D1D5DB", borderRadius: "8px", padding: "2rem", textAlign: "center", backgroundColor: "#FAFAFA", cursor: "pointer", transition: "all 0.2s" }}>
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhotoUpload} />
                <ImageIcon size={32} style={{ margin: "0 auto 1rem auto", color: "var(--navy-blue)" }} />
                <h3 style={{ fontSize: "1.1rem", marginBottom: "0.5rem" }}>Tıkla ve Fotoğraf Seç</h3>
              </label>
            ) : (
              <div style={{ borderRadius: "8px", overflow: "hidden", position: "relative", border: "2px solid var(--gold)", height: "300px", maxWidth: "400px" }}>
                <img src={formData.photo.url} alt="Öğretmen Fotoğrafı" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <button 
                  type="button" 
                  onClick={removePhoto} 
                  style={{ position: "absolute", top: "0.5rem", right: "0.5rem", backgroundColor: "rgba(0,0,0,0.5)", color: "#fff", border: "none", borderRadius: "50%", padding: "0.5rem", cursor: "pointer" }}
                >
                  X
                </button>
              </div>
            )}
          </div>

          <div className="form-group" style={{ marginBottom: "2rem", borderTop: "1px solid #E5E7EB", paddingTop: "2rem" }}>
            <h3 style={{ fontSize: "1.2rem", color: "var(--navy-blue)", marginBottom: "1rem" }}>Öğrencilere Özel Notlar (İsteğe Bağlı)</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "1.5rem" }}>
              Sınıfa genel mesajınızın dışında, belirli öğrencilerin kişisel sayfalarında (albümlerinde) görünmesi için onlara özel kısa notlar ekleyebilirsiniz.
            </p>
            
            <div style={{ backgroundColor: "#FAFAFA", padding: "1.5rem", borderRadius: "8px", border: "1px solid #E5E7EB", marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
                <div style={{ flex: 1 }}>
                  <select 
                    className="form-input" 
                    value={selectedStudent} 
                    onChange={(e) => setSelectedStudent(e.target.value)}
                  >
                    <option value="">-- Öğrenci Seçin --</option>
                    {studentList.map(student => (
                      <option key={student} value={student}>{student}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <textarea 
                  className="form-input" 
                  placeholder="Bu öğrenciye özel notunuz..." 
                  style={{ minHeight: "80px", marginBottom: "1rem" }}
                  value={studentNote}
                  onChange={(e) => setStudentNote(e.target.value)}
                ></textarea>
              </div>
              <div style={{ textAlign: "right" }}>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  onClick={addSpecificNote}
                  disabled={!selectedStudent || !studentNote}
                  style={{ opacity: (!selectedStudent || !studentNote) ? 0.5 : 1 }}
                >
                  + Özel Notu Ekle
                </button>
              </div>
            </div>

            {formData.specificNotes.length > 0 && (
              <div style={{ marginTop: "1.5rem" }}>
                <h4 style={{ fontSize: "1rem", marginBottom: "1rem" }}>Eklenen Özel Notlar:</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {formData.specificNotes.map((note, idx) => (
                    <div key={idx} style={{ padding: "1rem", backgroundColor: "rgba(197, 160, 89, 0.1)", borderRadius: "8px", position: "relative" }}>
                      <span style={{ fontWeight: "600", color: "var(--navy-blue)", display: "block", marginBottom: "0.5rem" }}>{note.studentName}:</span>
                      <p style={{ fontStyle: "italic", fontSize: "0.9rem", margin: 0 }}>&quot;{note.note}&quot;</p>
                      <button 
                        type="button" 
                        onClick={() => removeSpecificNote(idx)} 
                        style={{ position: "absolute", top: "0.5rem", right: "0.5rem", background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "0.8rem", textDecoration: "underline" }}
                      >
                        Kaldır
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "3rem", paddingTop: "1.5rem", borderTop: "1px solid #E5E7EB" }}>
            <button type="submit" className="btn btn-gold" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Send size={18} />
              Mesajı Gönder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
