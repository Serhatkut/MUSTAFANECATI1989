"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin } from "lucide-react";
import { useLoadScript, GoogleMap, Marker, InfoWindow } from "@react-google-maps/api";

const libraries: ("places")[] = ["places"];

// Dummy alumni data for the map
const alumniData = [
  { id: 1, name: "Ahmet Yılmaz", city: "İstanbul", lat: 41.0082, lng: 28.9784, photo: "/patterns/cream-paper.png" },
  { id: 2, name: "Ayşe Demir", city: "Ankara", lat: 39.9334, lng: 32.8597, photo: "/patterns/cream-paper.png" },
  { id: 3, name: "Mehmet Kaya", city: "İzmir", lat: 38.4192, lng: 27.1287, photo: "/patterns/cream-paper.png" },
  { id: 4, name: "Zeynep Çelik", city: "Bursa", lat: 40.1826, lng: 29.0669, photo: "/patterns/cream-paper.png" },
  { id: 5, name: "Ali Can", city: "Londra, UK", lat: 51.5074, lng: -0.1278, photo: "/patterns/cream-paper.png" },
];

export default function Harita() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: apiKey,
    libraries,
  });

  const [selectedAlumni, setSelectedAlumni] = useState<any>(null);

  return (
    <div className="container" style={{ padding: "4rem 1.5rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <Link href="/hub" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--navy-blue)", fontWeight: "500" }}>
          <ArrowLeft size={18} />
          Ana Sayfaya Dön
        </Link>
      </div>

      <div style={{ textAlign: "center", marginBottom: "3rem" }}>
        <div style={{ display: "inline-block", backgroundColor: "var(--warm-cream)", padding: "1.5rem", borderRadius: "50%", marginBottom: "1.5rem", border: "2px solid var(--gold)" }}>
          <MapPin size={40} className="text-navy" />
        </div>
        <h1 style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>Mezunlar Haritası</h1>
        <p style={{ fontSize: "1.1rem", color: "var(--text-muted)", maxWidth: "600px", margin: "0 auto" }}>
          5-F sınıfı yıllar sonra dünyanın dört bir yanına dağıldı. Kimin nerede yaşadığını bu harita üzerinden görebilirsin.
        </p>
      </div>

      <div className="card" style={{ padding: "0", overflow: "hidden", height: "600px", border: "1px solid var(--border-color)", position: "relative" }}>
        {!isLoaded ? (
          <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#FAFAFA" }}>
            <p style={{ fontSize: "1.1rem", color: "var(--text-muted)" }}>Harita yükleniyor...</p>
          </div>
        ) : loadError ? (
          <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#FAFAFA" }}>
            <p style={{ fontSize: "1.1rem", color: "red" }}>Harita yüklenirken bir hata oluştu.</p>
          </div>
        ) : (
          <GoogleMap
            mapContainerStyle={{ width: "100%", height: "100%" }}
            center={{ lat: 39.0, lng: 35.0 }} // Center of Turkey roughly
            zoom={5}
            options={{ 
              disableDefaultUI: false,
              styles: [
                {
                  featureType: "water",
                  elementType: "geometry",
                  stylers: [{ color: "#e9e9e9" }, { lightness: 17 }]
                },
                {
                  featureType: "landscape",
                  elementType: "geometry",
                  stylers: [{ color: "#f5f5f5" }, { lightness: 20 }]
                },
                {
                  featureType: "road.highway",
                  elementType: "geometry.fill",
                  stylers: [{ color: "#ffffff" }, { lightness: 17 }]
                },
                {
                  featureType: "road.highway",
                  elementType: "geometry.stroke",
                  stylers: [{ color: "#ffffff" }, { lightness: 29 }, { weight: 0.2 }]
                },
                {
                  featureType: "road.arterial",
                  elementType: "geometry",
                  stylers: [{ color: "#ffffff" }, { lightness: 18 }]
                },
                {
                  featureType: "road.local",
                  elementType: "geometry",
                  stylers: [{ color: "#ffffff" }, { lightness: 16 }]
                },
                {
                  featureType: "poi",
                  elementType: "geometry",
                  stylers: [{ color: "#f5f5f5" }, { lightness: 21 }]
                },
                {
                  featureType: "poi.park",
                  elementType: "geometry",
                  stylers: [{ color: "#dedede" }, { lightness: 21 }]
                },
                {
                  elementType: "labels.text.stroke",
                  stylers: [{ visibility: "on" }, { color: "#ffffff" }, { lightness: 16 }]
                },
                {
                  elementType: "labels.text.fill",
                  stylers: [{ saturation: 36 }, { color: "#333333" }, { lightness: 40 }]
                },
                {
                  elementType: "labels.icon",
                  stylers: [{ visibility: "off" }]
                },
                {
                  featureType: "transit",
                  elementType: "geometry",
                  stylers: [{ color: "#f2f2f2" }, { lightness: 19 }]
                },
                {
                  featureType: "administrative",
                  elementType: "geometry.fill",
                  stylers: [{ color: "#fefefe" }, { lightness: 20 }]
                },
                {
                  featureType: "administrative",
                  elementType: "geometry.stroke",
                  stylers: [{ color: "#fefefe" }, { lightness: 17 }, { weight: 1.2 }]
                }
              ]
            }}
          >
            {alumniData.map((alumni) => (
              <Marker
                key={alumni.id}
                position={{ lat: alumni.lat, lng: alumni.lng }}
                onClick={() => setSelectedAlumni(alumni)}
                icon={{
                  url: "http://maps.google.com/mapfiles/ms/icons/yellow-dot.png"
                }}
              />
            ))}

            {selectedAlumni && (
              <InfoWindow
                position={{ lat: selectedAlumni.lat, lng: selectedAlumni.lng }}
                onCloseClick={() => setSelectedAlumni(null)}
              >
                <div style={{ padding: "0.5rem", textAlign: "center", minWidth: "120px" }}>
                  <div style={{ width: "50px", height: "50px", borderRadius: "50%", backgroundColor: "var(--sepia)", margin: "0 auto 0.5rem auto", overflow: "hidden", border: "2px solid var(--gold)" }}>
                    <img src={selectedAlumni.photo} alt={selectedAlumni.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <h4 style={{ margin: "0 0 0.2rem 0", color: "var(--navy-blue)", fontSize: "1rem" }}>{selectedAlumni.name}</h4>
                  <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-muted)" }}>{selectedAlumni.city}</p>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        )}
      </div>
      
      <div style={{ marginTop: "2rem", display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "center" }}>
        <div style={{ backgroundColor: "#FAFAFA", padding: "1rem 2rem", borderRadius: "50px", fontSize: "0.9rem", color: "var(--text-muted)", border: "1px solid var(--border-color)" }}>
          <strong style={{ color: "var(--navy-blue)" }}>Gizlilik Notu:</strong> Haritada yalnızca şehir/ülke gibi yaklaşık konumlar gösterilmektedir. Kesin adres bilgisi kimseyle paylaşılmaz.
        </div>
      </div>
    </div>
  );
}
