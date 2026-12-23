# Since México, vista previa del rediseño (diseño 5)

Copia de `since-mexico` del 2026-12-22 con el diseño 5 del lienzo (look oscuro, haces amarillos, Archivo y Manrope). Se publica en https://soysebastianrincon-del.github.io/ solo para revisar: `vista_previa: true` pone noindex en todo el sitio y `robots.txt` bloquea a todos. El sitio real sigue en el repo `since-mexico`. Los cambios de estilo viven en `css/v2.css` (sin capa, le gana al tema) y la portada nueva en `index.html`.

# Since México: reglas propias de agenciasincemarketing.mx

Sitio de Since para México. Nació el 2026-12-18 como copia de `since-web` (Colombia) con todo el texto reescrito para México. Las reglas comunes del equipo están en las skills (protocolo del equipo, `metodo-web`, `redaccion-geo`).

## Publicación

- GitHub Pages con GitHub Actions (`.github/workflows/publicar.yml`, igual que since-ecuador). Dominio en `CNAME`: `agenciasincemarketing.mx`, registrado en Hostinger.
- Push y cambios de DNS: solo con el sí de la persona que dirige el trabajo.

## Datos del negocio en este sitio

- WhatsApp: +52 1 999 904 9023 (`whatsapp_numero` y `telefono_visible` en `_config.yml`).
- Precios confirmados (documento «Webs since.pdf», 2026-12-18), en MXN + IVA al mes: redes Urano 9,500, Saturno 12,900, Júpiter 19,900; anuncios Arranque 5,900, Crecimiento 7,000, Expansión 12,900. SEO, web, branding y agente de IA: «se cotiza».
- Equipo: Estefanía Guerrero, cofundadora, solo aparece en México. Since no responde comentarios ni mensajes de las redes de sus clientes.
- Vocabulario de México: «calendario de contenidos» (no parrilla), «inversión en anuncios» (no pauta), «hospitales, clínicas y consultorios» (no IPS ni EPS). Presencia: solo Colombia, Ecuador y México.
- Sin dirección física publicada. Mercado: solo México.
- Cliente de referencia en México: Servicios Dentales Personalizados (Nezahualcóyotl), https://serviciosdentalespersonalizados.mx/.

## Medición

- GTM `GTM-M4VNX5ZP` (cuenta «Since» de Tag Manager), solo carga en el dominio real.
- GA4 `G-7XN6EH6NFP` (propiedad «Since México - agenciasincemarketing.mx», cuenta Since).
- Clarity `zv8wxwp3zt`.
- Search Console: propiedad de dominio `agenciasincemarketing.mx` (cuenta soysebastianrincon@gmail.com), verificada el 2026-12-18 y con `sitemap.xml` enviado.
- Pixel de Meta: «Pixel Since México» `1178368148118805` (cuenta publicitaria Sebastian Ads, portafolio SINCE Colombia), instalado en GTM y compartido con acceso total al portafolio de Meta «sinceagenciamexico» (1906961027391115, el de la página y el Instagram de Since México; sin datos de empresa porque Meta pide dirección y no hay).
- Repo: soysebastianrincon-del/since-mexico, público desde el 2026-12-18 (decisión de Sebastián, para usar GitHub Pages gratis). DNS en Hostinger apuntado a GitHub Pages; Pages con fuente GitHub Actions, dominio propio y HTTPS forzado desde el 2026-12-18.
- Paquetes: sello «Más popular» en Saturno y Crecimiento (Sebastián confirmó que son los más vendidos). Sin precios tachados ni pruebas gratis.

## Reglas de contenido

- Similitud de texto con Colombia y Ecuador menor a 0,30 (regla de Julián). No copiar párrafos de `since-web`.
- `casos-exito-latinoamerica`, `testimonios-de-clientes`, `recursos-gratuitos` y `autor/*` tienen canonical hacia Colombia.
- Las ciudades usan `estado`, `lat` y `lng` en el front matter para el schema.
- Nunca descuentos ni promociones. Tono directo, tuteo y español de México (celular, platicar, cotizar).
