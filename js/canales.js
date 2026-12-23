/**
 * canales.js — medición de todos los canales de contacto, igual en todos los sitios
 * Versión 4.0 (2026-12-11). Reemplaza a la 3.x: se quitaron el cuadro "App o
 * WhatsApp Web", el aviso de 8 s y el cuadro de recuperación.
 *
 * QUÉ HACE
 *   1. WhatsApp: el enlace es un <a href="https://wa.me/NUMERO?text=…"
 *      target="_blank" rel="noopener"> escrito en el HTML, y el navegador lo
 *      sigue sin intervención: el script no cancela el clic ni cambia el
 *      destino. En el celular, wa.me abre la app. En el computador, WhatsApp
 *      muestra su propia página con el nombre de la empresa y las opciones
 *      "Abrir aplicación" y "Continuar en WhatsApp Web", y avisa si falta la
 *      app. Un cuadro propio repetía esa elección y ocultaba esa página.
 *      Al cargar, solo se reparan los enlaces de WhatsApp incompletos (href="#",
 *      sin número, sin mensaje, api.whatsapp.com, web.whatsapp.com o
 *      whatsapp://): pasan a wa.me con el mensaje del sitio. diagnostico() los
 *      cuenta, porque el arreglo de verdad va en el HTML.
 *      Cada clic manda un evento (data-wa-event, por defecto "whatsapp_click")
 *      con button_location. Los tags de GTM que ya existen siguen funcionando.
 *   2. Teléfono, SMS, correo y agenda: un evento "contact_click" con
 *      contact_method = phone | sms | email | booking.
 *   3. Guarda la atribución del primer toque de la sesión (utm_*, gclid, gbraid,
 *      wbraid, referrer, landing) para que el formulario la mande a la hoja.
 *   4. Oculta el botón flotante [data-flotante] mientras el hero [data-hero]
 *      está en pantalla (data-oculto + inert, para que tampoco reciba foco).
 *
 * Engancha por el DESTINO del enlace, no por una clase: un enlace escrito a mano
 * mañana también se mide. Empuja SOLO al dataLayer cuando hay GTM; gtag() solo
 * se usa en sitios sin contenedor (llamar a los dos duplicaba cada clic).
 *
 * CONFIGURACIÓN — atributos del <body>, rellenados desde _config.yml
 *   data-wa-phone, data-wa-message, data-wa-context, data-wa-event,
 *   data-wa-params, data-wa-track
 *   data-booking-host  host de la agenda (calendar.app.google, calendly.com…)
 * Por enlace: data-location (o data-wa-location), data-wa-text, data-wa-extra,
 *   data-wa-phone, y data-track-ignore / data-wa-ignore para no medirlo
 *   (p. ej. "compartir este artículo por WhatsApp").
 *
 * COMPROBAR: en la consola, Canales.diagnostico()
 */
(function () {
  "use strict";

  var VERSION = "4.1";
  var body = document.body;
  if (!body) return;

  function json(valor) {
    if (!valor) return {};
    try {
      var o = JSON.parse(valor);
      return o && typeof o === "object" ? o : {};
    } catch (e) {
      return {};
    }
  }

  // sessionStorage lanza en modo privado o con el almacenamiento bloqueado.
  function leer(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function escribir(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  var CONFIG = {
    phone: (body.dataset.waPhone || "").replace(/[^0-9]/g, ""),
    message: body.dataset.waMessage || "",
    context: body.dataset.waContext || "",
    evento: body.dataset.waEvent || "whatsapp_click",
    params: json(body.dataset.waParams),
    medir: body.dataset.waTrack !== "off",
    agenda: body.dataset.bookingHost || "",
    lang: (document.documentElement.lang || "es").slice(0, 2).toLowerCase()
  };

  if (!CONFIG.phone) {
    var muestra = document.querySelector('a[href*="wa.me/"]');
    var m = muestra && (muestra.getAttribute("href") || "").match(/wa\.me\/(\d{6,15})/);
    if (m) CONFIG.phone = m[1];
  }

  var SELECTOR_WA = [
    'a[href*="wa.me/"]',
    'a[href*="api.whatsapp.com"]',
    'a[href*="web.whatsapp.com"]',
    'a[href^="whatsapp:"]',
    ".lead-whatsapp",
    ".lead_whatsapp",
    "[data-whatsapp-link]",
    "[data-whatsapp-action]",
    "[data-wa-trigger]",
    ".whatsapp-float"
  ].join(", ");

  // Solo para el parámetro device_type: ya no decide el destino.
  // iPadOS 13+ se presenta como Mac: se reconoce por la pantalla táctil.
  var esMovil =
    /iPhone|Android|iPad|iPod|Windows Phone|webOS|BlackBerry|Opera Mini|IEMobile|Mobile/i.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

  // ==========================================================================
  // ATRIBUCIÓN (primer toque de la sesión)
  // ==========================================================================

  var K_ATRIB = "lead_atrib";
  (function guardarAtribucion() {
    if (leer(K_ATRIB)) return;
    var q = new URLSearchParams(window.location.search);
    var datos = {
      landing: window.location.pathname,
      referrer: document.referrer && document.referrer.indexOf(window.location.host) === -1 ? document.referrer : ""
    };
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid"]
      .forEach(function (k) { if (q.get(k)) datos[k] = q.get(k).slice(0, 200); });
    escribir(K_ATRIB, JSON.stringify(datos));
  })();

  function atribucion() { return json(leer(K_ATRIB)); }

  // ==========================================================================
  // ANALÍTICA
  // ==========================================================================

  var Analytics = {
    push: function (datos) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(datos);
      // gtag.js solo también crea google_tag_manager (con la clave G-…): hay contenedor solo si hay una clave GTM-.
      var hayGtm = Object.keys(window.google_tag_manager || {}).some(function (k) { return /^GTM-/.test(k); }) ||
        window.dataLayer.some(function (d) { return d && d["gtm.start"]; }); // contenedor aún cargando: GTM recibirá el push
      if (!hayGtm && typeof window.gtag === "function") {
        window.gtag("event", datos.event, datos);
      }
    },
    base: function () {
      return {
        device_type: esMovil ? "mobile" : "desktop",
        page_path: window.location.pathname,
        page_context: CONFIG.context || "(ninguno)",
        language: CONFIG.lang
      };
    },
    whatsapp: function (ubicacion, enlace) {
      if (!CONFIG.medir) return;
      var datos = this.base();
      datos.button_location = ubicacion;
      datos.contact_method = "whatsapp";
      var conTratamiento = enlace && enlace.closest("[data-treatment]");
      datos.treatment_source = (conTratamiento && conTratamiento.dataset.treatment) || CONFIG.context || null;
      for (var k in CONFIG.params) {
        if (Object.prototype.hasOwnProperty.call(CONFIG.params, k)) datos[k] = CONFIG.params[k];
      }
      datos.event = CONFIG.evento;
      this.push(datos);
    },
    canal: function (metodo, ubicacion) {
      if (!CONFIG.medir) return;
      var datos = this.base();
      datos.event = "contact_click";
      datos.contact_method = metodo;
      datos.button_location = ubicacion;
      this.push(datos);
    }
  };

  // ==========================================================================
  // NÚMERO, MENSAJE, UBICACIÓN Y DESTINO
  // ==========================================================================

  function numeroDe(enlace) {
    if (enlace && enlace.dataset.waPhone) return enlace.dataset.waPhone.replace(/[^0-9]/g, "");
    if (enlace) {
      var href = enlace.getAttribute("href") || "";
      var m = href.match(/wa\.me\/(\d{6,15})/) || href.match(/[?&]phone=\+?(\d{6,15})/);
      if (m) return m[1];
    }
    return CONFIG.phone;
  }

  function construirMensaje(enlace) {
    if (enlace && enlace.dataset.waText) return encodeURIComponent(enlace.dataset.waText);
    if (enlace) {
      var m = (enlace.getAttribute("href") || "").match(/[?&]text=([^&]*)/);
      if (m && m[1]) return m[1];
    }
    if (!CONFIG.message) return "";
    var base = CONFIG.message;
    if (enlace) base += enlace.dataset.waExtra || enlace.dataset.extra || "";
    return encodeURIComponent(base);
  }

  function ubicacionDe(enlace) {
    var d = enlace.dataset;
    var propia = d.location || d.waLocation || d.wa || d.buttonType;
    if (propia) {
      var menu = enlace.closest("#flotante-canales");
      if (menu && menu.dataset.origen) return propia.replace(/^flotante/, menu.dataset.origen);
      return propia;
    }
    var zona = enlace.closest("header,nav,footer,aside,main,section,article");
    if (zona) {
      if (zona.tagName === "HEADER") return "cabecera";
      if (zona.tagName === "NAV") return "menu";
      if (zona.tagName === "FOOTER") return "pie";
      if (zona.id) return zona.id;
    }
    // Sin zona reconocible: se identifica por la página (p. ej. "pagina-contacto")
    // para que GA4 no reciba un valor vacío en button_location.
    return "pagina-" + (location.pathname.split("/").filter(Boolean)[0] || "inicio");
  }

  // El único destino: wa.me. WhatsApp decide en su página si abre la app o la web.
  function destinoDe(numero, mensaje) {
    return "https://wa.me/" + numero + (mensaje ? "?text=" + mensaje : "");
  }

  function metodoDe(enlace) {
    var href = (enlace.getAttribute("href") || "").toLowerCase();
    if (href.indexOf("tel:") === 0) return "phone";
    if (href.indexOf("sms:") === 0) return "sms";
    if (href.indexOf("mailto:") === 0) return "email";
    if (CONFIG.agenda && href.indexOf(CONFIG.agenda) > -1) return "booking";
    return "";
  }

  // ==========================================================================
  // ENLACES INCOMPLETOS: se reparan una vez al cargar, nunca en el clic
  // ==========================================================================

  // Un enlace bueno ya es https://wa.me/NUMERO?text=… (o va sin texto porque
  // el sitio no usa mensaje) y no se toca.
  function incompleto(a) {
    var href = a.getAttribute("href") || "";
    if (!/wa\.me\/\d{6,15}/.test(href)) return true;
    return !/[?&]text=/.test(href) && !!(a.dataset.waText || CONFIG.message);
  }

  // Compartir por WhatsApp (wa.me/?text= sin número) no es contacto: ni se repara ni se mide.
  function ignorado(el) {
    if (el.closest("[data-track-ignore], [data-wa-ignore]")) return true;
    return /wa\.me\/?\?text=|whatsapp\.com\/send\/?\?text=/.test(el.getAttribute("href") || "");
  }

  var reparados = 0;
  Array.prototype.forEach.call(document.querySelectorAll(SELECTOR_WA), function (el) {
    if (el.tagName !== "A" || ignorado(el)) return;
    if (!incompleto(el)) return;
    var numero = numeroDe(el);
    if (!numero) return;
    el.setAttribute("href", destinoDe(numero, construirMensaje(el)));
    if (!el.getAttribute("target")) el.setAttribute("target", "_blank");
    if (!/noopener/.test(el.getAttribute("rel") || "")) el.setAttribute("rel", ((el.getAttribute("rel") || "") + " noopener").trim());
    reparados++;
  });

  // ==========================================================================
  // CLIC: se mide y el navegador sigue el enlace
  // ==========================================================================

  var ultimo = { el: null, t: 0 };
  function repetido(el) {
    var ahora = Date.now();
    var r = ultimo.el === el && ahora - ultimo.t < 400;
    ultimo = { el: el, t: ahora };
    return r;
  }

  function alHacerClic(e) {
    var enlace = e.target.closest("a[href], " + SELECTOR_WA);
    if (!enlace || ignorado(enlace)) return;

    // Teléfono, SMS, correo y agenda.
    var metodo = metodoDe(enlace);
    if (metodo) {
      if (!repetido(enlace)) Analytics.canal(metodo, ubicacionDe(enlace));
      return;
    }

    if (!enlace.matches(SELECTOR_WA)) return;
    if (repetido(enlace)) return;
    Analytics.whatsapp(ubicacionDe(enlace), enlace);

    // Un disparador que no es enlace (<button data-whatsapp-action>) no navega
    // por sí mismo: se abre wa.me dentro del mismo gesto del usuario.
    if (enlace.tagName !== "A") {
      var numero = numeroDe(enlace);
      if (numero) window.open(destinoDe(numero, construirMensaje(enlace)), "_blank", "noopener");
    }
  }

  // Captura: se mide antes de que cualquier otro manejador cancele el clic.
  document.addEventListener("click", alHacerClic, true);

  // ==========================================================================
  // SELECTOR DE CANALES (EN)
  // Los botones sólidos [data-canales] abren el mismo popover que el flotante.
  // Sin popover o sin JS, el enlace lleva a la página de contacto. Los canales
  // del menú heredan la ubicación del botón que lo abrió (hero → hero-email).
  // ==========================================================================
  var menuCanales = document.getElementById("flotante-canales");
  if (menuCanales && menuCanales.showPopover) {
    // Safari no enfoca un enlace ni un botón al tocarlo: al cerrar el menú el foco
    // caería en <body>. Se devuelve al botón que lo abrió.
    var disparador = null;
    menuCanales.addEventListener("toggle", function (e) {
      if (e.newState !== "closed" || !disparador) return;
      var activo = document.activeElement;
      // Vuelve si el foco quedó en el menú, en <body> o en un ancestro enfocable del
      // botón (medipro: <main tabindex="-1">, que Safari enfoca al tocar dentro).
      if ((!activo || menuCanales.contains(activo) || activo.contains(disparador)) && disparador.isConnected) {
        disparador.focus({ preventScroll: true, focusVisible: false });
      }
      disparador = null;
    });
    document.addEventListener("click", function (e) {
      var abre = e.target.closest("[data-canales], [popovertarget='flotante-canales']:not([popovertargetaction='hide'])");
      if (abre) {
        menuCanales.dataset.origen = abre.getAttribute("data-location") || "flotante";
        disparador = abre;
        if (abre.hasAttribute("data-canales")) {
          e.preventDefault();
          menuCanales.dataset.desde = "boton";
          menuCanales.showPopover();
          // Foco al menú (tabindex="-1"): VoiceOver y el teclado no se quedan detrás del
          // fondo. Al menú y no al primer canal, para que tras un toque no aparezca un
          // anillo de foco en "Text us". Al cerrar, el foco vuelve al botón (toggle).
          menuCanales.focus({ preventScroll: true });
        } else {
          delete menuCanales.dataset.desde;
        }
        return;
      }
      if (e.target.closest("#flotante-canales a[href]") && menuCanales.matches(":popover-open")) {
        setTimeout(function () { menuCanales.hidePopover(); }, 0);
      }
    });
  }

  // ==========================================================================
  // FLOTANTE: oculto mientras se ve el hero
  // ==========================================================================

  (function () {
    var flotante = document.querySelector("[data-flotante]");
    var hero = document.querySelector("[data-hero], section.portada, section.hero");
    if (!flotante || !hero || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (entradas) {
      var visible = entradas[0].isIntersecting;
      flotante.toggleAttribute("data-oculto", visible);
      flotante.inert = visible;
      // El menú abierto desde el flotante se cierra con él; el abierto desde un
      // botón sólido [data-canales] (p. ej. el del hero) se queda.
      if (visible) {
        var menu = document.getElementById("flotante-canales");
        if (menu && !menu.dataset.desde && menu.matches(":popover-open")) menu.hidePopover();
      }
    }, { threshold: 0.05 }).observe(hero);
  })();

  window.Canales = {
    version: VERSION,
    config: CONFIG,
    atribucion: atribucion,
    push: function (d) { Analytics.push(d); },
    diagnostico: function () {
      var wa = document.querySelectorAll(SELECTOR_WA);
      var sinEnlace = 0;
      Array.prototype.forEach.call(wa, function (el) { if (el.tagName !== "A") sinEnlace++; });
      var otros = { phone: 0, sms: 0, email: 0, booking: 0 };
      Array.prototype.forEach.call(document.querySelectorAll("a[href]"), function (a) {
        var m = metodoDe(a);
        if (m) otros[m]++;
      });
      return {
        version: VERSION,
        numeroDelSitio: CONFIG.phone || "(FALTA data-wa-phone)",
        eventoWhatsApp: CONFIG.evento,
        dispositivo: esMovil ? "móvil" : "computador",
        mide: CONFIG.medir,
        enlacesWhatsApp: wa.length,
        // Deben ser 0: si no, el arreglo va en el HTML (wa.me con ?text= y target="_blank").
        reparadosAlCargar: reparados,
        disparadoresSinEnlace: sinEnlace,
        otrosCanales: otros,
        hostAgenda: CONFIG.agenda || "(sin agenda)",
        idioma: CONFIG.lang,
        atribucion: atribucion(),
        flotante: !!document.querySelector("[data-flotante]"),
        hero: !!document.querySelector("[data-hero]")
      };
    }
  };
})();
