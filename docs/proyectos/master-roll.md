## Master Roll · Decisiones técnicas

### ¿Dónde se calculan las estadísticas?

Un administrador configura razas, oficios y modificadores desde Django o la API. Se guardan los datos de partida y las funciones de rules.py recalculan atributos, vida máxima y puntos disponibles. Cada regla tiene sus propias pruebas.

### ¿Qué ocurre si coinciden dos acciones?

Al actualizar vida o experiencia, el servicio de Django bloquea la fila del personaje con select_for_update. Así, la segunda acción parte del resultado de la primera. En React, el cliente Axios también coordina las peticiones para renovar el token una sola vez.

### ¿Puede el máster participar también como jugador?

Los permisos se acumulan. Una misma cuenta puede jugar y recibir además permisos de máster o de administración. El modelo centraliza las comprobaciones de acceso.

### ¿Cómo se conserva el historial de una campaña?

Los personajes y las campañas se pueden desactivar. Django protege las razas y los oficios que todavía se utilizan y la API devuelve un error 409 si alguien intenta eliminarlos.

### ¿Cómo organicé el desarrollo?

Antes de crear la primera migración, documenté las reglas, las relaciones entre los datos y las fases del proyecto. Esos documentos sirvieron de guía para la implementación.
