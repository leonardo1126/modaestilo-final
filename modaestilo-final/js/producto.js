"use strict";

const ficha = document.querySelector("form.ficha");
const idProducto = new URLSearchParams(window.location.search).get("id");
const producto = productos.find(item => item.id === (idProducto ?? "jogger-training-negro-99"));
const detalle = document.querySelector("#detalle-producto");

if (!producto) {
  detalle.hidden = true;
  document.querySelector("#producto-no-encontrado").hidden = false;
} else {
  const esJogger = producto.id === "jogger-training-negro-99";
  if (!esJogger) {
    document.title = `${producto.title} | Moda & Estilo`;
    document.querySelector("#miga-producto").textContent = producto.title;
    ficha.querySelector("h1").textContent = producto.title;
    ficha.querySelector(".ficha__precio").textContent = soles(producto.price);
    ficha.querySelector("#ficha-descripcion").textContent = producto.description;
    document.querySelectorAll("[data-jogger]").forEach(elemento => elemento.hidden = true);
    document.querySelectorAll(".galeria-prod img").forEach(imagen => {
      imagen.src = producto.image;
      imagen.alt = producto.title;
    });
    const tallas = ficha.querySelector("#tallas-ficha .chips");
    tallas.replaceChildren();
    producto.sizes.forEach((talla, indice) => {
      const etiqueta = document.createElement("label");
      etiqueta.className = "chip";
      const opcion = document.createElement("input");
      opcion.type = "radio";
      opcion.name = "talla";
      opcion.value = talla;
      opcion.checked = indice === 0;
      const nombre = document.createElement("span");
      nombre.textContent = talla;
      etiqueta.append(opcion, nombre);
      tallas.append(etiqueta);
    });
  }

  const colores = ficha.querySelector("#colores-ficha");
  colores.addEventListener("change", () => {
    colores.querySelector("legend").textContent = `Color: ${colorElegido()}`;
  });

  function colorElegido() {
    if (!esJogger) return "";
    return ficha.querySelector("input[name='color']:checked").nextElementSibling.title;
  }

  ficha.addEventListener("submit", evento => {
    evento.preventDefault();
    const talla = ficha.querySelector("input[name='talla']:checked").value;
    const cantidad = cantidadValida(ficha.elements.cantidad.value);
    try {
      if (agregarAlCarrito(producto, talla, colorElegido(), cantidad)) {
        window.location.assign("carrito.html");
      }
    } catch {
      window.alert("No se pudo guardar el carrito en este navegador.");
    }
  });
}
