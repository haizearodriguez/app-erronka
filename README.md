
# ERRONKA

ERRONKA es una aplicación educativa bilingüe (euskera y castellano) para trabajar la alfabetización de datos y el pensamiento crítico en Educación Secundaria. Propone retos de investigación basados en contextos cercanos y datos públicos.

## Funcionalidades

- Cuatro aventuras de investigación: centros cívicos y plazas, calidad del aire, tráfico y juventud/cultura.
- Actividades organizadas en fases de diagnóstico, investigación y transferencia.
- Seguimiento del progreso por aventura y por competencia.
- Selector de curso (DBH/ESO, cursos 1.º a 4.º) e interfaz en euskera y castellano.
- Pistas de apoyo en árabe para las preguntas de las aventuras.
- Retos personalizados con IA en Lectura, Matemáticas y Ciencias. La generación utiliza el progreso y un historial limitado de respuestas de la competencia seleccionada.

## Tecnologías

- Angular 19 y TypeScript.
- Ionic 8.
- RxJS.
- Cloudflare Workers como API para la generación de retos.
- Groq como proveedor del modelo de lenguaje.

## Estructura principal

- `src/app/pages`: inicio, aventura, progreso, recursos y funcionamiento.
- `src/app/components`: cabecera y selector de curso.
- `src/app/services`: aventuras, preferencias, progreso, traducciones, pistas en árabe y comunicación con la API de IA.
- `src/app/models`: modelos y tipos de datos.
- `src/assets/adventures/centros-civicos/banco.json`: banco de la aventura de plazas y centros cívicos.
- `src/assets/adventures/calidad-aire/banco.json`: banco de calidad del aire.
- `src/assets/adventures/trafico-gi40/banco.json`: banco de tráfico.
- `src/assets/adventures/juventud/banco.json`: banco de juventud y cultura.
- `backend/worker.js`: API de Cloudflare Worker.
- `backend/wrangler.toml`: configuración de Wrangler.

Cada banco de aventuras contiene casos y preguntas utilizados por la aplicación. La correspondencia, vigencia, unidades y condiciones de reutilización de los datos deben comprobarse frente a las fuentes originales antes de cada publicación o actualización.

## Ejecución local

Requisitos: Node.js y npm compatibles con Angular 19.

```bash
npm ci
npm start
```

La aplicación se sirve normalmente en `http://localhost:4200`.

Para generar una compilación de producción:

```bash
npm run build
```

## API de IA

La aplicación envía las solicitudes de retos a:

`https://erronka-ai-api.haizea-dev.workers.dev/api/challenge`

El Worker está en `backend/worker.js`. Su configuración y pasos de despliegue se describen en [backend/README.md](backend/README.md).

Configura `GROQ_API_KEY` como secreto en Cloudflare. No incluyas claves de proveedor en el código Angular ni en el repositorio. `GROQ_MODEL` es opcional; el Worker dispone de un modelo predeterminado.

La solicitud de IA utiliza datos agregados de progreso y un máximo de 30 respuestas recientes de la competencia seleccionada. El progreso de las aventuras se guarda localmente en el navegador mediante `localStorage`.

Antes de abrir el servicio al público, configura límites de uso y medidas contra el abuso del endpoint, y publica una política de privacidad clara sobre el tratamiento de las solicitudes enviadas al proveedor de IA.

## Publicación

El frontend puede desplegarse como sitio estático (por ejemplo, GitHub Pages) y la API permanece en Cloudflare Workers. Configura la ruta base de Angular de acuerdo con la URL final del sitio y comprueba las rutas, CORS y la conexión con el Worker en el entorno publicado.

## Comprobaciones pendientes

Antes de considerar una versión como lista para producción, se recomienda:

- Ejecutar `npm ci` y `npm run build`.
- Probar las cuatro aventuras, ambos idiomas y los cuatro cursos.
- Verificar los datos, las unidades, la procedencia y las licencias de los bancos frente a sus fuentes.
- Probar la generación de IA con y sin historial, y ante errores o límites del proveedor.
- Revisar accesibilidad, navegación por teclado, contraste y uso con lectores de pantalla.
- Revisar privacidad, límites de uso y monitorización del Worker.
