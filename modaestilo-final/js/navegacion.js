"use strict";

document.addEventListener("click", evento => {
  const boton = evento.target.closest("button[data-ir]");
  if (!boton) return;

  const destino = boton.dataset.ir;
  if (boton.dataset.marco && window.parent !== window) {
    window.parent.frames[boton.dataset.marco].location.assign(destino);
  } else {
    window.location.assign(destino);
  }
});

const menu = document.querySelector("#menu");
const abrirMenu = document.querySelector("[data-menu='abrir']");
const cerrarMenu = document.querySelector("[data-menu='cerrar']");
if (menu && abrirMenu && cerrarMenu) {
  const panelMenu = document.querySelector(".menu-movil");
  menu.addEventListener("change", () => {
    abrirMenu.setAttribute("aria-expanded", String(menu.checked));
    panelMenu.inert = !menu.checked;
    if (menu.checked) cerrarMenu.focus();
    else abrirMenu.focus();
  });
  panelMenu.inert = true;

  document.querySelectorAll("label[data-menu]").forEach(control => {
    control.addEventListener("keydown", evento => {
      if (evento.key === "Enter" || evento.key === " ") {
        evento.preventDefault();
        control.click();
      }
    });
  });
  document.addEventListener("keydown", evento => {
    if (evento.key === "Escape" && menu.checked) cerrarMenu.click();
  });
  window.matchMedia("(max-width: 1280px)").addEventListener("change", evento => {
    if (!evento.matches && menu.checked) cerrarMenu.click();
  });
}

document.querySelectorAll("form[data-form-local]").forEach(formulario => {
  formulario.addEventListener("submit", evento => {
    evento.preventDefault();
    window.location.assign("gracias.html");
  });
});
