document.addEventListener('DOMContentLoaded', () => {
  // Menú hamburguesa y dropdowns
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isActive = navLinks.classList.toggle('active');
      menuToggle.setAttribute('aria-expanded', String(isActive));
      menuToggle.setAttribute('aria-label', isActive ? 'Cerrar menú' : 'Abrir menú');
      menuToggle.textContent = isActive ? '✕ Cerrar' : '☰ Menú';
    });
  }

  const dropdowns = document.querySelectorAll('.dropdown');
  dropdowns.forEach((dropdown) => {
    const trigger = dropdown.querySelector('a');
    if (!trigger) return;

    const setExpanded = (isOpen) => {
      trigger.setAttribute('aria-expanded', String(isOpen));
    };

    trigger.addEventListener('click', (e) => {
      if (window.innerWidth <= 768 || trigger.getAttribute('href') === '#') {
        e.preventDefault();
        const isOpen = dropdown.classList.toggle('open');
        setExpanded(isOpen);
      }
    });

    dropdown.addEventListener('mouseenter', () => setExpanded(true));
    dropdown.addEventListener('mouseleave', () => {
      if (!dropdown.classList.contains('open')) {
        setExpanded(false);
      }
    });
    dropdown.addEventListener('focusin', () => setExpanded(true));
    dropdown.addEventListener('focusout', (e) => {
      if (!dropdown.contains(e.relatedTarget) && !dropdown.classList.contains('open')) {
        setExpanded(false);
      }
    });
  });

  // 1. Lógica del Aviso Emergente
  const modal = document.getElementById('avisoModal');
  const btnCerrar = document.getElementById('cerrarModal');

  const cerrarAviso = () => {
    if (modal) modal.classList.remove('active');
  };

  if (modal && btnCerrar) {
    modal.classList.add('active');
    btnCerrar.addEventListener('click', cerrarAviso);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        cerrarAviso();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        cerrarAviso();
      }
    });
  }

  // 2. Vinculación robusta con Supabase
  let reintentosSupabase = 0;
  const MAX_REINTENTOS = 15;

  function conectarEnlaces() {
    const urlBaseSupabase =
      (typeof supabaseClient !== 'undefined' && supabaseClient.supabaseUrl) ||
      (typeof SUPABASE_URL !== 'undefined' ? SUPABASE_URL : null);

    if (urlBaseSupabase) {
      const bucketName = 'cantos-dominicales';

      // Refresco de caché por día YYYY-MM-DD
      const hoy = new Date().toISOString().split('T')[0];
      const antiparasitoCache = `?v=${hoy}`;

      const storageUrl = `${urlBaseSupabase}/storage/v1/object/public/${bucketName}`;

      const enlaces = {
        'link-lecturas': 'lecturas_dominicales.pdf',
        'link-misa11': 'cantos_misa_11am.pdf',
        'link-misa1': 'cantos_misa_1pm.pdf',
        'link-misa6': 'cantos_misa_6pm.pdf',
        'link-especiales': 'cantos_misas_especiales.pdf'
      };

      Object.entries(enlaces).forEach(([id, archivo]) => {
        const el = document.getElementById(id);
        if (el) {
          el.href = `${storageUrl}/${archivo}${antiparasitoCache}`;
        }
      });
    } else if (reintentosSupabase < MAX_REINTENTOS) {
      reintentosSupabase += 1;
      setTimeout(conectarEnlaces, 300);
    } else {
      console.warn('No se pudo obtener la URL de Supabase para los enlaces de lecturas.');
    }
  }

  conectarEnlaces();
});
