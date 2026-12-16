# Actividad 5 — Diseño Web II: Chat con IA local usando Ollama

Interfaz de chat hecha con HTML, CSS y JavaScript que se comunica con un modelo de IA local a través de la API de Ollama. No usa servicios en la nube.

## 1. Proyecto base

No usé un proyecto base de los propuestos: construí la interfaz de chat desde cero, como se pidió en clase (un chat que se comunica con Ollama por la API).

Archivos del proyecto:

- `web/index.html`: estructura de la página del chat
- `web/style.css`: estilos
- `web/script.js`: conexión con Ollama, envío de mensajes, streaming e historial
- `compose.yml` y `nginx.conf`: opcionales, para publicar el chat en la red con Docker

## 2. Modelo de Ollama

- Modelo: `llama3.2` (versión `latest`)
- Para descargarlo:

```
ollama pull llama3.2
```

El chat lee la lista de modelos instalados desde Ollama, así que si descargas otros (por ejemplo `ollama pull qwen2.5`) aparecen solos en el selector al pulsar "↻ Actualizar".

## 3. Cómo ejecutarlo

1. Iniciar Ollama (si no está corriendo como servicio):

```
ollama serve
```

2. Comprobar que responde en `http://localhost:11434`:

```
curl http://localhost:11434
```

Debe responder `Ollama is running`.

3. Abrir `web/index.html` en el navegador. Si sale "sin conexión", Ollama no está aceptando peticiones desde la página abierta como archivo. Se soluciona definiendo la variable de entorno `OLLAMA_ORIGINS` con el valor `*` y reiniciando Ollama:

- Windows: Variables de entorno de usuario → nueva variable `OLLAMA_ORIGINS` = `*`
- Linux / Mac: `OLLAMA_ORIGINS="*" ollama serve`

También se puede servir la página con Docker (nginx):

```
docker compose up -d
```

y abrir `http://localhost:8080`.

## 4. Integración con la API de Ollama

La llamada se hace con `fetch` desde `script.js` al endpoint `/api/chat` de Ollama (`http://localhost:11434/api/chat`). Se envía el modelo elegido y la lista de mensajes de la conversación, con `stream: true`, y la respuesta se lee con `response.body.getReader()` para mostrar el texto a medida que el modelo lo genera.

Estados que se manejan:

- **Conectando / conectado / sin conexión:** una etiqueta arriba muestra el estado. Al cargar la página se consulta `/api/tags` para saber si Ollama responde y qué modelos tiene.
- **Cargando:** mientras el modelo responde aparece "…" y el botón Enviar se desactiva.
- **Error:** si Ollama no está en ejecución o la petición falla, se muestra un mensaje en el chat explicando qué revisar.
- **Sin modelos:** si Ollama responde pero no tiene modelos descargados, se avisa cómo descargar uno.

## 5. Modificaciones visuales y de usabilidad

- Diseño propio con fondo crema, bordes negros gruesos y sombras sólidas, con la tipografía Space Grotesk.
- Burbujas distintas para el usuario (azul) y para la IA (blanca), con avatares.
- Diseño adaptable a pantallas pequeñas.

Mejoras de usabilidad relacionadas con la IA:

- Historial de mensajes durante la sesión (el modelo recibe la conversación completa).
- Botón "+ Nuevo chat" para limpiar la conversación.
- Indicador de carga mientras responde y respuesta en streaming.
- Selector de modelo y botón para actualizar la lista.
- Campo de "Instrucción del sistema" para definir cómo debe responder el modelo.
- Enter envía el mensaje y Shift+Enter hace un salto de línea.

## 6. Dificultades encontradas y cómo las resolví

- **Ollama no respondía:** el servicio estaba activo pero no contestaba en `localhost:11434`. Tenía una IP fija en la variable `OLLAMA_HOST` y por eso solo escuchaba en esa dirección. La cambié a `0.0.0.0:11434`.
- **No aparecía el modelo qwen2.5:** los modelos se guardan por computadora y no viajan con el proyecto. Hay que hacer `ollama pull` en cada equipo.
- **Usarlo desde otro dispositivo:** `localhost` en otro dispositivo es el propio dispositivo, así que cada equipo necesita tener Ollama activo y con su modelo descargado. El proyecto incluye además un `nginx.conf` con un proxy `/ollama` hacia Ollama, por si se quiere publicar la página en la red con Docker; el script actual llama directo a `localhost:11434`, como pide la actividad.
- **Error 404 en el proxy:** había un contenedor viejo de Docker corriendo con una configuración anterior. Lo solucioné con `docker compose down` y volviendo a levantarlo desde la carpeta del proyecto.
- **Páginas abiertas como archivo:** el navegador bloquea las peticiones a Ollama a menos que se configure `OLLAMA_ORIGINS`.

## 7. Relación con el ODS 8: Trabajo decente y crecimiento económico

Usar un modelo de lenguaje local con Ollama permite integrar inteligencia artificial en una aplicación web sin pagar por servicios en la nube, lo que reduce costos y hace más accesible esta tecnología para proyectos pequeños y emprendimientos. Además, practicar la integración de modelos de lenguaje en aplicaciones web desarrolla una competencia cada vez más demandada en el mercado laboral tecnológico, y eso mejora la empleabilidad y aporta a un crecimiento económico más inclusivo.

## Evidencia

Las capturas de una consulta real respondida por el modelo están en la carpeta `capturas/`.
