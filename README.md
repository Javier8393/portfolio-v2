# Portfolio de Javier Galera

[Ver portfolio](https://mi-portfolio-javier-galera.vercel.app/) · [Consultar el CV en PDF](public/cv/Javier_Galera_CV.pdf) · [LinkedIn](https://www.linkedin.com/in/javier-galera-473012255/)

Soy desarrollador web full stack. En este portfolio reúno un trabajo para un cliente, un proyecto personal y mi proyecto final de Desarrollo de Aplicaciones Web. En cada uno explico qué problema resolví, cuál fue mi aportación y qué tecnologías utilicé.

La web está hecha con **Astro 7, TypeScript y CSS**. Se genera como sitio estático y reúne los proyectos, el perfil, la trayectoria y el contacto en una sola página.

## Proyectos

| Proyecto | Qué permite hacer | Decisiones técnicas |
| --- | --- | --- |
| [Ykram Studio](https://ykramstudio.com) | El ilustrador publica proyectos en castellano e inglés desde Cloudinary. | [Galerías y publicación bilingüe](docs/proyectos/ykram.md) |
| [Master Roll](https://github.com/Javier8393/master-roll) | Jugadores y máster gestionan personajes, combates y el diario de una campaña de rol. | [Reglas y registro de la partida](docs/proyectos/master-roll.md) |
| [Sistema de Gestión de Transporte](https://github.com/Javier8393/ProyectoDAW) | Un centro de día organiza pasajeros, vehículos y rutas de transporte adaptado. | [Trayectos, paradas y permisos](docs/proyectos/proyecto-daw.md) |

Cada proyecto tiene un enlace directo en la portada (`/#ykram`, `/#master-roll` y `/#proyecto-daw`). Las antiguas rutas `/proyectos/<slug>` llevan a la pestaña correspondiente. Sin JavaScript se pueden consultar los tres proyectos seguidos.

### Galerías y navegación

Cada galería reúne cuatro capturas de escritorio y dos de móvil. En escritorio se abre desde la imagen de portada. En móvil, las capturas solo se solicitan al pulsar **Ver capturas** y el visor empieza por la primera imagen vertical. Si el navegador indica que está activo el ahorro de datos, el visor evita precargar las imágenes contiguas.

- Las flechas izquierda y derecha cambian de pestaña o de captura. Inicio y Fin llevan al primer y al último elemento.
- En la galería, `+` y `-` ajustan el zoom, `0` lo restablece y Escape cierra el visor. En pantallas táctiles se puede deslizar, ampliar con dos dedos y arrastrar la imagen ampliada.
- El tema inicial sigue las preferencias del sistema. El selector guarda la elección en el navegador y la aplica también en la página 404.

## Ejecutar en local

Necesitas Git, Node.js 24 y npm. Para consultar el portfolio basta con arrancar este repositorio. Las capturas, las fuentes IBM Plex y el CV se sirven desde el propio sitio.

```bash
git clone https://github.com/Javier8393/portfolio-v2.git
cd portfolio-v2
npm ci
npm run dev
```

Abre [localhost:4321](http://localhost:4321/) o la dirección que indique Astro en la terminal. No hace falta configurar un archivo `.env`. **El formulario de contacto envía mensajes reales a Formspree**, también en desarrollo.

| Comando | Resultado |
| --- | --- |
| `npm run check` | Comprueba los tipos y los componentes de Astro. |
| `npm run build` | Ejecuta las comprobaciones y genera el sitio estático en `dist/`. |
| `npm run preview` | Sirve la última compilación para revisarla en local. |

## Pruebas

Las pruebas de Playwright comprueban la navegación, las galerías, los gestos táctiles, los temas, la descarga del CV, el formulario, los metadatos y la página 404. Incluyen comprobaciones automáticas de accesibilidad con axe-core. Las pruebas del formulario simulan las respuestas de Formspree y no comprueban la entrega del correo.

Para la suite principal necesitas Google Chrome y `pdftotext` (Poppler o Git para Windows). Para instalar los navegadores de la suite adicional, ejecuta `npx playwright install firefox webkit`.

| Comando | Cobertura |
| --- | --- |
| `npm test` | Chrome en móvil, tableta, portátil y escritorio. |
| `npm run test:browsers` | Navegación móvil, galería y contacto en Firefox y WebKit. |
| `npm run test:live` | Enlace del proyecto de transporte y descarga del CV en una instancia ya arrancada. |

Las dos primeras suites compilan en `dist-test/` y arrancan su propio servidor en el puerto 4391. Ejecútalas por separado. La tercera usa `http://127.0.0.1:4321` por defecto y admite otra dirección mediante `LIVE_BASE`.

[GitHub Actions](.github/workflows/validate.yml) ejecuta la compilación, las dos primeras suites y una auditoría de dependencias en cada push y pull request.

## Mantenimiento

| Contenido | Dónde editarlo |
| --- | --- |
| Presentación, perfil y trayectoria | [src/data/profile.ts](src/data/profile.ts) |
| Dominio, contacto, redes, navegación y nombre del CV | [src/config/site.ts](src/config/site.ts) |
| Descripciones, tecnologías, enlaces y orden de las capturas | [src/data/projects.ts](src/data/projects.ts) |
| Imágenes de los proyectos | [src/assets/proyectos/](src/assets/proyectos/) |
| Distribución de la portada | [HomePage.astro](src/components/home/HomePage.astro) |
| Pestañas y visor de imágenes | [ProjectSelector.astro](src/components/projects/ProjectSelector.astro) y [ProjectGallery.astro](src/components/projects/ProjectGallery.astro) |
| Tipografía y temas | [Portfolio.astro](src/layouts/Portfolio.astro) |

Para añadir un proyecto, sigue el [tipo Project](src/types/project.ts), asigna un `slug` único y define `src`, `alt` y `caption` para cada captura. Coloca la portada primero y las imágenes verticales al final. Incluye el repositorio en `code` y, cuando haya una web pública, su URL en `live`. Actualiza el [catálogo de pruebas](tests/catalog.ts) y las [redirecciones de Vercel](vercel.json).

Para sustituir el CV, guarda el PDF en [public/cv/](public/cv/). Si cambia el nombre, actualiza `filename` en la configuración del sitio. Tras revisar el PDF, actualiza su SHA-256 en `approvedHash` de [tests/cv.spec.ts](tests/cv.spec.ts).

### Publicación y seguridad

[Astro](astro.config.mjs) genera el sitemap con la portada y añade la política de seguridad de contenido (CSP) al HTML. El resaltado de código de Markdown está desactivado porque el sitio no lo utiliza. [Vercel](vercel.json) configura las cabeceras HTTP, las redirecciones y la descarga del CV.

Si cambia el dominio, actualiza `site.url` en [src/config/site.ts](src/config/site.ts) y el enlace de este README. Esa dirección se usa para los metadatos, el sitemap y `robots.txt`.

## Créditos

La primera versión del sitio utilizó la plantilla de [Óscar Hernández](https://github.com/Gothsec) y recursos de [React Bits](https://reactbits.dev), [Devicon](https://github.com/devicons/devicon) y [Simple Icons](https://github.com/simple-icons/simple-icons).
