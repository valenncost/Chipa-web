/* ==========================================================================
   LANDING CHIPÁ — script.js
   ========================================================================== */

/* ==========================================================================
   SITE_DATA — ÚNICO LUGAR PARA EDITAR DATOS DEL NEGOCIO
   --------------------------------------------------------------------------
   Reemplazá los valores [[...]] con la info real del cliente.
   Todo lo que está acá se inyecta automáticamente en la página:
   nombre, teléfono, links de WhatsApp, Instagram, mail y precios.

   ⚠️ El teléfono de WhatsApp va SIN "+", SIN espacios y SIN guiones,
      con el formato internacional argentino: 549 + código de área + número.
      Ejemplo real para Bahía Blanca: "5492915123456"
   ========================================================================== */
const SITE_DATA = {
  // Nombre del emprendimiento (aparece en header y footer)
  nombre: "[[NOMBRE DEL EMPRENDIMIENTO]]",

  // WhatsApp
  whatsapp: {
    numero: "54929XXXXXXX",                    // [[REEMPLAZAR: ej "5492915123456"]]
    numeroVisible: "[[+54 9 291 XXX-XXXX]]",   // Cómo se muestra en el footer
    mensajeGeneral: "Hola! Quiero pedir chipá.",
  },

  // Redes y contacto
  instagram: "[[@usuario]]",                    // Con el @, se limpia solo para el link
  email: "[[hola@ejemplo.com]]",

  // Packs y precios (se inyectan en las cards de la sección Precios)
  packs: {
    mediaDocena: {
      nombre: "[[Media docena]]",
      precio: "[[$ 3.500]]",
      mensajeWA: "Hola! Quiero pedir media docena de chipá.",
    },
    docena: {
      nombre: "[[Docena]]",
      precio: "[[$ 6.500]]",
      mensajeWA: "Hola! Quiero pedir una docena de chipá.",
    },
    familiar: {
      nombre: "[[Pack familiar]]",
      precio: "[[$ 12.000]]",
      mensajeWA: "Hola! Quiero pedir el pack familiar de chipá.",
    },
  },
};

/* ==========================================================================
   1. Inyección de datos desde SITE_DATA
   ========================================================================== */
function buildWaUrl(mensaje) {
  const texto = encodeURIComponent(mensaje || SITE_DATA.whatsapp.mensajeGeneral);
  return "https://wa.me/" + SITE_DATA.whatsapp.numero + "?text=" + texto;
}

function applySiteData() {
  // Nombre del emprendimiento
  document.querySelectorAll(".js-site-name").forEach(function (el) {
    el.textContent = SITE_DATA.nombre;
  });

  // Links de WhatsApp (header, hero, packs, footer y botón flotante).
  // Si el link tiene data-pack, usa el mensaje específico de ese pack.
  document.querySelectorAll(".js-wa-link").forEach(function (link) {
    const pack = SITE_DATA.packs[link.dataset.pack];
    link.href = buildWaUrl(pack ? pack.mensajeWA : null);
    link.target = "_blank";
    link.rel = "noopener";
  });

  // Número visible en el footer
  document.querySelectorAll(".js-wa-number").forEach(function (el) {
    el.textContent = SITE_DATA.whatsapp.numeroVisible;
  });

  // Instagram
  const igUser = SITE_DATA.instagram.replace(/^\[\[|\]\]$/g, "").replace(/^@/, "");
  document.querySelectorAll(".js-ig-link").forEach(function (link) {
    link.href = "https://instagram.com/" + igUser;
  });
  document.querySelectorAll(".js-ig-user").forEach(function (el) {
    el.textContent = SITE_DATA.instagram;
  });

  // Mail
  const mail = SITE_DATA.email.replace(/^\[\[|\]\]$/g, "");
  document.querySelectorAll(".js-mail-link").forEach(function (link) {
    link.href = "mailto:" + mail;
  });
  document.querySelectorAll(".js-mail-text").forEach(function (el) {
    el.textContent = SITE_DATA.email;
  });

  // Nombres y precios de los packs
  document.querySelectorAll(".js-pack-name").forEach(function (el) {
    const pack = SITE_DATA.packs[el.dataset.pack];
    if (pack) el.textContent = pack.nombre;
  });
  document.querySelectorAll(".js-pack-price").forEach(function (el) {
    const pack = SITE_DATA.packs[el.dataset.pack];
    if (pack) el.textContent = pack.precio;
  });

  // Año actual en el copyright
  document.querySelectorAll(".js-year").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
}

/* ==========================================================================
   2. Header: transparente arriba → crema con blur al scrollear
   ========================================================================== */
function initHeader() {
  const header = document.getElementById("header");
  if (!header) return;

  function onScroll() {
    header.classList.toggle("header--scrolled", window.scrollY > 10);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ==========================================================================
   3. Botón flotante de WhatsApp: aparece después de 300px de scroll
   ========================================================================== */
function initWaFloat() {
  const waFloat = document.getElementById("waFloat");
  if (!waFloat) return;

  function onScroll() {
    waFloat.classList.toggle("wa-float--visible", window.scrollY > 300);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ==========================================================================
   4. Scroll reveal con IntersectionObserver
      Fade + translateY(24px → 0), con stagger de 80ms entre hermanos.
   ========================================================================== */
function initReveal() {
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length === 0) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Sin soporte de IntersectionObserver o con reduced-motion: mostrar todo.
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) {
      el.classList.add("reveal--visible");
    });
    return;
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;

        const el = entry.target;

        // Stagger: si el elemento tiene hermanos .reveal en el mismo
        // contenedor, se demora 80ms por su posición entre ellos.
        const siblings = Array.prototype.filter.call(
          el.parentElement.children,
          function (child) { return child.classList.contains("reveal"); }
        );
        if (siblings.length > 1) {
          const index = siblings.indexOf(el);
          el.style.setProperty("--reveal-delay", index * 80 + "ms");
        }

        el.classList.add("reveal--visible");
        observer.unobserve(el);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  revealEls.forEach(function (el) {
    observer.observe(el);
  });
}

/* ==========================================================================
   Init
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  applySiteData();
  initHeader();
  initWaFloat();
  initReveal();
});
