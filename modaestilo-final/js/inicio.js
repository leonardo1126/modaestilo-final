"use strict";

const carrusel = document.querySelector(".slider");
const diapositivas = Array.from(carrusel.querySelectorAll(".slider__diapositiva"));
const puntos = carrusel.querySelectorAll(".slider__punto");
const botonPausa = carrusel.querySelector(".slider__pausa");
const INTERVALO_BANNERS = 4000;
let diapositivaActual = 0;
let temporizadorBanners;
let pausado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function mostrarDiapositiva(indice) {
  diapositivaActual = (indice + diapositivas.length) % diapositivas.length;
  diapositivas.forEach((diapositiva, posicion) => {
    diapositiva.hidden = posicion !== diapositivaActual;
    if (diapositiva.hidden) puntos[posicion].removeAttribute("aria-current");
    else puntos[posicion].setAttribute("aria-current", "true");
  });
  programarCambio();
}

function programarCambio() {
  window.clearTimeout(temporizadorBanners);
  if (pausado || document.hidden) return;

  temporizadorBanners = window.setTimeout(() => {
    // Conserva el foco mientras se navega por el banner con el teclado.
    if (document.activeElement === diapositivas[diapositivaActual]) {
      programarCambio();
    } else {
      mostrarDiapositiva(diapositivaActual + 1);
    }
  }, INTERVALO_BANNERS);
}

function actualizarPausa() {
  botonPausa.textContent = pausado ? "Reanudar" : "Pausar";
  botonPausa.setAttribute("aria-label", pausado ? "Reanudar rotación de promociones" : "Pausar rotación de promociones");
  programarCambio();
}

carrusel.querySelectorAll("[data-paso]").forEach(flecha => {
  flecha.hidden = false;
  flecha.addEventListener("click", () => mostrarDiapositiva(diapositivaActual + Number(flecha.dataset.paso)));
});
puntos.forEach((punto, indice) => {
  punto.addEventListener("click", () => mostrarDiapositiva(indice));
});
botonPausa.addEventListener("click", () => {
  pausado = !pausado;
  actualizarPausa();
});
document.addEventListener("visibilitychange", programarCambio);
carrusel.querySelector(".slider__controles").hidden = false;
actualizarPausa();
