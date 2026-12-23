import portrait from "../assets/javier.png";

export const profile = {
  portrait,
  headline: "Desarrollador web full stack",
  bio: [
    "Siempre he tenido curiosidad por entender cómo funcionan las cosas. Aprender a programar hizo que empezara a preguntarme también cómo podría hacerlas yo.",
    "Desde entonces, entre pensar «estaría bien que existiera una aplicación para esto» y empezar a imaginar cómo desarrollarla suele pasar bastante poco tiempo.",
    "Y entonces llega la gran pregunta. ¿Merece la pena dedicar varias horas a programar algo que me ahorraría cinco minutos? Muchas veces, la respuesta es que sí.",
  ],
  about: [
    "Descubrí la programación mientras estudiaba Ingeniería de Telecomunicaciones. Con el tiempo me di cuenta de que, aunque la carrera no era lo mío, programar sí.",
    "Años después decidí volver a estudiar y compaginé mi trabajo como chófer con el ciclo de Desarrollo de Aplicaciones Web a distancia.",
    "Para mi proyecto final no tuve que buscar muy lejos. En el trabajo echaba en falta una aplicación para organizar el transporte del centro de día.",
  ],
  background: [
    {
      label: "2024 – Actualidad",
      title: "Proyectos web para clientes",
      description: "He desarrollado dos portfolios, uno para el ilustrador",
      project: "ykram",
      client: {
        prefix: "y otro para la consultoría sanitaria",
        name: "MedQara Consulting",
        href: "https://www.medqaraconsulting.com/",
      },
    },
    {
      label: "2024",
      title: "Técnico Superior en Desarrollo de Aplicaciones Web (DAW)",
      description: "Estudié en el Politécnico de Estella y obtuve un 9/10 por mi proyecto final con Symfony, el",
      project: "proyecto-daw",
      internship: {
        title: "Prácticas en Tracasa Instrumental",
        paragraphs: [
          "Pasé los tres últimos meses del ciclo en el área de Justicia con otros estudiantes en prácticas. Aprendimos a trabajar con metodologías ágiles, a organizarnos con Scrum y a aplicar principios Lean.",
          "Al llegar a Tracasa no conocía AngularJS. La formación que recibí allí me permitió desarrollar una función para localizar y descargar vídeos judiciales. También me formé en SQL y ayudé a mejorar la wiki interna.",
        ],
      },
    },
  ],
  technologies: [
    { name: "TypeScript", icon: "typescript" },
    { name: "JavaScript", icon: "javascript" },
    { name: "React", icon: "react" },
    { name: "Astro", icon: "astro" },
    { name: "Next.js", icon: "next" },
    { name: "PHP", icon: "php" },
    { name: "Symfony", icon: "symfony" },
    { name: "Python", icon: "python" },
    { name: "Django REST", icon: "django" },
    { name: "SQL", icon: "sql" },
    { name: "PostgreSQL", icon: "postgresql" },
    { name: "SQLite", icon: "sqlite" },
    { name: "Git", icon: "git" },
    { name: "Docker", icon: "docker" },
    { name: "Playwright", icon: "playwright" },
  ],
  contact: "Puedes escribirme aquí o por",
} as const;
