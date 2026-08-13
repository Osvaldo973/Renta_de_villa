// Hacienda Jaquez - Script Principal

document.addEventListener('DOMContentLoaded', () => {
    const nav = document.getElementById('main-nav');
    const mobileMenu = document.getElementById('mobile-menu');
    const navLinksContainer = document.querySelector('.nav-links');
    
    // Efecto de scroll en navbar
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    });

    // Toggle menú móvil
    mobileMenu.addEventListener('click', () => {
        navLinksContainer.classList.toggle('active');
        const icon = mobileMenu.querySelector('i');
        if (navLinksContainer.classList.contains('active')) {
            icon.classList.replace('fa-bars-staggered', 'fa-xmark');
        } else {
            icon.classList.replace('fa-xmark', 'fa-bars-staggered');
        }
    });

    // Cerrar menú móvil al hacer click en link
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinksContainer.classList.remove('active');
            mobileMenu.querySelector('i').classList.replace('fa-xmark', 'fa-bars-staggered');
        });
    });

    // Intersection Observer para animaciones
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const animateItems = document.querySelectorAll('.amenity-card, .gallery-item, .section-title, .about-info, .about-image, .method-item');
    animateItems.forEach((item, index) => {
        item.classList.add('animate-on-scroll');
        item.style.transitionDelay = `${(index % 3) * 0.1}s`;
        observer.observe(item);
    });

    // ========== GALERÍA DE ESPACIOS (ESTILO BARET) ==========
    const galleryContainer = document.getElementById('gallery-container');
    let allImages = []; // Guardar imágenes para la galería completa

    // Metadatos de espacios para enriquecer cada tarjeta de galería
    const imageMetadata = {
        1:  { category: 'piscina', badge: 'Piscina & Terraza', title: 'Piscina Infinita & Deck', icon: 'fa-solid fa-water-ladder', desc: 'Amplia piscina privada con agua cristalina y cómoda zona de camastros.' },
        2:  { category: 'interiores', badge: 'Salón Principal', title: 'Sala de Estar Minimalista', icon: 'fa-solid fa-couch', desc: 'Espaciosa sala de estar con mobiliario de lujo y vista a los jardines.' },
        3:  { category: 'habitaciones', badge: 'Suite Principal', title: 'Habitación Master', icon: 'fa-solid fa-bed', desc: 'Habitación máster con cama King, climatización y baño privado.' },
        4:  { category: 'sociales', badge: 'Área Social', title: 'Comedor Exterior & BBQ', icon: 'fa-solid fa-champagne-glasses', desc: 'Área de parrilla y comedor al aire libre perfecto para reuniones.' },
        5:  { category: 'piscina', badge: 'Piscina Nocturna', title: 'Iluminación LED Nocturna', icon: 'fa-solid fa-moon', desc: 'Ambiente mágico nocturno alrededor de la piscina con luces ambientadas.' },
        6:  { category: 'interiores', badge: 'Cocina Gourmet', title: 'Cocina Equipada', icon: 'fa-solid fa-kitchen-set', desc: 'Cocina moderna con electrodomésticos de acero inoxidable y granito.' },
        7:  { category: 'habitaciones', badge: 'Suite Guest', title: 'Dormitorio Secundario', icon: 'fa-solid fa-bed', desc: 'Confortable habitación doble climatizada con decoración elegante.' },
        8:  { category: 'piscina', badge: 'Jardín Tropical', title: 'Jardines & Naturaleza', icon: 'fa-solid fa-tree', desc: 'Amplias áreas verdes con palmeras tropicales y privacidad absoluta.' },
        9:  { category: 'sociales', badge: 'Terraza VIP', title: 'Lounge de Exterior', icon: 'fa-solid fa-glass-water', desc: 'Espacio de descanso con muebles de exterior y vista panorámica.' },
        10: { category: 'interiores', badge: 'Comedor', title: 'Comedor Elegante', icon: 'fa-solid fa-utensils', desc: 'Mesa de comedor espaciosa con iluminación sofisticada.' },
        11: { category: 'habitaciones', badge: 'Habitación Familiar', title: 'Dormitorio Confort', icon: 'fa-solid fa-bed', desc: 'Habitación acogedora diseñada para el máximo descanso de tus invitados.' },
        12: { category: 'sociales', badge: 'Área de Juegos', title: 'Zona de Entretenimiento', icon: 'fa-solid fa-gamepad', desc: 'Espacios pensados para la diversión en familia durante tu estadía.' },
        13: { category: 'piscina', badge: 'Vista Panorámica', title: 'Deck Asoleadero', icon: 'fa-solid fa-sun', desc: 'Estructura de madera tratada rodeando la piscina para tomar el sol.' },
        14: { category: 'interiores', badge: 'Detalles', title: 'Acabados de Lujo', icon: 'fa-solid fa-gem', desc: 'Diseño arquitectónico contemporáneo cuidado hasta el último detalle.' },
        15: { category: 'sociales', badge: 'Gazebo', title: 'Gazebo al Aire Libre', icon: 'fa-solid fa-campground', desc: 'Refugio techado para disfrutar de la brisa fresca del entorno.' },
        16: { category: 'habitaciones', badge: 'Baño de Lujo', title: 'Baño Privado', icon: 'fa-solid fa-shower', desc: 'Baño moderno con acabados de primera y ducha de alta presión.' },
        17: { category: 'piscina', badge: 'Vista Nocturna', title: 'Atardecer en la Villa', icon: 'fa-solid fa-sun-plant-wilt', desc: 'Impresionantes puestas de sol disfrutables desde la propiedad.' }
    };

    if (galleryContainer) {
        fetchGalleryData();
    }

    async function fetchGalleryData() {
        let images = [];
        try {
            // Intentar primero backend de Node /api/images si está corriendo
            let res = await fetch('/api/images').catch(() => null);
            // Si no responde (por estar alojado en GitHub Pages estático), cargar data/gallery.json relativo
            if (!res || !res.ok) {
                res = await fetch('data/gallery.json').catch(() => null);
            }
            if (res && res.ok) {
                images = await res.json();
            } else {
                throw new Error('API o JSON no accesible');
            }
        } catch (error) {
            const localData = localStorage.getItem('gallery_data');
            if (localData) {
                try { images = JSON.parse(localData); } catch(e) { images = []; }
            }
        }

        // Si no hay datos, generar array por defecto de 1 a 17
        if (!Array.isArray(images) || images.length === 0) {
            images = [];
            for (let i = 1; i <= 17; i++) {
                images.push({ id: i, filename: `${i}.jpeg`, visible: true, order: i });
            }
        }

        // Enriquecer con metadatos completos
        allImages = images.filter(img => img.visible !== false).sort((a,b) => (a.order || a.id) - (b.order || b.id)).map(img => {
            const meta = imageMetadata[img.id] || { 
                category: 'piscina', 
                badge: 'Espacio', 
                title: img.alt || `Espacio ${img.id}`, 
                icon: 'fa-solid fa-camera', 
                desc: 'Rincón exclusivo de Hacienda Jaquez.' 
            };
            return {
                ...img,
                category: img.category || meta.category,
                badge: img.badge || meta.badge,
                title: img.title || meta.title,
                icon: img.icon || meta.icon,
                desc: img.desc || meta.desc
            };
        });

        renderGallery(allImages);
        setupGalleryFilters();
    }

    function renderGallery(images) {
        galleryContainer.innerHTML = '';
        if (images.length === 0) {
            galleryContainer.innerHTML = '<p class="text-center w-100">No hay imágenes disponibles.</p>';
            return;
        }

        images.forEach((img, index) => {
            const card = document.createElement('div');
            card.className = 'gallery-card animate-on-scroll';
            card.dataset.category = img.category;
            card.dataset.index = index;

            card.innerHTML = `
                <div class="gallery-card-img">
                    <span class="gallery-card-badge"><i class="${img.icon}"></i> ${img.badge}</span>
                    <img src="img/${img.filename}" alt="${img.title}" loading="lazy">
                    <div class="gallery-card-overlay">
                        <div class="gallery-zoom-icon"><i class="fa-solid fa-expand"></i></div>
                    </div>
                </div>
                <div class="gallery-card-body">
                    <div class="gallery-card-header">
                        <div class="gallery-card-icon"><i class="${img.icon}"></i></div>
                        <h3 class="gallery-card-title">${img.title}</h3>
                    </div>
                    <p class="gallery-card-desc">${img.desc}</p>
                    <div class="gallery-card-footer">
                        <span class="gallery-btn-action">AMPLIAR FOTO <i class="fa-solid fa-arrow-right"></i></span>
                    </div>
                </div>
            `;

            galleryContainer.appendChild(card);
            observer.observe(card);
        });
    }

    function setupGalleryFilters() {
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const filter = btn.dataset.filter;
                filterGallery(filter);
            });
        });
    }

    function filterGallery(category) {
        const cards = galleryContainer.querySelectorAll('.gallery-card');
        cards.forEach(card => {
            if (category === 'all' || card.dataset.category === category) {
                card.style.display = 'flex';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 50);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 300);
            }
        });
    }

    // Click en tarjeta de galería -> Lightbox
    if (galleryContainer) {
        galleryContainer.addEventListener('click', (e) => {
            const card = e.target.closest('.gallery-card');
            if (card) {
                const idx = parseInt(card.dataset.index);
                const currentCategory = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
                
                let visibleImgs = allImages;
                if (currentCategory !== 'all') {
                    visibleImgs = allImages.filter(img => img.category === currentCategory);
                }

                const clickedImg = allImages[idx];
                const selectedIndex = visibleImgs.findIndex(img => img.id === clickedImg.id);
                
                const lightboxItems = visibleImgs.map(img => ({
                    src: `img/${img.filename}`,
                    alt: `${img.title} - ${img.desc}`
                }));

                createLightbox(lightboxItems, selectedIndex >= 0 ? selectedIndex : 0);
            }
        });
    }

    // Botón de ver galería completa
    const btnFullGallery = document.getElementById('btn-full-gallery');
    if (btnFullGallery) {
        btnFullGallery.addEventListener('click', () => {
            openFullPageGallery();
        });
    }

    // ========== GALERÍA PANTALLA COMPLETA ==========
    document.querySelectorAll('.nav-links a[href="#galeria"], .footer-links a[href="#galeria"]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            if (navLinksContainer) navLinksContainer.classList.remove('active');
            if (mobileMenu) mobileMenu.querySelector('i').classList.replace('fa-xmark', 'fa-bars-staggered');
            
            // Scroll suave hasta la galería
            const galeriaSec = document.getElementById('galeria');
            if (galeriaSec) {
                galeriaSec.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    function openFullPageGallery() {
        if (document.querySelector('.gallery-fullpage')) return;

        const overlay = document.createElement('div');
        overlay.className = 'gallery-fullpage active';

        let gridHTML = '';
        allImages.forEach((img, index) => {
            let cls = '';
            if (index === 0) cls = 'fp-w2 fp-h2';
            else if (index % 6 === 3) cls = 'fp-h2';
            else if (index % 8 === 5) cls = 'fp-w2';
            gridHTML += `
                <div class="gallery-fp-item ${cls}" data-index="${index}">
                    <img src="img/${img.filename}" alt="${img.title}" loading="lazy">
                </div>
            `;
        });

        overlay.innerHTML = `
            <div class="gallery-fp-header">
                <h2><i class="fa-solid fa-images" style="color:var(--primary);margin-right:10px;"></i> Galería Completa de Hacienda Jaquez</h2>
                <div class="gallery-fp-close"><i class="fa-solid fa-xmark"></i></div>
            </div>
            <div class="gallery-fp-body">
                <div class="gallery-fp-grid">${gridHTML}</div>
            </div>
        `;

        document.body.appendChild(overlay);
        document.body.style.overflow = 'hidden';

        overlay.querySelector('.gallery-fp-close').addEventListener('click', () => {
            closeFullPageGallery(overlay);
        });

        overlay.querySelector('.gallery-fp-grid').addEventListener('click', (e) => {
            const item = e.target.closest('.gallery-fp-item');
            if (item) {
                const idx = parseInt(item.dataset.index);
                const srcs = allImages.map(i => ({ src: `img/${i.filename}`, alt: `${i.title} - ${i.desc}` }));
                createLightbox(srcs, idx);
            }
        });

        const escHandler = (e) => {
            if (e.key === 'Escape') {
                closeFullPageGallery(overlay);
                document.removeEventListener('keydown', escHandler);
            }
        };
        document.addEventListener('keydown', escHandler);
    }

    function closeFullPageGallery(overlay) {
        overlay.classList.add('closing');
        setTimeout(() => {
            overlay.remove();
            document.body.style.overflow = '';
        }, 350);
    }

    // ========== LIGHTBOX CON NAVEGACIÓN ==========
    let currentLightboxImages = [];
    let currentLightboxIndex = 0;

    function createLightbox(images, startIndex) {
        currentLightboxImages = images;
        currentLightboxIndex = startIndex;

        const lightbox = document.createElement('div');
        lightbox.className = 'lightbox-overlay';
        
        lightbox.innerHTML = `
            <div class="lightbox-content">
                <img src="${images[startIndex].src}" alt="${images[startIndex].alt}">
                <span class="lightbox-close">&times;</span>
                ${images.length > 1 ? `
                    <div class="lightbox-nav lightbox-prev"><i class="fa-solid fa-chevron-left"></i></div>
                    <div class="lightbox-nav lightbox-next"><i class="fa-solid fa-chevron-right"></i></div>
                ` : ''}
                <p class="lightbox-caption">${images[startIndex].alt}</p>
                ${images.length > 1 ? `<p class="lightbox-counter">${startIndex + 1} / ${images.length}</p>` : ''}
            </div>
        `;

        document.body.appendChild(lightbox);
        document.body.style.overflow = 'hidden';

        const lbImg = lightbox.querySelector('.lightbox-content img');
        const lbCaption = lightbox.querySelector('.lightbox-caption');
        const lbCounter = lightbox.querySelector('.lightbox-counter');

        function updateLightbox(idx) {
            currentLightboxIndex = idx;
            lbImg.style.opacity = '0';
            setTimeout(() => {
                lbImg.src = images[idx].src;
                lbImg.alt = images[idx].alt;
                lbCaption.textContent = images[idx].alt;
                if (lbCounter) lbCounter.textContent = `${idx + 1} / ${images.length}`;
                lbImg.style.opacity = '1';
            }, 150);
        }

        // Navegación
        const prevBtn = lightbox.querySelector('.lightbox-prev');
        const nextBtn = lightbox.querySelector('.lightbox-next');

        if (prevBtn) {
            prevBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const newIdx = (currentLightboxIndex - 1 + images.length) % images.length;
                updateLightbox(newIdx);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const newIdx = (currentLightboxIndex + 1) % images.length;
                updateLightbox(newIdx);
            });
        }

        // Teclado
        const keyHandler = (e) => {
            if (e.key === 'ArrowLeft' && prevBtn) {
                const newIdx = (currentLightboxIndex - 1 + images.length) % images.length;
                updateLightbox(newIdx);
            } else if (e.key === 'ArrowRight' && nextBtn) {
                const newIdx = (currentLightboxIndex + 1) % images.length;
                updateLightbox(newIdx);
            } else if (e.key === 'Escape') {
                closeLightbox();
            }
        };
        document.addEventListener('keydown', keyHandler);

        // Transición suave
        lbImg.style.transition = 'opacity 0.15s ease';

        function closeLightbox() {
            lightbox.classList.add('closing');
            document.removeEventListener('keydown', keyHandler);
            setTimeout(() => {
                lightbox.remove();
                document.body.style.overflow = '';
            }, 300);
        }

        // Cerrar al hacer click fuera o en X
        lightbox.addEventListener('click', (e) => {
            if (e.target.classList.contains('lightbox-overlay') || e.target.classList.contains('lightbox-close')) {
                closeLightbox();
            }
        });
    }

    // ========== BÚSQUEDA DE FECHAS ==========
    const searchBtn = document.getElementById('search-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            const checkin = document.getElementById('checkin-date').value;
            const checkout = document.getElementById('checkout-date').value;
            const guests = document.getElementById('guests-count').value;

            let message = 'Hola, me gustaría información para rentar la villa.';
            if (checkin && checkout) {
                // Format dates to a more readable format if desired, but native YYYY-MM-DD is okay
                message = `Hola, me gustaría rentar la villa desde el ${checkin} hasta el ${checkout} para ${guests} personas. ¿Tienen disponibilidad?`;
            } else {
                alert('Por favor, selecciona las fechas de llegada y salida.');
                return;
            }

            const whatsappUrl = `https://wa.me/8092680809?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank');
        });
    }

    // ========== MODAL QUIÉNES SOMOS ==========
    const btnQuienesSomos = document.getElementById('btn-quienes-somos');
    const modalQuienesSomos = document.getElementById('quienes-somos-modal');
    
    if (btnQuienesSomos && modalQuienesSomos) {
        const closeBtn = modalQuienesSomos.querySelector('.modal-close');
        
        btnQuienesSomos.addEventListener('click', (e) => {
            e.preventDefault();
            modalQuienesSomos.classList.add('active');
            // Si está en móvil, cerrar el menú
            if (navLinksContainer && mobileMenu) {
                navLinksContainer.classList.remove('active');
                const icon = mobileMenu.querySelector('i');
                if (icon && icon.classList.contains('fa-xmark')) {
                    icon.classList.replace('fa-xmark', 'fa-bars-staggered');
                }
            }
        });
        
        closeBtn.addEventListener('click', () => {
            modalQuienesSomos.classList.remove('active');
        });
        
        modalQuienesSomos.addEventListener('click', (e) => {
            if (e.target === modalQuienesSomos) {
                modalQuienesSomos.classList.remove('active');
            }
        });
    }
});
