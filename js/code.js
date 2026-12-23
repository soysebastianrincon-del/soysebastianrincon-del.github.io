/**
 * SINCE MARKETING - Sistema JavaScript Principal
 * Funcionalidades core sin astronautas
 */

class SinceApp {
  constructor() {
    this.modules = new Map();
    this.observers = new Set();
    this.timers = new Set();
    this.eventListeners = new Map();
    this.isInitialized = false;
  }

  registerModule(name, moduleClass, dependencies = []) {
    this.modules.set(name, {
      class: moduleClass,
      dependencies,
      instance: null,
      loaded: false
    });
  }

  async initModule(name) {
    const module = this.modules.get(name);
    if (!module || module.loaded) return module?.instance;

    for (const dep of module.dependencies) {
      await this.initModule(dep);
    }

    try {
      module.instance = new module.class(this);
      await module.instance.init?.();
      module.loaded = true;
      return module.instance;
    } catch (error) {
      console.error(`Error inicializando módulo ${name}:`, error);
      return null;
    }
  }

  addEventListeners(element, events) {
    if (!this.eventListeners.has(element)) {
      this.eventListeners.set(element, new Map());
    }
    
    const elementListeners = this.eventListeners.get(element);
    
    for (const [event, handler] of Object.entries(events)) {
      element.addEventListener(event, handler, { passive: true });
      elementListeners.set(event, handler);
    }
  }

  addTimer(timerFn, delay = 0) {
    const timer = setTimeout(timerFn, delay);
    this.timers.add(timer);
    return timer;
  }

  addInterval(intervalFn, delay) {
    const interval = setInterval(intervalFn, delay);
    this.timers.add(interval);
    return interval;
  }

  addObserver(observer) {
    this.observers.add(observer);
    return observer;
  }

  cleanup() {
    this.observers.forEach(observer => observer.disconnect?.());
    this.observers.clear();

    this.timers.forEach(timer => clearTimeout(timer));
    this.timers.clear();

    this.eventListeners.forEach((events, element) => {
      events.forEach((handler, event) => {
        element.removeEventListener(event, handler);
      });
    });
    this.eventListeners.clear();

    this.modules.forEach(module => {
      if (module.instance?.cleanup) {
        module.instance.cleanup();
      }
    });
  }

  async init() {
    if (this.isInitialized) return;

    const modulesToLoad = this.determineModulesToLoad();
    const loadPromises = modulesToLoad.map(name => this.initModule(name));
    await Promise.allSettled(loadPromises);

    window.addEventListener('beforeunload', () => this.cleanup());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pauseModules();
      } else {
        this.resumeModules();
      }
    });

    this.isInitialized = true;
  }

  determineModulesToLoad() {
    const modules = ['whatsapp', 'scrollToTop', 'animations'];
    
    if (document.querySelector('.tarjeta-blog')) {
      modules.push('blogSlider');
    }
    
    if (document.querySelector('.floating-message')) {
      modules.push('floatingMessage');
    }

    return modules;
  }

  pauseModules() {
    this.modules.forEach(module => {
      if (module.instance?.pause) {
        module.instance.pause();
      }
    });
  }

  resumeModules() {
    this.modules.forEach(module => {
      if (module.instance?.resume) {
        module.instance.resume();
      }
    });
  }
}

// ================================
// MÓDULO WHATSAPP (globo del botón flotante)
// ================================

class WhatsAppModule {
  constructor(app) {
    this.app = app;
    this.tooltip = null;
  }

  /*
   * Medir el clic, componer el mensaje real de la pagina y abrir WhatsApp lo
   * hace js/canales.js 3.1 (enganchado por destino del enlace; ver el
   * comentario en _layouts/default.html). Los [data-whatsapp-link] ya traen
   * su href wa.me real desde el layout. Antes este modulo reescribia ese href
   * a WhatsApp Web en computador con un mensaje generico propio (pisaba
   * el mensaje real de la pagina), tenia un intento por el protocolo de la
   * app con salto a WhatsApp Web por temporizador y dos cuadros (exit intent y recuperacion
   * por visibilidad) que ya no se llamaban. Se quito todo eso: este modulo
   * solo monta el globo del boton flotante.
   */
  async init() {
    const links = document.querySelectorAll("[data-whatsapp-link]");
    if (links.length === 0) return;

    this.setupFloatingButton();
    links.forEach(link => {
      link.addEventListener('click', () => this.hideTooltip());
    });
  }

  setupFloatingButton() {
    // Buscar botón flotante de WhatsApp
    const floatingButton = document.querySelector('.whatsapp-float, .whatsapp-floating, .floating-whatsapp, [class*="whatsapp"][class*="float"]');
    
    if (floatingButton) {
      this.createFloatingTooltip(floatingButton);
    }
  }

  createFloatingTooltip(button) {
    const tooltip = document.createElement('div');
    tooltip.className = 'whatsapp-tooltip';
    tooltip.innerHTML = `
      <div class="whatsapp-tooltip-content">
        <div class="whatsapp-tooltip-text">
          <strong>¿Tienes preguntas?</strong>
          <span>Escríbenos por WhatsApp</span>
        </div>
        <button class="whatsapp-tooltip-close" aria-label="Cerrar">×</button>
      </div>
      <div class="whatsapp-tooltip-arrow"></div>
    `;

    // Posicionar relativo al botón flotante
    const rect = button.getBoundingClientRect();
    tooltip.style.cssText = `position:fixed;bottom:${window.innerHeight - rect.top + 8}px;right:${window.innerWidth - rect.right}px;z-index:9999;`;

    tooltip.querySelector('.whatsapp-tooltip-close').addEventListener('click', () => tooltip.remove());

    // Dentro del contenedor flotante: se oculta con él mientras se ve el hero (canales.js)
    (button.closest('[data-flotante]') || document.body).appendChild(tooltip);
    this.tooltip = tooltip;
    
    // Agregar pulso después de 3 segundos
    this.app.addTimer(() => {
      if (tooltip.parentNode) {
        tooltip.classList.add('pulse');
      }
    }, 3000);
    
    // Auto-hide después de 12 segundos
    this.app.addTimer(() => {
      if (tooltip.parentNode) {
        tooltip.style.animation = 'tooltipSlideIn 0.3s ease-out reverse';
        this.app.addTimer(() => tooltip.remove(), 300);
      }
    }, 12000);
    
    // Mostrar tooltip cuando el usuario haga scroll
    this.setupTooltipTriggers();
  }

  setupTooltipTriggers() {
    let hasScrolled = false;
    
    const showTooltipOnScroll = () => {
      if (!hasScrolled && window.scrollY > 300) {
        hasScrolled = true;
        
        // Si el tooltip ya fue removido, no hacer nada
        if (this.tooltip && this.tooltip.parentNode) {
          this.tooltip.style.animation = 'tooltipSlideIn 0.4s ease-out';
          this.tooltip.classList.add('pulse');
        }
      }
    };
    
    this.app.addEventListeners(window, {
      scroll: showTooltipOnScroll
    });
  }

  hideTooltip() {
    if (this.tooltip && this.tooltip.parentNode) {
      this.tooltip.style.animation = 'tooltipSlideIn 0.3s ease-out reverse';
      this.app.addTimer(() => this.tooltip.remove(), 300);
    }
  }
}

// ================================
// OTROS MÓDULOS (sin cambios)
// ================================

class ScrollToTopModule {
  constructor(app) {
    this.app = app;
    this.button = document.getElementById('scroll-to-top');
    this.isVisible = false;
    this.scrollTimer = null;
  }

  async init() {
    if (!this.button) return;

    this.app.addEventListeners(window, {
      scroll: () => this.handleScroll()
    });

    this.app.addEventListeners(this.button, {
      click: () => this.scrollToTop()
    });
  }

  handleScroll() {
    if (this.scrollTimer) return;
    
    this.scrollTimer = requestAnimationFrame(() => {
      this.toggleVisibility();
      this.scrollTimer = null;
    });
  }

  toggleVisibility() {
    const shouldShow = window.pageYOffset > 300;
    if (shouldShow !== this.isVisible) {
      this.isVisible = shouldShow;
      this.button.classList.toggle('visible', shouldShow);
    }
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  pause() {
    if (this.scrollTimer) {
      cancelAnimationFrame(this.scrollTimer);
      this.scrollTimer = null;
    }
  }
}

class AnimationsModule {
  constructor(app) {
    this.app = app;
    this.elements = [];
  }

  async init() {
    this.elements = document.querySelectorAll('.animate-element');
    if (this.elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => this.handleIntersection(entries),
      {
        threshold: 0.2,
        rootMargin: '50px'
      }
    );

    this.app.addObserver(observer);
    
    this.elements.forEach(element => {
      element.classList.add('is-hidden');
      observer.observe(element);
    });
  }

  handleIntersection(entries) {
    entries.forEach(entry => {
      const element = entry.target;
      if (entry.isIntersecting) {
        element.classList.remove('is-hidden');
        requestAnimationFrame(() => {
          element.classList.add('is-visible');
        });
      } else {
        element.classList.remove('is-visible');
        element.classList.add('is-hidden');
      }
    });
  }
}

class BlogSliderModule {
  constructor(app) {
    this.app = app;
    this.sliders = [];
    this.animationIds = new Map();
  }

  async init() {
    this.sliders = document.querySelectorAll('.tarjeta-blog');
    if (this.sliders.length === 0) return;

    this.sliders.forEach(slider => this.setupSlider(slider));
  }

  setupSlider(slider) {
    const items = slider.querySelectorAll('.digital-item');
    if (items.length <= 1) return;

    let scrollAmount = 0;
    const scrollSpeed = 1.5;
    let isScrolling = true;

    const animateScroll = () => {
      if (!isScrolling) return;

      scrollAmount += scrollSpeed;
      slider.scrollLeft = scrollAmount;

      if (scrollAmount >= (slider.scrollWidth - slider.offsetWidth)) {
        scrollAmount = 0;
        slider.scrollLeft = 0;
      }

      const animationId = requestAnimationFrame(animateScroll);
      this.animationIds.set(slider, animationId);
    };

    const startAnimation = () => {
      const currentId = this.animationIds.get(slider);
      if (currentId) cancelAnimationFrame(currentId);
      
      const animationId = requestAnimationFrame(animateScroll);
      this.animationIds.set(slider, animationId);
    };

    const stopAnimation = () => {
      const currentId = this.animationIds.get(slider);
      if (currentId) {
        cancelAnimationFrame(currentId);
        this.animationIds.delete(slider);
      }
      isScrolling = false;
    };

    const resumeAnimation = () => {
      isScrolling = true;
      startAnimation();
    };

    this.setupDragFunctionality(slider, stopAnimation, resumeAnimation);

    this.app.addEventListeners(slider, {
      mouseenter: stopAnimation,
      mouseleave: resumeAnimation,
      touchstart: stopAnimation,
      touchend: resumeAnimation
    });

    startAnimation();
  }

  setupDragFunctionality(slider, stopAnimation, resumeAnimation) {
    let isDragging = false;
    let startPosition = 0;
    let startScrollLeft = 0;

    const startDrag = (e) => {
      isDragging = true;
      slider.style.cursor = 'grabbing';
      startPosition = e.pageX - slider.offsetLeft;
      startScrollLeft = slider.scrollLeft;
      stopAnimation();
    };

    const drag = (e) => {
      if (!isDragging) return;
      e.preventDefault();
      const x = e.pageX - slider.offsetLeft;
      const scroll = (x - startPosition) * 2;
      slider.scrollLeft = startScrollLeft - scroll;
    };

    const stopDrag = () => {
      isDragging = false;
      slider.style.cursor = 'grab';
      resumeAnimation();
    };

    this.app.addEventListeners(slider, {
      mousedown: startDrag,
      mousemove: drag,
      mouseup: stopDrag,
      mouseleave: stopDrag
    });
  }

  cleanup() {
    this.animationIds.forEach(id => cancelAnimationFrame(id));
    this.animationIds.clear();
  }
}

class FloatingMessageModule {
  constructor(app) {
    this.app = app;
    this.message = document.querySelector('.floating-message');
  }

  async init() {
    if (!this.message) return;

    this.app.addTimer(() => {
      this.message.style.transition = 'transform 0.5s ease-out';
      this.message.style.transform = 'translateX(0)';
    }, 1000);

    window.closeFloatingMessage = () => this.closeMessage();
  }

  closeMessage() {
    if (this.message) {
      this.message.style.transition = 'transform 0.5s ease-in-out';
      this.message.style.transform = 'translateX(150%)';
      this.app.addTimer(() => this.message.remove(), 500);
    }
  }
}

// ================================
// INICIALIZACIÓN
// ================================

const sinceApp = new SinceApp();

sinceApp.registerModule('whatsapp', WhatsAppModule);
sinceApp.registerModule('scrollToTop', ScrollToTopModule);
sinceApp.registerModule('animations', AnimationsModule);
sinceApp.registerModule('blogSlider', BlogSliderModule);
sinceApp.registerModule('floatingMessage', FloatingMessageModule);

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => sinceApp.init());
} else {
  sinceApp.init();
}

window.sinceApp = sinceApp;