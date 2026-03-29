document.addEventListener('DOMContentLoaded', () => {
    // ==== Navbar Scroll Effect ====
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // ==== Cart Functionality ====
    const addToCartBtns = document.querySelectorAll('.add-to-cart');
    const cartCountEl = document.getElementById('cart-count');
    const toast = document.getElementById('toast');
    
    // Drawer Elements
    const cartIcon = document.getElementById('cart-icon');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartDrawer = document.getElementById('cart-drawer');
    const closeCartBtn = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalPriceEl = document.getElementById('cart-total-price');
    const checkoutBtn = document.getElementById('checkout-btn');

    // State
    let cart = JSON.parse(localStorage.getItem('glam_cart')) || [];

    // Drawer Toggles
    const openCart = () => {
        cartOverlay.classList.add('open');
        cartDrawer.classList.add('open');
    };

    const closeCart = () => {
        cartOverlay.classList.remove('open');
        cartDrawer.classList.remove('open');
    };

    cartIcon.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);

    // ==== Cart Sound Generator ====
    const playCartSound = () => {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            const audioCtx = new (AudioContext)();
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            oscillator.type = 'sine'; // Son doux (onde sinusoïdale)
            // Fréquence qui glisse doucement pour faire "ding" (La5 -> Do#6)
            oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); 
            oscillator.frequency.exponentialRampToValueAtTime(1108.73, audioCtx.currentTime + 0.1); 
            
            // Volume pour ne pas saturer l'oreille (Fade in/Fade out)
            gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.15, audioCtx.currentTime + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
            
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            oscillator.start(audioCtx.currentTime);
            oscillator.stop(audioCtx.currentTime + 0.4);
        } catch (error) {
            console.log("Audio non supporté", error);
        }
    };

    function updateCartUI() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        cartCountEl.textContent = totalItems;
        cartTotalPriceEl.textContent = totalPrice.toFixed(2).replace('.', ',') + ' DH';
        
        cartItemsContainer.innerHTML = '';
        
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="cart-empty-message">Votre panier est vide.</p>';
        } else {
            cart.forEach((item, index) => {
                const itemEl = document.createElement('div');
                itemEl.classList.add('cart-item');
                itemEl.innerHTML = `
                    <img src="${item.img}" alt="${item.name}" onerror="this.src='https://placehold.co/80x80/ffe4e1/ff69b4?text=Item'">
                    <div class="cart-item-details">
                        <div class="cart-item-title">${item.name}</div>
                        <div class="cart-item-price">${item.price.toFixed(2).replace('.', ',')} DH</div>
                        <div class="cart-item-actions">
                            <button class="qty-btn minus" data-index="${index}">-</button>
                            <span>${item.quantity}</span>
                            <button class="qty-btn plus" data-index="${index}">+</button>
                        </div>
                    </div>
                    <button class="remove-item" data-index="${index}">&times;</button>
                `;
                cartItemsContainer.appendChild(itemEl);
            });

            document.querySelectorAll('.qty-btn.minus').forEach(btn => {
                btn.addEventListener('click', (e) => updateQuantity(e.target.dataset.index, -1));
            });
            document.querySelectorAll('.qty-btn.plus').forEach(btn => {
                btn.addEventListener('click', (e) => updateQuantity(e.target.dataset.index, 1));
            });
            document.querySelectorAll('.remove-item').forEach(btn => {
                btn.addEventListener('click', (e) => removeFromCart(e.target.dataset.index));
            });
        }
        
        localStorage.setItem('glam_cart', JSON.stringify(cart));
    }

    function updateQuantity(index, change) {
        if (cart[index].quantity + change > 0) {
            cart[index].quantity += change;
        } else {
            cart.splice(index, 1);
        }
        updateCartUI();
    }

    function removeFromCart(index) {
        cart.splice(index, 1);
        updateCartUI();
    }

    // Init Cart
    updateCartUI();

    // ==== Product Database ====
    const productsDesc = {
        'sophia': {
            name: 'Pochette Côtelée Rose "SOPHIA"',
            price: 99.00,
            img: 'sophia.jpg',
            desc: "Découvrez l'élégance de notre pochette SOPHIA. Dotée de finitions dorées et d'un tissu côtelé doux au toucher, c'est l'accessoire parfait pour vos soirées. L'intérieur spacieux accueillera vos cosmétiques avec style.",
            hasPerso: true
        },
        'bindi': {
            name: 'Trousse Matelassée "Bindi Atelier"',
            price: 75.00,
            img: 'bindi.jpg',
            desc: "Inspirée des motifs floraux traditionnels, la trousse Bindi Atelier est 100% coton. Son effet matelassé protège vos essentiels de beauté tout en apportant une touche bohème chic à votre sac.",
            hasPerso: false
        },
        'chouchou': {
            name: 'Pochette Moumoute "Chouchou"',
            price: 89.00,
            img: 'chouchou.jpg',
            desc: "Notre best-seller incontournable ! Douceur absolue avec son revêtement style moumoute. La pochette Chouchou est votre alliée réconfort pour ranger vos produits chouchous.",
            hasPerso: true
        },
        'wouf': {
            name: 'Trousse Léopard "WOUF"',
            price: 115.00,
            img: 'wouf.jpg',
            desc: "Affirmez votre style avec la trousse Léopard WOUF. Conçue à partir de matériaux recyclés, elle allie design tendance et durabilité. Parfaite pour les esprits audacieux.",
            hasPerso: false
        }
    };

    // ==== Product Modal Logic ====
    const productCardsElements = document.querySelectorAll('.product-card');
    const productModal = document.getElementById('product-modal');
    const closeProductModal = document.getElementById('close-product-modal');
    const pmImage = document.getElementById('pm-image');
    const pmTitle = document.getElementById('pm-title');
    const pmPrice = document.getElementById('pm-price');
    const pmDesc = document.getElementById('pm-desc');
    const pmPersoGroup = document.getElementById('pm-perso-group');
    const pmPersoInput = document.getElementById('pm-perso');
    const pmAddToCartBtn = document.getElementById('pm-add-to-cart');
    const colorBtns = document.querySelectorAll('.color-btn');
    const sizeBtns = document.querySelectorAll('.size-btn');

    let currentSelectedProduct = null;
    let selectedColor = 'Rose';
    let selectedSize = 'S';

    // Options selection
    colorBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            colorBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedColor = btn.getAttribute('data-color');
        });
    });

    sizeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            sizeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedSize = btn.getAttribute('data-size');
        });
    });

    productCardsElements.forEach(card => {
        card.addEventListener('click', (e) => {
            const productId = card.getAttribute('data-id');
            const product = productsDesc[productId];
            if (!product) return;

            currentSelectedProduct = product;
            
            pmImage.src = product.img;
            pmTitle.textContent = product.name;
            pmPrice.textContent = product.price.toFixed(2).replace('.', ',') + ' DH';
            pmDesc.textContent = product.desc;
            
            if (product.hasPerso) {
                pmPersoGroup.style.display = 'block';
                pmPersoInput.value = ''; // reset
            } else {
                pmPersoGroup.style.display = 'none';
            }

            productModal.classList.add('open');
        });
    });

    if (closeProductModal) {
        closeProductModal.addEventListener('click', () => {
            productModal.classList.remove('open');
        });
    }

    pmAddToCartBtn.addEventListener('click', () => {
        if (!currentSelectedProduct) return;

        let finalName = currentSelectedProduct.name + ` (Taille: ${selectedSize}, Couleur: ${selectedColor})`;
        
        if (currentSelectedProduct.hasPerso) {
            const persoValue = pmPersoInput.value.trim();
            if (persoValue) {
                finalName += ` (Prénom: ${persoValue})`;
            }
        }
        
        const existingItem = cart.find(item => item.name === finalName);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                name: finalName,
                price: currentSelectedProduct.price,
                img: currentSelectedProduct.img,
                quantity: 1
            });
        }

        updateCartUI();
        playCartSound();

        // Animate cart icon
        cartIcon.style.transform = 'scale(1.3)';
        setTimeout(() => cartIcon.style.transform = 'scale(1)', 300);

        productModal.classList.remove('open');
        toast.textContent = `Produit ajouté au panier ! 🛍️`;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    });

    // ==== 2-Step Checkout Logic ====
    const paymentModal = document.getElementById('payment-modal');
    const paymentForm = document.getElementById('payment-form');
    // Step 1
    const paymentStep1 = document.getElementById('payment-step-1');
    const checkoutCitySelect = document.getElementById('checkout-city');
    const summarySubtotalEl = document.getElementById('summary-subtotal');
    const summaryShippingEl = document.getElementById('summary-shipping');
    const step1TotalEl = document.getElementById('step1-total');
    const btnNextStep = document.getElementById('btn-next-step');
    // Step 2
    const paymentStep2 = document.getElementById('payment-step-2');
    const btnPrevStep = document.getElementById('btn-prev-step');
    const paymentAmountEl = document.getElementById('payment-amount');
    const ccFormContainer = document.getElementById('cc-form-container');
    const paypalContainer = document.getElementById('paypal-container');
    const livraisonContainer = document.getElementById('livraison-container');
    const paymentMethodBtns = document.querySelectorAll('.payment-method-btn'); 
    
    // Closer buttons
    const closingBtns = document.querySelectorAll('.closing-btn');
    closingBtns.forEach(btn => btn.addEventListener('click', () => paymentModal.classList.remove('open')));

    let currentCartTotal = 0;
    
    function updateCheckoutSummary() {
        const city = checkoutCitySelect.value;
        let shippingFee = 0;
        
        if (city && city !== 'Agadir') {
            shippingFee = 35;
            summaryShippingEl.textContent = '35,00 DH';
        } else if (city === 'Agadir') {
            summaryShippingEl.textContent = 'Gratuite (0,00 DH)';
        } else {
            summaryShippingEl.textContent = '--';
        }
        
        const finalTotal = currentCartTotal + shippingFee;
        const totalText = finalTotal.toFixed(2).replace('.', ',') + ' DH';
        step1TotalEl.textContent = totalText;
        paymentAmountEl.textContent = totalText;
    }

    checkoutCitySelect.addEventListener('change', updateCheckoutSummary);

    checkoutBtn.addEventListener('click', () => {
        if (cart.length > 0) {
            currentCartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            summarySubtotalEl.textContent = currentCartTotal.toFixed(2).replace('.', ',') + ' DH';
            
            // Re-sync steps
            paymentStep1.style.display = 'block';
            paymentStep2.style.display = 'none';
            updateCheckoutSummary();
            
            closeCart();
            paymentModal.classList.add('open');
        } else {
            alert('Votre panier est vide.');
        }
    });

    // Étape 1 à 2
    btnNextStep.addEventListener('click', () => {
        if (paymentForm.checkValidity()) {
            paymentStep1.style.display = 'none';
            paymentStep2.style.display = 'block';
        } else {
            paymentForm.reportValidity();
        }
    });

    // Étape 2 à 1
    btnPrevStep.addEventListener('click', () => {
        paymentStep2.style.display = 'none';
        paymentStep1.style.display = 'block';
    });

    paymentMethodBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            paymentMethodBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            const method = e.target.getAttribute('data-method');
            livraisonContainer.style.display = 'none';
            ccFormContainer.style.display = 'none';
            paypalContainer.style.display = 'none';

            if (method === 'livraison') {
                livraisonContainer.style.display = 'block';
                document.getElementById('cc-name').required = false;
                document.getElementById('cc-number').required = false;
                document.getElementById('cc-exp').required = false;
                document.getElementById('cc-cvc').required = false;
            } else if (method === 'carte') {
                ccFormContainer.style.display = 'block';
                document.getElementById('cc-name').required = true;
                document.getElementById('cc-number').required = true;
                document.getElementById('cc-exp').required = true;
                document.getElementById('cc-cvc').required = true;
            } else if (method === 'paypal') {
                paypalContainer.style.display = 'block';
                document.getElementById('cc-name').required = false;
                document.getElementById('cc-number').required = false;
                document.getElementById('cc-exp').required = false;
                document.getElementById('cc-cvc').required = false;
            }
        });
    });

    paymentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const activeMethod = document.querySelector('.payment-method-btn.active').getAttribute('data-method');
        let successMsg = "Merci pour votre commande sur Glam & Glow. Vous recevrez un e-mail de confirmation sous peu.";
        
        if (activeMethod === 'paypal') {
            successMsg = "Redirection vers PayPal effectuée avec succès. Merci pour votre commande !";
        }

        const content = paymentModal.querySelector('#payment-step-2');
        content.innerHTML = `
            <div class="success-message">
                <div class="success-icon">✅</div>
                <h2>Commande validée !</h2>
                <p style="margin-top:1rem; margin-bottom: 2rem; color: var(--text-dark); font-weight: 500;">${successMsg}</p>
                <button class="btn btn-primary" onclick="location.reload()" style="width:100%;">Retour à l'accueil</button>
            </div>
        `;
        
        cart = [];
        updateCartUI();
    });

    // ==== Scroll Reveal Animation (Simple Implementation) ====
    const elementsToReveal = document.querySelectorAll('.product-card, .about-container');
    
    const revealElements = () => {
        elementsToReveal.forEach(el => {
            const elementTop = el.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;
            
            // Add a simple inline fade-in logic or toggle a class if needed
            if (elementTop < windowHeight - 100) {
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }
        });
    };

    // Set initial state for reveal elements
    elementsToReveal.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s cubic-bezier(0.25, 0.8, 0.25, 1)';
    });

    window.addEventListener('scroll', revealElements);
    // Trigger once on load
    setTimeout(revealElements, 100);

    // ==== Filter Products ====
    const filterBtns = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card');
    const noProductsMsg = document.getElementById('no-products-msg');
    const productsGrid = document.querySelector('.products-grid');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Empêcher l'action par défaut du lien si besoin pour ne pas scroller brusquement
            const filter = e.target.getAttribute('data-filter');
            let visibleCount = 0;

            productCards.forEach(card => {
                if (filter === 'all' || card.getAttribute('data-category') === filter) {
                    card.style.display = 'block';
                    // Petit délai pour permettre l'animation
                    setTimeout(() => {
                        card.style.opacity = '1';
                        // On réinitialise la transition ajoutée par l'animation scroll Reveal si besoin
                        card.style.transform = 'translateY(0)';
                    }, 10);
                    visibleCount++;
                } else {
                    card.style.display = 'none';
                    card.style.opacity = '0';
                }
            });

            if (visibleCount === 0) {
                noProductsMsg.style.display = 'block';
                productsGrid.style.display = 'none';
            } else {
                noProductsMsg.style.display = 'none';
                productsGrid.style.display = 'grid';
            }
        });
    });
});
