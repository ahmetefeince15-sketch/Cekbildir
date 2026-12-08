import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { initializeFirestore, collection, addDoc, onSnapshot, query, limit, doc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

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
const db = initializeFirestore(app, {
    experimentalForceLongPolling: true
}, "default");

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
        if (!ham) return { gecerli: false, sebep: "Açıklama boş olamaz." };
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
    const bildirimKayitlari = new Map();

    function haritayaPinEkle(id, lat, lng, aciklama, fotoUrl, denizMi, tarih) {
        const pinLatLng = L.latLng(lat, lng);
        const etiketBasligi = denizMi ? "Su / Kıyı Bildirimi" : "Sorun Bildirimi";
        const durum = sorunDurumunuBul(tarih);

        const fotoHtml = fotoUrl
            ? `<div class="mb-2 position-relative" style="border: 3px solid ${durum.renk}; border-radius: 6px; padding: 2px;">
                   <span class="position-absolute top-0 start-0 badge m-1" style="background-color: ${durum.renk}; color: ${durum.renk === '#ffffff' ? '#000' : '#fff'}; border: 1px solid #333; font-size: 10px;">Renk: ${durum.ad}</span>
                   <img src="${fotoUrl}" alt="Foto" style="width: 100%; max-height: 130px; object-fit: cover; border-radius: 4px;">
               </div>`
            : "";

        const guvenliYazi = (aciklama || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        const yaziHtml = aciklama ? `<p class="mb-2 small">${guvenliYazi}</p>` : "";

        const yeniPin = L.circleMarker(pinLatLng, {
            radius: 10,
            color: durum.sinir,
            weight: 2,
            fillColor: durum.renk,
            fillOpacity: 0.95
        }).addTo(bildirimKatmani);

        yeniPin.bindPopup(`
            <div style="min-width: 190px;">
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <strong style="color: ${durum.renk === '#ffffff' ? '#333' : durum.renk};">${etiketBasligi}</strong>
                    <span class="badge" style="background-color: ${durum.renk}; color: ${durum.renk === '#ffffff' ? '#000' : '#fff'}; border: 1px solid #ccc; font-size: 10px;">Renk: ${durum.ad}</span>
                </div>
                <div class="text-muted" style="font-size: 11px; margin-bottom: 6px;">
                    ${lat.toFixed(5)}, ${lng.toFixed(5)}
                </div>
                ${fotoHtml}
                ${yaziHtml}
                <button type="button" class="btn btn-sm btn-outline-danger w-100 py-1 sorun-sil-btn" data-bildirim-id="${id}">
                    <i class="fas fa-trash-alt me-1"></i>Sorunu Sil
                </button>
            </div>
        `);

        bildirimKayitlari.set(id, { pin: yeniPin, latlng: pinLatLng });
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

    map.on("popupopen", function (e) {
        const popupEl = e.popup.getElement();
        if (!popupEl) return;
        const silBtn = popupEl.querySelector(".sorun-sil-btn");
        if (!silBtn) return;
        silBtn.addEventListener("click", async function () {
            const id = silBtn.getAttribute("data-bildirim-id");
            if (!id) return;
            try {
                await deleteDoc(doc(db, "bildirimler", id));
                map.closePopup();
                altDurumYaz("Bildirim silindi.");
            } catch (err) {
                console.error("Silme hatası:", err);
                alert("Silme hatası: " + err.message);
            }
        });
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

        // "Elazığ/Palu" veya "Palu" girişinden ilçe anahtarını çıkar
        const parcalar = hamMetin.split("/").map(p => p.trim()).filter(Boolean);
        const hedefParca = parcalar.length > 1 ? parcalar[parcalar.length - 1] : parcalar[0];
        const anahtar = metniNormalizeEt(hedefParca).replace(/\s+ilcesi$/, "").trim();

        // Önce tanımlı 11 Elazığ ilçesi içinde ara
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

        // İlçe listesinde yoksa Elazığ sınırları içinde mahalle/köy/cadde ara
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

    // 4. "Konumum" Butonu (Mevcut Cihaz Konumuna Git)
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
                // Bilgisayarda GPS zaman aşımına düşerse Wi-Fi/ağ konumunu dene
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
                bildirimKatmani.clearLayers();
                bildirimKayitlari.clear();

                querySnapshot.forEach((docSnap) => {
                    const data = docSnap.data();
                    if (data.lat && data.lng) {
                        haritayaPinEkle(
                            docSnap.id,
                            data.lat,
                            data.lng,
                            data.aciklama,
                            data.fotograf,
                            data.denizBildirimiMi,
                            data.tarih
                        );
                    }
                });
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
