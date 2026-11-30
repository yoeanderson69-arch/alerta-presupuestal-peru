const CACHE = "alerta-presupuestal-v7";

const ARCHIVOS = [
  "./",
  "./index.html",
  "./asignaciones.html",
  "./manifest.json",
  "./icono.svg"
];

self.addEventListener("install", event => {

  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ARCHIVOS))
      .then(() => self.skipWaiting())
  );

});

self.addEventListener("activate", event => {

  event.waitUntil(
    caches.keys().then(claves => {

      return Promise.all(
        claves
          .filter(clave =>
            clave.startsWith("alerta-presupuestal-")
            && clave !== CACHE
          )
          .map(clave => caches.delete(clave))
      );

    }).then(() => self.clients.claim())
  );

});

self.addEventListener("fetch", event => {

  const solicitud = event.request;

  if (solicitud.method !== "GET") return;

  const url = new URL(solicitud.url);

  if (url.origin !== self.location.origin) return;

  if (!url.href.startsWith(self.registration.scope)) {
    return;
  }

  if (
    url.pathname.endsWith("normas.json") ||
    url.pathname.endsWith("asignaciones.json")
  ) {
    return;
  }

  event.respondWith(

    fetch(solicitud).then(respuesta => {

      if (respuesta.ok) {

        const copia = respuesta.clone();

        caches.open(CACHE).then(cache => {
          cache.put(solicitud, copia);
        }).catch(() => {});

      }

      return respuesta;

    }).catch(async () => {

      const guardada = await caches.match(
        solicitud,
        { ignoreSearch: true }
      );

      if (guardada) return guardada;

      return new Response(
        "Sin conexión a Internet. Vuelve a intentarlo.",
        {
          status: 503,
          headers: {
            "Content-Type": "text/plain; charset=utf-8"
          }
        }
      );

    })

  );

});
