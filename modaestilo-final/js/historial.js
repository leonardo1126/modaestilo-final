"use strict";

const formatoFecha = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Lima"
});

function mostrarHistorial() {
  const tienda = leerTienda();
  const usuario = sesionActual(tienda);
  if (!usuario) {
    window.location.replace("inicio-sesion.html");
    return;
  }

  document.querySelector("#titular-historial").textContent = usuario.nombre;
  const ordenes = tienda.orders.filter(pedido => pedido.correo === usuario.correo).reverse();
  const contenedor = document.querySelector("#pedidos");
  const pedidoConfirmado = new URLSearchParams(window.location.search).get("pedido");
  const confirmacion = document.querySelector("#pedido-confirmado");
  confirmacion.hidden = !ordenes.some(pedido => pedido.id === pedidoConfirmado);
  document.querySelector("#sin-pedidos").hidden = ordenes.length > 0;
  contenedor.replaceChildren();

  const plantilla = document.querySelector("#ficha-pedido");
  ordenes.forEach(pedido => {
    const ficha = plantilla.content.cloneNode(true);
    const fecha = ficha.querySelector("time");
    fecha.dateTime = pedido.fecha;
    fecha.textContent = formatoFecha.format(new Date(pedido.fecha));
    ficha.querySelector("[data-usuario]").textContent = pedido.nombre;
    ficha.querySelector("[data-total]").textContent = soles(pedido.total / 100);
    ficha.querySelector("[data-envio]").textContent = pedido.envio ? soles(pedido.envio / 100) : "Gratis";
    ficha.querySelector("[data-descuento]").textContent = soles(pedido.descuento / 100);
    const lista = ficha.querySelector("ul");
    pedido.articulos.forEach(articulo => {
      const fila = document.createElement("li");
      fila.textContent = `${articulo.qty} × ${articulo.title} (${articulo.variant}) · ${soles(articulo.price * articulo.qty)}`;
      lista.append(fila);
    });
    contenedor.append(ficha);
  });
}

document.querySelector("#cerrar-sesion").addEventListener("click", () => {
  sessionStorage.removeItem(CLAVE_SESION);
  localStorage.removeItem(CLAVE_SESION);
  window.location.replace("inicio-sesion.html");
});

mostrarHistorial();
window.addEventListener("pageshow", mostrarHistorial);
window.addEventListener("storage", mostrarHistorial);
