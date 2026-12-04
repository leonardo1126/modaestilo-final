"use strict";

const productosPorId = new Map(productos.map(producto => [producto.id, producto]));
const avisoCarrito = document.querySelector("#aviso-carrito");

document.querySelectorAll(".card[data-producto]").forEach(tarjeta => {
  const producto = productosPorId.get(tarjeta.dataset.producto);
  const corazon = tarjeta.querySelector(".card__corazon");

  function mostrarFavorito() {
    const marcado = leerTienda().favorites.includes(producto.id);
    corazon.classList.toggle("is-fav", marcado);
    corazon.setAttribute("aria-pressed", String(marcado));
    corazon.setAttribute("aria-label", `${marcado ? "Quitar de" : "Agregar a"} favoritos: ${producto.title}`);
  }

  if (corazon) {
    mostrarFavorito();
    document.addEventListener("favoritos-actualizados", mostrarFavorito);
    window.addEventListener("storage", mostrarFavorito);
    window.addEventListener("pageshow", mostrarFavorito);
    corazon.addEventListener("click", () => {
      const tienda = leerTienda();
      const indice = tienda.favorites.indexOf(producto.id);
      if (indice === -1) tienda.favorites.push(producto.id);
      else tienda.favorites.splice(indice, 1);
      guardarTienda(tienda);
      document.dispatchEvent(new Event("favoritos-actualizados"));
    });
  }

  tarjeta.querySelectorAll(".tallas button").forEach(boton => {
    boton.addEventListener("click", () => {
      try {
        const talla = boton.textContent.trim();
        if (agregarAlCarrito(producto, talla, producto.color || "", 1)) {
          avisoCarrito.textContent = `${producto.title}, talla ${talla}, añadido al carrito.`;
        }
      } catch {
        window.alert("No se pudo guardar el carrito en este navegador.");
      }
    });
  });
});

const catalogo = document.querySelector(".catalogo");
if (catalogo) {
  const aviso = catalogo.querySelector(".catalogo-aviso");
  const tarjetas = Array.from(catalogo.querySelectorAll(".card"));
  const consulta = new URLSearchParams(window.location.search).get("q")?.trim() || "";
  const normalizar = texto => texto.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
  const buscador = document.querySelector(".buscador input[name='q']");
  if (buscador && consulta) buscador.value = consulta;

  const resultados = document.querySelector("#resultados-busqueda");

  // La búsqueda de la cabecera consulta todos los catálogos cuando se abre ropa.html?q=...
  if (consulta && resultados) {
    const encontrados = productos.filter(producto =>
      normalizar(`${producto.title} ${producto.description}`).includes(normalizar(consulta))
    );
    document.querySelector("#catalogo-ropa").hidden = true;
    resultados.hidden = false;
    resultados.querySelector("h1").textContent = `Resultados para «${consulta}»`;
    const lista = resultados.querySelector("ul");
    const plantilla = resultados.querySelector("#resultado-producto");
    if (encontrados.length === 0) resultados.querySelector("p").textContent = "No encontramos productos.";
    encontrados.forEach(producto => {
      const fila = plantilla.content.cloneNode(true);
      const boton = fila.querySelector("button");
      boton.dataset.ir = `producto.html?id=${encodeURIComponent(producto.id)}`;
      boton.querySelector("img").src = producto.image;
      boton.querySelector("strong").textContent = producto.title;
      boton.querySelector(".resultado-producto__datos > span").textContent = soles(producto.price);
      lista.append(fila);
    });
  } else if (aviso) {
    function contarVisibles() {
      let visibles = 0;
      tarjetas.forEach(tarjeta => {
        if (window.getComputedStyle(tarjeta).display !== "none") visibles++;
      });
      aviso.textContent = `${visibles} ${visibles === 1 ? "producto disponible" : "productos disponibles"}`;
    }
    catalogo.addEventListener("change", contarVisibles);
    contarVisibles();
  }
}
