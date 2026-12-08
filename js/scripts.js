window.addEventListener('DOMContentLoaded', () => {
    var navbarShrink = function () {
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

    const mainNav = document.body.querySelector('#mainNav');
    if (mainNav) {
        new bootstrap.ScrollSpy(document.body, {
            target: '#mainNav',
            rootMargin: '0px 0px -40%',
        });
    }

    const navbarToggler = document.body.querySelector('.navbar-toggler');
    const responsiveNavItems = [].slice.call(
        document.querySelectorAll('#navbarResponsive .nav-link')
    );
    responsiveNavItems.map(function (responsiveNavItem) {
        responsiveNavItem.addEventListener('click', () => {
            if (navbarToggler && window.getComputedStyle(navbarToggler).display !== 'none') {
                navbarToggler.click();
            }
        });
    });
});

document.addEventListener("DOMContentLoaded", function () {
    const mapElement = document.getElementById("map");
    if (!mapElement) return; // Harita olmayan sayfalarda (örn. index.html) hata vermesini önler

    const varsayilanKoordinat = [41.0082, 28.9784];

    const map = L.map("map", {
        zoomControl: false
    }).setView(varsayilanKoordinat, 13);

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

    let marker = L.marker(varsayilanKoordinat)
        .addTo(map)
        .bindPopup("Varsayılan Konum");
    let dogrulukDairesi = null;

    function durumGuncelle(mesaj, uyariGoster = false) {
        const durumEtiketi = document.getElementById("secilen-konum");
        if (durumEtiketi) {
            durumEtiketi.innerText = mesaj;
        } else if (uyariGoster) {
            alert(mesaj);
        }
    }

    map.on("click", function (e) {
        const lat = e.latlng.lat.toFixed(5);
        const lng = e.latlng.lng.toFixed(5);

        if (dogrulukDairesi) {
            map.removeLayer(dogrulukDairesi);
        }

        marker
            .setLatLng(e.latlng)
            .setPopupContent(`Seçilen Konum:<br>Enlem: ${lat}, Boylam: ${lng}`)
            .openPopup();

        durumGuncelle(`Seçilen Koordinat: ${lat}, ${lng}`);
    });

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

                durumGuncelle(`Konumunuz: ${lat.toFixed(5)}, ${lng.toFixed(5)}`);
            },
            function (hata) {
                // Bilgisayarda yüksek doğruluk zaman aşımına düşerse standart ağ konumunu dene
                if (yuksekDogruluk && (hata.code === hata.TIMEOUT || hata.code === hata.POSITION_UNAVAILABLE)) {
                    konumIste(false);
                    return;
                }

                let hataMesaji = "Konum alınamadı.";
                if (hata.code === hata.PERMISSION_DENIED) {
                    hataMesaji = "Tarayıcı konum izni kapalı. Adres çubuğunun solundaki kilit/konum simgesinden izin verin.";
                } else if (hata.code === hata.POSITION_UNAVAILABLE) {
                    hataMesaji = "Konum bilgisine ulaşılamıyor (Cihaz konum servislerini kontrol edin).";
                } else if (hata.code === hata.TIMEOUT) {
                    hataMesaji = "Konum alma isteği zaman aşımına uğradı.";
                }
                durumGuncelle(hataMesaji, true);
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
            durumGuncelle("Tarayıcınız konum özelliğini desteklemiyor.", true);
            return;
        }

        durumGuncelle("Mevcut konumunuz bulunuyor...");
        konumIste(true);
    }

    async function konumaGit() {
        const inputEl = document.getElementById("il-ilce-input");
        const arananYer = inputEl ? inputEl.value.trim() : "";

        if (!arananYer) {
            alert("Lütfen bir il veya ilçe adı girin.");
            return;
        }

        durumGuncelle(`"${arananYer}" aranıyor...`);

        try {
            const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(arananYer)}&countrycodes=tr&limit=1`;
            const response = await fetch(url);
            const data = await response.json();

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
                    .setPopupContent(`<b>${arananYer}</b><br><small>${tamAd}</small>`)
                    .openPopup();

                durumGuncelle(`Konum: ${arananYer} (${lat.toFixed(5)}, ${lon.toFixed(5)})`);
            } else {
                durumGuncelle(`"${arananYer}" bulunamadı. Lütfen yazımı kontrol edin.`, true);
            }
        } catch (error) {
            console.error("Konum arama hatası:", error);
            durumGuncelle("Konum aranırken bir bağlantı hatası oluştu.", true);
        }
    }

    // HTML'de onclick ile çağrılırsa da çalışması için global tanımla
    window.mevcutKonumaGit = mevcutKonumaGit;
    window.konumaGit = konumaGit;

    // Sayfa açılışında konumu dene
    mevcutKonumaGit();

    // Olası farklı buton ID'lerini güvenli şekilde bağla
    const konumBtn = document.getElementById("mevcut-konum-btn") || document.getElementById("konuma-git-btn");
    if (konumBtn) {
        konumBtn.addEventListener("click", mevcutKonumaGit);
    }

    const araBtn = document.getElementById("konum-ara-btn");
    if (araBtn) {
        araBtn.addEventListener("click", konumaGit);
    }

    const ilIlceInput = document.getElementById("il-ilce-input");
    if (ilIlceInput) {
        ilIlceInput.addEventListener("keypress", function (e) {
            if (e.key === "Enter") {
                e.preventDefault();
                konumaGit();
            }
        });
    }
});
