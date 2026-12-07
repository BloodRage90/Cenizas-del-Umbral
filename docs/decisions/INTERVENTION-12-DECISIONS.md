# Decisiones de Intervención 12

1. Trabajar desde fc017225fc30da1f1fb64b09ab9968be34a2fe2c en
   feature/narrative-v31-production-baseline.
2. No hacer push a main, no fusionar, no publicar el Site y no usar force push.
3. Fijar Node 22.14.0 y pnpm 11.25.0; el lockfile es la fuente de dependencias.
4. Instalar herramientas de medios en CI/Dev Container y no depender de rutas
   del computador original.
5. Sustituir la inspección TAR de paquetes ZIP por un lector de directorio ZIP
   nativo y mantener las aserciones existentes.
6. Publicar solo un artifact de preview aislado con branch/commit visibles; la
   URL pública requiere autorización separada.
7. Tratar el guion/bestiario privado como fuente canónica sin copiar manuscritos
   ni inventar los episodios faltantes.
8. Mantener cenizas-character-v1 y cenizas-campaign-v2 compatibles y añadir
   gates book1 de forma aditiva.
9. Mantener música y arte final pendientes de aprobación aunque CI valide archivos.

## Aprobaciones necesarias

- Host online independiente o descarga manual de artifacts.
- SoundFont y render orquestal final con licencia y aprobación auditiva.
- Paquete editorial final para cerrar la matriz de 45 episodios.
- Cualquier fusión con main o publicación del Site.
