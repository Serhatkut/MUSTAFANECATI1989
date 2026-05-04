"use client";

import { useState, useRef, useCallback, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ArrowLeft, CheckCircle, Image as ImageIcon, MapPin, User, BookOpen, Send, X } from "lucide-react";
import { useLoadScript, Autocomplete, GoogleMap, Marker } from "@react-google-maps/api";
import { collection, addDoc, serverTimestamp, doc, getDoc, updateDoc, query, where, getDocs } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";

const libraries: ("places")[] = ["places"];

export default function KatilimFormu() {
  return (
    <Suspense fallback={<div>Yükleniyor...</div>}>
      <KatilimFormContent />
    </Suspense>
  );
}

function KatilimFormContent() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [existingId, setExistingId] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const totalSteps = 5;

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: apiKey,
    libraries,
  });

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    location: null as null | { lat: number; lng: number; address: string },
    oldPhoto: null as null | { file?: File; url: string },
    currentPhoto: null as null | { file?: File; url: string },
    bio: "",
    hobbies: "",
    profession: "",
    schoolMemory: "",
    messageToFriends: "",
    nickname: "",
    consents: {
      photoUsage: false,
      dataUsage: false,
      mapVisibility: false,
    },
    personalPhotos: [] as { file?: File; url: string }[],
    archivePhotos: [] as { file?: File; url: string }[],
  });

  useEffect(() => {
    const editId = searchParams.get("edit");
    const savedId = localStorage.getItem("myProfileId");
    const profileId = editId || savedId;
    
    // Also check for local draft data (text only)
    const localDraft = localStorage.getItem("katilimDraft");
    if (localDraft && !profileId) {
      try {
        const parsed = JSON.parse(localDraft);
        setFormData(prev => ({ ...prev, ...parsed }));
        if (parsed.lastStep) setStep(parsed.lastStep);
      } catch (e) {
        console.error("Draft loading failed:", e);
      }
    }

    if (profileId) {
      setExistingId(profileId);
      getDoc(doc(db, "alumni", profileId)).then((docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setFormData(prev => ({
            ...prev,
            ...data,
            oldPhoto: data.oldPhotoUrl ? { url: data.oldPhotoUrl } : prev.oldPhoto,
            currentPhoto: data.currentPhotoUrl ? { url: data.currentPhotoUrl } : prev.currentPhoto,
            location: typeof data.location === 'string' ? { address: data.location, lat: 0, lng: 0 } : data.location
          }));
          if (data.lastStep && !editId) setStep(data.lastStep);
        }
      }).catch(err => console.error("Profil çekilemedi:", err));
    }
  }, [searchParams]);

  // Autosave to localStorage
  useEffect(() => {
    const timer = setTimeout(() => {
      const dataToStore = { ...formData };
      // Don't store files or blob URLs in localStorage
      (dataToStore as any).oldPhoto = formData.oldPhoto?.file ? null : formData.oldPhoto;
      (dataToStore as any).currentPhoto = formData.currentPhoto?.file ? null : formData.currentPhoto;
      (dataToStore as any).lastStep = step;
      
      localStorage.setItem("katilimDraft", JSON.stringify(dataToStore));
    }, 1000);
    return () => clearTimeout(timer);
  }, [formData, step]);

  const saveProgress = async (currentStep: number) => {
    if (currentStep === 1 && (!formData.fullName || !formData.email)) return;
    
    setSaveStatus("saving");
    try {
      const dataToSave: any = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        location: formData.location ? (typeof formData.location === "string" ? formData.location : formData.location.address) : "",
        bio: formData.bio,
        hobbies: formData.hobbies,
        profession: formData.profession,
        schoolMemory: formData.schoolMemory,
        messageToFriends: formData.messageToFriends,
        nickname: formData.nickname,
        consents: formData.consents,
        lastStep: currentStep,
        updatedAt: serverTimestamp(),
      };

      if (existingId) {
        await updateDoc(doc(db, "alumni", existingId), dataToSave);
      } else {
        dataToSave.createdAt = serverTimestamp();
        dataToSave.status = "draft";
        const docRef = await addDoc(collection(db, "alumni"), dataToSave);
        setExistingId(docRef.id);
        localStorage.setItem("myProfileId", docRef.id);
      }
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (err) {
      console.error("Auto-save to server failed:", err);
      setSaveStatus("error");
    }
  };

  const updateForm = (fields: Partial<typeof formData>) => {
    setFormData(prev => ({ ...prev, ...fields }));
  };

  const nextStep = () => {
    const newStep = Math.min(step + 1, totalSteps);
    setStep(newStep);
    saveProgress(newStep);
  };
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

  if (isSubmitted) {
    return (
      <div className="container" style={{ padding: "4rem 1.5rem", textAlign: "center" }}>
        <div className="card" style={{ maxWidth: "600px", margin: "0 auto", padding: "3rem" }}>
          <CheckCircle size={64} className="text-gold" style={{ margin: "0 auto 1.5rem auto" }} />
          <h2 style={{ fontSize: "2rem", marginBottom: "1rem", color: "var(--navy-blue)" }}>Harika! Hatıraların Kaydedildi.</h2>
          <p style={{ color: "var(--text-muted)", marginBottom: "2rem", lineHeight: "1.6" }}>
            Verdiğin bilgiler ve yüklediğin fotoğraflar 1989 anılar albümüne başarıyla eklendi. Tüm sınıfın ortak geçmişine yaptığın bu değerli katkı için teşekkürler!
          </p>
          <Link href="/album" className="btn btn-primary" style={{ display: "inline-block", marginBottom: "1rem" }}>
            Albümü İncele
          </Link>
          <button onClick={() => { setIsSubmitted(false); setStep(1); }} className="btn btn-outline" style={{ display: "flex", alignItems: "center", gap: "0.5rem", justifyContent: "center", width: "100%" }}>
            <User size={18} /> Profilimi Düzenle
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "3rem 1.5rem" }}>
      <div className="card" style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
        
        {/* Header */}
        <div style={{ position: "relative", textAlign: "center", marginBottom: "2.5rem" }}>
          <Link href="/hub" style={{ position: "absolute", right: "0", top: "0", display: "flex", alignItems: "center", gap: "0.25rem", color: "var(--text-muted)", fontSize: "0.9rem", textDecoration: "none" }}>
            <X size={20} />
            İptal
          </Link>
          <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>Albüme Katıl</h1>
          <p style={{ color: "var(--text-muted)" }}>Lütfen aşağıdaki adımları tamamlayarak hatıralarını bizimle paylaş.</p>
          
          {/* Save Indicator */}
          <div style={{ 
            fontSize: "0.8rem", 
            marginTop: "0.5rem", 
            color: saveStatus === "error" ? "red" : "var(--gold-dark)",
            height: "1rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.4rem"
          }}>
            {saveStatus === "saving" && <span>Kaydediliyor...</span>}
            {saveStatus === "saved" && <><CheckCircle size={14} /> <span>İlerlemen Kaydedildi</span></>}
            {saveStatus === "error" && <span>Otomatik kayıt başarısız oldu.</span>}
          </div>
        </div>

        {/* Progress Bar */}
        <div style={{ marginBottom: "3rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
            <div style={{ position: "absolute", top: "50%", left: "0", width: "100%", height: "2px", backgroundColor: "#E5E7EB", zIndex: 1, transform: "translateY(-50%)" }}></div>
            <div style={{ position: "absolute", top: "50%", left: "0", width: `${((step - 1) / (totalSteps - 1)) * 100}%`, height: "2px", backgroundColor: "var(--gold)", zIndex: 1, transform: "translateY(-50%)", transition: "width 0.3s ease" }}></div>
            
            {[1, 2, 3, 4, 5].map((s) => (
              <div key={s} style={{ 
                width: "40px", height: "40px", borderRadius: "50%", 
                backgroundColor: step >= s ? "var(--gold)" : "#FFF", 
                border: step >= s ? "2px solid var(--gold)" : "2px solid #E5E7EB",
                color: step >= s ? "#FFF" : "var(--text-muted)",
                display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2,
                fontWeight: "600", transition: "all 0.3s ease"
              }}>
                {step > s ? <CheckCircle size={20} /> : s}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "1rem", fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: "500" }}>
            <span style={{ color: step >= 1 ? "var(--navy-blue)" : "" }}>Kişisel Bilgiler</span>
            <span style={{ color: step >= 2 ? "var(--navy-blue)" : "" }}>Fotoğraflar</span>
            <span style={{ color: step >= 3 ? "var(--navy-blue)" : "" }}>Bugünkü Hayatın</span>
            <span style={{ color: step >= 4 ? "var(--navy-blue)" : "" }}>Okul Anıları</span>
            <span style={{ color: step >= 5 ? "var(--navy-blue)" : "" }}>Onay ve Özet</span>
          </div>
        </div>

        {/* Step Content */}
        <div style={{ minHeight: "350px" }}>
          {step === 1 && <Step1PersonalInfo data={formData} update={updateForm} isLoaded={isLoaded} loadError={loadError} apiKey={apiKey} />}
          {step === 2 && <Step2Photos data={formData} update={updateForm} />}
          {step === 3 && <Step3CurrentLife data={formData} update={updateForm} />}
          {step === 4 && <Step4Memories data={formData} update={updateForm} />}
          {step === 5 && <Step5Submit data={formData} update={updateForm} />}
        </div>

        {/* Navigation */}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "3rem", paddingTop: "1.5rem", borderTop: "1px solid #E5E7EB" }}>
          <button 
            className="btn btn-outline" 
            onClick={prevStep} 
            disabled={step === 1}
            style={{ opacity: step === 1 ? 0.5 : 1, cursor: step === 1 ? "not-allowed" : "pointer" }}
          >
            <ArrowLeft size={18} style={{ marginRight: "0.5rem" }} />
            Geri
          </button>
          
          {step < totalSteps ? (
            <button className="btn btn-primary" onClick={nextStep}>
              İleri
              <ArrowRight size={18} style={{ marginLeft: "0.5rem" }} />
            </button>
          ) : (
            <button 
              className="btn btn-gold" 
              disabled={isUploading}
              onClick={async () => {
                try {
                  setIsUploading(true);
                  setSaveStatus("saving");
                  
                  let oldPhotoUrl = (formData.oldPhoto as any)?.url || "";
                  let currentPhotoUrl = (formData.currentPhoto as any)?.url || "";

                  // Only upload if it's a new file (has file property)
                  if ((formData as any).oldPhoto?.file) {
                    const oldRef = ref(storage, `alumni/${Date.now()}_old_${(formData as any).oldPhoto.file.name}`);
                    await uploadBytes(oldRef, (formData as any).oldPhoto.file);
                    oldPhotoUrl = await getDownloadURL(oldRef);
                  }

                  if ((formData as any).currentPhoto?.file) {
                    const currentRef = ref(storage, `alumni/${Date.now()}_current_${(formData as any).currentPhoto.file.name}`);
                    await uploadBytes(currentRef, (formData as any).currentPhoto.file);
                    currentPhotoUrl = await getDownloadURL(currentRef);
                  }

                  // 3. Upload personal photos
                  const personalPhotoUrls = [];
                  if (formData.personalPhotos && formData.archivePhotos) { // Safety check
                    for (const photo of (formData.personalPhotos as any[])) {
                      if (photo.file) {
                        const pRef = ref(storage, `alumni/${Date.now()}_p_${photo.file.name}`);
                        await uploadBytes(pRef, photo.file);
                        const url = await getDownloadURL(pRef);
                        personalPhotoUrls.push(url);
                      } else if (photo.url) {
                        personalPhotoUrls.push(photo.url);
                      }
                    }
                  }

                  // 4. Upload archive photos
                  const archivePhotoUrls = [];
                  if (formData.archivePhotos) {
                    for (const photo of (formData.archivePhotos as any[])) {
                      if (photo.file) {
                        const aRef = ref(storage, `archive/${Date.now()}_a_${photo.file.name}`);
                        await uploadBytes(aRef, photo.file);
                        const url = await getDownloadURL(aRef);
                        archivePhotoUrls.push(url);
                      } else if (photo.url) {
                        archivePhotoUrls.push(photo.url);
                      }
                    }
                  }

                  const dataToSave: any = {
                    fullName: formData.fullName,
                    email: formData.email,
                    phone: formData.phone,
                    location: formData.location ? (typeof formData.location === "string" ? formData.location : formData.location.address) : "",
                    bio: formData.bio,
                    hobbies: formData.hobbies,
                    profession: formData.profession,
                    schoolMemory: formData.schoolMemory,
                    messageToFriends: formData.messageToFriends,
                    nickname: formData.nickname,
                    consents: formData.consents,
                    personalPhotos: personalPhotoUrls,
                    archivePhotos: archivePhotoUrls,
                    status: "published", // Mark as published on final submit
                    lastStep: totalSteps,
                    updatedAt: serverTimestamp(),
                  };

                  if (oldPhotoUrl && oldPhotoUrl.startsWith('http')) dataToSave.oldPhotoUrl = oldPhotoUrl;
                  if (currentPhotoUrl && currentPhotoUrl.startsWith('http')) dataToSave.currentPhotoUrl = currentPhotoUrl;

                  let finalId = existingId;
                  if (existingId) {
                    await updateDoc(doc(db, "alumni", existingId), dataToSave);
                  } else {
                    dataToSave.createdAt = serverTimestamp();
                    const docRef = await addDoc(collection(db, "alumni"), dataToSave);
                    finalId = docRef.id;
                    setExistingId(finalId);
                    localStorage.setItem("myProfileId", finalId);
                  }
                  
                  // 5. Add to global archive collection if new archive photos were uploaded
                  if (archivePhotoUrls.length > 0) {
                    for (const url of archivePhotoUrls) {
                      // Check if already in archive to avoid duplicates on update
                      // (Simplified for now: only add if they are newly uploaded in this session)
                      // In a real app we'd check if the URL is already in the archive collection
                      const archiveQ = query(collection(db, "archive"), where("url", "==", url));
                      const archiveSnap = await getDocs(archiveQ);
                      if (archiveSnap.empty) {
                        await addDoc(collection(db, "archive"), {
                          url: url,
                          uploader: formData.fullName,
                          uploaderId: finalId,
                          createdAt: serverTimestamp()
                        });
                      }
                    }
                  }

                  // Clear draft on successful submission
                  localStorage.removeItem("katilimDraft");
                  setSaveStatus("saved");
                  setIsSubmitted(true);
                } catch (e: any) {
                  console.error("Error adding/updating document: ", e);
                  setSaveStatus("error");
                  alert(`İşlem sırasında bir hata oluştu: ${e.message || "Bilinmeyen hata"}. İlerlemen kaydedildi, sayfayı yenileyip devam edebilirsin.`);
                } finally {
                  setIsUploading(false);
                }
              }}
            >
              {isUploading ? "Kaydediliyor..." : (
                <>
                  <Send size={18} style={{ marginRight: "0.5rem" }} />
                  {existingId ? "Güncelle" : "Gönder ve Katıl"}
                </>
              )}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}

function Step1PersonalInfo({ data, update, isLoaded, loadError, apiKey }: { data: any, update: any, isLoaded: boolean, loadError: any, apiKey: string }) {
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

  const onLoad = (autocomplete: google.maps.places.Autocomplete) => {
    autocompleteRef.current = autocomplete;
  };

  const onPlaceChanged = () => {
    if (autocompleteRef.current !== null) {
      const place = autocompleteRef.current.getPlace();
      if (place.geometry && place.geometry.location) {
        update({
          location: {
            address: place.formatted_address || place.name || "",
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng()
          }
        });
      }
    }
  };

  return (
    <div className="animate-fade-in">
      <h2 style={{ fontSize: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
        <User size={24} className="text-gold" />
        Kişisel Bilgiler
      </h2>
      <div className="grid grid-cols-2">
        <div className="form-group">
          <label className="form-label">Ad Soyad *</label>
          <input type="text" className="form-input" placeholder="Örn: Ahmet Yılmaz" required value={data.fullName} onChange={(e) => update({ fullName: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">E-posta *</label>
          <input type="email" className="form-input" placeholder="ornek@email.com" required value={data.email} onChange={(e) => update({ email: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Telefon *</label>
          <input type="tel" className="form-input" placeholder="+90 5XX XXX XX XX" required value={data.phone} onChange={(e) => update({ phone: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Yaşadığın Yer *</label>
          <div style={{ position: "relative" }}>
            <MapPin size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", zIndex: 10 }} />
            {apiKey && isLoaded && !loadError ? (
              <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
                <input type="text" className="form-input" style={{ paddingLeft: "2.5rem" }} placeholder="Şehir, Ülke (Google Maps)" defaultValue={data.location?.address || ""} required onChange={(e) => update({ location: { ...data.location, address: e.target.value, lat: 0, lng: 0 }})} />
              </Autocomplete>
            ) : (
              <input type="text" className="form-input" style={{ paddingLeft: "2.5rem" }} placeholder="Şehir, Ülke (Google API Anahtarı Bekleniyor)" value={data.location?.address || ""} onChange={(e) => update({ location: { address: e.target.value, lat: 0, lng: 0 } })} required />
            )}
          </div>
        </div>
      </div>
      {/* Map Confirmation */}
      {apiKey && data.location && data.location.lat !== 0 && isLoaded && !loadError && (
        <div style={{ marginTop: "1rem", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--border-color)", height: "200px" }}>
          <GoogleMap
            mapContainerStyle={{ width: "100%", height: "100%" }}
            center={{ lat: data.location.lat, lng: data.location.lng }}
            zoom={12}
            options={{ disableDefaultUI: true }}
          >
            <Marker position={{ lat: data.location.lat, lng: data.location.lng }} />
          </GoogleMap>
          <div style={{ padding: "0.5rem", backgroundColor: "var(--warm-cream)", fontSize: "0.85rem", textAlign: "center", color: "var(--navy-blue)", fontWeight: "500" }}>
            Seçilen Konum: {data.location.address} (Onaylıyor musunuz?)
          </div>
        </div>
      )}
    </div>
  );
}

function Step2Photos({ data, update }: { data: any, update: any }) {
  
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'oldPhoto' | 'currentPhoto') => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      update({ [type]: { file, url } });
    }
  };

  const handleMultiUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'personalPhotos' | 'archivePhotos') => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).map(file => ({
        file,
        url: URL.createObjectURL(file)
      }));
      const existing = data[type] || [];
      update({ [type]: [...existing, ...newFiles] });
    }
  };

  const removePhoto = (type: 'oldPhoto' | 'currentPhoto') => {
    update({ [type]: null });
  };

  const removeMultiPhoto = (type: 'personalPhotos' | 'archivePhotos', index: number) => {
    const newPhotos = [...(data[type] || [])];
    newPhotos.splice(index, 1);
    update({ [type]: newPhotos });
  };

  return (
    <div className="animate-fade-in">
      <h2 style={{ fontSize: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
        <ImageIcon size={24} className="text-gold" />
        Fotoğraflar
      </h2>
      <p className="mb-4" style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
        Eski ve güncel fotoğrafına ek olarak, albümdeki sayfanda görünmesini istediğin özel fotoğraflarını ve ortak havuza göndermek istediğin anıları ekleyebilirsin.
      </p>
      
      <div className="grid grid-cols-2" style={{ gap: "1.5rem", marginBottom: "2rem" }}>
        {/* Old Photo */}
        <div style={{ position: "relative" }}>
          {!data.oldPhoto ? (
            <label style={{ display: "block", border: "2px dashed #D1D5DB", borderRadius: "8px", padding: "1.5rem", textAlign: "center", backgroundColor: "#FAFAFA", cursor: "pointer", height: "100%" }}>
              <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handlePhotoUpload(e, 'oldPhoto')} />
              <ImageIcon size={32} style={{ margin: "0 auto 0.5rem auto", color: "var(--navy-blue)" }} />
              <h3 style={{ fontSize: "1rem", marginBottom: "0.2rem" }}>1989 Yılı (Eski) *</h3>
            </label>
          ) : (
            <div style={{ borderRadius: "8px", overflow: "hidden", position: "relative", border: "2px solid var(--gold)", height: "200px" }}>
              <img src={data.oldPhoto.url} alt="Eski Fotoğraf" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <button onClick={() => removePhoto('oldPhoto')} style={{ position: "absolute", top: "0.5rem", right: "0.5rem", backgroundColor: "rgba(0,0,0,0.5)", color: "#fff", border: "none", borderRadius: "50%", padding: "0.25rem", cursor: "pointer" }}><X size={16} /></button>
            </div>
          )}
        </div>
        
        {/* Current Photo */}
        <div style={{ position: "relative" }}>
          {!data.currentPhoto ? (
            <label style={{ display: "block", border: "2px dashed #D1D5DB", borderRadius: "8px", padding: "1.5rem", textAlign: "center", backgroundColor: "#FAFAFA", cursor: "pointer", height: "100%" }}>
              <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handlePhotoUpload(e, 'currentPhoto')} />
              <ImageIcon size={32} style={{ margin: "0 auto 0.5rem auto", color: "var(--navy-blue)" }} />
              <h3 style={{ fontSize: "1rem", marginBottom: "0.2rem" }}>Güncel Fotoğraf *</h3>
            </label>
          ) : (
            <div style={{ borderRadius: "8px", overflow: "hidden", position: "relative", border: "2px solid var(--gold)", height: "200px" }}>
              <img src={data.currentPhoto.url} alt="Güncel Fotoğraf" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <button onClick={() => removePhoto('currentPhoto')} style={{ position: "absolute", top: "0.5rem", right: "0.5rem", backgroundColor: "rgba(0,0,0,0.5)", color: "#fff", border: "none", borderRadius: "50%", padding: "0.25rem", cursor: "pointer" }}><X size={16} /></button>
            </div>
          )}
        </div>
      </div>

      <div className="form-group" style={{ marginBottom: "2rem" }}>
        <label className="form-label" style={{ color: "var(--navy-blue)" }}>Ekstra Kişisel Fotoğrafların (Kendi Sayfanda Görünür)</label>
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>Ailenle, çocuklarınla veya hobilerinle ilgili fotoğraflar (Opsiyonel, Çoklu seçim yapılabilir)</p>
        <label style={{ display: "block", border: "2px dashed var(--gold)", backgroundColor: "rgba(197, 160, 89, 0.05)", padding: "1.5rem", textAlign: "center", borderRadius: "8px", cursor: "pointer" }}>
          <input type="file" accept="image/*" multiple style={{ display: "none" }} onChange={(e) => handleMultiUpload(e, 'personalPhotos')} />
          <ImageIcon size={24} style={{ margin: "0 auto 0.5rem auto", color: "var(--gold)" }} />
          <span style={{ fontSize: "0.95rem", fontWeight: "500", color: "var(--navy-blue)" }}>Fotoğraf Seç...</span>
        </label>
        {data.personalPhotos && data.personalPhotos.length > 0 && (
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "1rem" }}>
            {data.personalPhotos.map((photo: any, index: number) => (
              <div key={index} style={{ width: "60px", height: "60px", borderRadius: "4px", overflow: "hidden", position: "relative", border: "1px solid #E5E7EB" }}>
                <img src={photo.url} alt="Kişisel" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <button onClick={() => removeMultiPhoto('personalPhotos', index)} style={{ position: "absolute", top: 0, right: 0, background: "red", color: "white", border: "none", fontSize: "10px", padding: "2px 4px", cursor: "pointer" }}>X</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="form-group">
        <label className="form-label" style={{ color: "var(--navy-blue)" }}>Ortak Arşiv Fotoğrafları (Tüm Sınıfın Galerisinde Görünür)</label>
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>Sınıfça çekilmiş siyah-beyaz kareler, okul gezileri vb. (Opsiyonel, Çoklu seçim yapılabilir)</p>
        <label style={{ display: "block", border: "2px dashed #D1D5DB", backgroundColor: "#FAFAFA", padding: "1.5rem", textAlign: "center", borderRadius: "8px", cursor: "pointer" }}>
          <input type="file" accept="image/*" multiple style={{ display: "none" }} onChange={(e) => handleMultiUpload(e, 'archivePhotos')} />
          <ImageIcon size={24} style={{ margin: "0 auto 0.5rem auto", color: "var(--text-muted)" }} />
          <span style={{ fontSize: "0.95rem", fontWeight: "500", color: "var(--text-muted)" }}>Arşiv Fotoğrafı Seç...</span>
        </label>
        {data.archivePhotos && data.archivePhotos.length > 0 && (
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "1rem" }}>
            {data.archivePhotos.map((photo: any, index: number) => (
              <div key={index} style={{ width: "60px", height: "60px", borderRadius: "4px", overflow: "hidden", position: "relative", border: "1px solid #E5E7EB" }}>
                <img src={photo.url} alt="Arşiv" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <button onClick={() => removeMultiPhoto('archivePhotos', index)} style={{ position: "absolute", top: 0, right: 0, background: "red", color: "white", border: "none", fontSize: "10px", padding: "2px 4px", cursor: "pointer" }}>X</button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

function Step3CurrentLife({ data, update }: { data: any, update: any }) {
  return (
    <div className="animate-fade-in">
      <h2 style={{ fontSize: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
        <BookOpen size={24} className="text-gold" />
        Bugünkü Hayatın
      </h2>
      
      <div className="form-group">
        <label className="form-label">Kendini Kısaca Anlat *</label>
        <textarea className="form-input" placeholder="Şu an neler yapıyorsun? Hayatın nasıl gidiyor? En az 30 karakter ile kendini anlatabilirsin..." required minLength={30} value={data.bio} onChange={(e) => update({ bio: e.target.value })}></textarea>
      </div>

      <div className="grid grid-cols-2">
        <div className="form-group">
          <label className="form-label">Hobiler *</label>
          <input type="text" className="form-input" placeholder="Nelerden hoşlanırsın?" required value={data.hobbies} onChange={(e) => update({ hobbies: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Meslek (İsteğe Bağlı)</label>
          <input type="text" className="form-input" placeholder="Meslek veya uğraşın" value={data.profession} onChange={(e) => update({ profession: e.target.value })} />
        </div>
        <div className="form-group" style={{ gridColumn: "1 / -1" }}>
          <label className="form-label">Sosyal Medya veya Web Siten (İsteğe Bağlı)</label>
          <input type="text" className="form-input" placeholder="Örn: instagram.com/kullaniciadi" value={data.socialMedia || ""} onChange={(e) => update({ socialMedia: e.target.value })} />
        </div>
      </div>
    </div>
  );
}

function Step4Memories({ data, update }: { data: any, update: any }) {
  return (
    <div className="animate-fade-in">
      <h2 style={{ fontSize: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
        <BookOpen size={24} className="text-gold" />
        Okul Anıları
      </h2>
      
      <div className="form-group">
        <label className="form-label">Okuldan Unutamadığın Bir Anı *</label>
        <textarea className="form-input" placeholder="Teneffüsler, öğretmenlerimiz, okul gezileri... Aklında kalan en güzel anıyı paylaşır mısın?" required value={data.schoolMemory} onChange={(e) => update({ schoolMemory: e.target.value })}></textarea>
      </div>

      <div className="form-group">
        <label className="form-label">Arkadaşlarına Vermek İstediğin Mesaj *</label>
        <textarea className="form-input" placeholder="Yıllar sonra tekrar bir araya geldiğin sınıf arkadaşlarına neler söylemek istersin?" required value={data.messageToFriends} onChange={(e) => update({ messageToFriends: e.target.value })}></textarea>
      </div>
      
      <div className="form-group">
        <label className="form-label">O Dönemki Lakabın (İsteğe Bağlı)</label>
        <input type="text" className="form-input" placeholder="Eğer varsa..." value={data.nickname} onChange={(e) => update({ nickname: e.target.value })} />
      </div>
    </div>
  );
}

function Step5Submit({ data, update }: { data: any, update: any }) {
  return (
    <div className="animate-fade-in">
      <h2 style={{ fontSize: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
        <CheckCircle size={24} className="text-gold" />
        Özet ve Onay
      </h2>

      {/* Summary Box */}
      <div style={{ backgroundColor: "#FAFAFA", border: "1px solid #D1D5DB", borderRadius: "8px", padding: "1.5rem", marginBottom: "2rem" }}>
        <h3 style={{ fontSize: "1.1rem", marginBottom: "1rem", color: "var(--navy-blue)", borderBottom: "1px solid #E5E7EB", paddingBottom: "0.5rem" }}>Girdiğin Bilgilerin Özeti</h3>
        
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", fontSize: "0.9rem" }}>
          <div><strong>Ad Soyad:</strong> {data.fullName || "-"}</div>
          <div><strong>E-posta:</strong> {data.email || "-"}</div>
          <div><strong>Telefon:</strong> {data.phone || "-"}</div>
          <div><strong>Konum:</strong> {data.location?.address || "-"}</div>
        </div>

        <div style={{ marginTop: "1rem", display: "flex", gap: "1rem" }}>
          {data.oldPhoto && (
            <div style={{ width: "80px", height: "80px", borderRadius: "4px", overflow: "hidden" }}>
              <img src={data.oldPhoto.url} alt="Eski" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          )}
          {data.currentPhoto && (
            <div style={{ width: "80px", height: "80px", borderRadius: "4px", overflow: "hidden" }}>
              <img src={data.currentPhoto.url} alt="Güncel" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          )}
          {!data.oldPhoto && !data.currentPhoto && (
            <div style={{ fontSize: "0.85rem", color: "red" }}>Fotoğraf yüklenmedi!</div>
          )}
        </div>

        <div style={{ marginTop: "1rem", fontSize: "0.9rem" }}>
          <strong>Hakkında:</strong> <p style={{ color: "var(--text-muted)", marginTop: "0.2rem" }}>{data.bio ? (data.bio.length > 50 ? data.bio.substring(0, 50) + "..." : data.bio) : "-"}</p>
        </div>
      </div>
      
      {/* Consent Box */}
      <div style={{ backgroundColor: "var(--warm-cream)", padding: "1.5rem", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
        <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: "1.5rem" }}>
          Lütfen son olarak aşağıdaki izinleri onaylayarak formu tamamla. Paylaştığınız bilgiler yalnızca bu proje kapsamında kullanılacaktır.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <label style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", cursor: "pointer" }}>
            <input type="checkbox" required checked={data.consents.photoUsage} onChange={(e) => update({ consents: { ...data.consents, photoUsage: e.target.checked } })} style={{ marginTop: "0.3rem", width: "16px", height: "16px" }} />
            <span style={{ fontSize: "0.95rem" }}>Fotoğraflarımın 5-F Anılar Albümünde kullanılmasına izin veriyorum. *</span>
          </label>
          <label style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", cursor: "pointer" }}>
            <input type="checkbox" required checked={data.consents.dataUsage} onChange={(e) => update({ consents: { ...data.consents, dataUsage: e.target.checked } })} style={{ marginTop: "0.3rem", width: "16px", height: "16px" }} />
            <span style={{ fontSize: "0.95rem" }}>Bilgilerimin albüm projesi için düzenlenerek kullanılmasına izin veriyorum. *</span>
          </label>
          <label style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", cursor: "pointer" }}>
            <input type="checkbox" checked={data.consents.mapVisibility} onChange={(e) => update({ consents: { ...data.consents, mapVisibility: e.target.checked } })} style={{ marginTop: "0.3rem", width: "16px", height: "16px" }} />
            <span style={{ fontSize: "0.95rem" }}>Şehrimin/Ülkemin mezunlar haritasında gösterilmesine izin veriyorum. (İsteğe bağlı)</span>
          </label>
        </div>
      </div>
    </div>
  );
}
