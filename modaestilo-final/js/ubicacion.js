"use strict";

document.querySelectorAll("[data-mapa]").forEach(boton => {
  boton.addEventListener("click", () => {
    const direccion = encodeURIComponent("Paucarpata, Arequipa, Perú");
    window.open(`https://www.google.com/maps/search/?api=1&query=${direccion}`, "_blank", "noopener,noreferrer");
  });
});
