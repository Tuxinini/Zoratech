document.addEventListener('DOMContentLoaded', () => {

    // --- Navbar Scroll Effect ---
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // --- Smooth Scrolling for Anchor Links ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if(targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if(targetElement) {
                const headerOffset = 80;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
  
                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }
        });
    });

    // --- Intersection Observer for Scroll Animations ---
    const animatedElements = document.querySelectorAll('.fade-up');

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15 // Trigger when 15% of the element is visible
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: Stop observing once it's visible if we only want it to animate once
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animatedElements.forEach(el => {
        scrollObserver.observe(el);
    });

    // --- Contact Form Submission ---
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = document.getElementById('submit-btn');
            const statusDiv = document.getElementById('form-status');
            const name = document.getElementById('name').value;
            const phone = document.getElementById('phone').value;
            const email = document.getElementById('email').value;
            
            // WEBHOOK URL DE N8N (Protegido en config.js)
            const webhookUrl = typeof CONFIG !== 'undefined' ? CONFIG.webhookUrl : 'https://n8n.srv1491677.hstgr.cloud/webhook/ZoraTech'; 

            submitBtn.disabled = true;
            submitBtn.textContent = 'ENVIANDO...';
            statusDiv.style.display = 'none';
            statusDiv.className = 'form-status';

            try {
                const response = await fetch(webhookUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ name, phone, email }),
                });

                if (response.ok || response.type === 'opaque') {
                    statusDiv.textContent = '¡Datos enviados correctamente! Te contactaremos pronto.';
                    statusDiv.classList.add('success');
                    contactForm.reset();
                } else {
                    throw new Error('Error en la respuesta del webhook');
                }
            } catch (error) {
                console.error('Error al enviar el formulario:', error);
                // Si tienes problemas de CORS con n8n pero los datos llegan, puedes cambiar este mensaje
                statusDiv.textContent = 'Hubo un error al enviar tus datos. Por favor, intenta de nuevo.';
                statusDiv.classList.add('error');
            } finally {
                statusDiv.style.display = 'block';
                submitBtn.disabled = false;
                submitBtn.textContent = 'ENVIAR DATOS';
            }
        });
    }

    // --- Profile Modal & Carousel Logic ---
    const modalOverlay = document.getElementById('profile-modal');
    const modalCloseBtn = document.getElementById('modal-close');
    const openModalBtns = document.querySelectorAll('.open-modal-btn');
    
    // Modal Elements
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const modalIcon = document.getElementById('modal-icon');
    const modalSpecsContainer = document.getElementById('modal-specs-container');

    // Carousel Logic
    const carouselImgs = document.querySelectorAll('.carousel-img');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    let currentImgIndex = 0;

    function updateCarousel() {
        carouselImgs.forEach((img, index) => {
            if(index === currentImgIndex) {
                img.classList.add('active');
            } else {
                img.classList.remove('active');
            }
        });
    }

    if(prevBtn && nextBtn) {
        prevBtn.addEventListener('click', () => {
            currentImgIndex = (currentImgIndex - 1 + carouselImgs.length) % carouselImgs.length;
            updateCarousel();
        });
        nextBtn.addEventListener('click', () => {
            currentImgIndex = (currentImgIndex + 1) % carouselImgs.length;
            updateCarousel();
        });
    }

    let activeCard = null; // Store the clicked card for the origin animation

    // Open Modal Logic
    openModalBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const card = this.closest('.profile-card');
            activeCard = card;
            
            // Extract data from the card
            const title = card.querySelector('h3').innerText;
            const desc = card.querySelector('p').innerText;
            const iconHtml = card.querySelector('.profile-icon').innerHTML;
            const specsHtml = card.querySelector('.profile-specs').innerHTML;

            // Inject into modal
            modalTitle.innerText = title;
            modalDesc.innerText = desc;
            modalIcon.innerHTML = iconHtml;
            modalSpecsContainer.innerHTML = specsHtml;
            
            // Reset carousel
            currentImgIndex = 0;
            updateCarousel();

            // Open Modal with GSAP Origin Expansion Effect
            modalOverlay.classList.add('active');
            
            if(typeof gsap !== 'undefined') {
                const rect = card.getBoundingClientRect();
                const container = document.querySelector('.modal-container');
                
                // Temporarily remove animation limits to measure natural centered state
                gsap.set(container, { clearProps: "all" });
                const destRect = container.getBoundingClientRect();
                
                // Calculate scale and position deltas
                const scaleX = rect.width / destRect.width;
                const scaleY = rect.height / destRect.height;
                const originX = rect.left + rect.width / 2;
                const originY = rect.top + rect.height / 2;
                const destCenterX = destRect.left + destRect.width / 2;
                const destCenterY = destRect.top + destRect.height / 2;
                const moveX = originX - destCenterX;
                const moveY = originY - destCenterY;

                // 1. Fade in the dark background
                gsap.fromTo(modalOverlay, 
                    { opacity: 0 }, 
                    { opacity: 1, duration: 0.4, ease: "power2.out" }
                );

                // 2. Hide inner content temporarily so it doesn't squish during scale
                const children = Array.from(container.children);
                gsap.set(children, { opacity: 0 });

                // 3. Morph container from the card position to full size
                gsap.fromTo(container, 
                    { x: moveX, y: moveY, scaleX: scaleX, scaleY: scaleY, borderRadius: "0px", transformOrigin: "center center" }, 
                    { x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: "0px", duration: 0.6, ease: "power3.inOut" }
                );

                // 4. Fade in contents smoothly
                gsap.to(children, { opacity: 1, duration: 0.4, delay: 0.3, stagger: 0.1, ease: "power2.out" });

            }
            
            // Prevent body scroll
            document.body.style.overflow = 'hidden';
        });
    });

    // Close Modal Logic
    function closeModal() {
        if(typeof gsap !== 'undefined' && activeCard) {
            const container = document.querySelector('.modal-container');
            const rect = activeCard.getBoundingClientRect();
            const currentRect = container.getBoundingClientRect();
            
            const scaleX = rect.width / currentRect.width;
            const scaleY = rect.height / currentRect.height;
            const destCenterX = rect.left + rect.width / 2;
            const destCenterY = rect.top + rect.height / 2;
            const currentCenterX = currentRect.left + currentRect.width / 2;
            const currentCenterY = currentRect.top + currentRect.height / 2;
            const moveX = destCenterX - currentCenterX;
            const moveY = destCenterY - currentCenterY;

            // Fade out contents
            const children = Array.from(container.children);
            gsap.to(children, { opacity: 0, duration: 0.2 });

            // Shrink container back to card
            gsap.to(container, {
                x: moveX,
                y: moveY,
                scaleX: scaleX,
                scaleY: scaleY,
                duration: 0.5,
                ease: "power3.inOut"
            });

            // Fade out overlay
            gsap.to(modalOverlay, { 
                opacity: 0, 
                duration: 0.4, 
                delay: 0.2, 
                ease: "power2.in", 
                onComplete: () => {
                    modalOverlay.classList.remove('active');
                    gsap.set(container, { clearProps: "all" });
                    gsap.set(children, { clearProps: "all" });
                    activeCard = null;
                }
            });
        } else {
            modalOverlay.classList.remove('active');
        }
        document.body.style.overflow = ''; // Restore scroll
    }

    if(modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeModal);
    }
    
    // Close on click outside container
    if(modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if(e.target === modalOverlay) closeModal();
        });
    }

    // --- Aquatic Animations (GSAP) ---
    if (typeof gsap !== 'undefined') {
        // Wavy technical grid (slow water movement)
        gsap.to('.technical-grid', {
            y: 15,
            x: 10,
            duration: 8,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });

        // Floating hero elements (underwater feel)
        gsap.to('.architectural-box', {
            y: 20,
            rotation: 1,
            duration: 4,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
        });

        // Logo Morphing Animation (Geometric transformations)
        const hlPoly1 = document.getElementById('hl-poly1');
        const hlPoly2 = document.getElementById('hl-poly2');
        const hlHLine = document.getElementById('hl-h-line');
        const hlCircle = document.getElementById('hl-bg-circle');

        if(hlPoly1 && hlPoly2 && hlHLine && hlCircle) {
            const logoMorphTl = gsap.timeline({ repeat: -1, yoyo: true, repeatDelay: 2 });
            
            // Phase 1: Morph into a geometric hexagon/diamond block
            logoMorphTl.to(hlPoly1, {
                attr: { points: "35,10 65,10 80,50 50,50" },
                duration: 1.5, ease: "power2.inOut"
            }, "phase1")
            .to(hlPoly2, {
                attr: { points: "50,50 80,50 65,90 35,90" },
                duration: 1.5, ease: "power2.inOut"
            }, "phase1")
            .to(hlHLine, {
                attr: { x1: "20", x2: "80" },
                duration: 1.5, ease: "power2.inOut"
            }, "phase1")
            .to(hlCircle, {
                attr: { r: "50" },
                stroke: "rgba(255,255,255,0.4)",
                duration: 1.5, ease: "power2.inOut"
            }, "phase1");

            // Phase 2: Morph into a split vertical column structure
            logoMorphTl.to(hlPoly1, {
                attr: { points: "40,0 60,0 60,40 40,40" },
                duration: 1.5, ease: "power3.inOut"
            }, "phase2+=1.5")
            .to(hlPoly2, {
                attr: { points: "40,60 60,60 60,100 40,100" },
                duration: 1.5, ease: "power3.inOut"
            }, "phase2+=1.5")
            .to(hlHLine, {
                attr: { x1: "40", x2: "60" },
                duration: 1.5, ease: "power3.inOut"
            }, "phase2+=1.5")
            .to(hlCircle, {
                attr: { r: "30" },
                stroke: "rgba(255,255,255,0.1)",
                duration: 1.5, ease: "power3.inOut"
            }, "phase2+=1.5");
        }

        // Floating cards gently
        gsap.to('.profile-card, .blueprint-card', {
            y: 10,
            duration: 4,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            stagger: {
                each: 0.3,
                from: "random"
            }
        });
    }

    // --- Mouse Parallax / Background Movement Effect ---
    document.addEventListener('mousemove', (e) => {
        // Update CSS variables for background glow
        const xPos = (e.clientX / window.innerWidth) * 100;
        const yPos = (e.clientY / window.innerHeight) * 100;
        document.body.style.setProperty('--mouse-x', `${xPos}%`);
        document.body.style.setProperty('--mouse-y', `${yPos}%`);

        if (typeof gsap !== 'undefined') {
            // Calculate movement offset based on screen center
            const moveX = (e.clientX - window.innerWidth / 2) * 0.03;
            const moveY = (e.clientY - window.innerHeight / 2) * 0.03;
            
            // Shift the background grid position slightly
            gsap.to('.technical-grid', {
                backgroundPosition: `${-moveX}px ${-moveY}px`,
                duration: 1.5,
                ease: 'power2.out'
            });

            // Very subtle parallax on the hero visual container
            gsap.to('.hero-visual', {
                x: moveX * 0.8,
                y: moveY * 0.8,
                duration: 1.5,
                ease: 'power2.out'
            });
        }
    });

});
