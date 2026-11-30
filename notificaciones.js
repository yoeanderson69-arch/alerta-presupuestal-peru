// ALERTA PRESUPUESTAL PERU
// SISTEMA DE NOTIFICACIONES V8.0

window.OneSignalDeferred =
window.OneSignalDeferred || [];

const APP_ID =
"d105f432-ce4f-4638-889e-dfd540b36da6";

const RUTA =
"/alerta-presupuestal-peru/push/";

function crearPanelNotificaciones(){

  if(document.getElementById("panelPush")) return;

  const panel = document.createElement("div");

  panel.id = "panelPush";

  panel.style.cssText = `
    background:#edf5ff;
    border:1px solid #cbddeb;
    border-radius:14px;
    padding:18px;
    margin:15px 0;
    color:#102a43;
  `;

  panel.innerHTML = `
    <h3>🔔 Notificaciones automáticas</h3>

    <p>
      Recibe alertas de nuevas publicaciones
      presupuestales directamente en tu celular.
    </p>

    <p id="estadoPush">
      Comprobando disponibilidad...
    </p>

    <button id="activarPush" disabled
      style="
        background:#17613a;
        color:white;
        padding:15px;
        border:0;
        border-radius:9px;
        width:100%;
        font-size:15px;
        cursor:pointer;
      ">
      🔔 ACTIVAR NOTIFICACIONES
    </button>

    <p style="font-size:12px;color:#64748b">
      Puedes desactivar las notificaciones
      cuando lo desees.
    </p>
  `;

  const alertas =
    document.getElementById("alertas");

  if(alertas){

    alertas.appendChild(panel);

  }else{

    document.body.appendChild(panel);

  }

}

async function iniciarNotificaciones(){

  crearPanelNotificaciones();

  const boton =
    document.getElementById("activarPush");

  const estado =
    document.getElementById("estadoPush");

  const script = document.createElement("script");

  script.src =
    "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";

  script.async = true;

  script.onerror = function(){

    estado.textContent =
      "No se pudo conectar con OneSignal.";

  };

  window.OneSignalDeferred.push(
    async function(OneSignal){

      try{

        await OneSignal.init({

          appId: APP_ID,

          serviceWorkerPath:
            RUTA + "OneSignalSDKWorker.js",

          serviceWorkerParam: {
            scope: RUTA
          },

          notifyButton: {
            enable: false
          }

        });

        function actualizarEstado(){

          const activo =
            OneSignal.User.PushSubscription.optedIn;

          const permiso =
            OneSignal.Notifications.permission;

          if(activo && permiso){

            estado.textContent =
              "✅ Notificaciones activadas.";

            boton.textContent =
              "DESACTIVAR NOTIFICACIONES";

          }else{

            estado.textContent =
              "Notificaciones no activadas.";

            boton.textContent =
              "🔔 ACTIVAR NOTIFICACIONES";

          }

          boton.disabled = false;

        }

        boton.onclick = async function(){

          boton.disabled = true;

          try{

            if(
              OneSignal.User.PushSubscription.optedIn
            ){

              await OneSignal.User
                .PushSubscription.optOut();

            }else{

              await OneSignal.User
                .PushSubscription.optIn();

            }

            actualizarEstado();

            if(
              !OneSignal.Notifications.permission
            ){

              estado.textContent =
                "Permite las notificaciones en la configuración del navegador.";

            }

          }catch(error){

            estado.textContent =
              "No se pudo cambiar la suscripción.";

            console.error(error);

          }finally{

            boton.disabled = false;

          }

        };

        OneSignal.User.PushSubscription
          .addEventListener(
            "change",
            actualizarEstado
          );

        OneSignal.Notifications
          .addEventListener(
            "permissionChange",
            actualizarEstado
          );

        actualizarEstado();

      }catch(error){

        estado.textContent =
          "Error de configuración de notificaciones.";

        console.error(error);

      }

    }
  );

  document.head.appendChild(script);

}

if(document.readyState === "loading"){

  document.addEventListener(
    "DOMContentLoaded",
    iniciarNotificaciones
  );

}else{

  iniciarNotificaciones();

}
