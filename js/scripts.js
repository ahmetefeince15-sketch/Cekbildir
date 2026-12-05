/*!
- Start Bootstrap - Grayscale v7.0.6 (https://startbootstrap.com/theme/grayscale)
- Copyright 2013-2023 Start Bootstrap
- Licensed under MIT (https://github.com/StartBootstrap/startbootstrap-grayscale/blob/master/LICENSE)
*/
//
// Scripts
//

// Firebase SDK importları (CDN üzerinden - Gerçek zamanlı dinleme için onSnapshot eklendi)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { initializeFirestore, collection, addDoc, onSnapshot, query, limit } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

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

// Firebase'i başlat
const app = initializeApp(firebaseConfig);

// Enterprise Veritabanı Bağlantısı
const db = initializeFirestore(app, {
    experimentalForceLongPolling: true
}, "default");

console.log("Firebase başarıyla bağlandı!");

window.addEventListener('DOMContentLoaded', event => {

    // Navbar shrink function
    var navbarShrink = function () {
        const navbarCollapsible = document.body.querySelector('#mainNav');
        if (!navbarCollapsible) {
            return;
        }
        if (window.scrollY === 0) {
            navbarCollapsible.classList.remove('navbar-shrink');
        } else {
            navbarCollapsible.classList.add('navbar-shrink');
        }
    };

    // Shrink the navbar
    navbarShrink();

    // Shrink the navbar when page is scrolled
    document.addEventListener('scroll', navbarShrink);

    // Activate Bootstrap scrollspy on the main nav element
    const mainNav = document.body.querySelector('#mainNav');
    if (mainNav) {
        new bootstrap.ScrollSpy(document.body, {
            target: '#mainNav',
            rootMargin: '0px 0px -40%',
        });
    }

    // Collapse responsive navbar when toggler is visible
    const navbarToggler = document.body.querySelector('.navbar-toggler');
    const responsiveNavItems = [].slice.call(
        document.querySelectorAll('#navbarResponsive .nav-link')
    );
    responsiveNavItems.map(function (responsiveNavItem) {
        responsiveNavItem.addEventListener('click', () => {
            if (window.getComputedStyle(navbarToggler).display !== 'none') {
                navbarToggler.click();
            }
        });
    });

});

document.addEventListener("DOMContentLoaded", function () {
    // Varsayılan koordinat: Elazığ Merkez
    const varsayilanKoordinat = [38.6810, 39.2264];

    // Elazığ il sınırları (güneybatı - kuzeydoğu bounding box)
    const elazigSinirlari = L.latLngBounds(
        [38.12, 38.45],
        [39.28, 40.38]
    );

    // Elazığ İlçeleri Detaylı Veritabanı (Merkez + 10 İlçe)
    const elazigIlceleri = {
        "merkez": {
            ad: "Elazığ Merkez",
            coords: [38.6810, 39.2264],
            zoom: 13,
            ozet: "İlin idari, ticari ve kültürel merkezi; Harput tarihi bölgesi ve Fırat Üniversitesi kampüsleriyle öne çıkar.",
            mahalleler: ["İzzetpaşa", "Sürsürü", "Hilalkent", "Ataşehir", "Harput", "Doğukent", "Yıldızbağları", "Rızaiye"],
            oneCikanlar: ["Tarihi Harput Kalesi", "Ulu Camii", "Buzluk Mağarası", "Kültür Park"],
            merkezeUzaklik: "0 km (İl Merkezi)"
        },
        "ağın": {
            ad: "Ağın",
            coords: [38.9436, 38.7164],
            zoom: 14,
            ozet: "Keban Baraj Gölü kıyısında yer alan, tarihi taş evleri ve leblebisiyle bilinen sakin bir ilçe.",
            mahalleler: ["Merkez", "Bademli", "Pul", "Yeniköy"],
            oneCikanlar: ["Ağın Leblebisi", "Keban Baraj Gölü Kıyısı", "Geleneksel Taş Evler"],
            merkezeUzaklik: "~68 km"
        },
        "alacakaya": {
            ad: "Alacakaya",
            coords: [38.7139, 40.1456],
            zoom: 14,
            ozet: "Yüksek kaliteli krom yatakları ve mermer kaynaklarıyla tanınan, doğu kesiminde yer alan ilçe.",
            mahalleler: ["Merkez", "Esenlik", "Yıldırım"],
            oneCikanlar: ["Krom Madenciliği", "Mermer Ocakları", "Dağlık Vadiler"],
            merkezeUzaklik: "~105 km"
        },
        "arıcak": {
            ad: "Arıcak",
            coords: [38.5833, 40.1333],
            zoom: 14,
            ozet: "İlin güneydoğusunda yüksek rakımlı ve engebeli coğrafyaya sahip, doğayla iç içe ilçe.",
            mahalleler: ["Merkez", "Bükardı", "Üçocak"],
            oneCikanlar: ["Yüksek Yaylalar", "Bükardı Beldesi", "Doğal Kaynak Suları"],
            merkezeUzaklik: "~118 km"
        },
        "baskil": {
            ad: "Baskil",
            coords: [38.5667, 38.8167],
            zoom: 14,
            ozet: "Fırat Nehri ve Karakaya Baraj Gölü kıyısında bulunan, kayısı ve badem üretimiyle öne çıkan ilçe.",
            mahalleler: ["Merkez", "Akuşağı", "Hacıuşağı", "Kuşsarayı"],
            oneCikanlar: ["Karakaya Baraj Gölü", "Kayısı & Badem Bahçeleri", "Saklıkap Kanyonu"],
            merkezeUzaklik: "~42 km"
        },
        "karakoçan": {
            ad: "Karakoçan",
            coords: [38.9500, 40.0167],
            zoom: 14,
            ozet: "Termal kaynakları, yaylaları ve tarım-hayvancılık potansiyeliyle dikkat çeken kuzeydoğu ilçesi.",
            mahalleler: ["Merkez", "Sarıcan", "Kocadayı", "Başyurt"],
            oneCikanlar: ["Koçyiğit Kaplıcaları", "Sarıcan Beldesi", "Yayla Turizmi"],
            merkezeUzaklik: "~102 km"
        },
        "keban": {
            ad: "Keban",
            coords: [38.7950, 38.7450],
            zoom: 14,
            ozet: "Türkiye'nin en önemli hidroelektrik santrallerinden Keban Barajı ile anılan, alabalığıyla ünlü ilçe.",
            mahalleler: ["Merkez", "Fırat", "Akgömlek", "Denizli"],
            oneCikanlar: ["Keban Barajı ve Hidroelektrik Santrali", "Keban Alabalığı", "Baraj Gölü Manzarası"],
            merkezeUzaklik: "~46 km"
        },
        "kovancılar": {
            ad: "Kovancılar",
            coords: [38.7208, 39.8736],
            zoom: 14,
            ozet: "Önemli kara yolu ve demir yolu güzergahı üzerinde yer alan, gelişmiş ticaret ve tarım ilçesi.",
            mahalleler: ["Merkez", "Çakırkaş", "Yarımca", "Gökçedal"],
            oneCikanlar: ["Kovancılar Ovası", "Çakırkaş Beldesi", "Ulaşım Kavşağı"],
            merkezeUzaklik: "~72 km"
        },
        "maden": {
            ad: "Maden",
            coords: [38.3917, 39.6750],
            zoom: 14,
            ozet: "Tarihi madencilik geçmişi, Dicle Nehri'nin doğduğu bölge olması ve sarp vadileriyle tanınan ilçe.",
            mahalleler: ["Merkez", "Bahadır", "Gezin", "Çayır"],
            oneCikanlar: ["Dicle Nehri Kaynağı", "Tarihi Maden Dokusu", "Hazar Gölü Yakınlığı"],
            merkezeUzaklik: "~80 km"
        },
        "palu": {
            ad: "Palu",
            coords: [38.6917, 39.9667],
            zoom: 14,
            ozet: "Murat Nehri kıyısında kurulu, tarihi kalesi, eski köprüsü ve köklü kültürel mirasıyla bilinen ilçe.",
            mahalleler: ["Merkez", "Yeni", "Karşıbahçeler", "Beyhan"],
            oneCikanlar: ["Tarihi Palu Kalesi", "Murat Nehri ve Tarihi Köprü", "Üryan Baba Türbesi"],
            merkezeUzaklik: "~75 km"
        },
        "sivrice": {
            ad: "Sivrice",
            coords: [38.4500, 39.3167],
            zoom: 14,
            ozet: "Tektonik Hazar Gölü kıyısında konumlanan, yazlıkları, plajları ve Hazarbaba Dağı ile öne çıkan turizm ilçesi.",
            mahalleler: ["Merkez", "Gözeli", "Yedikardeş", "Hazar"],
            oneCikanlar: ["Hazar Gölü", "Hazarbaba Kayak Merkezi", "Göl Sahili ve Mesire Alanları"],
            merkezeUzaklik: "~30 km"
        }
    };

    // Haritayı Elazığ merkezinde ve Elazığ sınırlarına kilitli olarak başlat
    const map = L.map("map", {
        zoomControl: false,
        minZoom: 9,
        maxBounds: elazigSinirlari,
        maxBoundsViscosity: 1.0
    }).setView(varsayilanKoordinat, 13);

    L.control.zoom({
        position: "bottomright"
    }).addTo(map);

    // 1. Katman Tanımları
    const sokakHaritasi = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap | ÇekBildir Elazığ 2026"
    });

    const uyduGorseli = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 19,
        attribution: "Tiles &copy; Esri | ÇekBildir Elazığ 2026"
    });

    const yerEtiketleri = L.tileLayer("https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png", {
        maxZoom: 19,
        subdomains: "abcd",
        attribution: "&copy; OpenStreetMap &copy; CARTO"
    });

    const esriSinirVeYerler = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 19,
        attribution: "Labels &copy; Esri"
    });

    const uyduHaritasi = L.layerGroup([uyduGorseli, esriSinirVeYerler, yerEtiketleri]);

    sokakHaritasi.addTo(map);
    let uyduAktif = false;

    // 2. Harita / Uydu Geçiş Butonu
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

    let marker = L.marker(varsayilanKoordinat)
        .addTo(map)
        .bindPopup("<b>Elazığ Haritası</b><br>Elazığ Merkez");
    let dogrulukDairesi = null;

    function ilceDetayKutusunuGetir() {
        let kart = document.getElementById("ilce-detay-karti");
        if (!kart) {
            const aramaInput = document.getElementById("il-ilce-input");
            kart = document.createElement("div");
            kart.id = "ilce-detay-karti";
            kart.className = "card shadow-sm mt-3 d-none";
            kart.style.zIndex = "1050";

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
        const mahalleEtiketleri = (bilgi.mahalleler || [])
            .map(m => `<span class="badge bg-light text-dark border me-1 mb-1">${m}</span>`)
            .join("");
        const oneCikanListe = (bilgi.oneCikanlar || [])
            .map(item => `<li class="small mb-1"><i class="fas fa-check-circle text-success me-1"></i>${item}</li>`)
            .join("");

        kart.classList.remove("d-none");
        kart.innerHTML = `
            <div class="card-body p-3">
                <div class="d-flex justify-content-between align-items-start mb-2">
                    <div>
                        <h6 class="card-title mb-0 fw-bold">${bilgi.ad}</h6>
                        <small class="text-muted">Merkeze Uzaklık: ${bilgi.merkezeUzaklik} • ${bilgi.coords[0].toFixed(4)}, ${bilgi.coords[1].toFixed(4)}</small>
                    </div>
                    <button type="button" class="btn-close" aria-label="Kapat" id="ilce-detay-kapat-btn"></button>
                </div>
                <p class="small text-secondary mb-2">${bilgi.ozet}</p>
                <div class="mb-2">
                    <div class="small fw-semibold mb-1">Öne Çıkan Yerler & Özellikler:</div>
                    <ul class="list-unstyled mb-0">${oneCikanListe}</ul>
                </div>
                <div>
                    <div class="small fw-semibold mb-1">Başlıca Mahalle / Semtler:</div>
                    <div>${mahalleEtiketleri}</div>
                </div>
            </div>
        `;

        const kapatBtn = document.getElementById("ilce-detay-kapat-btn");
        if (kapatBtn) {
            kapatBtn.addEventListener("click", () => kart.classList.add("d-none"));
        }
    }

    // --- KÜFÜR VE ANLAMSIZ İFADE FİLTRESİ ---
    function metniNormalizeEt(metin = "") {
        return metin
            .toLocaleLowerCase("tr")
            .replace(/ı/g, "i")
            .replace(/ğ/g, "g")
            .replace(/ü/g, "u")
            .replace(/ş/g, "s")
            .replace(/ö/g, "o")
            .replace(/ç/g, "c")
            .replace(/(.)\1{2,}/g, "$1");
    }

    const yasakliKokler = [
        "amk", "aq", "mk", "oç", "oc", "piç", "pic", "sik", "siktir", "yarrak",
        "taşak", "tassak", "ibne", "ipne", "göt", "got", "pezevenk", "kahpe",
        "orospu", "sürtük", "surtuk", "fahişe", "fahise", "mal", "aptal",
        "salak", "gerizekali", "geri zekali", "dangalak", "hıyar", "hiyar", "kezban"
    ];

    const klavyeKalipDizileri = ["qwerty", "asdf", "zxcv", "hjkl", "1234", "abcd"];

    function sacmaIfadeMi(metin) {
        const temiz = metin.trim();
        if (!temiz) return true;

        const norm = metniNormalizeEt(temiz);
        const kelimeler = norm.replace(/[^a-z0-9\s]/g, " ").trim().split(/\s+/).filter(Boolean);

        if (kelimeler.length === 1 && kelimeler[0].length < 3) return true;

        const birlesik = kelimeler.join("");
        if (klavyeKalipDizileri.some(kalip => birlesik.includes(kalip) && birlesik.length <= kalip.length + 2)) return true;

        const temizKar = temiz.replace(/\s+/g, "");
        if (temizKar.length >= 4) {
            const frekans = {};
            for (const ch of temizKar) {
                frekans[ch] = (frekans[ch] || 0) + 1;
            }
            if (Math.max(...Object.values(frekans)) / temizKar.length >= 0.7) return true;
        }

        return false;
    }

    function metniFiltrele(metin) {
        const ham = (metin || "").trim();
        if (!ham) return { gecerli: false, sebep: "Lütfen sorunla ilgili bir açıklama yazın." };

        const norm = metniNormalizeEt(ham);
        const kelimeler = norm.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);

        const kufurVarMi = yasakliKokler.some(kok => {
            const normKok = metniNormalizeEt(kok);
            return kelimeler.some(k => k === normKok || (normKok.length >= 4 && k.startsWith(normKok)));
        });

        if (kufurVarMi) return { gecerli: false, sebep: "Lütfen küfür veya argo içeren ifadeler kullanmayın." };
        if (sacmaIfadeMi(ham)) return { gecerli: false, sebep: "Lütfen sorunu anlaşılır ve anlamlı bir şekilde ifade edin." };

        return { gecerli: true, sebep: "" };
    }

    // --- OTOMATİK FOTOĞRAF SIKIŞTIRMA FONKSİYONU ---
    function resmiSikistir(dosya, callback) {
        const reader = new FileReader();
        reader.onload = function (olay) {
            const img = new Image();
            img.onload = function () {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                let genislik = img.width;
                let yukseklik = img.height;
                const maxBoyut = 800; // Maksimum 800px çözünürlük

                if (genislik > yukseklik) {
                    if (genislik > maxBoyut) {
                        yukseklik *= maxBoyut / genislik;
                        genislik = maxBoyut;
                    }
                } else {
                    if (yukseklik > maxBoyut) {
                        genislik *= maxBoyut / yukseklik;
                        yukseklik = maxBoyut;
                    }
                }

                canvas.width = genislik;
                canvas.height = yukseklik;
                ctx.drawImage(img, 0, 0, genislik, yukseklik);

                const sıkıstırılmısDataUrl = canvas.toDataURL("image/jpeg", 0.7);
                callback(sıkıstırılmısDataUrl);
            };
            img.src = olay.target.result;
        };
        reader.readAsDataURL(dosya);
    }

    // --- PANEL VE BİLDİRİM İŞLEMLERİ ---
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
    let bildirimSayaci = 0;
    const bildirimKatmani = L.layerGroup().addTo(map);
    const bildirimKayitlari = new Map();

    function haritayaPinEkle(id, lat, lng, aciklama, fotoUrl, denizMi) {
        const pinLatLng = L.latLng(lat, lng);
        const etiketBasligi = denizMi ? "Su / Kıyı Bildirimi" : "Sorun Bildirimi";
        const pinRengi = denizMi ? "#0d6efd" : "#dc3545";

        const fotoHtml = fotoUrl
            ? `<div class="mb-2"><img src="${fotoUrl}" alt="Sorun fotoğrafı" style="width: 100%; max-height: 130px; object-fit: cover; border-radius: 6px;"></div>`
            : "";

        const guvenliYazi = (aciklama || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");

        const yaziHtml = aciklama ? `<p class="mb-2 small">${guvenliYazi}</p>` : "";

        const yeniPin = L.circleMarker(pinLatLng, {
            radius: 9,
            color: "#ffffff",
            weight: 2,
            fillColor: pinRengi,
            fillOpacity: 0.95
        }).addTo(bildirimKatmani);

        yeniPin.bindPopup(`
            <div style="min-width: 190px;">
                <strong style="color: ${pinRengi};">${etiketBasligi}</strong>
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
            const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latlng.lat}&lon=${latlng.lng}&zoom=12&addressdetails=1`;
            const response = await fetch(url);
            if (!response.ok) return false;
            const data = await response.json();
            if (data && data.error) return true;

            const cls = (data.class || "").toLowerCase();
            const type = (data.type || "").toLowerCase();
            const suTurleri = ["water", "sea", "ocean", "bay", "strait", "reservoir", "lake", "river", "canal", "maritime"];
            return suTurleri.includes(cls) || suTurleri.includes(type);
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

        if (bildirimKoordinatMetni) {
            bildirimKoordinatMetni.innerText = `Koordinat: ${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)} (kontrol ediliyor...)`;
        }
        sorunPanel.classList.remove("d-none");

        denizAlanindaMi = await denizVeyaSuAlaniMi(latlng);
        if (bildirimKoordinatMetni) {
            bildirimKoordinatMetni.innerText = denizAlanindaMi
                ? `Koordinat: ${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)} • Su / Baraj / Göl Alanı`
                : `Koordinat: ${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)}`;
        }
        if (denizUyariKutusu) {
            denizUyariKutusu.classList.toggle("d-none", !denizAlanindaMi);
        }
    }

    function paneliKapat() {
        if (!sorunPanel) return;
        sorunPanel.classList.add("d-none");
    }

    if (sorunKapatBtn) sorunKapatBtn.addEventListener("click", paneliKapat);

    if (fotografInput) {
        fotografInput.addEventListener("change", function () {
            const dosya = this.files && this.files[0];
            if (!dosya) return;
            resmiSikistir(dosya, function (sıkıstırılmısUrl) {
                secilenFotoDataUrl = sıkıstırılmısUrl;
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

    // Sorun Gönderme Butonu ve Firebase Kaydı
    if (sorunGonderBtn) {
        sorunGonderBtn.addEventListener("click", async function () {
            const aciklama = yaziInput ? yaziInput.value.trim() : "";
            const denizOnayiVarMi = denizBildirimiOnay ? denizBildirimiOnay.checked : false;

            if (!aktifTiklananLatLng) {
                alert("Lütfen önce Elazığ haritasından bir konum seçin.");
                return;
            }
            if (denizAlanindaMi && !denizOnayiVarMi) {
                alert("Bu nokta su/baraj alanında görünüyor. Onay kutusunu işaretleyin veya kara üzerinden bir konum seçin.");
                return;
            }
            if (!secilenFotoDataUrl && !aciklama) {
                alert("Lütfen fotoğraf ekleyin veya sorunla ilgili yazı girin.");
                return;
            }
            if (aciklama) {
                const filtreSonucu = metniFiltrele(aciklama);
                if (!filtreSonucu.gecerli) {
                    alert(filtreSonucu.sebep);
                    return;
                }
            }

            const denizBildirimiMi = denizAlanindaMi && denizOnayiVarMi;
            const etiketBasligi = denizBildirimiMi ? "Su / Kıyı Bildirimi" : "Sorun Bildirimi";

            try {
                // Firebase Firestore'a kaydet (onSnapshot sayesinde ekranda otomatik görünecek)
                const docRef = await addDoc(collection(db, "bildirimler"), {
                    lat: aktifTiklananLatLng.lat,
                    lng: aktifTiklananLatLng.lng,
                    aciklama: aciklama,
                    fotograf: secilenFotoDataUrl || "",
                    denizBildirimiMi: denizBildirimiMi,
                    tarih: new Date().toISOString()
                });

                const durumEtiketi = document.getElementById("secilen-konum");
                if (durumEtiketi) {
                    durumEtiketi.innerText = `${etiketBasligi} başarıyla gönderildi ve kaydedildi!`;
                }
                paneliKapat();
            } catch (error) {
                console.error("Firebase kayıt hatası:", error);
                alert("Bildirim kaydedilirken bir hata oluştu.");
            }
        });
    }

    // Popup silme butonu dinleyicisi
    map.on("popupopen", function (e) {
        const popupEl = e.popup.getElement();
        if (!popupEl) return;
        const silBtn = popupEl.querySelector(".sorun-sil-btn");
        if (!silBtn) return;

        silBtn.addEventListener("click", async function () {
            const id = silBtn.getAttribute("data-bildirim-id");
            if (!id) return;
            const kayit = bildirimKayitlari.get(id);
            if (!kayit) return;

            try {
                const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
                await deleteDoc(doc(db, "bildirimler", id));
                map.closePopup();

                const durumEtiketi = document.getElementById("secilen-konum");
                if (durumEtiketi) durumEtiketi.innerText = "Sorun bildirimi silindi.";
            } catch (err) {
                console.error("Silme hatası:", err);
            }
        });
    });

    // Haritaya tıklama olayı
    map.on("click", function (e) {
        if (!elazigSinirlari.contains(e.latlng)) {
            const durumEtiketi = document.getElementById("secilen-konum");
            if (durumEtiketi) durumEtiketi.innerText = "Lütfen Elazığ il sınırları içinden bir nokta seçin.";
            return;
        }

        const lat = e.latlng.lat.toFixed(5);
        const lng = e.latlng.lng.toFixed(5);

        if (dogrulukDairesi) map.removeLayer(dogrulukDairesi);

        marker
            .setLatLng(e.latlng)
            .setPopupContent(`Seçilen Konum (Elazığ):<br>Enlem: ${lat}, Boylam: ${lng}`)
            .openPopup();

        const durumEtiketi = document.getElementById("secilen-konum");
        if (durumEtiketi) durumEtiketi.innerText = `Seçilen Koordinat: ${lat}, ${lng}`;
        paneliAc(e.latlng);
    });

    function mevcutKonumaGit() {
        const durumEtiketi = document.getElementById("secilen-konum");
        if (!navigator.geolocation) return;

        navigator.geolocation.getCurrentPosition(
            function (pozisyon) {
                const lat = pozisyon.coords.latitude;
                const lng = pozisyon.coords.longitude;
                const dogruluk = pozisyon.coords.accuracy;
                const konumLatLng = L.latLng(lat, lng);

                if (!elazigSinirlari.contains(konumLatLng)) {
                    map.flyTo(varsayilanKoordinat, 13);
                    marker.setLatLng(varsayilanKoordinat).openPopup();
                    return;
                }

                map.flyTo([lat, lng], 16);
                marker.setLatLng([lat, lng]).setPopupContent(`<b>Mevcut Konumunuz</b>`).openPopup();

                if (dogrulukDairesi) map.removeLayer(dogrulukDairesi);
                dogrulukDairesi = L.circle([lat, lng], {
                    radius: dogruluk,
                    color: "#198754",
                    fillColor: "#198754",
                    fillOpacity: 0.15
                }).addTo(map);
            },
            function () {
                map.setView(varsayilanKoordinat, 13);
                marker.setLatLng(varsayilanKoordinat);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    }

    function ilceyeGit(ilceAnahtari) {
        const bilgi = elazigIlceleri[ilceAnahtari];
        if (!bilgi) return;

        const inputEl = document.getElementById("il-ilce-input");
        if (inputEl) inputEl.value = bilgi.ad;

        map.flyTo(bilgi.coords, bilgi.zoom);
        marker.setLatLng(bilgi.coords).setPopupContent(`<b>${bilgi.ad}</b>`).openPopup();
        ilceDetayiniEkrandaGoster(bilgi);
    }

    const ilceButonKapsayici = document.getElementById("elazig-ilce-butonlari");
    if (ilceButonKapsayici) {
        Object.entries(elazigIlceleri).forEach(([anahtar, bilgi]) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "btn btn-sm btn-outline-secondary me-1 mb-1";
            btn.textContent = bilgi.ad.replace("Elazığ ", "");
            btn.addEventListener("click", () => ilceyeGit(anahtar));
            ilceButonKapsayici.appendChild(btn);
        });
    }

    // --- GERÇEK ZAMANLI (REAL-TIME) BİLDİRİM DİNLEYİCİSİ ---
    function bildirimleriDinle() {
        try {
            const q = query(collection(db, "bildirimler"), limit(50));
            // onSnapshot ile veritabanındaki her değişimi anında yakala
            onSnapshot(q, (querySnapshot) => {
                bildirimKatmani.clearLayers();
                bildirimKayitlari.clear();

                querySnapshot.forEach((docSnap) => {
                    const data = docSnap.data();
                    if (data.lat && data.lng) {
                        haritayaPinEkle(docSnap.id, data.lat, data.lng, data.aciklama, data.fotograf, data.denizBildirimiMi);
                    }
                });
            });
        } catch (hata) {
            console.error("Bildirimler dinlenirken hata:", hata);
        }
    }

    bildirimleriDinle();
    mevcutKonumaGit();

    const mevcutKonumBtn = document.getElementById("mevcut-konum-btn");
    const konumAraBtn = document.getElementById("konum-ara-btn");
    const ilIlceInput = document.getElementById("il-ilce-input");

    if (mevcutKonumBtn) mevcutKonumBtn.addEventListener("click", mevcutKonumaGit);
    if (konumAraBtn) konumAraBtn.addEventListener("click", async function() {
        const arananYer = ilIlceInput ? ilIlceInput.value.trim().toLowerCase() : "";
        for (const [anahtar, bilgi] of Object.entries(elazigIlceleri)) {
            if (bilgi.ad.toLowerCase().includes(arananYer)) {
                ilceyeGit(anahtar);
                return;
            }
        }
    });
});
