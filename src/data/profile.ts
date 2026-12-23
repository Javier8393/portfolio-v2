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
      description: "Además de mis proyectos personales, he creado dos portfolios, uno para una consultora sanitaria y otro para el ilustrador de",
      project: "ykram",
    },
    {
      label: "2024",
      title: "Prácticas en Tracasa",
      description: "En un equipo de estudiantes en prácticas, desarrollé una función para localizar vídeos judiciales en distintas ubicaciones y descargarlos desde un único botón.",
    },
    {
      label: "2024",
      title: "Técnico Superior en Desarrollo de Aplicaciones Web (DAW)",
      description: "Estudié en el Politécnico de Estella y obtuve un 9/10 por mi proyecto final con Symfony, el",
      project: "proyecto-daw",
    },
  ],
  technologies: [
    { area: "Frontend", tools: ["TypeScript", "JavaScript", "React", "Astro", "Next.js"] },
    { area: "Backend", tools: ["PHP", "Symfony", "Python", "Django REST"] },
    { area: "Bases de datos", tools: ["SQL", "PostgreSQL", "SQLite"] },
    { area: "Herramientas", tools: ["Git", "Docker", "Playwright"] },
  ],
  approach: [
    "Antes de programar me gusta entender cómo se usará la aplicación. En el gestor de transporte, por ejemplo, separé la ida y la vuelta porque un pasajero puede volver en otra furgoneta.",
    "Automatizo las tareas repetitivas. En este portfolio uso Playwright para probar la navegación con teclado y comprobar que el CV que descargas sea el correcto.",
  ],
  goal: "Busco incorporarme a un equipo de desarrollo web donde pueda aportar lo aprendido, compartir ideas y seguir creciendo como programador.",
  workPreferences: "Navarra · Presencial · Híbrido · Remoto",
  contact: "Puedes escribirme aquí o por",
} as const;
