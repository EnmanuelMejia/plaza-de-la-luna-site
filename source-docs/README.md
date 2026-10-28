# Plaza de la Luna — sitio web + portal de residentes (DEMO)

Comunidad residencial en Juan Dolio, San Pedro de Macorís, República Dominicana.

## Qué es
Sitio público de una página (SPA) estilo Cap Cana — hero cinematográfico,
paleta marfil/arena/verde azulado profundo con acentos dorados, tipografía
serif elegante — más un **portal de residentes** funcional en el navegador:

- Login demo: cualquier correo + contraseña `demo123` (cuenta mostrada en la
  tarjeta de acceso: `residente@plazadelaluna.do`).
- Resumen de unidad (A-302), balance de mantenimiento (HOA) en RD$.
- **Pagar HOA**: formulario de tarjeta con formato automático, validación
  Luhn / vencimiento / CVC, estado de éxito y recibo con referencia.
  Los pagos se guardan en `localStorage` y actualizan balance e historial.
- Historial de pagos, anuncios, documentos (descargables de muestra),
  solicitudes de mantenimiento, pases de visita con código, reservas de
  amenidades.
- Bilingüe ES/EN (español por defecto) con selector en la barra superior.

## Naturaleza de la demo
- **Ningún cargo real se realiza.** La interfaz de pago está lista para
  conectar un procesador real (Stripe / Azul / CardNET) en el futuro.
- Todos los datos (unidad, balance, anuncios, documentos) son datos de
  muestra persistidos localmente en el navegador (`localStorage`,
  clave `pdl_state_v2`). Para reiniciar la demo, borre esa clave.
- El texto institucional y los testimonios están marcados como borrador /
  muestra, pendientes de validar con la administración real del residencial.
- Imágenes: el hero y parte de la galería son fotografías REALES de la
  playa de Juan Dolio (Wikimedia Commons, servidas localmente desde
  `public/assets/img/`); el resto son URLs públicas estables de Unsplash
  (escenas resort del Caribe). Ninguna imagen se presenta como la
  propiedad misma: muestran la zona de Juan Dolio. Ver créditos abajo.

## Pagos — capa multiprocesador (`js/config.js` + `js/payments.js`)
Adaptadores con contrato uniforme y **claves de marcador de posición**
(`«…»`). Un procesador solo se activa con `enabled: true`, claves reales
y `demoMode: false` en la configuración:
- **Azul** (Banco Popular) — afiliación comercial Azul (MerchantId/AuthKey).
- **CardNet** — contrato comercial CardNet.
- **Stripe** — para propietarios en el exterior (US$/tarjetas intl.).
- **PayPal** — cuenta Business + credenciales REST.
- **Transferencia manual** — Banco Popular, Banreservas, BHD, Scotiabank
  y Banco Caribe, con campos de cuenta/RNC que completa la asociación.
- **Libro contable por residente**: cargos (cuotas, mora 5%), abonos,
  balance corriente, estado de cuenta descargable y recibo descargable
  por cada pago.

## Comunicados (Administración)
Redacción con audiencia (todos / por torre / unidades), canales Email
(SMTP o Resend) y SMS (Twilio) tras adaptadores en `js/config.js`,
historial de envíos y preferencias de contacto por residente. Sin
configurar, todo envío se registra honestamente como «no enviado —
proveedor sin configurar».

## Mantenimiento con adjuntos
Fotos, videos y recibos por arrastrar y soltar; **los originales nunca
se modifican** (solo se persiste su metadata en la demo; en producción
suben tal cual al almacenamiento configurado en `PLAZA_CONFIG.storage`).

## Cuentas de residentes
Registro + login demo, perfil por unidad (propietarios, inquilinos,
vehículos, contacto de emergencia, preferencias), estado de cuenta
completo. Datos en `localStorage` (clave `pdl_state_v2`).

## Estructura
```
public/           — RAÍZ WEB (lo único que se sirve públicamente)
  index.html      — estructura (inicio + login/registro + portal)
  css/styles.css  — diseño completo
  js/config.js    — procesadores, bancos, mensajería, almacenamiento
  js/payments.js  — adaptadores de pago + libro contable (Ledger)
  js/app.js       — i18n ES/EN, estado, enrutado, portal base
  js/portal-ext.js— estado de cuenta, perfil, comunicados, adjuntos
  assets/         — og-image.jpg, favicons, img/ (fotos locales)
  robots.txt · sitemap.xml · favicon.ico
assets-src/       — originales descargados (fuera de la raíz web)
screenshots/      — capturas de verificación (fuera de la raíz web)
README.md         — este archivo (fuera de la raíz web: devuelve 404)
```

## Servir localmente (P920)
```powershell
python -m http.server 8899 --bind 0.0.0.0 --directory "C:\Hana\plaza-de-la-luna\public"
```
Abrir `http://localhost:8899/` en el P920, o vía Tailscale
`http://<ip-tailscale-del-p920>:8899/`.

Sin paso de compilación: HTML/CSS/JS estático, portable a cualquier hosting.

## Seguridad (paridad con el estate Interstitium Labs, 2026-10-17)

### Cabeceras en el borde (Cloudflare)
Zona `plazadelaluna.com` (activa; nameservers de Cloudflare), ruleset de
transformación de cabeceras **«PDL Security Headers»**
(id `7ffed181baeb4141accb98d886cedd4f`, fase
`http_response_headers_transform`, expresión `true`):

- `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), geolocation=(), microphone=(), payment=(), usb=(), interest-cohort=()`
- `Content-Security-Policy` (acotada a ESTE sitio, sin orígenes de
  anuncios/trackers):
  `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https://images.unsplash.com; media-src 'self' blob:; frame-src https://www.openstreetmap.org; connect-src 'self'; object-src 'none'; frame-ancestors 'self'; base-uri 'self'; form-action 'self' https://pagos.azul.com.do; upgrade-insecure-requests`
  (script-src sin `unsafe-inline`: la auditoría del JS confirmó 0 handlers
  inline y 0 eval; `blob:` cubre las vistas previas de adjuntos del portal;
  `form-action` incluye la página hospedada de Azul para el día de activación.)

Ajustes de zona: `always_use_https = on`, `min_tls_version = 1.2`.

### Superficie pública mínima
El servidor sirve SOLO `public/`. `README.md`, `assets-src/`,
`screenshots/` y scripts de construcción devuelven **404** en la ruta
pública (verificado). `js/config.js` es código público de la app y solo
contiene marcadores `«…»` etiquetados como demo.

### Debe moverse a servidor en producción (antes de datos reales)
- Autenticación y sesiones del portal (hoy demo en `localStorage`).
- Secretos de procesadores (secreto de Stripe, AuthKey de Azul, credenciales
  de CardNet/PayPal) — SOLO en el backend, jamás en JS servido.
- Envío real de comunicados (SMTP/Resend, Twilio) vía backend con registro.
- Almacenamiento de adjuntos (S3/Azure) con URLs firmadas; el bucket nunca
  público. `Permissions-Policy: payment=()` deberá revisarse al activar
  Payment Request / pasarelas hospedadas.

## Go-live — Cloudflare Tunnel (sin exponer la IP residencial)
- Túnel remoto **plaza-de-la-luna-p920**
  (id `7666fb4f-d606-4918-9b68-bc3d92ee7c38`), ingress:
  `plazadelaluna.com` y `www.plazadelaluna.com` → `http://localhost:8899`,
  resto → 404.
- DNS: CNAME `@` y `www` → `<id>.cfargotunnel.com` (proxied).
- Cliente: `C:\Program Files (x86)\cloudflared\cloudflared.exe`
  (v2026.10.1), lanzado desacoplado vía WMI con token guardado en
  `tunnel-token.txt` (raíz del proyecto, FUERA de la raíz web; no versionar).
  Log: `cloudflared.log`. Nota: el precheck de cloudflared reporta la
  región 2 inalcanzable (puertos 7844) en esta red; la región 1 registra
  sin problema y el sitio responde 200 — si el firewall del router se
  ajusta, ambas regiones quedarán activas.
- Reinicio tras reboot del P920: relanzar el servidor (comando arriba) y
  `cloudflared tunnel --no-autoupdate run --token <token>`.

## SEO (implementado en los archivos)
- `<title>` + meta description (español), `lang="es"` con selector EN,
  canonical `https://plazadelaluna.com/`, `robots` index,follow,
  `theme-color`.
- OpenGraph completo (locale es_DO + alternate en_US) y Twitter Card
  `summary_large_image`. Imagen OG 1200×630:
  `public/assets/og-image.jpg`, recorte de la foto real de la playa de
  Juan Dolio (Beach 2, CC BY-SA 3.0).
- JSON-LD `@graph`: Organization + WebSite + ApartmentComplex con la
  dirección tal como aparece en el sitio (Boulevard de Juan Dolio, Juan
  Dolio, San Pedro de Macorís, DO). Sin ratings ni precios inventados.
- `robots.txt` + `sitemap.xml` (la SPA es una sola URL pública).
- Favicons: `favicon.ico`, `assets/favicon.svg`, `assets/favicon-32.png`,
  `assets/apple-touch-icon.png` (marca de la luna).
- Auditoría semántica: 1 solo `h1`; 15/15 imágenes con `alt`; carga
  diferida (`loading="lazy"`, `decoding="async"`) en todo menos el hero
  (`fetchpriority="high"`). Único salto de nivel detectado: tarjetas del
  panel del portal (vista oculta) usan `h4` — cosmético, anotado.

### Checklist post-lanzamiento (Google Search Console)
1. Verificar la propiedad de DOMINIO `plazadelaluna.com` en Search Console
   con el registro **DNS TXT** en Cloudflare (DNS → Records → Add record).
   (Alternativa por meta tag: pegar la etiqueta en el comentario marcado
   en el `<head>` de `public/index.html`.)
2. Enviar el sitemap: `https://plazadelaluna.com/sitemap.xml`.
3. Solicitar indexación de `https://plazadelaluna.com/`.
4. Confirmar en «Páginas» que la URL queda indexada y en «Experiencia»
   que la imagen OG se detecta (probador de resultados enriquecidos).

## Créditos de imágenes
- **Playa de Juan Dolio 1 y 2** — fotografías de Fanarchiv, vía Wikimedia
  Commons, licencia **CC BY-SA 3.0** (atribución + compartir igual). La
  imagen OG es un derivado de Beach 2 y hereda la misma licencia.
  (Nota: la ruta original de Beach 1 en Commons es `/6/62/`, no `/b/b5/`.)
- **Vista aérea de la costa** (`assets/img/costa-aerea.jpg`) — WordPress
  Photo Directory, **CC0**.
- Resto de imágenes: Unsplash (licencia Unsplash).
- NO se usa material de godominicanrepublic.com (derechos reservados).
- Las fotos muestran la ZONA de Juan Dolio; «Plaza de la Luna» no tiene
  presencia pública identificable, así que ninguna imagen se presenta
  como la propiedad.
