"use strict";

const tablaCarrito = document.querySelector("#articulos-carrito");
const estadoCarrito = document.querySelector("#estado-carrito");
const ordenCarrito = document.querySelector("#orden-carrito");
const botonCompra = document.querySelector("#finalizar-compra");
const botonCupon = document.querySelector("#aplicar-cupon");
const dialogoCompra = document.querySelector("#confirmacion-compra");

function mostrarImportes(carrito, cupon) {
  const { subtotal, envio, descuento, total } = carrito.calcularImportes(cupon);
  document.querySelector("#importe-subtotal").textContent = soles(subtotal / 100);
  document.querySelector("#importe-envio").textContent = subtotal > 0 && envio === 0 ? "Gratis" : soles(envio / 100);
  document.querySelector("#importe-descuento").textContent = soles(descuento / 100);
  document.querySelector("#importe-total").textContent = soles(total / 100);
  botonCupon.textContent = cupon ? "Quitar cupón MODA10" : "Aplicar cupón";
}

function mostrarCarrito() {
  const tienda = leerTienda();
  const carrito = new Carrito(tienda.cart);
  const plantilla = document.querySelector("#fila-carrito");
  tablaCarrito.replaceChildren();
  carrito.ordenar(ordenCarrito.value).forEach(articulo => {
    const fila = plantilla.content.cloneNode(true);
    const imagen = fila.querySelector("img");
    imagen.src = articulo.image;
    imagen.alt = articulo.title;
    const producto = fila.querySelector("[data-nombre]");
    producto.textContent = articulo.title;
    // Los carritos antiguos apuntaban a la misma ficha para todos los productos.
    if (articulo.url?.startsWith("producto.html?id=")) producto.dataset.ir = articulo.url;
    else producto.disabled = true;
    fila.querySelector("small").textContent = articulo.variant;
    fila.querySelector("[data-precio]").textContent = soles(articulo.price);
    fila.querySelector("[data-linea]").textContent = soles(articulo.price * articulo.qty);
    const entrada = fila.querySelector("input");
    entrada.value = articulo.qty;
    entrada.max = MAX_CANTIDAD;
    entrada.dataset.cantidad = articulo.id;
    entrada.setAttribute("aria-label", `Cantidad de ${articulo.title}, ${articulo.variant}`);
    fila.querySelector("[data-quitar]").dataset.quitar = articulo.id;
    tablaCarrito.append(fila);
  });

  const vacio = tienda.cart.length === 0;
  estadoCarrito.hidden = !vacio;
  ordenCarrito.disabled = vacio;
  botonCompra.disabled = vacio;
  botonCupon.disabled = vacio;
  mostrarImportes(carrito, tienda.coupon);
}

ordenCarrito.addEventListener("change", mostrarCarrito);

tablaCarrito.addEventListener("change", evento => {
  const entrada = evento.target.closest("[data-cantidad]");
  if (!entrada) return;
  const tienda = leerTienda();
  const carrito = new Carrito(tienda.cart);
  const articulo = carrito.editarCantidad(entrada.dataset.cantidad, entrada.value);
  if (!articulo) return;
  try {
    guardarTienda(tienda);
    entrada.value = articulo.qty;
    entrada.closest("tr").querySelector("[data-linea]").textContent = soles(articulo.price * articulo.qty);
    mostrarImportes(carrito, tienda.coupon);
  } catch {
    mostrarCarrito();
    window.alert("No se pudo actualizar la cantidad.");
  }
});

tablaCarrito.addEventListener("click", evento => {
  const boton = evento.target.closest("[data-quitar]");
  if (!boton) return;
  const tienda = leerTienda();
  const carrito = new Carrito(tienda.cart);
  carrito.eliminar(boton.dataset.quitar);
  if (tienda.cart.length === 0) tienda.coupon = "";
  try {
    guardarTienda(tienda);
    mostrarCarrito();
  } catch {
    window.alert("No se pudo quitar el producto.");
  }
});

botonCupon.addEventListener("click", () => {
  const tienda = leerTienda();
  const aviso = document.querySelector("#aviso-cupon");
  if (tienda.coupon) {
    tienda.coupon = "";
    aviso.textContent = "Cupón retirado.";
  } else {
    const entrada = window.prompt("Introduce tu código de descuento (MODA10 para el 10 %).");
    if (entrada === null) return;
    switch (entrada.trim().toUpperCase()) {
      case "MODA10":
        tienda.coupon = "MODA10";
        aviso.textContent = "Cupón aplicado.";
        break;
      default:
        aviso.textContent = "El código de descuento no es válido.";
        return;
    }
  }
  try {
    guardarTienda(tienda);
    mostrarImportes(new Carrito(tienda.cart), tienda.coupon);
  } catch {
    aviso.textContent = "No se pudo guardar el cambio del cupón.";
  }
});

let pedidoPendiente = "";
botonCompra.addEventListener("click", () => {
  const tienda = leerTienda();
  const usuario = sesionActual(tienda);
  if (tienda.cart.length === 0) {
    mostrarCarrito();
  } else if (!usuario) {
    if (window.confirm("Para finalizar la compra debes iniciar sesión. ¿Quieres continuar?")) {
      window.location.assign("inicio-sesion.html?desde=carrito");
    }
  } else {
    pedidoPendiente = JSON.stringify([usuario.correo, tienda.cart, tienda.coupon]);
    const { total } = new Carrito(tienda.cart).calcularImportes(tienda.coupon);
    dialogoCompra.querySelector("p").textContent =
      `${usuario.nombre}, el total es ${soles(total / 100)}.`;
    dialogoCompra.showModal();
  }
});

dialogoCompra.querySelector("#confirmar-compra").addEventListener("click", () => {
  const tienda = leerTienda();
  const usuario = sesionActual(tienda);
  if (!usuario || pedidoPendiente !== JSON.stringify([usuario.correo, tienda.cart, tienda.coupon])) {
    dialogoCompra.close();
    mostrarCarrito();
    window.alert("El carrito o la sesión cambió. Revisa el pedido antes de confirmar.");
    return;
  }

  const id = crypto.randomUUID();
  tienda.orders.push({
    id,
    correo: usuario.correo,
    nombre: usuario.nombre,
    fecha: new Date().toISOString(),
    articulos: tienda.cart,
    ...new Carrito(tienda.cart).calcularImportes(tienda.coupon)
  });
  tienda.cart = [];
  tienda.coupon = "";
  try {
    guardarTienda(tienda);
    window.location.assign(`historial.html?pedido=${encodeURIComponent(id)}`);
  } catch {
    window.alert("No se pudo guardar la compra. Puedes intentarlo de nuevo.");
  }
});

window.addEventListener("pageshow", () => {
  if (dialogoCompra.open) dialogoCompra.close();
  mostrarCarrito();
});
window.addEventListener("storage", mostrarCarrito);
mostrarCarrito();
