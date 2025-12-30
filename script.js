
// PARALLAX OTIMIZADO (RequestAnimationFrame)
const parallaxElements = document.querySelectorAll('.img-topo-site img');
let ticking = false;

window.addEventListener('scroll', () => {
    if (!ticking) {
        window.requestAnimationFrame(() => {
            const scrolled = window.pageYOffset;
            parallaxElements.forEach(el => {
                const speed = 0.5;
                el.style.transform = `translateY(${scrolled * speed}px)`;
            });
            ticking = false;
        });
        ticking = true;
    }
});

// LOADER (Lógica Otimizada)
function hideLoader() {
    const loaderOverlay = document.getElementById('loader-overlay');
    if (loaderOverlay && !loaderOverlay.classList.contains('hidden')) {
        loaderOverlay.classList.add('hidden');
        setTimeout(() => {
            loaderOverlay.remove();
        }, 500);
    }
}

// Esconde quando carregar tudo OU após 4 segundos (segurança)
window.addEventListener('load', hideLoader);
setTimeout(hideLoader, 4000); 

// NOVO: Lógica de Galeria e Modal com Navegação
const galleryItems = document.querySelectorAll('.galeria-item img, .cardapio-img');
const gallerySrcs = Array.from(galleryItems).map(img => img.dataset.src || img.src);
let currentImageIndex = -1;
let modal;
let modalImg;

function createModal() {
    // Cria o elemento modal principal
    modal = document.createElement('div');
    modal.id = 'gallery-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
        padding: 20px;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;
    
    // Cria o elemento de imagem
    modalImg = document.createElement('img');
    modalImg.style.cssText = `
        max-width: 90%;
        max-height: 90vh;
        border-radius: 10px;
        box-shadow: 0 4px 40px rgba(0, 0, 0, 0.9);
        object-fit: contain;
        transition: transform 0.3s ease, opacity 0.3s ease;
        cursor: zoom-out;
    `;
    
    // Cria o botão de fechar (X)
    const closeBtn = document.createElement('div');
    closeBtn.innerHTML = '<i class="fas fa-times"></i>';
    closeBtn.style.cssText = `
        position: absolute;
        top: 20px;
        right: 20px;
        font-size: 30px;
        color: white;
        cursor: pointer;
        padding: 10px;
        background: rgba(0, 0, 0, 0.5);
        border-radius: 50%;
        width: 50px;
        height: 50px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.3s ease, transform 0.3s ease;
    `;
    closeBtn.onmouseover = () => closeBtn.style.transform = 'rotate(90deg)';
    closeBtn.onmouseout = () => closeBtn.style.transform = 'rotate(0deg)';

    // Cria os botões de navegação
    const prevBtn = createNavButton('left', 'fas fa-chevron-left', () => navigateModal(-1));
    const nextBtn = createNavButton('right', 'fas fa-chevron-right', () => navigateModal(1));

    modal.appendChild(modalImg);
    modal.appendChild(closeBtn);
    modal.appendChild(prevBtn);
    modal.appendChild(nextBtn);
    document.body.appendChild(modal);

    // Eventos de clique para fechar
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target.id === 'gallery-modal') {
            closeModal();
        }
    });

    // Eventos de teclado para navegação e fechar
    document.addEventListener('keydown', handleKeyNavigation);

    // Fade-in
    setTimeout(() => { modal.style.opacity = '1'; }, 10);
}

function createNavButton(side, iconClass, handler) {
    const button = document.createElement('div');
    button.innerHTML = `<i class="${iconClass}"></i>`;
    button.style.cssText = `
        position: absolute;
        ${side}: 20px;
        top: 50%;
        transform: translateY(-50%);
        font-size: 30px;
        color: white;
        cursor: pointer;
        padding: 15px;
        background: rgba(0, 0, 0, 0.5);
        border-radius: 50%;
        width: 60px;
        height: 60px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.3s ease, transform 0.3s ease;
        user-select: none;
    `;
    button.onmouseover = () => button.style.background = 'rgba(0, 0, 0, 0.8)';
    button.onmouseout = () => button.style.background = 'rgba(0, 0, 0, 0.5)';
    button.addEventListener('click', (e) => {
        e.stopPropagation(); // Previne fechar o modal ao clicar no botão
        handler();
    });
    button.id = `nav-btn-${side}`;
    return button;
}

function openModal(index) {
    currentImageIndex = index;
    if (!document.getElementById('gallery-modal')) {
        createModal();
    }
    updateModalImage();
    document.body.style.overflow = 'hidden'; // Bloqueia o scroll do corpo
}

function closeModal() {
    if (modal) {
        modal.style.opacity = '0';
        document.body.style.overflow = ''; // Restaura o scroll
        document.removeEventListener('keydown', handleKeyNavigation);
        setTimeout(() => {
            if (document.body.contains(modal)) {
                document.body.removeChild(modal);
            }
        }, 300);
    }
}

function navigateModal(direction) {
    let newIndex = currentImageIndex + direction;
    
    // Lógica para loop
    if (newIndex < 0) {
        newIndex = gallerySrcs.length - 1;
    } else if (newIndex >= gallerySrcs.length) {
        newIndex = 0;
    }
    
    currentImageIndex = newIndex;
    updateModalImage();
}

function updateModalImage() {
    if (currentImageIndex >= 0 && currentImageIndex < gallerySrcs.length) {
        const newSrc = gallerySrcs[currentImageIndex];
        
        // Efeito de transição na imagem
        modalImg.style.opacity = '0.3';
        modalImg.style.transform = 'scale(0.95)';
        
        setTimeout(() => {
            modalImg.src = newSrc;
            modalImg.alt = `Imagem ${currentImageIndex + 1} da Galeria`;
            
            // Revertendo o efeito de transição
            modalImg.style.opacity = '1';
            modalImg.style.transform = 'scale(1)';
        }, 300); 
    }
}

function handleKeyNavigation(e) {
    if (e.key === 'ArrowRight') {
        navigateModal(1);
    } else if (e.key === 'ArrowLeft') {
        navigateModal(-1);
    } else if (e.key === 'Escape') {
        closeModal();
    }
}

// Aplica o event listener em todos os itens de galeria
galleryItems.forEach((img, index) => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', function() {
        openModal(index);
    });
});

// VALIDAÇÃO DE FORMULÁRIO DE CONTATO (E-mail com Regex) ---

// Função para validar o formato do e-mail usando Regex
function isValidEmail(email) {
    // Regex padrão para validação de formato de e-mail (RFC 5322 simplificado)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Função para validar o formato do e-mail usando Regex
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// --- NOVO: LÓGICA DE NOTIFICAÇÃO TEMPORÁRIA (TOAST) ---
const toastNotification = document.getElementById('toast-notification');
const toastText = document.getElementById('toast-text');
const toastIcon = toastNotification?.querySelector('.toast-icon');

function showToast(message, type = 'success') {
    if (!toastNotification || !toastText) return;

    // 1. Configura mensagem e classe
    toastText.textContent = message;
    
    // Remove classes antigas e adiciona a nova
    toastNotification.classList.remove('success', 'error');
    toastNotification.classList.add(type);

    // Ajusta o ícone
    if (toastIcon) {
        if (type === 'success') {
            toastIcon.className = 'fas fa-check-circle toast-icon';
            toastIcon.style.color = 'var(--primary-color)';
        } else { // error
            toastIcon.className = 'fas fa-exclamation-triangle toast-icon';
            toastIcon.style.color = 'var(--accent-color)';
        }
    }

    // 2. Mostra
    toastNotification.classList.add('show');

    // 3. Esconde após 5 segundos
    setTimeout(() => {
        toastNotification.classList.remove('show');
    }, 5000); 
}

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------------------
    // 1. LÓGICA DE NAVEGAÇÃO E MENU MOBILE
    // ----------------------------------------------------------------
    
    const menuToggle = document.getElementById('menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    
    // Inicialmente, garantir que o menu esteja fechado
    if (mobileNav) {
        mobileNav.style.display = 'none';
        mobileNav.style.opacity = '0';
        mobileNav.style.transition = 'opacity 0.3s ease';
    }

    // Função para abrir/fechar o menu
    function toggleMenu() {
        if (mobileNav.style.display === 'block') {
            // Fechar menu
            mobileNav.style.opacity = '0';
            setTimeout(() => {
                mobileNav.style.display = 'none';
            }, 300);
            menuToggle.classList.remove('fa-times');
            menuToggle.classList.add('fa-bars');
        } else {
            // Abrir menu
            mobileNav.style.display = 'block';
            // Pequeno atraso para permitir que o display:block seja aplicado antes da animação
            setTimeout(() => {
                mobileNav.style.opacity = '1';
            }, 10);
            menuToggle.classList.remove('fa-bars');
            menuToggle.classList.add('fa-times');
        }
    }

    // Adicionar evento de clique ao botão do menu
    if (menuToggle && mobileNav) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation(); // Impede que o evento seja propagado para o documento
            toggleMenu();
        });
        
        // Fechar o menu ao clicar em um link
        const menuLinks = mobileNav.querySelectorAll('a');
        menuLinks.forEach(link => {
            link.addEventListener('click', () => {
                toggleMenu();
            });
        });
    }
    
    // Fechar o menu ao clicar fora dele
    document.addEventListener('click', (e) => {
        if (mobileNav && mobileNav.style.display === 'block' && 
            !mobileNav.contains(e.target) && 
            e.target !== menuToggle) {
            toggleMenu();
        }
    });

    // Função para fechar o menu (usada nos links)
    window.closeMenu = function() {
        if (mobileNav && mobileNav.style.display === 'block') {
            toggleMenu();
        }
    };

    // ----------------------------------------------------------------
    // 2. VALIDAÇÃO E SUBMISSÃO DO FORMULÁRIO
    // ----------------------------------------------------------------
    const contactForm = document.getElementById('contact-form');
    const submitButton = contactForm ? document.getElementById('submit-btn') : null;
    
    if (contactForm && submitButton) {
        const emailInput = contactForm.querySelector('input[name="email"]');
        
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault(); 

            const emailValue = emailInput ? emailInput.value.trim() : '';
            const form = e.target;
            const action = form.action;
            const data = new FormData(form);
            
            // Validação de E-mail
            if (emailInput && !isValidEmail(emailValue)) {
                emailInput.classList.add('input-error');
                showToast('Por favor, insira um endereço de e-mail válido.', 'error');
                emailInput.focus(); 
                return; // Impede o envio
            }
            
            // Remove a classe de erro se for válido
            if (emailInput) emailInput.classList.remove('input-error');

            // Preparação e Envio (AJAX)
            submitButton.disabled = true;
            const originalButtonHtml = submitButton.innerHTML;
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...'; 

            try {
                const response = await fetch(action, {
                    method: 'POST',
                    body: data,
                    headers: {
                        'Accept': 'application/json'
                    }
                });
                
                const result = await response.json();

                if (response.ok && result.success) {
                    showToast('Mensagem enviada com sucesso! Em breve entraremos em contato.', 'success');
                    form.reset(); // Limpar o formulário
                } else {
                    console.error('Web3Forms Error:', result.message || 'Erro desconhecido');
                    showToast('Erro ao enviar. Verifique os dados ou tente o contato via WhatsApp.', 'error');
                }

            } catch (error) {
                console.error('Submission failed:', error);
                showToast('Erro de conexão. Verifique sua internet e tente novamente.', 'error');

            } finally {
                // Restaurar botão
                submitButton.disabled = false;
                submitButton.innerHTML = originalButtonHtml;
            }
        });
        
        // Remover a classe de erro ao digitar novamente
        if (emailInput) {
            emailInput.addEventListener('input', function() {
                this.classList.remove('input-error');
            });
        }
    }

    // ----------------------------------------------------------------
    // 3. BOTÃO VOLTAR AO TOPO
    // ----------------------------------------------------------------
    window.scrollToTop = function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };
    
    const backToTopButton = document.getElementById('back-to-top');
    if (backToTopButton) {
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 500) {
                backToTopButton.classList.add('show');
            } else {
                backToTopButton.classList.remove('show');
            }
        });
    }
});


console.log('🌊 Banho do Peninha - Site otimizado carregado com sucesso! 🌊');