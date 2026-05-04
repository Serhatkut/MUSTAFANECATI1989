"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Download, BookOpen, MessageCircle, Camera, Users, User, Heart } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";

const dummyProfiles = [
  {
    id: "dummy1",
    name: "Caner Öz",
    nickname: "Atom Karınca",
    memory: "Beslenme saatlerinde sobada kestane pişirdiğimiz o soğuk kış günlerini hiç unutamıyorum. Öğretmenimiz derse girdiğinde sınıfın içi mis gibi kestane kokardı...",
    location: "İstanbul, Türkiye",
    profession: "Mimar",
    hobbies: "Doğa Yürüyüşü, Kampçılık",
    social: "@caneroz",
    bio: "\"Yıllar çok çabuk geçti. Üniversiteden sonra kendi mimarlık ofisimi açtım. Ailemle vakit geçirmeyi ve hafta sonları kampa gitmeyi çok seviyorum. O günkü samimi dostluklarımızın sıcaklığını hala kalbimde hissediyorum.\"",
    teacherNote: "\"Üzerimde emeğiniz çok büyük öğretmenim, okumayı bana sevdirmiştiniz. Ellerinizden öperim.\"",
    teacherReply: "\"Canım öğrencim Caner, o bitmek bilmeyen enerjinle sınıfa hep neşe katardın. Mimarlık mesleğinde çok başarılı olduğunu duymak beni gururlandırdı. Yolun hep açık olsun.\"",
    oldPhotoUrl: "/demo/caner_child.png",
    currentPhotoUrl: "/demo/caner_now.png"
  },
  {
    id: "dummy2",
    name: "Mehmet Can",
    nickname: "Profesör",
    memory: "Matematik yarışmasında birinci olduğumuzda tüm sınıfça bahçede kutlama yapmıştık. O günkü gururumu hiç unutamam.",
    location: "İzmir, Türkiye",
    profession: "Yazılım Mühendisi",
    hobbies: "Fotoğrafçılık, Satranç",
    social: "@mehmetcan89",
    bio: "İzmir'de yaşıyorum. Bilgisayar mühendisi olarak çalışıyorum. Okul yıllarındaki o saf dostlukları hep özlüyorum. Boş zamanlarımda fotoğrafçılıkla ilgileniyorum.",
    teacherNote: "Hocam, bize öğrettiğiniz her şey için teşekkürler. Sizi hiç unutmadık.",
    teacherReply: "\"Sevgili öğrencim Mehmet, seninle gurur duyuyorum...\"",
    oldPhotoUrl: "/demo/mehmet_child.png",
    currentPhotoUrl: "/demo/mehmet_now.png"
  },
  {
    id: "dummy3",
    name: "Zeynep Demir",
    nickname: "Çalıkuşu",
    memory: "23 Nisan törenlerinde kırmızı elbisemle şiir okuduğum anı hiç unutamıyorum. Kalbim küt küt atıyordu ama Yurdanur öğretmenim bana göz kırpınca rahatlamıştım.",
    location: "Ankara, Türkiye",
    profession: "Öğretmen",
    hobbies: "Resim, Keman",
    social: "@zeynepdemir_egitim",
    bio: "Ankara'da öğretmenlik yapıyorum. Tıpkı Yurdanur öğretmenimiz gibi ben de çocuklara ışık olmaya çalışıyorum. İki çocuk annesiyim.",
    teacherNote: "Sizin yolunuzdan ilerliyorum öğretmenim. Sabrınız ve sevginiz için minnettarım.",
    teacherReply: "\"Canım Zeynep, meslektaşım olman beni çok mutlu etti...\"",
    oldPhotoUrl: "/demo/zeynep_child.png",
    currentPhotoUrl: "/demo/zeynep_now.png"
  }
];

export default function Album() {
  const albumRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingFull, setIsExportingFull] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportingStudent, setExportingStudent] = useState<any>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"index" | "flipbook">("index");
  const [profiles, setProfiles] = useState<any[]>(dummyProfiles);
  const [archivePhotos, setArchivePhotos] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for index in query params
    const searchParams = new URLSearchParams(window.location.search);
    const indexParam = searchParams.get('index');
    if (indexParam !== null) {
      const idx = parseInt(indexParam);
      if (!isNaN(idx)) setCurrentIndex(idx);
    }

    async function fetchAlumni() {
      try {
        const q = query(collection(db, "alumni"), orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);
        const fetchedProfiles: any[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          // Skip drafts
          if (data.status === "draft") return;

          fetchedProfiles.push({
            id: doc.id,
            name: data.fullName || "İsimsiz Mezun",
            nickname: data.nickname || "-",
            memory: data.schoolMemory || "-",
            location: data.location || "-",
            profession: data.profession || "-",
            hobbies: data.hobbies || "-",
            social: data.socialMedia || "-",
            bio: data.bio || "-",
            teacherNote: data.messageToFriends || "-",
            teacherReply: data.teacherReply || "\"Sevgili öğrencim, seni tekrar görmek ne güzel...\"",
            oldPhotoUrl: data.oldPhotoUrl || null,
            currentPhotoUrl: data.currentPhotoUrl || null,
          });
        });
        
        if (fetchedProfiles.length > 0) {
          setProfiles(fetchedProfiles);
        } else {
          setProfiles(dummyProfiles);
        }

        // Also fetch archive photos for the book
        const archiveQ = query(collection(db, "archive"), orderBy("createdAt", "desc"));
        const archiveSnapshot = await getDocs(archiveQ);
        const fetchedArchive: any[] = [];
        archiveSnapshot.forEach((doc) => {
          fetchedArchive.push({ id: doc.id, ...doc.data() });
        });
        setArchivePhotos(fetchedArchive);

      } catch (error) {
        console.error("Firebase'den veriler çekilirken hata:", error);
        // If order fails (e.g. missing index), try without order
        try {
          const simpleQ = query(collection(db, "alumni"));
          const simpleSnapshot = await getDocs(simpleQ);
          const simpleProfiles: any[] = [];
          simpleSnapshot.forEach(doc => {
            const data = doc.data();
            simpleProfiles.push({
              id: doc.id,
              name: data.fullName || "İsimsiz Mezun",
              nickname: data.nickname || "-",
              memory: data.schoolMemory || "-",
              location: data.location || "-",
              profession: data.profession || "-",
              hobbies: data.hobbies || "-",
              social: data.socialMedia || "-",
              bio: data.bio || "-",
              teacherNote: data.messageToFriends || "-",
              teacherReply: data.teacherReply || "\"Sevgili öğrencim, seni tekrar görmek ne güzel...\"",
              oldPhotoUrl: data.oldPhotoUrl || null,
              currentPhotoUrl: data.currentPhotoUrl || null,
            });
          });
          if (simpleProfiles.length > 0) setProfiles(simpleProfiles);
        } catch (innerError) {
          console.error("Fallback fetch failed:", innerError);
        }
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchAlumni();
  }, []);

  const profile = profiles[currentIndex] || dummyProfiles[0];


  const exportPDF = async () => {
    if (!albumRef.current) return;
    setIsExporting(true);
    
    try {
      const canvas = await html2canvas(albumRef.current, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF('landscape', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Mustafa-Necati-1989-${profile.name}-Sayfasi.pdf`);
    } catch (error) {
      console.error("PDF oluşturulurken hata:", error);
      alert("PDF oluşturulurken bir hata oluştu.");
    } finally {
      setIsExporting(false);
    }
  };

  const exportFullBookPDF = async () => {
    setIsExportingFull(true);
    setExportProgress(0);
    
    try {
      const pdf = new jsPDF('landscape', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const waitForImages = async (el: HTMLElement) => {
        const imgs = Array.from(el.querySelectorAll('img'));
        const promises = imgs.map(img => {
          if (img.complete) return Promise.resolve();
          return new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = resolve; // Continue anyway to avoid total block
          });
        });
        await Promise.all(promises);
        // Small delay for rendering
        await new Promise(r => setTimeout(r, 500));
      };

      const capturePage = async (elementId: string) => {
        let el = document.getElementById(elementId);
        
        // Wait up to 2 seconds for element to appear (for dynamic React renders)
        if (!el) {
          console.log(`Waiting for ${elementId} to render...`);
          for (let i = 0; i < 20; i++) {
            await new Promise(r => setTimeout(r, 100));
            el = document.getElementById(elementId);
            if (el) break;
          }
        }

        if (!el) {
          console.error(`Element still not found after waiting: ${elementId}`);
          return null;
        }
        
        // Ensure it's rendered and visible to html2canvas
        const originalDisplay = el.style.display;
        const originalVisibility = el.style.visibility;
        const originalOpacity = el.style.opacity;

        el.style.display = 'flex';
        el.style.visibility = 'visible';
        el.style.opacity = '1';
        
        await waitForImages(el);
        
        try {
          const canvas = await html2canvas(el, { 
            scale: 2, 
            useCORS: true,
            allowTaint: true,
            logging: true, // Enable logging for debugging
            backgroundColor: '#ffffff',
            width: 1123,
            height: 794,
            onclone: (clonedDoc) => {
              const clonedEl = clonedDoc.getElementById(elementId);
              if (clonedEl) {
                clonedEl.style.display = 'flex';
                clonedEl.style.visibility = 'visible';
                clonedEl.style.opacity = '1';
              }
            }
          });
          
          // Restore original styles
          el.style.display = originalDisplay;
          el.style.visibility = originalVisibility;
          el.style.opacity = originalOpacity;
          
          return canvas.toDataURL('image/jpeg', 0.9); // Slightly lower quality for smaller PDF size
        } catch (err) {
          console.error(`Canvas capture failed for ${elementId}:`, err);
          el.style.display = originalDisplay;
          return null;
        }
      };

      // 1. Cover Page
      console.log("Capturing cover...");
      const coverImg = await capturePage('pdf-cover-page');
      if (coverImg) pdf.addImage(coverImg, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      setExportProgress(10);

      // 2. Teacher's Message
      console.log("Capturing teacher page...");
      pdf.addPage();
      const teacherImg = await capturePage('pdf-teacher-page');
      if (teacherImg) pdf.addImage(teacherImg, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      setExportProgress(20);

      // 3. Shared Archive
      console.log("Capturing archive page...");
      pdf.addPage();
      const archiveImg = await capturePage('pdf-archive-page');
      if (archiveImg) pdf.addImage(archiveImg, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      setExportProgress(30);

      // 3.5 Classmates Childhood Grid
      console.log("Capturing childhood grid page...");
      pdf.addPage();
      const gridImg = await capturePage('pdf-childhood-grid-page');
      if (gridImg) pdf.addImage(gridImg, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      setExportProgress(40);

      // 4. Student Pages (One by one using dynamic template)
      console.log("Capturing student pages...");
      const totalStudents = profiles.length;
      for (let i = 0; i < totalStudents; i++) {
        setExportingStudent(profiles[i]);
        // Allow state to update and render properly
        await new Promise(r => setTimeout(r, 1000));
        
        pdf.addPage();
        const studentImg = await capturePage('pdf-student-page-dynamic');
        if (studentImg) {
          pdf.addImage(studentImg, 'JPEG', 0, 0, pdfWidth, pdfHeight);
        } else {
          // If capture fails, add an empty page with student name
          pdf.setFontSize(20);
          pdf.text(`Sayfa Hatası: ${profiles[i].name}`, 20, 20);
        }
        setExportProgress(40 + Math.floor(((i + 1) / totalStudents) * 60));
      }

      pdf.save("Mustafa-Necati-1989-Hatira-Kitabi.pdf");
      alert("PDF başarıyla oluşturuldu.");
    } catch (error) {
      console.error("Tam kitap PDF hatası:", error);
      alert(`Kitap oluşturulurken bir hata oluştu: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsExportingFull(false);
      setExportingStudent(null);
      setExportProgress(0);
    }
  };

  const openFlipbook = (index: number) => {
    setCurrentIndex(index);
    setViewMode("flipbook");
  };

  return (
    <div className="container" style={{ padding: "4rem 1.5rem" }}>
      
      {viewMode === "index" ? (
        <>
          {/* INDEX VIEW */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "3rem" }}>
            <Link href="/hub" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--navy-blue)", fontWeight: "500" }}>
              <ArrowLeft size={18} />
              Ana Sayfaya Dön
            </Link>
            <div style={{ fontWeight: "600", color: "var(--gold-dark)", textTransform: "uppercase", letterSpacing: "1px" }}>
              Hatıra Albümü Ana Sayfası
            </div>
          </div>

          <div style={{ textAlign: "center", marginBottom: "4rem" }}>
            <h1 style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>1989 Yılı 5-F Sınıfı Hatıra Albümü</h1>
            <p style={{ fontSize: "1.1rem", color: "var(--text-muted)", maxWidth: "600px", margin: "0 auto", marginBottom: "2rem" }}>
              Yıllar sonra tekrar bir araya gelen 5-F sınıfı öğrencilerinin geçmişi ve bugünü...
            </p>
            
            <button 
              className="btn btn-primary" 
              onClick={exportFullBookPDF}
              disabled={isExportingFull}
              style={{ padding: "1rem 2rem", fontSize: "1.1rem", gap: "0.75rem", display: "inline-flex", alignItems: "center" }}
            >
              {isExportingFull ? (
                <>Hazırlanıyor... %{exportProgress}</>
              ) : (
                <>
                  <BookOpen size={20} />
                  Tüm Sınıf Hatıra Kitabını İndir (PDF)
                </>
              )}
            </button>
          </div>

          {/* Section 1: Teacher's Message Preview */}
          <div className="card" style={{ padding: "3rem", marginBottom: "3rem", borderLeft: "4px solid var(--gold)", backgroundColor: "#FAFAFA" }}>
            <div style={{ display: "flex", gap: "1.5rem", alignItems: "flex-start" }}>
              <div style={{ width: "60px", height: "60px", borderRadius: "50%", backgroundColor: "var(--warm-cream)", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid var(--gold)", flexShrink: 0 }}>
                <MessageCircle size={28} className="text-navy" />
              </div>
              <div>
                <h2 style={{ fontSize: "1.5rem", color: "var(--navy-blue)", marginBottom: "0.5rem" }}>Öğretmenimizden Bir Not</h2>
                <p style={{ fontStyle: "italic", color: "var(--text-muted)", lineHeight: "1.6", marginBottom: "1.5rem" }}>
                  "Sevgili Çocuklarım, yıllar ne çabuk geçmiş... Hepiniz küçücük elleriyle önlüklerinin yakasını düzelten, gözlerinin içi gülen o çocuklardınız..."
                </p>
                <Link href="/ogretmen" style={{ color: "var(--gold-dark)", fontWeight: "600", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                  Mektubun Tamamını Oku <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>

          {/* Section 2: Shared Photos Row */}
          <div style={{ marginBottom: "4rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.5rem", color: "var(--navy-blue)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Camera size={24} className="text-gold" />
                Ortak Anılarımız
              </h2>
              <Link href="/arsiv" style={{ color: "var(--gold-dark)", fontWeight: "500" }}>Tüm Arşive Git</Link>
            </div>
            <div style={{ display: "flex", gap: "1rem", overflowX: "auto", paddingBottom: "1rem", scrollSnapType: "x mandatory" }}>
              {archivePhotos.length > 0 ? (
                archivePhotos.map((photo, index) => (
                  <div key={photo.id || index} style={{ width: "250px", height: "180px", flexShrink: 0, backgroundColor: "#EAE2D0", borderRadius: "8px", border: "4px solid #fff", boxShadow: "0 4px 10px rgba(0,0,0,0.1)", scrollSnapAlign: "start", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                    <img src={photo.url} crossOrigin="anonymous" alt={photo.caption || "Ortak Anı"} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                ))
              ) : (
                [1, 2, 3].map((i) => (
                  <div key={i} style={{ width: "250px", height: "180px", flexShrink: 0, backgroundColor: "#EAE2D0", borderRadius: "8px", border: "4px solid #fff", boxShadow: "0 4px 10px rgba(0,0,0,0.1)", scrollSnapAlign: "start", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ color: "var(--sepia-light)", fontWeight: "500", opacity: 0.5 }}>Anı Fotoğrafı {i}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Section 3: Student Thumbnails */}
          <div>
            <h2 style={{ fontSize: "1.5rem", color: "var(--navy-blue)", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "2rem" }}>
              <Users size={24} className="text-gold" />
              Sınıf Arkadaşlarımız
            </h2>
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1.5rem" }}>
              {profiles.map((prof, index) => (
                <div 
                  key={index} 
                  className="card" 
                  onClick={() => openFlipbook(index)}
                  style={{ padding: "1.5rem", textAlign: "center", cursor: "pointer", transition: "transform 0.2s ease, box-shadow 0.2s ease" }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-5px)"; e.currentTarget.style.boxShadow = "0 10px 20px rgba(0,0,0,0.1)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
                >
                  <div style={{ width: "100px", height: "100px", borderRadius: "50%", backgroundColor: "#EAE2D0", border: "3px solid var(--gold)", margin: "0 auto 1rem auto", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                    {prof.currentPhotoUrl ? (
                      <img src={prof.currentPhotoUrl} crossOrigin="anonymous" alt={prof.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <span style={{ fontSize: "2rem", color: "var(--sepia-light)" }}>{prof.name.charAt(0)}</span>
                    )}
                  </div>
                  <h3 style={{ fontSize: "1.1rem", color: "var(--navy-blue)", marginBottom: "0.25rem" }}>{prof.name}</h3>
                  <p style={{ fontSize: "0.85rem", color: "var(--gold-dark)" }}>&quot;{prof.nickname}&quot;</p>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          {/* FLIPBOOK VIEW (Individual Student Pages) */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
            <button 
              onClick={() => setViewMode("index")}
              style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--navy-blue)", fontWeight: "500", background: "none", border: "none", cursor: "pointer", padding: 0 }}
            >
              <ArrowLeft size={18} />
              Albüm Ana Sayfasına Dön
            </button>
            
            <div style={{ display: "flex", gap: "1rem" }}>
              <button 
                className="btn btn-outline" 
                onClick={exportPDF}
                style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}
              >
                <Download size={18} /> Bu Sayfayı İndir
              </button>
              <button 
                className="btn btn-primary" 
                onClick={exportFullBookPDF}
                disabled={isExportingFull}
                style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}
              >
                {isExportingFull ? (
                  <>Hazırlanıyor... %{exportProgress}</>
                ) : (
                  <>
                    <BookOpen size={18} /> Tüm Sınıfı İndir
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Student Profile Card (Current Selection) */}
          {profiles[currentIndex] && (
            <div ref={albumRef} id="student-profile-capture" className="card" style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column", minHeight: "600px", boxShadow: "0 20px 40px rgba(0,0,0,0.1)" }}>
              {/* Profile Header / Title */}
              <div style={{ backgroundColor: "var(--navy-blue)", color: "white", padding: "2rem", textAlign: "center", position: "relative" }}>
                <div style={{ position: "absolute", top: "1rem", right: "1rem", backgroundColor: "rgba(255,255,255,0.1)", padding: "0.4rem 0.8rem", borderRadius: "20px", fontSize: "0.8rem" }}>
                  Sıra No: {currentIndex + 1}
                </div>
                <h2 style={{ fontSize: "2rem", marginBottom: "0.5rem", color: "var(--gold)" }}>{profiles[currentIndex].name}</h2>
                <p style={{ fontSize: "1.2rem", fontStyle: "italic", opacity: 0.9 }}>&quot;{profiles[currentIndex].nickname}&quot;</p>
              </div>

              <div style={{ display: "flex", flex: 1, flexDirection: "row", flexWrap: "wrap" }}>
                {/* Photo Comparison Section */}
                <div style={{ flex: "1 1 400px", padding: "2rem", backgroundColor: "#fff", display: "flex", flexDirection: "column", gap: "2rem", alignItems: "center", borderRight: "1px solid #eee" }}>
                  <div style={{ textAlign: "center" }}>
                    <span style={{ display: "block", fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "0.5rem" }}>1989 Yılındaki Hali</span>
                    <div style={{ width: "240px", height: "300px", borderRadius: "8px", overflow: "hidden", border: "8px solid white", boxShadow: "0 4px 15px rgba(0,0,0,0.1)", backgroundColor: "#EAE2D0" }}>
                      {profiles[currentIndex].oldPhotoUrl ? (
                        <img src={profiles[currentIndex].oldPhotoUrl} crossOrigin="anonymous" alt="1989" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--sepia-light)" }}>Fotoğraf Yok</div>
                      )}
                    </div>
                  </div>

                  <div style={{ textAlign: "center" }}>
                    <span style={{ display: "block", fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "0.5rem" }}>Bugünkü Hali</span>
                    <div style={{ width: "180px", height: "180px", borderRadius: "50%", overflow: "hidden", border: "5px solid var(--gold)", boxShadow: "0 4px 15px rgba(0,0,0,0.1)", backgroundColor: "#EAE2D0" }}>
                      {profiles[currentIndex].currentPhotoUrl ? (
                        <img src={profiles[currentIndex].currentPhotoUrl} crossOrigin="anonymous" alt="Bugün" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--sepia-light)" }}>Fotoğraf Yok</div>
                      )}
                    </div>
                    <div style={{ marginTop: "1rem" }}>
                      <p style={{ fontWeight: "600", color: "var(--navy-blue)", margin: 0 }}>{profiles[currentIndex].profession}</p>
                      <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>{profiles[currentIndex].location}</p>
                    </div>
                  </div>
                </div>

                {/* Info and Memories Section */}
                <div style={{ flex: "2 1 500px", padding: "3rem", backgroundColor: "#fff", display: "flex", flexDirection: "column", gap: "2rem" }}>
                  <div>
                    <h3 style={{ fontSize: "1.2rem", color: "var(--navy-blue)", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem", borderBottom: "1px solid var(--gold)", paddingBottom: "0.5rem" }}>
                      <BookOpen size={20} className="text-gold" />
                      Unutulmaz Okul Anısı
                    </h3>
                    <p style={{ lineHeight: "1.8", color: "#444", fontStyle: "italic", fontSize: "1.1rem" }}>
                      &quot;{profiles[currentIndex].memory}&quot;
                    </p>
                  </div>

                  <div>
                    <h3 style={{ fontSize: "1.2rem", color: "var(--navy-blue)", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem", borderBottom: "1px solid var(--gold)", paddingBottom: "0.5rem" }}>
                      <Heart size={20} className="text-gold" />
                      Hayat Hikayesi
                    </h3>
                    <p style={{ lineHeight: "1.7", color: "#444" }}>
                      {profiles[currentIndex].bio}
                    </p>
                  </div>

                  <div style={{ marginTop: "1rem", padding: "1.5rem", backgroundColor: "var(--warm-cream)", borderRadius: "8px", borderLeft: "4px solid var(--gold)" }}>
                    <p style={{ margin: 0, fontStyle: "italic", color: "var(--navy-blue)", fontSize: "1rem" }}>
                      <strong>Öğretmenin Notu:</strong> &quot;{profiles[currentIndex].teacherNote}&quot;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div style={{ display: "flex", justifyContent: "center", gap: "1rem", marginTop: "3rem" }}>
            <button 
              className="btn btn-outline" 
              onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              style={{ display: "flex", alignItems: "center", gap: "0.5rem", opacity: currentIndex === 0 ? 0.5 : 1 }}
            >
              <ArrowLeft size={18} /> Önceki Sayfa
            </button>
            <span style={{ alignSelf: "center", fontWeight: "600", color: "var(--text-muted)" }}>{currentIndex + 1} / {profiles.length}</span>
            <button 
              className="btn btn-outline" 
              onClick={() => setCurrentIndex(prev => Math.min(profiles.length - 1, prev + 1))}
              disabled={currentIndex === profiles.length - 1}
              style={{ display: "flex", alignItems: "center", gap: "0.5rem", opacity: currentIndex === profiles.length - 1 ? 0.5 : 1 }}
            >
              Sonraki Sayfa <ArrowRight size={18} />
            </button>
          </div>
        </>
      )}

      {/* HIDDEN EXPORT ELEMENTS - ALWAYS IN THE DOM */}
      <div id="full-book-export-container" style={{ position: "absolute", left: "-9999px", top: "-9999px" }}>
        {/* Cover Page */}
        <div id="pdf-cover-page" style={{ width: "1123px", height: "794px", backgroundColor: "#001f3f", display: "none", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#ffffff", padding: "4rem", textAlign: "center", position: "relative" }}>
          <div style={{ position: "absolute", border: "10px solid #C5A059", top: "40px", left: "40px", right: "40px", bottom: "40px", opacity: 0.5 }}></div>
          <h1 style={{ fontSize: "5rem", marginBottom: "1rem", fontFamily: "Georgia, serif", color: "#C5A059" }}>1989</h1>
          <h2 style={{ fontSize: "3rem", marginBottom: "2rem" }}>5-F SINIFI</h2>
          <div style={{ width: "100px", height: "4px", backgroundColor: "#C5A059", marginBottom: "2rem" }}></div>
          <h3 style={{ fontSize: "2.5rem", fontWeight: "300", letterSpacing: "4px" }}>HATIRA ALBÜMÜ</h3>
          <p style={{ marginTop: "4rem", fontSize: "1.5rem", color: "#C5A059" }}>Mustafa Necati İlkokulu</p>
        </div>

        <div id="pdf-teacher-page" style={{ width: "1123px", height: "794px", backgroundColor: "#fff", display: "none", flexDirection: "column", padding: "5rem", position: "relative" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "15px", backgroundColor: "var(--gold)" }}></div>
          <div style={{ display: "flex", gap: "3rem", alignItems: "center", marginBottom: "3rem" }}>
            <div style={{ width: "180px", height: "180px", borderRadius: "50%", border: "5px solid var(--gold)", overflow: "hidden" }}>
              <img src="https://images.unsplash.com/photo-1544717305-2782549b5136?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80" alt="Öğretmen" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div>
              <h2 style={{ fontSize: "3rem", color: "var(--navy-blue)", fontFamily: "Georgia, serif" }}>Yurdanur Yazıcı</h2>
              <p style={{ fontSize: "1.5rem", color: "var(--gold-dark)" }}>Sınıf Öğretmenimizden Mektup</p>
            </div>
          </div>
          <div style={{ fontSize: "1.4rem", lineHeight: "1.8", color: "var(--navy-blue)", textAlign: "justify", fontFamily: "Georgia, serif" }}>
            <p>Sevgili Çocuklarım, Mustafa Necati İlkokulu&apos;nun koridorlarında yankılanan sesleriniz hâlâ kulaklarımda. Şimdi görüyorum ki o minik çocuklar büyümüş, kocaman insanlar olmuşlar. Kimi doktor, kimi mühendis, kimi öğretmen olmuş...</p>
            <p style={{ marginTop: "1rem" }}>Bu albüm projesi beni öylesine duygulandırdı ki... Hepinizin bir araya geldiğini görmek bir öğretmenin hayatta alabileceği en büyük ödüldür. Hepinizi tek tek gözlerinizden öpüyorum. Sizi çok seviyorum 5-F!</p>
          </div>
        </div>

        <div id="pdf-archive-page" style={{ width: "1123px", height: "794px", backgroundColor: "#fff", display: "none", flexDirection: "column", padding: "4rem" }}>
          <h2 style={{ fontSize: "2.5rem", color: "var(--navy-blue)", marginBottom: "2rem", borderBottom: "2px solid var(--gold)", paddingBottom: "1rem" }}>Ortak Anılarımız</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1.5rem" }}>
            {(archivePhotos.length > 0 ? archivePhotos.slice(0, 9) : [1, 2, 3, 4, 5, 6, 7, 8, 9]).map((photo, i) => (
              <div key={i} style={{ height: "180px", backgroundColor: "#EAE2D0", borderRadius: "8px", border: "5px solid #fff", boxShadow: "0 4px 10px rgba(0,0,0,0.1)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                {typeof photo === 'object' && photo.url ? (
                  <img src={photo.url} crossOrigin="anonymous" alt="Arşiv" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <span style={{ fontStyle: "italic", color: "var(--sepia-light)" }}>Arşiv Fotoğrafı {i + 1}</span>
                )}
              </div>
            ))}
          </div>
          <p style={{ marginTop: "auto", textAlign: "center", color: "var(--gold-dark)", fontStyle: "italic" }}>"Geçmişin izleri, geleceğin ışığıdır."</p>
        </div>

        {/* Childhood Grid Page (Classmates thumbnails) */}
        <div id="pdf-childhood-grid-page" style={{ width: "1123px", height: "794px", backgroundColor: "#fff", display: "none", flexDirection: "column", padding: "4rem" }}>
          <h2 style={{ fontSize: "2.5rem", color: "var(--navy-blue)", marginBottom: "2rem", borderBottom: "2px solid var(--gold)", paddingBottom: "1rem" }}>Biz O Zamanlar Çocukken...</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "1.2rem" }}>
            {profiles.map((prof, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{ width: "100%", height: "140px", backgroundColor: "#EAE2D0", border: "4px solid #fff", boxShadow: "0 4px 8px rgba(0,0,0,0.1)", marginBottom: "0.5rem", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {prof.oldPhotoUrl ? (
                    <img src={prof.oldPhotoUrl} crossOrigin="anonymous" alt={prof.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <span style={{ fontSize: "2rem", color: "var(--sepia-light)" }}>{prof.name.charAt(0)}</span>
                  )}
                </div>
                <p style={{ fontSize: "0.85rem", fontWeight: "600", color: "var(--navy-blue)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{prof.name}</p>
              </div>
            ))}
          </div>
          <p style={{ marginTop: "auto", textAlign: "center", color: "var(--gold-dark)", fontStyle: "italic" }}>"Bir gülüşümüz vardı, dünyalara bedel."</p>
        </div>

        {/* Dynamic Student Page Template */}
        {exportingStudent && (
          <div id="pdf-student-page-dynamic" style={{ width: "1123px", height: "794px", backgroundColor: "#fff", display: "none", overflow: "hidden" }}>
             <div style={{ display: "flex", width: "100%", height: "100%" }}>
                {/* Left side */}
                <div style={{ flex: 1, backgroundColor: "#FAFAFA", padding: "4rem", borderRight: "1px solid #eee", display: "flex", flexDirection: "column", alignItems: "center" }}>
                   <div style={{ width: "250px", height: "300px", border: "10px solid white", boxShadow: "0 10px 20px rgba(0,0,0,0.1)", marginBottom: "2rem", overflow: "hidden" }}>
                      {exportingStudent.oldPhotoUrl ? <img src={exportingStudent.oldPhotoUrl} crossOrigin="anonymous" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ width: "100%", height: "100%", backgroundColor: "#EAE2D0" }} />}
                   </div>
                   <h2 style={{ fontSize: "2.5rem", color: "var(--navy-blue)", marginBottom: "0.5rem" }}>{exportingStudent.name}</h2>
                   <p style={{ fontSize: "1.4rem", color: "var(--gold-dark)", fontWeight: "600" }}>&quot;{exportingStudent.nickname}&quot;</p>
                   <div style={{ marginTop: "2rem", width: "100%" }}>
                      <h3 style={{ fontSize: "1.2rem", color: "var(--navy-blue)", borderBottom: "1px solid var(--gold)", paddingBottom: "0.5rem", marginBottom: "1rem" }}>Okul Anısı</h3>
                      <p style={{ fontSize: "1.1rem", fontStyle: "italic", lineHeight: "1.6" }}>{exportingStudent.memory}</p>
                   </div>
                </div>
                {/* Right side */}
                <div style={{ flex: 1, padding: "4rem", display: "flex", flexDirection: "column" }}>
                   <div style={{ display: "flex", gap: "2rem", marginBottom: "3rem" }}>
                      <div style={{ width: "180px", height: "180px", borderRadius: "50%", border: "4px solid var(--gold)", overflow: "hidden", flexShrink: 0 }}>
                        {exportingStudent.currentPhotoUrl ? <img src={exportingStudent.currentPhotoUrl} crossOrigin="anonymous" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ width: "100%", height: "100%", backgroundColor: "#EAE2D0" }} />}
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", alignContent: "center" }}>
                         <div>
                            <span style={{ fontSize: "0.8rem", color: "var(--gold-dark)", textTransform: "uppercase" }}>Meslek</span>
                            <p style={{ fontWeight: "600" }}>{exportingStudent.profession}</p>
                         </div>
                         <div>
                            <span style={{ fontSize: "0.8rem", color: "var(--gold-dark)", textTransform: "uppercase" }}>Konum</span>
                            <p style={{ fontWeight: "600" }}>{exportingStudent.location}</p>
                         </div>
                      </div>
                   </div>
                   <div style={{ marginBottom: "2rem" }}>
                      <h3 style={{ fontSize: "1rem", color: "var(--gold-dark)", textTransform: "uppercase", marginBottom: "0.5rem" }}>Bugünkü Yaşam</h3>
                      <p style={{ fontSize: "1rem", lineHeight: "1.6" }}>{exportingStudent.bio}</p>
                   </div>
                   <div style={{ backgroundColor: "rgba(197, 160, 89, 0.1)", padding: "1.5rem", borderRadius: "8px", marginTop: "auto" }}>
                      <p style={{ fontSize: "0.95rem", fontStyle: "italic", color: "var(--navy-blue)" }}>&quot;{exportingStudent.teacherNote}&quot;</p>
                   </div>
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
