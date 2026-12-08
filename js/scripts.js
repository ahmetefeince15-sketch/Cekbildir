function arayuzuBaslat() {
    // 1. Navbar küçültme ve mobil menü
    const navbarShrink = function () {
        const navbarCollapsible = document.body.querySelector('#mainNav');
        if (!navbarCollapsible) return;
        if (window.scrollY === 0) {
            navbarCollapsible.classList.remove('navbar-shrink');
        } else {
            navbarCollapsible.classList.add('navbar-shrink');
        }
    };

    navbarShrink();
    document.addEventListener('scroll', navbarShrink);

    const navbarToggler = document.body.querySelector('.navbar-toggler');
    document.querySelectorAll('#navbarResponsive .nav-link').forEach((item) => {
        item.addEventListener('click', () => {
            if (navbarToggler && window.getComputedStyle(navbarToggler).display !== 'none') {
                navbarToggler.click();
            }
        });
    });

    // 2. Harita kontrolü (Sadece harita olan sayfada çalışır)
    const mapDiv = document.getElementById("map");
    if (!mapDiv) return;

    const elazigMerkez = [38.6748, 39.2225];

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

    let marker = L.marker(elazigMerkez)
        .addTo(map)
        .bindPopup("<b>Elazığ Merkez</b><br>Bildirim yapmak için haritada bir noktaya tıklayın.");
    let dogrulukDairesi = null;

    const durumEtiketi = document.getElementById("secilen-konum");
    function durumYaz(metin) {
        if (durumEtiketi) durumEtiketi.innerText = metin;
    }

    // Haritaya tıklanınca işaretçiyi taşı ve Sorun Bildir panelini aç
    map.on("click", function (e) {
        const lat = e.latlng.lat.toFixed(5);
        const lng = e.latlng.lng.toFixed(5);

        if (dogrulukDairesi) {
            map.removeLayer(dogrulukDairesi);
        }

        marker
            .setLatLng(e.latlng)
            .setPopupContent(`<b>Seçilen Nokta</b><br>Enlem: ${lat}, Boylam: ${lng}`)
            .openPopup();

        durumYaz(`Seçilen Konum: ${lat}, ${lng}`);

        const koordinatMetni = document.getElementById("bildirim-koordinat-metni");
        if (koordinatMetni) {
            koordinatMetni.innerText = `${lat}, ${lng}`;
        }

        const panel = document.getElementById("sorun-bildir-panel");
        if (panel) {
            panel.classList.remove("d-none");
        }
    });

    // Sorun Bildir paneli kapatma ve fotoğraf önizleme
    const kapatBtn = document.getElementById("sorun-kapat-btn");
    if (kapatBtn) {
        kapatBtn.addEventListener("click", () => {
            document.getElementById("sorun-bildir-panel")?.classList.add("d-none");
        });
    }

    const fotoInput = document.getElementById("sorun-fotograf-input");
    const onizlemeKutusu = document.getElementById("fotograf-onizleme-kutusu");
    const onizlemeImg = document.getElementById("fotograf-onizleme-img");
    const fotoKaldirBtn = document.getElementById("fotograf-kaldir-btn");

    if (fotoInput && onizlemeKutusu && onizlemeImg) {
        fotoInput.addEventListener("change", function () {
            const dosya = this.files && this.files[0];
            if (dosya) {
                onizlemeImg.src = URL.createObjectURL(dosya);
                onizlemeKutusu.classList.remove("d-none");
            }
        });
    }

    if (fotoKaldirBtn && fotoInput && onizlemeKutusu && onizlemeImg) {
        fotoKaldirBtn.addEventListener("click", function () {
            fotoInput.value = "";
            onizlemeImg.src = "";
            onizlemeKutusu.classList.add("d-none");
        });
    }

    // "Konumum" Butonu (GPS / Ağ Konumu)
    function konumIste(yuksekDogruluk) {
        navigator.geolocation.getCurrentPosition(
            function (pozisyon) {
                const lat = pozisyon.coords.latitude;
                const lng = pozisyon.coords.longitude;
                const dogruluk = pozisyon.coords.accuracy;

                map.flyTo([lat, lng], 16);

                marker
                    .setLatLng([lat, lng])
                    .setPopupContent(`<b>Mevcut Konumunuz</b><br>Doğruluk: ~${Math.round(dogruluk)} metre`)
                    .openPopup();

                if (dogrulukDairesi) {
                    map.removeLayer(dogrulukDairesi);
                }
                dogrulukDairesi = L.circle([lat, lng], {
                    radius: dogruluk,
                    color: "#198754",
                    fillColor: "#198754",
                    fillOpacity: 0.15
                }).addTo(map);

                durumYaz(`Mevcut Konumunuz: ${lat.toFixed(5)}, ${lng.toFixed(5)}`);
            },
            function (hata) {
                if (yuksekDogruluk && (hata.code === hata.TIMEOUT || hata.code === hata.POSITION_UNAVAILABLE)) {
                    konumIste(false);
                    return;
                }

                if (hata.code === hata.PERMISSION_DENIED) {
                    durumYaz("Konum izni kapalı. Haritadan manuel nokta seçebilirsiniz.");
                } else {
                    durumYaz("Konum alınamadı. Arama kutusunu veya haritayı kullanabilirsiniz.");
                }
            },
            {
                enableHighAccuracy: yuksekDogruluk,
                timeout: yuksekDogruluk ? 5000 : 10000,
                maximumAge: 60000
            }
        );
    }

    function mevcutKonumaGit() {
        if (!navigator.geolocation) {
            durumYaz("Tarayıcınız konum özelliğini desteklemiyor.");
            return;
        }
        durumYaz("Mevcut konumunuz bulunuyor...");
        konumIste(true);
    }

    // "Git" Butonu (İl / İlçe Arama)
    async function konumaGit() {
        const inputEl = document.getElementById("il-ilce-input");
        const hamArama = inputEl ? inputEl.value.trim() : "";

        if (!hamArama) {
            alert("Lütfen bir il veya ilçe adı girin (Örn: Elazığ/Palu).");
            return;
        }

        // "Elazığ/Palu" gibi '/' içeren aramaları Nominatim'in anlayacağı "Elazığ, Palu" formatına çevir
        const temizArama = hamArama.replace(/\//g, ", ");
        durumYaz(`"${hamArama}" aranıyor...`);

        try {
            let url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(temizArama)}&countrycodes=tr&limit=1`;
            let response = await fetch(url);
            let data = await response.json();

            // Eğer "İl/İlçe" birleşik bulunamazsa sadece '/' sonrasındaki ilçe adını dene
            if ((!data || data.length === 0) && hamArama.includes("/")) {
                const parcalar = hamArama.split("/");
                const sadeceIlce = parcalar[parcalar.length - 1].trim();
                url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(sadeceIlce)}&countrycodes=tr&limit=1`;
                response = await fetch(url);
                data = await response.json();
            }

            if (data && data.length > 0) {
                const lat = parseFloat(data[0].lat);
                const lon = parseFloat(data[0].lon);
                const tamAd = data[0].display_name;

                if (dogrulukDairesi) {
                    map.removeLayer(dogrulukDairesi);
                }

                map.flyTo([lat, lon], 14);

                marker
                    .setLatLng([lat, lon])
                    .setPopupContent(`<b>${hamArama}</b><br><small>${tamAd}</small>`)
                    .openPopup();

                durumYaz(`Konum: ${hamArama} (${lat.toFixed(5)}, ${lon.toFixed(5)})`);
            } else {
                durumYaz(`"${hamArama}" bulunamadı. Örnek: Elazığ/Palu`);
            }
        } catch (error) {
            console.error("Konum arama hatası:", error);
            durumYaz("Konum aranırken bağlantı hatası oluştu.");
        }
    }

    // Buton ve klavye olaylarını bağla
    const araBtn = document.getElementById("konum-ara-btn");
    if (araBtn) araBtn.addEventListener("click", konumaGit);

    const konumBtn = document.getElementById("mevcut-konum-btn");
    if (konumBtn) konumBtn.addEventListener("click", mevcutKonumaGit);

    const ilIlceInput = document.getElementById("il-ilce-input");
    if (ilIlceInput) {
        ilIlceInput.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
                e.preventDefault();
                konumaGit();
            }
        });
    }

    // Sayfa açıldığında mevcut konumu bulmayı dene
    mevcutKonumaGit();
}

// type="module" gecikmesine takılmamak için sayfa durumuna göre doğrudan başlat
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", arayuzuBaslat);
} else {
    arayuzuBaslat();
}
