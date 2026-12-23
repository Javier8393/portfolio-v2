## Ykram Studio · Decisiones técnicas

### ¿Por qué elegí Cloudinary para gestionar los proyectos?

Elegí Cloudinary porque su API me permitía consultar tanto las imágenes como los archivos JSON. De ese modo, el ilustrador podía organizar cada trabajo en una sola carpeta y yo podía usar esa misma estructura para construir el catálogo.

### ¿Cómo convierte la web cada carpeta en un proyecto?

Programé el servidor para localizar las imágenes y los archivos JSON con una sola consulta a la API de búsqueda de Cloudinary. El servidor agrupa los resultados por carpeta y Astro lee el JSON de cada una para elegir la portada, mostrar la fecha y generar la ficha. Así, cada proyecto nuevo aparece sin tener que volver a desplegar la web.

### ¿Cómo resolví la publicación en castellano e inglés?

Decidí guardar las dos versiones del título y de la descripción en el mismo archivo JSON. Cuando alguien visita la versión inglesa de la web, identificada por la ruta /en, Astro muestra los textos en inglés. Ambas versiones comparten la galería, así que el ilustrador solo tiene que subir las imágenes una vez.

### ¿Cuándo se ven los cambios en la web?

Para evitar una consulta a Cloudinary en cada visita, configuré una caché en el servidor. El listado de proyectos se guarda en memoria durante una hora y las imágenes de cada galería, durante 24 horas. Por eso, una obra nueva puede aparecer en el catálogo antes de que se vea un cambio en una galería ya publicada.

### ¿Cómo protegí el formulario de contacto frente al spam?

Llevé las comprobaciones al servidor para mantener allí la clave secreta de reCAPTCHA. Una acción de Astro valida los campos con Zod y consulta a Google la puntuación de reCAPTCHA v3. Si los datos son válidos y la puntuación es de al menos 0,5, Resend envía el mensaje al ilustrador desde su propio dominio.
