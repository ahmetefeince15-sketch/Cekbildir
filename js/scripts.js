import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { initializeFirestore, collection, addDoc, onSnapshot, query, limit, doc, deleteDoc, updateDoc, arrayUnion, arrayRemove } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyCNdL7SZ7WSVWyvku_VRaKvuxKRsJGXHSk",
    authDomain: "cekbildir.firebaseapp.com",
    databaseURL: "https://cekbildir-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "cekbildir",
    storageBucket: "cekbildir.firebasestorage.app",
    messagingSenderId: "752799633825",
    appId: "1:752799633825:web:18a43f249381589ad37be0",
    measurementId: "G-X36H5ZD2Z4"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = initializeFirestore(app, {
    experimentalForceLongPolling: true
}, "default");

let aktifAuthKullanici = null;
onAuthStateChanged(auth, (user) => {
    aktifAuthKullanici = user;
});

// Aynı kişinin art arda basmasını önlemek için benzersiz kullanıcı kimliği
function kullaniciBilgisiGetir() {
    if (aktifAuthKullanici && aktifAuthKullanici.uid) {
        const ad = aktifAuthKullanici.email
            ? aktifAuthKullanici.email.split("@")[0]
            : "Üye";
        return { uid: aktifAuthKullanici.uid, ad };
    }
    let yerelId = localStorage.getItem("cekbildir_ziyaretci_id");
    if (!yerelId) {
        yerelId = "misafir_" + Math.random().toString(36).substring(2, 11);
        localStorage.setItem("cekbildir_ziyaretci_id", yerelId);
    }
    return { uid: yerelId, ad: "Kullanıcı" };
}

function htmlGuvenli(metin = "") {
    return String(metin)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function uygulamayiBaslat() {
    // 1. Navbar küçültme ve mobil menü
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

    const mainNav = document.body.querySelector("#mainNav");
    if (mainNav && typeof bootstrap !== "undefined") {
        new bootstrap.ScrollSpy(document.body, {
            target: "#mainNav",
            rootMargin: "0px 0px -40%"
        });
    }

    const navbarToggler = document.body.querySelector(".navbar-toggler");
    document.querySelectorAll("#navbarResponsive .nav-link").forEach((navItem) => {
        navItem.addEventListener("click", () => {
            if (navbarToggler && window.getComputedStyle(navbarToggler).display !== "none") {
                navbarToggler.click();
            }
        });
    });

    // 2. Harita kontrolü
    const mapDiv = document.getElementById("map");
    if (!mapDiv || typeof L === "undefined") return;

    const varsayilanKoordinat = [38.6810, 39.2264];

    const elazigSinirlari = L.latLngBounds(
        [38.12, 38.45],
        [39.28, 40.38]
    );

    const elazigIlceleri = {
        "merkez": { ad: "Elazığ Merkez", coords: [38.6810, 39.2264], zoom: 13, ozet: "İlin idari ve kültürel merkezi.", mahalleler: ["İzzetpaşa", "Sürsürü", "Ataşehir"], oneCikanlar: ["Harput Kalesi"], merkezeUzaklik: "0 km" },
        "agin": { ad: "Ağın", coords: [38.9436, 38.7164], zoom: 14, ozet: "Keban Baraj Gölü kıyısında sakin ilçe.", mahalleler: ["Merkez", "Bademli"], oneCikanlar: ["Ağın Leblebisi"], merkezeUzaklik: "~68 km" },
        "alacakaya": { ad: "Alacakaya", coords: [38.7139, 40.1456], zoom: 14, ozet: "Krom ve mermer kaynaklarıyla bilinir.", mahalleler: ["Merkez", "Esenlik"], oneCikanlar: ["Krom Madenleri"], merkezeUzaklik: "~105 km" },
        "aricak": { ad: "Arıcak", coords: [38.5833, 40.1333], zoom: 14, ozet: "Yüksek rakımlı dağlık ilçe.", mahalleler: ["Merkez", "Bükardı"], oneCikanlar: ["Yaylalar"], merkezeUzaklik: "~118 km" },
        "baskil": { ad: "Baskil", coords: [38.5667, 38.8167], zoom: 14, ozet: "Kayısı üretimiyle öne çıkar.", mahalleler: ["Merkez", "Akuşağı"], oneCikanlar: ["Saklıkap Kanyonu"], merkezeUzaklik: "~42 km" },
        "karakocan": { ad: "Karakoçan", coords: [38.9500, 40.0167], zoom: 14, ozet: "Termal kaynakları bulunur.", mahalleler: ["Merkez", "Sarıcan"], oneCikanlar: ["Kaplıcalar"], merkezeUzaklik: "~102 km" },
        "keban": { ad: "Keban", coords: [38.7950, 38.7450], zoom: 14, ozet: "Keban Barajı ile ünlüdür.", mahalleler: ["Merkez", "Fırat"], oneCikanlar: ["Hidroelektrik Santrali"], merkezeUzaklik: "~46 km" },
        "kovancilar": { ad: "Kovancılar", coords: [38.7208, 39.8736], zoom: 14, ozet: "Ticaret ve tarım ilçesi.", mahalleler: ["Merkez", "Çakırkaş"], oneCikanlar: ["Ulaşım Kavşağı"], merkezeUzaklik: "~72 km" },
        "maden": { ad: "Maden", coords: [38.3917, 39.6750], zoom: 14, ozet: "Tarihi madencilik geçmişi.", mahalleler: ["Merkez", "Gezin"], oneCikanlar: ["Dicle Nehri Kaynağı"], merkezeUzaklik: "~80 km" },
        "palu": { ad: "Palu", coords: [38.6917, 39.9667], zoom: 14, ozet: "Murat Nehri kıyısında tarihi ilçe.", mahalleler: ["Merkez", "Yeni"], oneCikanlar: ["Palu Kalesi"], merkezeUzaklik: "~75 km" },
        "sivrice": { ad: "Sivrice", coords: [38.4500, 39.3167], zoom: 14, ozet: "Hazar Gölü turizm merkezi.", mahalleler: ["Merkez", "Hazar"], oneCikanlar: ["Hazar Gölü"], merkezeUzaklik: "~30 km" }
    };

    const map = L.map("map", {
        zoomControl: false,
        minZoom: 9,
        maxBounds: elazigSinirlari,
        maxBoundsViscosity: 1.0
    }).setView(varsayilanKoordinat, 13);

    L.control.zoom({ position: "bottomright" }).addTo(map);
    setTimeout(() => map.invalidateSize(), 200);

    const sokakHaritasi = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap | ÇekBildir Elazığ 2026"
    });

    const uyduGorseli = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 19,
        attribution: "Tiles &copy; Esri"
    });

    const yerEtiketleri = L.tileLayer("https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png", {
        maxZoom: 19,
        subdomains: "abcd"
    });

    const esriSinirVeYerler = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 19
    });

    const uyduHaritasi = L.layerGroup([uyduGorseli, esriSinirVeYerler, yerEtiketleri]);
    sokakHaritasi.addTo(map);
    let uyduAktif = false;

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

    let marker = L.marker(varsayilanKoordinat).addTo(map).bindPopup("<b>Elazığ Haritası</b>");
    let dogrulukDairesi = null;

    const secilenKonumEtiketi = document.getElementById("secilen-konum");
    function altDurumYaz(metin) {
        if (secilenKonumEtiketi) {
            secilenKonumEtiketi.innerText = metin;
        }
    }
    altDurumYaz("Haritadan bir nokta seçin veya Konumum'a basın");

    function metniNormalizeEt(metin = "") {
        return metin
            .toLocaleLowerCase("tr")
            .replace(/ı/g, "i")
            .replace(/ğ/g, "g")
            .replace(/ü/g, "u")
            .replace(/ş/g, "s")
            .replace(/ö/g, "o")
            .replace(/ç/g, "c");
    }

    function ilceDetayKutusunuGetir() {
        let kart = document.getElementById("ilce-detay-karti");
        if (!kart) {
            const aramaInput = document.getElementById("il-ilce-input");
            kart = document.createElement("div");
            kart.id = "ilce-detay-karti";
            kart.className = "card shadow-sm mt-2 d-none";
            kart.style.zIndex = "2000";
            if (aramaInput && aramaInput.parentElement) {
                aramaInput.parentElement.insertAdjacentElement("afterend", kart);
            } else {
                document.body.appendChild(kart);
            }
        }
        return kart;
    }

    function ilceDetayiniEkrandaGoster(bilgi) {
        const kart = ilceDetayKutusunuGetir();
        const mahalleler = (bilgi.mahalleler || []).map(m => `<span class="badge bg-light text-dark border me-1 mb-1">${m}</span>`).join("");
        const oneCikanlar = (bilgi.oneCikanlar || []).map(i => `<li class="small mb-1"><i class="fas fa-check-circle text-success me-1"></i>${i}</li>`).join("");

        kart.classList.remove("d-none");
        kart.innerHTML = `
            <div class="card-body p-3">
                <div class="d-flex justify-content-between align-items-start mb-2">
                    <div>
                        <h6 class="card-title mb-0 fw-bold">${bilgi.ad}</h6>
                        <small class="text-muted">Uzaklık: ${bilgi.merkezeUzaklik}</small>
                    </div>
                    <button type="button" class="btn-close" aria-label="Kapat" id="ilce-detay-kapat-btn"></button>
                </div>
                <p class="small text-secondary mb-2">${bilgi.ozet}</p>
                <div class="mb-2"><div class="small fw-semibold mb-1">Öne Çıkanlar:</div><ul class="list-unstyled mb-0">${oneCikanlar}</ul></div>
                <div><div class="small fw-semibold mb-1">Mahalleler:</div><div>${mahalleler}</div></div>
            </div>
        `;
        const kapatBtn = document.getElementById("ilce-detay-kapat-btn");
        if (kapatBtn) kapatBtn.addEventListener("click", () => kart.classList.add("d-none"));
    }

    // --- 30 GÜNLÜK SÜREYE GÖRE RENK VE ETİKET BELİRLEME ---
    function sorunDurumunuBul(tarihStr) {
        if (!tarihStr) return { renk: "#ffffff", ad: "Beyaz", sinir: "#333333" };
        const olusturmaZamani = new Date(tarihStr).getTime();
        const simdi = new Date().getTime();
        const gecenGun = (simdi - olusturmaZamani) / (1000 * 60 * 60 * 24);

        if (gecenGun <= 6) return { renk: "#ffffff", ad: "Beyaz", sinir: "#333333" };
        if (gecenGun <= 12) return { renk: "#198754", ad: "Yeşil", sinir: "#ffffff" };
        if (gecenGun <= 18) return { renk: "#ffc107", ad: "Sarı", sinir: "#ffffff" };
        if (gecenGun <= 24) return { renk: "#fd7e14", ad: "Turuncu", sinir: "#ffffff" };
        return { renk: "#dc3545", ad: "Kırmızı", sinir: "#ffffff" };
    }

    const yasakliKokler = ["amk", "aq", "mk", "oç", "piç", "sik", "siktir", "göt", "orospu"];
    function metniFiltrele(metin) {
        const ham = (metin || "").trim();
        if (!ham) return { gecerli: false, sebep: "Metin boş olamaz." };
        const norm = metniNormalizeEt(ham);
        const kufurVar = yasakliKokler.some(k => norm.includes(k));
        if (kufurVar) return { gecerli: false, sebep: "Argo ifade içeremez." };
        return { gecerli: true, sebep: "" };
    }

    function resmiSikistir(dosya, callback) {
        const reader = new FileReader();
        reader.onload = function (olay) {
            const img = new Image();
            img.onload = function () {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                let w = img.width, h = img.height;
                const max = 800;
                if (w > h && w > max) { h *= max / w; w = max; }
                else if (h >= w && h > max) { w *= max / h; h = max; }
                canvas.width = w;
                canvas.height = h;
                ctx.drawImage(img, 0, 0, w, h);
                callback(canvas.toDataURL("image/jpeg", 0.7));
            };
            img.src = olay.target.result;
        };
        reader.readAsDataURL(dosya);
    }

    // --- YORUM PENCERESİ (MODAL) OLUŞTURMA VE YÖNETİMİ ---
    let aktifYorumBildirimId = null;
    const bildirimKayitlari = new Map();

    function yorumPenceresiniOlustur() {
        if (document.getElementById("yorum-overlay")) return;

        const overlay = document.createElement("div");
        overlay.id = "yorum-overlay";
        overlay.className = "d-none";
        overlay.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 2200; display: flex; align-items: center; justify-content: center; padding: 16px;";

        overlay.innerHTML = `
            <div class="card shadow-lg border-0 w-100" style="max-width: 460px; border-radius: 16px; overflow: hidden;">
                <div class="card-header bg-dark text-white d-flex justify-content-between align-items-center py-3 px-3">
                    <h6 class="mb-0 fw-bold">
                        <i class="fas fa-comments text-warning me-2"></i>Şikayet ve Yorumlar
                    </h6>
                    <button type="button" id="yorum-pencere-kapat" class="btn-close btn-close-white" aria-label="Kapat"></button>
                </div>

                <!-- Üst Kısım: Şikayetin Ne Olduğu -->
                <div id="yorum-sikayet-ozet" class="p-3 bg-light border-bottom"></div>

                <!-- Orta Kısım: Yorumlar veya "Yorum yok" -->
                <div id="yorum-listesi-alani" class="p-3" style="min-height: 170px; max-height: 260px; overflow-y: auto; background: #fff;"></div>

                <!-- Alt Kısım: Yorum Yaz Satırı -->
                <div class="card-footer bg-white p-2 border-top">
                    <div class="input-group">
                        <input type="text" id="yeni-yorum-input" class="form-control border-0 bg-light" placeholder="Yorum yaz...">
                        <button type="button" id="yorum-gonder-btn" class="btn btn-primary px-3 fw-semibold">
                            <i class="fas fa-paper-plane"></i> Gönder
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        // Arka plana veya çarpıya basınca kapat
        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) yorumPenceresiniKapat();
        });
        document.getElementById("yorum-pencere-kapat").addEventListener("click", yorumPenceresiniKapat);

        // Yorum gönderme
        const yorumGonderBtn = document.getElementById("yorum-gonder-btn");
        const yeniYorumInput = document.getElementById("yeni-yorum-input");

        async function yorumGonder() {
            if (!aktifYorumBildirimId) return;
            const metin = yeniYorumInput.value.trim();
            const kontrol = metniFiltrele(metin);
            if (!kontrol.gecerli) {
                alert(kontrol.sebep);
                return;
            }

            const kullanici = kullaniciBilgisiGetir();
            yorumGonderBtn.disabled = true;

            try {
                await updateDoc(doc(db, "bildirimler", aktifYorumBildirimId), {
                    yorumlar: arrayUnion({
                        yazar: kullanici.ad,
                        uid: kullanici.uid,
                        metin: metin,
                        tarih: new Date().toISOString()
                    })
                });
                yeniYorumInput.value = "";
            } catch (err) {
                console.error("Yorum gönderme hatası:", err);
                alert("Yorum eklenemedi: " + err.message);
            } finally {
                yorumGonderBtn.disabled = false;
            }
        }

        yorumGonderBtn.addEventListener("click", yorumGonder);
        yeniYorumInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                yorumGonder();
            }
        });
    }

    function yorumPenceresiniKapat() {
        aktifYorumBildirimId = null;
        document.getElementById("yorum-overlay")?.classList.add("d-none");
    }

    function yorumPenceresiniDoldur(id) {
        const kayit = bildirimKayitlari.get(id);
        if (!kayit) return;

        const ozetAlani = document.getElementById("yorum-sikayet-ozet");
        const listeAlani = document.getElementById("yorum-listesi-alani");
        if (!ozetAlani || !listeAlani) return;

        const baslik = kayit.denizBildirimiMi ? "Su / Kıyı Bildirimi" : "Sorun Bildirimi";
        const fotoHtml = kayit.fotograf
            ? `<img src="${kayit.fotograf}" alt="Şikayet Fotoğrafı" class="img-fluid rounded mb-2" style="max-height: 120px; width: 100%; object-fit: cover;">`
            : "";
        const aciklamaMetni = kayit.aciklama
            ? htmlGuvenli(kayit.aciklama)
            : '<span class="text-muted fst-italic">Açıklama yazılmamış (Sadece fotoğraf)</span>';

        ozetAlani.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="badge bg-dark">${baslik}</span>
                <small class="text-muted">${Number(kayit.lat).toFixed(4)}, ${Number(kayit.lng).toFixed(4)}</small>
            </div>
            ${fotoHtml}
            <div class="small fw-semibold text-dark">${aciklamaMetni}</div>
        `;

        const yorumlar = Array.isArray(kayit.yorumlar) ? kayit.yorumlar : [];
        if (yorumlar.length === 0) {
            listeAlani.className = "p-3 d-flex align-items-center justify-content-center";
            listeAlani.innerHTML = `<div class="text-muted text-center fw-semibold">Yorum yok</div>`;
        } else {
            listeAlani.className = "p-3";
            listeAlani.innerHTML = yorumlar.map((y) => {
                const tarihStr = y.tarih ? new Date(y.tarih).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) : "";
                return `
                    <div class="p-2 mb-2 rounded-3 bg-light border">
                        <div class="d-flex justify-content-between align-items-center mb-1">
                            <span class="fw-bold small text-primary">${htmlGuvenli(y.yazar || "Kullanıcı")}</span>
                            <span class="text-muted" style="font-size: 11px;">${tarihStr}</span>
                        </div>
                        <div class="small text-dark">${htmlGuvenli(y.metin || "")}</div>
                    </div>
                `;
            }).join("");
            listeAlani.scrollTop = listeAlani.scrollHeight;
        }
    }

    function yorumPenceresiniAc(id) {
        yorumPenceresiniOlustur();
        aktifYorumBildirimId = id;
        yorumPenceresiniDoldur(id);
        const overlay = document.getElementById("yorum-overlay");
        if (overlay) {
            overlay.classList.remove("d-none");
            document.getElementById("yeni-yorum-input")?.focus();
        }
    }

    // --- SORUN BİLDİRME PANELİ ---
    const sorunPanel = document.getElementById("sorun-bildir-panel");
    const sorunKapatBtn = document.getElementById("sorun-kapat-btn");
    const bildirimKoordinatMetni = document.getElementById("bildirim-koordinat-metni");
    const denizUyariKutusu = document.getElementById("deniz-uyari-kutusu");
    const denizBildirimiOnay = document.getElementById("deniz-bildirimi-onay");
    const fotografInput = document.getElementById("sorun-fotograf-input");
    const onizlemeKutusu = document.getElementById("fotograf-onizleme-kutusu");
    const onizlemeImg = document.getElementById("fotograf-onizleme-img");
    const fotografKaldirBtn = document.getElementById("fotograf-kaldir-btn");
    const yaziInput = document.getElementById("sorun-yazi-input");
    const sorunGonderBtn = document.getElementById("sorun-gonder-btn");

    let aktifTiklananLatLng = null;
    let secilenFotoDataUrl = null;
    let denizAlanindaMi = false;
    const bildirimKatmani = L.layerGroup().addTo(map);
    let acikPopupId = null;
    let katmanYenileniyor = false;

    function haritayaPinEkle(id, data) {
        const lat = data.lat;
        const lng = data.lng;
        const aciklama = data.aciklama || "";
        const fotoUrl = data.fotograf || "";
        const denizMi = Boolean(data.denizBildirimiMi);
        const tarih = data.tarih || "";
        const begenenler = Array.isArray(data.begenenler) ? data.begenenler : [];
        const begenmeyenler = Array.isArray(data.begenmeyenler) ? data.begenmeyenler : [];
        const yorumlar = Array.isArray(data.yorumlar) ? data.yorumlar : [];

        const kullanici = kullaniciBilgisiGetir();
        const begendiMi = begenenler.includes(kullanici.uid);
        const begenmediMi = begenmeyenler.includes(kullanici.uid);

        const pinLatLng = L.latLng(lat, lng);
        const etiketBasligi = denizMi ? "Su / Kıyı Bildirimi" : "Sorun Bildirimi";
        const durum = sorunDurumunuBul(tarih);

        const fotoHtml = fotoUrl
            ? `<div class="mb-2 position-relative" style="border: 3px solid ${durum.renk}; border-radius: 6px; padding: 2px;">
                   <span class="position-absolute top-0 start-0 badge m-1" style="background-color: ${durum.renk}; color: ${durum.renk === '#ffffff' ? '#000' : '#fff'}; border: 1px solid #333; font-size: 10px;">Renk: ${durum.ad}</span>
                   <img src="${fotoUrl}" alt="Foto" style="width: 100%; max-height: 130px; object-fit: cover; border-radius: 4px;">
               </div>`
            : "";

        const guvenliYazi = htmlGuvenli(aciklama);
        const yaziHtml = aciklama ? `<p class="mb-2 small">${guvenliYazi}</p>` : "";

        const yeniPin = L.circleMarker(pinLatLng, {
            radius: 10,
            color: durum.sinir,
            weight: 2,
            fillColor: durum.renk,
            fillOpacity: 0.95
        }).addTo(bildirimKatmani);

        yeniPin.bindPopup(`
            <div style="min-width: 225px;" data-popup-id="${id}">
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <strong style="color: ${durum.renk === '#ffffff' ? '#333' : durum.renk};">${etiketBasligi}</strong>
                    <span class="badge" style="background-color: ${durum.renk}; color: ${durum.renk === '#ffffff' ? '#000' : '#fff'}; border: 1px solid #ccc; font-size: 10px;">Renk: ${durum.ad}</span>
                </div>
                <div class="text-muted" style="font-size: 11px; margin-bottom: 6px;">
                    ${lat.toFixed(5)}, ${lng.toFixed(5)}
                </div>
                ${fotoHtml}
                ${yaziHtml}
                <div class="d-flex justify-content-between align-items-center pt-2 border-top mt-2 gap-2">
                    <div class="btn-group btn-group-sm" role="group">
                        <button type="button" class="btn ${begendiMi ? "btn-primary" : "btn-outline-primary"} popup-like-btn" data-id="${id}" title="Beğen">
                            <i class="fas fa-thumbs-up"></i> <span>${begenenler.length}</span>
                        </button>
                        <button type="button" class="btn ${begenmediMi ? "btn-secondary" : "btn-outline-secondary"} popup-dislike-btn" data-id="${id}" title="Beğenme">
                            <i class="fas fa-thumbs-down"></i> <span>${begenmeyenler.length}</span>
                        </button>
                        <button type="button" class="btn btn-outline-dark popup-comment-btn" data-id="${id}" title="Yorumlar">
                            <i class="fas fa-comment"></i> <span>${yorumlar.length}</span>
                        </button>
                    </div>
                    <button type="button" class="btn btn-sm btn-outline-danger sorun-sil-btn" data-bildirim-id="${id}" title="Sorunu Sil">
                        <i class="fas fa-trash-alt"></i> Sil
                    </button>
                </div>
            </div>
        `);

        bildirimKayitlari.set(id, {
            id,
            ...data,
            begenenler,
            begenmeyenler,
            yorumlar,
            pin: yeniPin,
            latlng: pinLatLng
        });
    }

    async function denizVeyaSuAlaniMi(latlng) {
        try {
            const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latlng.lat}&lon=${latlng.lng}&zoom=12`;
            const response = await fetch(url);
            if (!response.ok) return false;
            const data = await response.json();
            if (data && data.error) return true;
            const cls = (data.class || "").toLowerCase();
            const type = (data.type || "").toLowerCase();
            return ["water", "sea", "reservoir", "lake", "river"].includes(cls) || ["water", "sea", "reservoir", "lake", "river"].includes(type);
        } catch (err) {
            return false;
        }
    }

    function formuSifirla() {
        secilenFotoDataUrl = null;
        denizAlanindaMi = false;
        if (fotografInput) fotografInput.value = "";
        if (yaziInput) yaziInput.value = "";
        if (onizlemeImg) onizlemeImg.src = "";
        if (onizlemeKutusu) onizlemeKutusu.classList.add("d-none");
        if (denizUyariKutusu) denizUyariKutusu.classList.add("d-none");
        if (denizBildirimiOnay) denizBildirimiOnay.checked = false;
    }

    async function paneliAc(latlng) {
        if (!sorunPanel) return;
        aktifTiklananLatLng = latlng;
        formuSifirla();
        if (bildirimKoordinatMetni) bildirimKoordinatMetni.innerText = `Koordinat: ${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)} (kontrol ediliyor...)`;
        sorunPanel.classList.remove("d-none");

        denizAlanindaMi = await denizVeyaSuAlaniMi(latlng);
        if (bildirimKoordinatMetni) {
            bildirimKoordinatMetni.innerText = denizAlanindaMi
                ? `Koordinat: ${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)} • Su / Baraj Alanı`
                : `Koordinat: ${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)}`;
        }
        if (denizUyariKutusu) denizUyariKutusu.classList.toggle("d-none", !denizAlanindaMi);
    }

    function paneliKapat() {
        if (sorunPanel) sorunPanel.classList.add("d-none");
    }

    if (sorunKapatBtn) sorunKapatBtn.addEventListener("click", paneliKapat);

    if (fotografInput) {
        fotografInput.addEventListener("change", function () {
            const dosya = this.files && this.files[0];
            if (!dosya) return;
            resmiSikistir(dosya, function (url) {
                secilenFotoDataUrl = url;
                if (onizlemeImg) onizlemeImg.src = secilenFotoDataUrl;
                if (onizlemeKutusu) onizlemeKutusu.classList.remove("d-none");
            });
        });
    }

    if (fotografKaldirBtn) {
        fotografKaldirBtn.addEventListener("click", function () {
            secilenFotoDataUrl = null;
            if (fotografInput) fotografInput.value = "";
            if (onizlemeImg) onizlemeImg.src = "";
            if (onizlemeKutusu) onizlemeKutusu.classList.add("d-none");
        });
    }

    if (sorunGonderBtn) {
        sorunGonderBtn.addEventListener("click", async function () {
            const aciklama = yaziInput ? yaziInput.value.trim() : "";
            const denizOnayi = denizBildirimiOnay ? denizBildirimiOnay.checked : false;

            if (!aktifTiklananLatLng) { alert("Konum seçin."); return; }
            if (denizAlanindaMi && !denizOnayi) { alert("Su alanı onayı gerekli."); return; }
            if (!secilenFotoDataUrl && !aciklama) { alert("Fotoğraf veya açıklama girin."); return; }
            if (aciklama) {
                const f = metniFiltrele(aciklama);
                if (!f.gecerli) { alert(f.sebep); return; }
            }

            const denizBildirimiMi = denizAlanindaMi && denizOnayi;
            sorunGonderBtn.disabled = true;
            sorunGonderBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>Gönderiliyor...';

            try {
                await addDoc(collection(db, "bildirimler"), {
                    lat: aktifTiklananLatLng.lat,
                    lng: aktifTiklananLatLng.lng,
                    aciklama: aciklama,
                    fotograf: secilenFotoDataUrl || "",
                    denizBildirimiMi: denizBildirimiMi,
                    begenenler: [],
                    begenmeyenler: [],
                    yorumlar: [],
                    tarih: new Date().toISOString()
                });
                paneliKapat();
                altDurumYaz("Bildirim başarıyla eklendi!");
            } catch (err) {
                console.error("Kayıt hatası:", err);
                alert("Bildirim kaydedilemedi: " + err.message);
            } finally {
                sorunGonderBtn.disabled = false;
                sorunGonderBtn.innerHTML = '<i class="fas fa-paper-plane me-1"></i>Bildirimi Gönder';
            }
        });
    }

    // Popup içi buton olayları (Like, Dislike, Yorum, Sil)
    map.on("popupopen", function (e) {
        const popupEl = e.popup.getElement();
        if (!popupEl) return;

        const kapsayici = popupEl.querySelector("[data-popup-id]");
        if (kapsayici) {
            acikPopupId = kapsayici.getAttribute("data-popup-id");
        }

        // Beğen (Like) Butonu - Aynı kişi tekrar basarsa artmaz (oyunu geri alır)
        const likeBtn = popupEl.querySelector(".popup-like-btn");
        if (likeBtn) {
            likeBtn.addEventListener("click", async function () {
                const id = likeBtn.getAttribute("data-id");
                const kayit = bildirimKayitlari.get(id);
                if (!id || !kayit) return;

                const kullanici = kullaniciBilgisiGetir();
                const zatenBegendi = kayit.begenenler.includes(kullanici.uid);
                likeBtn.disabled = true;

                try {
                    if (zatenBegendi) {
                        await updateDoc(doc(db, "bildirimler", id), {
                            begenenler: arrayRemove(kullanici.uid)
                        });
                    } else {
                        await updateDoc(doc(db, "bildirimler", id), {
                            begenenler: arrayUnion(kullanici.uid),
                            begenmeyenler: arrayRemove(kullanici.uid)
                        });
                    }
                } catch (err) {
                    console.error("Beğeni hatası:", err);
                }
            });
        }

        // Beğenmeme (Dislike) Butonu - Aynı kişi tekrar basarsa artmaz
        const dislikeBtn = popupEl.querySelector(".popup-dislike-btn");
        if (dislikeBtn) {
            dislikeBtn.addEventListener("click", async function () {
                const id = dislikeBtn.getAttribute("data-id");
                const kayit = bildirimKayitlari.get(id);
                if (!id || !kayit) return;

                const kullanici = kullaniciBilgisiGetir();
                const zatenBegenmedi = kayit.begenmeyenler.includes(kullanici.uid);
                dislikeBtn.disabled = true;

                try {
                    if (zatenBegenmedi) {
                        await updateDoc(doc(db, "bildirimler", id), {
                            begenmeyenler: arrayRemove(kullanici.uid)
                        });
                    } else {
                        await updateDoc(doc(db, "bildirimler", id), {
                            begenmeyenler: arrayUnion(kullanici.uid),
                            begenenler: arrayRemove(kullanici.uid)
                        });
                    }
                } catch (err) {
                    console.error("Beğenmeme hatası:", err);
                }
            });
        }

        // Yorum Butonu
        const commentBtn = popupEl.querySelector(".popup-comment-btn");
        if (commentBtn) {
            commentBtn.addEventListener("click", function () {
                const id = commentBtn.getAttribute("data-id");
                if (id) yorumPenceresiniAc(id);
            });
        }

        // Sil Butonu
        const silBtn = popupEl.querySelector(".sorun-sil-btn");
        if (silBtn) {
            silBtn.addEventListener("click", async function () {
                const id = silBtn.getAttribute("data-bildirim-id");
                if (!id) return;
                try {
                    acikPopupId = null;
                    await deleteDoc(doc(db, "bildirimler", id));
                    map.closePopup();
                    altDurumYaz("Bildirim silindi.");
                } catch (err) {
                    console.error("Silme hatası:", err);
                    alert("Silme hatası: " + err.message);
                }
            });
        }
    });

    map.on("popupclose", function () {
        if (!katmanYenileniyor) {
            acikPopupId = null;
        }
    });

    map.on("click", function (e) {
        if (!elazigSinirlari.contains(e.latlng)) return;
        if (dogrulukDairesi) {
            map.removeLayer(dogrulukDairesi);
            dogrulukDairesi = null;
        }
        marker.setLatLng(e.latlng).setPopupContent(`<b>Seçilen Nokta</b><br>${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`).openPopup();
        altDurumYaz(`Seçilen Koordinat: ${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`);
        paneliAc(e.latlng);
    });

    // 3. "Git" Butonu (İl / İlçe ve Yer Arama)
    async function ilIlceAra() {
        const inputEl = document.getElementById("il-ilce-input");
        const hamMetin = inputEl ? inputEl.value.trim() : "";

        if (!hamMetin) {
            alert("Lütfen bir ilçe veya yer adı girin (Örn: Elazığ/Palu).");
            return;
        }

        const parcalar = hamMetin.split("/").map(p => p.trim()).filter(Boolean);
        const hedefParca = parcalar.length > 1 ? parcalar[parcalar.length - 1] : parcalar[0];
        const anahtar = metniNormalizeEt(hedefParca).replace(/\s+ilcesi$/, "").trim();

        if (elazigIlceleri[anahtar]) {
            const bilgi = elazigIlceleri[anahtar];
            if (dogrulukDairesi) {
                map.removeLayer(dogrulukDairesi);
                dogrulukDairesi = null;
            }
            map.flyTo(bilgi.coords, bilgi.zoom, { duration: 1.1 });
            marker.setLatLng(bilgi.coords).setPopupContent(`<b>${bilgi.ad}</b><br><small>${bilgi.ozet}</small>`).openPopup();
            ilceDetayiniEkrandaGoster(bilgi);
            altDurumYaz(`Konum: ${bilgi.ad} (${bilgi.coords[0].toFixed(4)}, ${bilgi.coords[1].toFixed(4)})`);
            return;
        }

        altDurumYaz(`"${hamMetin}" Elazığ içinde aranıyor...`);
        try {
            const sorgu = metniNormalizeEt(hamMetin).includes("elazig") ? hamMetin.replace(/\//g, ", ") : `${hedefParca}, Elazığ`;
            const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(sorgu)}&countrycodes=tr&limit=1`;
            const res = await fetch(url, { headers: { "Accept-Language": "tr" } });
            const data = await res.json();

            if (data && data.length > 0) {
                const lat = parseFloat(data[0].lat);
                const lon = parseFloat(data[0].lon);
                const nokta = L.latLng(lat, lon);

                if (!elazigSinirlari.contains(nokta)) {
                    altDurumYaz(`"${hamMetin}" Elazığ harita sınırları dışında.`);
                    return;
                }

                if (dogrulukDairesi) {
                    map.removeLayer(dogrulukDairesi);
                    dogrulukDairesi = null;
                }
                map.flyTo(nokta, 15, { duration: 1.1 });
                marker.setLatLng(nokta).setPopupContent(`<b>${hamMetin}</b><br><small>${data[0].display_name}</small>`).openPopup();
                altDurumYaz(`Konum: ${hamMetin} (${lat.toFixed(5)}, ${lon.toFixed(5)})`);
            } else {
                altDurumYaz(`"${hamMetin}" bulunamadı. Örn: Elazığ/Palu`);
            }
        } catch (err) {
            altDurumYaz("Arama servisine bağlanılamadı.");
        }
    }

    // 4. "Konumum" Butonu
    function konumuUygula(lat, lng, dogruluk, kaynakEtiketi) {
        const nokta = L.latLng(lat, lng);

        if (!elazigSinirlari.contains(nokta)) {
            altDurumYaz(`Cihaz konumunuz (${lat.toFixed(4)}, ${lng.toFixed(4)}) Elazığ sınırları dışında görünüyor.`);
            return;
        }

        if (dogrulukDairesi) {
            map.removeLayer(dogrulukDairesi);
            dogrulukDairesi = null;
        }

        map.flyTo(nokta, 16, { duration: 1.1 });
        marker
            .setLatLng(nokta)
            .setPopupContent(`<b>${kaynakEtiketi}</b><br>Enlem: ${lat.toFixed(5)}, Boylam: ${lng.toFixed(5)}`)
            .openPopup();

        if (dogruluk > 0) {
            dogrulukDairesi = L.circle(nokta, {
                radius: dogruluk,
                color: "#198754",
                fillColor: "#198754",
                fillOpacity: 0.15
            }).addTo(map);
        }

        altDurumYaz(`${kaynakEtiketi}: ${lat.toFixed(5)}, ${lng.toFixed(5)}`);
    }

    function mevcutKonumaGit(yuksekDogruluk = true) {
        if (!navigator.geolocation) {
            altDurumYaz("Tarayıcınız konum özelliğini desteklemiyor.");
            return;
        }

        altDurumYaz("Mevcut konumunuz alınıyor...");

        navigator.geolocation.getCurrentPosition(
            function (pozisyon) {
                konumuUygula(
                    pozisyon.coords.latitude,
                    pozisyon.coords.longitude,
                    pozisyon.coords.accuracy,
                    "Mevcut Konumunuz"
                );
            },
            function (hata) {
                if (yuksekDogruluk && (hata.code === hata.TIMEOUT || hata.code === hata.POSITION_UNAVAILABLE)) {
                    mevcutKonumaGit(false);
                    return;
                }

                if (hata.code === hata.PERMISSION_DENIED) {
                    altDurumYaz("Tarayıcı konum izni kapalı. Adres çubuğu solundaki simgeden izin verin.");
                } else if (hata.code === hata.POSITION_UNAVAILABLE) {
                    altDurumYaz("Cihaz konum servisi yanıt vermiyor (Windows Konum ayarını kontrol edin).");
                } else {
                    altDurumYaz("Konum alma zaman aşımına uğradı.");
                }
            },
            {
                enableHighAccuracy: yuksekDogruluk,
                timeout: yuksekDogruluk ? 5000 : 10000,
                maximumAge: 60000
            }
        );
    }

    const gitBtn = document.getElementById("konum-ara-btn");
    if (gitBtn) gitBtn.addEventListener("click", ilIlceAra);

    const konumumBtn = document.getElementById("mevcut-konum-btn");
    if (konumumBtn) konumumBtn.addEventListener("click", () => mevcutKonumaGit(true));

    const ilIlceInput = document.getElementById("il-ilce-input");
    if (ilIlceInput) {
        ilIlceInput.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
                e.preventDefault();
                ilIlceAra();
            }
        });
    }

    // 5. Kayıtlı Sorun Bildirimlerini Canlı Dinle
    function bildirimleriDinle() {
        try {
            const q = query(collection(db, "bildirimler"), limit(50));
            onSnapshot(q, (querySnapshot) => {
                katmanYenileniyor = true;
                bildirimKatmani.clearLayers();
                bildirimKayitlari.clear();

                querySnapshot.forEach((docSnap) => {
                    const data = docSnap.data();
                    if (data.lat && data.lng) {
                        haritayaPinEkle(docSnap.id, data);
                    }
                });

                // Beğeni/beğenmeme sonrası açık olan popup varsa güncel sayıyla açık tut
                if (acikPopupId && bildirimKayitlari.has(acikPopupId)) {
                    bildirimKayitlari.get(acikPopupId).pin.openPopup();
                }

                // Yorum penceresi açıksa yeni yorumları anında yansıt
                if (aktifYorumBildirimId && bildirimKayitlari.has(aktifYorumBildirimId)) {
                    yorumPenceresiniDoldur(aktifYorumBildirimId);
                }

                katmanYenileniyor = false;
            });
        } catch (hata) {
            console.error("Dinleme hatası:", hata);
        }
    }

    bildirimleriDinle();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", uygulamayiBaslat);
} else {
    uygulamayiBaslat();
}
