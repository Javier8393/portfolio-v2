## Sistema de Gestión de Transporte · Decisiones técnicas

### ¿Cómo separé la ida y la vuelta?

Cada turno tiene su propia ruta, hora y furgoneta. Los formularios de Symfony permiten modificar la vuelta sin alterar la recogida ni duplicar los datos del pasajero. Relacioné pasajeros, vehículos y trabajadores con Doctrine y guardé los datos en SQLite.

### ¿Cómo se ordenan las paradas?

La consulta parte de la furgoneta y del turno. Para cada ruta se agrupan los pasajeros y se ordenan por la hora correspondiente a la mañana o a la tarde.

### ¿Qué ve cada perfil?

El conductor consulta su furgoneta, sus pasajeros y sus rutas. El encargado también tiene acceso a los listados de personal, vehículos y pasajeros. Usé macros de Twig para reutilizar las tablas y los controles en las distintas vistas.
