import ykramHome from "../assets/proyectos/ykram_home.png";
import ykramProyectos from "../assets/proyectos/ykram_proyectos.png";
import ykramIlustraciones from "../assets/proyectos/ykram_ilustraciones.png";
import ykramContacto from "../assets/proyectos/ykram_contacto.png";
import ykramMovil from "../assets/proyectos/ykram_movil.png";
import ykramObra from "../assets/proyectos/ykram_obra_movil.png";
import mrPanel from "../assets/proyectos/mr_panel.png";
import mrDashboard from "../assets/proyectos/mr_dashboard.png";
import mrCrear from "../assets/proyectos/mr_crear.png";
import mrCompendio from "../assets/proyectos/mr_compendio.png";
import mrMovil from "../assets/proyectos/mr_movil.png";
import mrFichaMovil from "../assets/proyectos/mr_ficha_movil.png";
import dawRutas from "../assets/proyectos/daw_rutas.png";
import dawFlota from "../assets/proyectos/daw_flota.png";
import dawPasajeros from "../assets/proyectos/daw_pasajeros.png";
import dawEditar from "../assets/proyectos/daw_editar.png";
import dawMovil from "../assets/proyectos/daw_movil.png";
import dawListaMovil from "../assets/proyectos/daw_lista_movil.png";
import { networks, sections } from "../config/site";
import { profile } from "./profile";
import type { Project } from "../types/project";

export const projects: Project[] = [
  {
    slug: "ykram",
    title: "Ykram Studio",
    category: "Web para cliente",
    period: "2024 – 2025",
    tone: "teal",
    gallery: [
      { src: ykramHome, caption: "Página de inicio", alt: "Portada de Ykram Studio con una selección de ilustraciones" },
      { src: ykramProyectos, caption: "Catálogo de proyectos", alt: "Portadas de los proyectos del ilustrador" },
      { src: ykramIlustraciones, caption: "Galería de ilustraciones", alt: "Galería con doce ilustraciones y selector de idioma" },
      { src: ykramContacto, caption: "Contacto", alt: "Formulario para solicitar un encargo al ilustrador" },
      { src: ykramMovil, caption: "Inicio en móvil", alt: "Presentación del ilustrador y navegación en el teléfono" },
      { src: ykramObra, caption: "Detalle de una obra en móvil", alt: "Ilustraciones del tablero y las cartas de El Favor del Rey" },
    ],
    summary: "Portfolio bilingüe de un ilustrador y artista conceptual.",
    problem: "El ilustrador quería publicar obras en dos idiomas sin depender de mí para cada cambio.",
    contribution: "Conecté Astro con Cloudinary para generar las galerías a partir de las imágenes y los textos que sube el artista.",
    stack: {
      "Web": ["Astro (SSR)", "TypeScript", "JavaScript", "HTML", "CSS", "MDX"],
      "Galerías": ["Cloudinary API", "JSON", "PhotoSwipe", "Swiper"],
      "Formulario": ["Zod", "reCAPTCHA v3", "Resend"],
      "Despliegue": ["Vercel"],
    },
    code: networks.github.href + "/Ykram",
    live: "https://ykramstudio.com",
  },
  {
    slug: "master-roll",
    title: "Master Roll",
    category: "Proyecto personal",
    period: "2026",
    tone: "violet",
    gallery: [
      { src: mrDashboard, caption: "Panel de la jugadora", alt: "Los tres personajes de Alba y sus campañas La cripta de Valdren y Sal y acero" },
      { src: mrPanel, caption: "Panel del máster", alt: "Controles de combate para cuatro personajes junto al diario de La cripta de Valdren" },
      { src: mrCrear, caption: "Creación de personaje", alt: "Reparto de puntos y vista previa de la ficha del personaje" },
      { src: mrCompendio, caption: "Compendio de reglas", alt: "Descripción de las estadísticas y las razas disponibles en el juego" },
      { src: mrMovil, caption: "Inicio en móvil", alt: "Resumen de la partida y tarjetas de Elandra Vientoalto y Mira Piesligeros" },
      { src: mrFichaMovil, caption: "Ficha de personaje en móvil", alt: "Nivel, vida y experiencia de Elandra Vientoalto en La cripta de Valdren" },
    ],
    summary: "Gestor de campañas y personajes para partidas de rol de mesa.",
    problem: "Crear una aplicación para gestionar partidas de rol, desde la creación de personajes y campañas hasta el seguimiento de las estadísticas que cambian a lo largo de cada partida.",
    contribution: "Definí las reglas del juego, diseñé la base de datos y desarrollé la aplicación, ajustando sus funcionalidades hasta conseguir la herramienta que quería utilizar en mis propias partidas.",
    stack: {
      "Frontend": ["React 19", "TypeScript", "JavaScript", "HTML", "CSS", "Tailwind CSS", "Axios", "Vite"],
      "Backend": ["Python", "Django 5.2", "Django REST Framework", "PostgreSQL"],
      "Entorno": ["Docker Compose"],
      "Pruebas": ["pytest", "Playwright"],
    },
    code: networks.github.href + "/master-roll",
  },
  {
    slug: "proyecto-daw",
    title: "Sistema de Gestión de Transporte",
    tabLabel: "TFG DAW",
    category: "Proyecto final de DAW",
    period: "2024",
    gallery: [
      { src: dawRutas, caption: "Rutas por turno", alt: "Rutas de mañana y tarde con los pasajeros ordenados por hora" },
      { src: dawFlota, caption: "Gestión de la flota", alt: "Buscador de furgonetas y tabla de vehículos con sus conductores" },
      { src: dawPasajeros, caption: "Gestión de pasajeros", alt: "Buscador y listado de pasajeros con la furgoneta asignada a cada turno" },
      { src: dawEditar, caption: "Asignación de trayectos", alt: "Edición de la ficha de Vega con furgonetas y horarios independientes para la mañana y la tarde" },
      { src: dawMovil, caption: "Ficha de pasajero en móvil", alt: "Horarios de ida y vuelta de un pasajero en el teléfono" },
      { src: dawListaMovil, caption: "Pasajeros en móvil", alt: "Lista de pasajeros de la furgoneta Norte 01 con acceso a sus fichas" },
    ],
    summary: "Sistema de gestión de transporte adaptado para centros de día.",
    problem: "Crear una plataforma que facilitase mi trabajo como chófer, desde la asignación de vehículos hasta la organización de rutas según las necesidades de cada pasajero.",
    contribution: "Como proyecto final de ciclo, me encargué de todo el desarrollo, desde el análisis de las necesidades y el diseño de la base de datos hasta la implementación de la aplicación con Symfony.",
    stack: {
      "Frontend": ["Twig", "HTML", "CSS", "JavaScript", "Bootstrap"],
      "Backend": ["PHP", "Symfony"],
      "Datos": ["Doctrine ORM", "SQLite"],
    },
    code: networks.github.href + "/ProyectoDAW",
  },
];

const slugs = new Set<string>();
const reserved = new Set<string>(["inicio", "contenido", "trayectoria", ...Object.values(sections).map(section => section.id)]);
for (const project of projects) {
  const { slug, live } = project;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || reserved.has(slug) || slugs.has(slug)) {
    throw new Error(`Identificador de proyecto inválido o repetido: ${slug}`);
  }
  slugs.add(slug);
  if (live !== undefined && new URL(live).protocol !== "https:") throw new Error(`Usa HTTPS para ${slug}`);
}
for (const entry of profile.background) {
  if ("project" in entry && !slugs.has(entry.project)) throw new Error(`Proyecto desconocido: ${entry.project}`);
}
