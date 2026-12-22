# M&J Snacks

[Ver la página pública](https://yvnpretty.github.io/snaksmolly/)

Catálogo y cotizador de barras para eventos. El cliente selecciona ingredientes, revisa su barra y prepara la solicitud antes de abrir WhatsApp. No se cobran pedidos ni se confirman precios o disponibilidad en el sitio.

## Estructura

- `index.html` contiene la página, el formulario y los visores.
- `menu.js` conserva las 84 opciones del menú y las 9 salsas y complementos. El campo `extra` identifica las frutas con costo adicional. Todos los especiales se identifican automáticamente como extras.
- `app.js` gestiona la búsqueda, la selección, la galería y la preparación de la cotización. La constante `BUSINESS_WHATSAPP` define el número de destino en formato internacional sin el signo +.
- `estilo.css` define las vistas de escritorio y móvil y los temas claro y oscuro.
- `images/` contiene el material fotográfico del negocio. Las fuentes DM Sans y Fraunces están alojadas en `fonts/` con sus licencias.

## Prueba y publicación

Ejecuta `python3 -m http.server 8195 --bind 127.0.0.1` desde la raíz y abre [la vista local](http://127.0.0.1:8195/). No hay compilación ni dependencias de ejecución externas.

La página guarda en el navegador el tema y los nombres de las opciones elegidas. No escribe los datos de contacto en el almacenamiento local. Si el enlace de WhatsApp excede 1900 caracteres, se ofrece copiar la solicitud para pegarla en el chat.

El desarrollo se mantiene en `main`. GitHub Pages publica desde la raíz de `gh-pages`. Para actualizar la página después de probar los cambios, publica el mismo commit en ambas ramas, sin forzar el historial.
