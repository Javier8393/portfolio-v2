/** Datos públicos compartidos por Astro, los metadatos y las páginas. */
const name = "Javier Galera";
const address = { locality: "Pamplona", region: "Navarra", country: "ES" } as const;

export const site = {
  name,
  role: "Desarrollador de software",
  url: "https://mi-portfolio-javier-galera.vercel.app",
  address,
  phone: "685 51 66 41",
  email: "gr8393@gmail.com",
  formspree: "https://formspree.io/f/mkologqk",
  description: `${name}, desarrollador web full stack en ${address.locality}. Aplicaciones con TypeScript, React, PHP y SQL. Ykram Studio, una web bilingüe en producción.`,
  knowsAbout: ["TypeScript", "JavaScript", "React", "Astro", "Next.js", "APIs REST", "SQL", "Node.js"],
} as const;

export const networks = {
  github: { label: "GitHub", href: "https://github.com/Javier8393" },
  linkedin: { label: "LinkedIn", href: "https://www.linkedin.com/in/javier-galera-473012255/" },
} as const;

// El nombre del archivo en public/cv/ también se usa al descargarlo.
const filename = "Javier_Galera_CV.pdf";
export const cv = { filename, href: `/cv/${filename}` } as const;

export const sections = {
  projects: { id: "proyectos", label: "Proyectos" },
  profile: { id: "perfil", label: "Perfil" },
  career: { id: "trayectoria", label: "Trayectoria" },
  contact: { id: "contacto", label: "Contacto" },
} as const;
