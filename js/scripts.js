import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// 1. Firebase Başlatma (Çift başlatma hatasını önler)
const firebaseConfig = {
    apiKey: "AIzaSyCNdL7SZ7WSVWyvku_VRaKvuxKRsJGXHSk",
    authDomain: "cekbildir.firebaseapp.com",
    projectId: "cekbildir",
    storageBucket: "cekbildir.firebasestorage.app",
    messagingSenderId: "752799633825",
    appId: "1:752799633825:web:18a43f249381589ad37be0"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

// Firestore REST API Adresi (Ağ/ISS engellerine takılmadan doğrudan HTTPS ile çalışır)
const KOLEKSIYON_ADI = "bildirimler";
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/cekbildir/databases/(default)/documents/${KOLEKSIYON_ADI}`;

let aktifKullanici = null;
onAuthStateChanged(auth, (user) => {
    aktifKullanici = user;
});

function arayuzuBaslat() {
    // Navbar küçültme
    const navbarShrink = function () {
        const navbarCollapsible = document.body.querySelector("#mainNav");
        if (!navbarCollapsible) return;
        if (window.scrollY === 0) {
            navbarCollapsible.classList.remove("navbar-shrink");
        } else {
            navbarCollapsible.classList.add("navbar-shrink");
        }
    };
    navbarShrink();
    document.addEventListener("scroll", navbarShrink);

    // Harita kontrolü
    const mapDiv = document.getElementById("map");
    if (!mapDiv || typeof L === "undefined") return;

    const elazigMerkez = [38.6748, 39.2225];
    let secilenLat = elazigMerkez[0];
    let secilenLng = elazigMerkez[1];
    let sikistirilmisFotoBase64 = "";

    const map = L.map("map", {
        zoomControl: false
    }).setView(elazigMerkez, 13);

    L.control.zoom({
        position: "bottomright"
    }).addTo(map);

    const sokakHaritasi = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap | ÇekBildir 2026"
    });

    const uyduHaritasi = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 19,
        attribution: "Tiles &copy; Esri | ÇekBildir 2026"
    });

    sokakHaritasi.addTo(map);
    let uyduAktif = false;

    setTimeout(() => map.invalidateSize(), 250);

    // Uydu / Harita geçişi
    const katmanBtn = document.getElementById("katman-degistir-btn");
    if (katmanBtn) {
        katmanBtn.addEventListener("click", function () {
            if (!uyduAktif) {
                map.removeLayer(sokakHaritasi);
                uyduHaritasi.addTo(map);
                katmanBtn.innerHTML = '<i class="fas fa-map"></i> Harita Görünümü';
                katmanBtn.classList.replace("btn-light", "btn-dark");
                uyduAktif = true;
            } else {
                map.removeLayer(uyduHaritasi);
                sokakHaritasi.addTo(map);
                katmanBtn.innerHTML = '<i class="fas fa-satellite"></i> Uydu Görünümü';
                katmanBtn.classList.replace("btn-dark", "btn-light");
                uyduAktif = false;
            }
        });
    }

    let secimMarker = L.marker(elazigMerkez)
        .addTo(map)
        .bindPopup("<b>Elazığ Merkez</b><br>Bildirim eklemek için haritada bir noktaya tıklayın.");
    let dogrulukDairesi = null;
    const kayitliBildirimKatmani = L.layerGroup().addTo(map);

    const durumEtiketi = document.getElementById("secilen-konum");
    function durumYaz(metin) {
        if (durumEtiketi) durumEtiketi.innerText = metin;
    }

    function koordinatGuncelle(lat, lng) {
        secilenLat = Number(lat);
        secilenLng = Number(lng);
        const koordinatMetni = document.getElementById("bildirim-koordinat-metni");
        if (koordinatMetni) {
            koordinatMetni.innerText = `${secilenLat.toFixed(5)}, ${secilenLng.toFixed(5)}`;
        }
    }

    function haritayiOdakla(lat, lng, zoom, baslik, altMetin, daireYaricapi = 0) {
        if (dogrulukDairesi) {
            map.removeLayer(dogrulukDairesi);
            dogrulukDairesi = null;
        }

        koordinatGuncelle(lat, lng);
        map.flyTo([lat, lng], zoom, { duration: 1.1 });

        secimMarker
            .setLatLng([lat, lng])
            .setPopupContent(`<b>${baslik}</b><br><small>${altMetin}</small>`)
            .openPopup();

        if (daireYaricapi > 0) {
            dogrulukDairesi = L.circle([lat, lng], {
                radius: daireYaricapi,
                color: "#198754",
                fillColor: "#198754",
                fillOpacity: 0.15
            }).addTo(map);
        }
    }

    // Su / Baraj alanı kontrolü
    async function suAlaniKontrolEt(lat, lng) {
        const denizKutusu = document.getElementById("deniz-uyari-kutusu");
        const denizOnay = document.getElementById("deniz-bildirimi-onay");
        if (!denizKutusu) return;

        denizKutusu.classList.add("d-none");
        if (denizOnay) denizOnay.checked = false;

        try {
            const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=14`;
            const res = await fetch(url, { headers: { "Accept-Language": "tr" } });
            const data = await res.json();
            const metin = JSON.stringify(data).toLowerCase();
            const suKelimeleri = ["water", "reservoir", "lake", "dam", "river", "baraj", "göl", "nehir", "dere", "deniz"];

            if (suKelimeleri.some((k) => metin.includes(k))) {
                denizKutusu.classList.remove("d-none");
            }
        } catch {}
    }

    // Haritaya tıklanınca noktayı seç ve Sorun Bildir panelini aç
    map.on("click", function (e) {
        const lat = e.latlng.lat;
        const lng = e.latlng.lng;

        if (dogrulukDairesi) {
            map.removeLayer(dogrulukDairesi);
            dogrulukDairesi = null;
        }

        koordinatGuncelle(lat, lng);

        secimMarker
            .setLatLng(e.latlng)
            .setPopupContent(`<b>Seçilen Nokta</b><br>Enlem: ${lat.toFixed(5)}, Boylam: ${lng.toFixed(5)}`)
            .openPopup();

        durumYaz(`Seçilen Konum: ${lat.toFixed(5)}, ${lng.toFixed(5)}`);

        const panel = document.getElementById("sorun-bildir-panel");
        if (panel) panel.classList.remove("d-none");

        suAlaniKontrolEt(lat, lng);
    });

    // Panel kapatma
    document.getElementById("sorun-kapat-btn")?.addEventListener("click", () => {
        document.getElementById("sorun-bildir-panel")?.classList.add("d-none");
    });

    // Fotoğraf seçme ve sıkıştırma (Firestore sınırına uygun hale getirir)
    const fotoInput = document.getElementById("sorun-fotograf-input");
    const onizlemeKutusu = document.getElementById("fotograf-onizleme-kutusu");
    const onizlemeImg = document.getElementById("fotograf-onizleme-img");
    const fotoKaldirBtn = document.getElementById("fotograf-kaldir-btn");

    function fotografiSifirla() {
        sikistirilmisFotoBase64 = "";
        if (fotoInput) fotoInput.value = "";
        if (onizlemeImg) onizlemeImg.src = "";
        if (onizlemeKutusu) onizlemeKutusu.classList.add("d-none");
    }

    if (fotoInput) {
        fotoInput.addEventListener("change", function () {
            const dosya = this.files && this.files[0];
            if (!dosya) return;

            const okuyucu = new FileReader();
            okuyucu.onload = function (ev) {
                const img = new Image();
                img.onload = function () {
                    const canvas = document.createElement("canvas");
                    const maxGenislik = 700;
                    let w = img.width;
                    let h = img.height;

                    if (w > maxGenislik) {
                        h = Math.round((h * maxGenislik) / w);
                        w = maxGenislik;
                    }

                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0, w, h);

                    sikistirilmisFotoBase64 = canvas.toDataURL("image/jpeg", 0.65);
                    if (onizlemeImg) onizlemeImg.src = sikistirilmisFotoBase64;
                    if (onizlemeKutusu) onizlemeKutusu.classList.remove("d-none");
                };
                img.src = ev.target.result;
            };
            okuyucu.readAsDataURL(dosya);
        });
    }

    if (fotoKaldirBtn) {
        fotoKaldirBtn.addEventListener("click", fotografiSifirla);
    }

    // Haritaya bildirim pini ekleme yardımcısı
    function haritayaBildirimPiniEkle(kayit) {
        if (!kayit.lat || !kayit.lng) return;

        const renk = kayit.suBildirimi ? "#0dcaf0" : "#dc3545";
        const ikon = L.divIcon({
            className: "custom-pin",
            html: `<div style="background:${renk}; width:16px; height:16px; border-radius:50%; border:2px solid #fff; box-shadow:0 0 6px rgba(0,0,0,0.5);"></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        });

        const tarihMetni = kayit.tarih ? new Date(kayit.tarih).toLocaleString("tr-TR") : "";
        const fotoHtml = kayit.fotoUrl
            ? `<img src="${kayit.fotoUrl}" style="width:100%; max-height:130px; object-fit:cover; border-radius:6px; margin-bottom:6px;">`
            : "";

        L.marker([kayit.lat, kayit.lng], { icon: ikon })
            .addTo(kayitliBildirimKatmani)
            .bindPopup(`
                <div style="min-width:190px; max-width:240px;">
                    ${fotoHtml}
                    <div class="fw-bold mb-1">${kayit.suBildirimi ? "Su / Kıyı Bildirimi" : "Sorun Bildirimi"}</div>
                    <div class="small mb-1">${kayit.aciklama || "Açıklama girilmemiş"}</div>
                    <div class="text-muted" style="font-size:11px;">${tarihMetni}</div>
                </div>
            `);
    }

    // Firebase Firestore'dan kayıtlı bildirimleri çek ve haritada göster
    async function kayitliBildirimleriYukle() {
        try {
            const token = aktifKullanici ? await aktifKullanici.getIdToken() : "";
            const res = await fetch(FIRESTORE_BASE, {
                cache: "no-store",
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            if (!res.ok) return;

            const data = await res.json();
            kayitliBildirimKatmani.clearLayers();

            (data.documents || []).forEach((docItem) => {
                const f = docItem.fields || {};
                const lat = f.lat?.doubleValue ?? Number(f.lat?.integerValue || f.lat?.stringValue || 0);
                const lng = f.lng?.doubleValue ?? Number(f.lng?.integerValue || f.lng?.stringValue || 0);
                const aciklama = f.aciklama?.stringValue || f.yazi?.stringValue || "";
                const fotoUrl = f.fotoUrl?.stringValue || f.fotograf?.stringValue || "";
                const suBildirimi = Boolean(f.suBildirimi?.booleanValue);
                const tarih = f.tarih?.stringValue || "";

                if (lat && lng) {
                    haritayaBildirimPiniEkle({ lat, lng, aciklama, fotoUrl, suBildirimi, tarih });
                }
            });
        } catch (err) {
            console.error("Bildirimler yüklenemedi:", err);
        }
    }

    // "Bildirimi Gönder" Butonu (Firebase Firestore'a Kayıt)
    const gonderBtn = document.getElementById("sorun-gonder-btn");
    if (gonderBtn) {
        gonderBtn.addEventListener("click", async function () {
            const aciklama = (document.getElementById("sorun-yazi-input")?.value || "").trim();
            const denizKutusu = document.getElementById("deniz-uyari-kutusu");
            const denizOnay = document.getElementById("deniz-bildirimi-onay");
            const suAlaniMi = denizKutusu && !denizKutusu.classList.contains("d-none");

            if (suAlaniMi && denizOnay && !denizOnay.checked) {
                alert("Seçilen nokta su/baraj alanında görünüyor. Devam etmek için 'Su / Kıyı Bildirimi olarak gönder' kutucuğunu işaretleyin.");
                return;
            }

            if (!aciklama && !sikistirilmisFotoBase64) {
                alert("Lütfen bildirim göndermek için en az bir fotoğraf ekleyin veya sorunu yazın.");
                return;
            }

            gonderBtn.disabled = true;
            gonderBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Gönderiliyor...';

            try {
                const token = aktifKullanici ? await aktifKullanici.getIdToken() : "";
                const tarih = new Date().toISOString();
                const gonderen = aktifKullanici?.email || "anonim";

                const res = await fetch(FIRESTORE_BASE, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...(token ? { Authorization: `Bearer ${token}` } : {})
                    },
                    body: JSON.stringify({
                        fields: {
                            lat: { doubleValue: secilenLat },
                            lng: { doubleValue: secilenLng },
                            aciklama: { stringValue: aciklama },
                            fotoUrl: { stringValue: sikistirilmisFotoBase64 },
                            suBildirimi: { booleanValue: Boolean(suAlaniMi) },
                            kullanici: { stringValue: gonderen },
                            tarih: { stringValue: tarih }
                        }
                    })
                });

                const sonuc = await res.json();
                if (!res.ok) {
                    throw new Error(sonuc.error?.message || `HTTP ${res.status}`);
                }

                haritayaBildirimPiniEkle({
                    lat: secilenLat,
                    lng: secilenLng,
                    aciklama,
                    fotoUrl: sikistirilmisFotoBase64,
                    suBildirimi: Boolean(suAlaniMi),
                    tarih
                });

                // Formu temizle ve paneli kapat
                const yaziInput = document.getElementById("sorun-yazi-input");
                if (yaziInput) yaziInput.value = "";
                fotografiSifirla();
                document.getElementById("sorun-bildir-panel")?.classList.add("d-none");

                durumYaz("Bildiriminiz başarıyla kaydedildi!");
                alert("Bildiriminiz haritaya eklendi!");
            } catch (err) {
                alert("Bildirim gönderilemedi: " + err.message);
            } finally {
                gonderBtn.disabled = false;
                gonderBtn.innerHTML = '<i class="fas fa-paper-plane me-1"></i>Bildirimi Gönder';
            }
        });
    }

    // "Konumum" Butonu + IP Yedeği
    async function ipKonumunaGit(sebep) {
        try {
            const res = await fetch("https://ipwho.is/");
            const veri = await res.json();
            if (veri && veri.success && veri.latitude && veri.longitude) {
                haritayiOdakla(
                    veri.latitude,
                    veri.longitude,
                    13,
                    `Konumunuz (${veri.city || "Türkiye"})`,
                    "Bildirim eklemek için haritadan nokta seçin."
                );
                durumYaz(`${sebep} Ağ konumu: ${veri.city} (${veri.latitude.toFixed(4)}, ${veri.longitude.toFixed(4)})`);
                return;
            }
        } catch {}
        durumYaz(`${sebep} Haritadan manuel nokta seçebilirsiniz.`);
    }

    function mevcutKonumaGit() {
        durumYaz("Mevcut konumunuz bulunuyor...");
        if (!navigator.geolocation) {
            ipKonumunaGit("Tarayıcı GPS desteklemiyor.");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            function (pozisyon) {
                const lat = pozisyon.coords.latitude;
                const lng = pozisyon.coords.longitude;
                const dogruluk = pozisyon.coords.accuracy;

                haritayiOdakla(
                    lat,
                    lng,
                    16,
                    "Mevcut Konumunuz",
                    `Doğruluk: ~${Math.round(dogruluk)} metre`,
                    dogruluk
                );
                durumYaz(`Mevcut Konumunuz: ${lat.toFixed(5)}, ${lng.toFixed(5)}`);
            },
            function (hata) {
                const sebep = hata.code === hata.PERMISSION_DENIED
                    ? "Tarayıcı konum izni kapalı."
                    : "Cihaz GPS konumu alınamadı.";
                ipKonumunaGit(sebep);
            },
            {
                enableHighAccuracy: false,
                timeout: 5000,
                maximumAge: 60000
            }
        );
    }

    // "Git" Butonu (İl / İlçe Arama)
    async function konumaGit() {
        const inputEl = document.getElementById("il-ilce-input");
        const hamArama = inputEl ? inputEl.value.trim() : "";

        if (!hamArama) {
            alert("Lütfen bir il veya ilçe adı girin (Örn: Elazığ/Palu).");
            return;
        }

        let sorgu = hamArama;
        if (hamArama.includes("/")) {
            const parcalar = hamArama.split("/").map((s) => s.trim()).filter(Boolean);
            sorgu = parcalar.length >= 2 ? `${parcalar[1]}, ${parcalar[0]}` : parcalar[0];
        }

        durumYaz(`"${hamArama}" aranıyor...`);

        try {
            const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(sorgu)}&countrycodes=tr&limit=1`;
            const response = await fetch(url, { headers: { "Accept-Language": "tr" } });
            const data = await response.json();

            if (data && data.length > 0) {
                const lat = parseFloat(data[0].lat);
                const lon = parseFloat(data[0].lon);
                haritayiOdakla(lat, lon, 14, hamArama, data[0].display_name);
                durumYaz(`Konum: ${hamArama} (${lat.toFixed(5)}, ${lon.toFixed(5)})`);
            } else {
                durumYaz(`"${hamArama}" bulunamadı.`);
            }
        } catch {
            durumYaz("Arama servisine bağlanılamadı.");
        }
    }

    document.getElementById("konum-ara-btn")?.addEventListener("click", konumaGit);
    document.getElementById("mevcut-konum-btn")?.addEventListener("click", mevcutKonumaGit);
    document.getElementById("il-ilce-input")?.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
            e.preventDefault();
            konumaGit();
        }
    });

    kayitliBildirimleriYukle();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", arayuzuBaslat);
} else {
    arayuzuBaslat();
}
