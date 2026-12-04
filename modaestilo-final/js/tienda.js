"use strict";

// Los pedidos y el carrito se guardan juntos para confirmar ambos en una sola escritura.
const CLAVE_TIENDA = "moda_estilo_state_v2";
const CLAVE_SESION = "moda_estilo_sesion";
const MAX_CANTIDAD = 20;

function leerJSON(almacen, clave, valorInicial) {
  try {
    return JSON.parse(almacen.getItem(clave)) ?? valorInicial;
  } catch {
    return valorInicial;
  }
}

function leerTienda() {
  const actual = leerJSON(localStorage, CLAVE_TIENDA, null);
  if (actual) return actual;

  const anterior = leerJSON(localStorage, "moda_estilo_state_v1", {});
  // La versión anterior creaba estos dos artículos de muestra automáticamente.
  const ejemplos = ["jogger-training-negro", "polo-basico-algodon"];
  return {
    favorites: Array.isArray(anterior.favorites) ? anterior.favorites : [],
    cart: Array.isArray(anterior.cart) ? anterior.cart.filter(item => !ejemplos.includes(item.id)) : [],
    users: [],
    orders: [],
    coupon: ""
  };
}

function guardarTienda(tienda) {
  localStorage.setItem(CLAVE_TIENDA, JSON.stringify(tienda));
  actualizarInsignia();
}

function sesionActual(tienda = leerTienda()) {
  const correo = sessionStorage.getItem(CLAVE_SESION) || localStorage.getItem(CLAVE_SESION);
  return tienda.users.find(usuario => usuario.correo === correo);
}

function cantidadValida(valor) {
  return Math.min(MAX_CANTIDAD, Math.max(1, Math.trunc(Number(valor)) || 1));
}

class Carrito {
  // Cada fila contiene [subtotal mínimo, coste de envío] en céntimos.
  static tarifasEnvio = [[19900, 0], [1, 1500], [0, 0]];

  constructor(articulos) {
    this.articulos = articulos;
  }

  buscar(id) {
    return this.articulos.find(articulo => articulo.id === id);
  }

  insertar(producto, talla, color, cantidad) {
    const id = JSON.stringify([producto.id, talla, color]);
    const articulo = this.buscar(id);
    if ((articulo?.qty || 0) + cantidad > MAX_CANTIDAD) return false;

    if (articulo) {
      articulo.qty += cantidad;
      return true;
    }

    this.articulos.push({
      id,
      title: producto.title,
      price: producto.price,
      image: producto.image,
      url: `producto.html?id=${encodeURIComponent(producto.id)}`,
      variant: color ? `${color} · Talla ${talla}` : `Talla ${talla}`,
      qty: cantidad
    });
    return true;
  }

  editarCantidad(id, cantidad) {
    const articulo = this.buscar(id);
    if (articulo) articulo.qty = cantidadValida(cantidad);
    return articulo;
  }

  eliminar(id) {
    const indice = this.articulos.findIndex(articulo => articulo.id === id);
    if (indice !== -1) this.articulos.splice(indice, 1);
  }

  ordenar(criterio) {
    const articulos = [...this.articulos];
    switch (criterio) {
      case "nombre":
        return articulos.sort((a, b) => a.title.localeCompare(b.title, "es"));
      case "precio-asc":
        return articulos.sort((a, b) => a.price - b.price);
      case "precio-desc":
        return articulos.sort((a, b) => b.price - a.price);
      default:
        return articulos;
    }
  }

  calcularImportes(cupon) {
    const subtotal = this.articulos.reduce((suma, articulo) =>
      suma + Math.round(articulo.price * 100) * articulo.qty, 0);
    const [, envio] = Carrito.tarifasEnvio.find(([minimo]) => subtotal >= minimo);
    const descuento = cupon === "MODA10" ? Math.round(subtotal * 0.10) : 0;
    return { subtotal, envio, descuento, total: subtotal + envio - descuento };
  }
}

function agregarAlCarrito(producto, talla, color, cantidad) {
  const tienda = leerTienda();
  const carrito = new Carrito(tienda.cart);
  if (!carrito.insertar(producto, talla, color, cantidad)) {
    window.alert(`Puedes comprar hasta ${MAX_CANTIDAD} unidades por variante.`);
    return false;
  }

  guardarTienda(tienda);
  return true;
}

function soles(importe) {
  return `S/ ${importe.toFixed(2)}`;
}

function actualizarInsignia() {
  const { cart } = leerTienda();
  let unidades = 0;
  cart.forEach(item => unidades += item.qty);
  document.querySelectorAll(".header__iconos [data-ir='carrito.html']").forEach(boton => {
    boton.querySelector(".insignia").textContent = String(unidades);
    boton.setAttribute("aria-label", `Carrito: ${unidades} unidades`);
  });
}

actualizarInsignia();
window.addEventListener("pageshow", actualizarInsignia);
window.addEventListener("storage", actualizarInsignia);
