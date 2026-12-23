# Portfolio de Javier Galera

[Ver portfolio](https://mi-portfolio-javier-galera.vercel.app/) · [CV en PDF](public/cv/Javier_Galera_CV.pdf) · [LinkedIn](https://www.linkedin.com/in/javier-galera-473012255/)

Soy desarrollador web full stack. En mi portfolio presento un trabajo para un cliente, un proyecto personal y mi proyecto final de Desarrollo de Aplicaciones Web.

Lo desarrollé con **Astro, TypeScript y CSS** y lo publiqué en Vercel. En móvil, las capturas de los proyectos solo se cargan al abrir la galería para reducir el consumo de datos.

## Decisiones técnicas de los proyectos

- [Ykram Studio](docs/proyectos/ykram.md) · Cómo un ilustrador publica su obra en dos idiomas desde Cloudinary.
- [Master Roll](docs/proyectos/master-roll.md) · Cómo se actualizan las fichas de personaje al cambiar las reglas de la partida.
- [Transporte adaptado](docs/proyectos/proyecto-daw.md) · Cómo asignar a un pasajero vehículos distintos para la ida y la vuelta.

## Ejecutar en local

Necesitas Node.js 24 o superior y npm.

```bash
git clone https://github.com/Javier8393/portfolio-v2.git
cd portfolio-v2
npm ci
npm run dev
```

Abre [localhost:4321](http://localhost:4321/). El formulario envía mensajes reales a Formspree también en local.

`npm run build` genera el sitio estático. `npm test` ejecuta las pruebas de Playwright y requiere Chrome y `pdftotext`.

## Créditos

La primera versión utilizó la plantilla de [Óscar Hernández](https://github.com/Gothsec) y recursos de [React Bits](https://reactbits.dev), [Devicon](https://github.com/devicons/devicon) y [Simple Icons](https://github.com/simple-icons/simple-icons).
