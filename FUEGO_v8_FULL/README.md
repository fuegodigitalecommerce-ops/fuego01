FUEGO_v8_FULL - Proxy para Vercel (Google Trends + MercadoLibre + imágenes)
===========================================================================

Descripción
-----------
Proyecto listo para desplegar en Vercel. Expone endpoints que combinan:
- Google Trends (tendencias diarias y análisis por palabra clave)
- MercadoLibre (búsqueda de productos por país)
- Endpoint combinado que devuelve tendencias + productos + imágenes

Archivos principales
--------------------
/api/trends.js       -> dailyTrends (Google Trends)
/api/keyword.js      -> interestOverTime + relatedQueries (keyword analysis)
/api/mercado.js      -> MercadoLibre search (products + thumbnails)
/api/combined.js     -> Usa trends/keyword + mercado para devolver resultados listos
vercel.json, package.json, README.md

Despliegue rápido (GitHub -> Vercel)
------------------------------------
1. Subir este proyecto a un repositorio en GitHub (crear repo y subir archivos).
2. En Vercel, elegir "Import Project" -> "Continue with GitHub" -> seleccionar el repo.
3. Deploy: Vercel instalará dependencias automáticamente.
4. URL del proxy: https://<tu-proyecto>.vercel.app/api/combined?query=navidad&geo=CO&site=MCO

Notas de configuración
----------------------
- No se requieren claves para Google Trends ni para búsquedas públicas de MercadoLibre.
- Si deseas limitar o cachear, agregar lógica de cache adicional (ya hay pequeñas caches en /tmp).
- Si algo falla por rate limits, considera añadir una capa de cache distribuida o usar un servicio de pago.

Hecho con 🔥 por el equipo FUEGO © 2025
