"use strict";

const formularioCuenta = document.querySelector("#formulario-cuenta");
const avisoCuenta = document.querySelector("#aviso-cuenta");
const desdeCarrito = new URLSearchParams(window.location.search).get("desde") === "carrito";
const registrando = formularioCuenta.dataset.cuenta === "registro";
const contrasena = formularioCuenta.elements.password;
formularioCuenta.querySelector("button[type='submit']").disabled = false;

if (desdeCarrito) {
  const alternar = document.querySelector("#alternar-cuenta");
  alternar.dataset.ir += "?desde=carrito";
}

const cuentaCreada = new URLSearchParams(window.location.search).get("registro") === "ok";
if (!registrando && !cuentaCreada && sesionActual()) {
  window.location.replace(desdeCarrito ? "carrito.html" : "historial.html");
}

if (registrando) {
  const repeticion = formularioCuenta.elements.password2;
  function validarContrasenas() {
    const coinciden = contrasena.value === repeticion.value;
    repeticion.setCustomValidity(coinciden || !repeticion.value ? "" : "Las contraseñas no coinciden.");
  }
  contrasena.addEventListener("input", validarContrasenas);
  repeticion.addEventListener("input", validarContrasenas);
}

async function derivarClave(texto, sal) {
  const material = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(texto), "PBKDF2", false, ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: new Uint8Array(sal), iterations: 600000 },
    material, 256
  );
  return Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, "0")).join("");
}

formularioCuenta.addEventListener("submit", async evento => {
  evento.preventDefault();
  const campos = new FormData(formularioCuenta);
  const correo = campos.get("correo").trim().toLowerCase();
  const clave = campos.get("password");
  const boton = formularioCuenta.querySelector("button[type='submit']");
  avisoCuenta.textContent = "";
  boton.disabled = true;

  try {
    const tienda = leerTienda();
    const usuario = tienda.users.find(item => item.correo === correo);

    if (registrando) {
      const nombre = campos.get("nombre").trim();
      if (!nombre) {
        avisoCuenta.textContent = "Escribe tu nombre completo.";
        return;
      }
      if (clave !== campos.get("password2")) {
        avisoCuenta.textContent = "Las contraseñas no coinciden.";
        return;
      }
      if (usuario) {
        avisoCuenta.textContent = "Ya existe una cuenta con este correo.";
        return;
      }

      const sal = Array.from(crypto.getRandomValues(new Uint8Array(16)));
      const hash = await derivarClave(clave, sal);
      const actual = leerTienda();
      if (actual.users.some(item => item.correo === correo)) {
        avisoCuenta.textContent = "Ya existe una cuenta con este correo.";
        return;
      }
      actual.users.push({ nombre, correo, sal, hash });
      guardarTienda(actual);
      window.location.assign(`inicio-sesion.html?registro=ok${desdeCarrito ? "&desde=carrito" : ""}`);
    } else if (!usuario || await derivarClave(clave, usuario.sal) !== usuario.hash) {
      avisoCuenta.textContent = "El correo o la contraseña son incorrectos.";
    } else {
      localStorage.removeItem(CLAVE_SESION);
      sessionStorage.removeItem(CLAVE_SESION);
      const almacen = campos.has("recordar") ? localStorage : sessionStorage;
      almacen.setItem(CLAVE_SESION, correo);
      window.location.assign(desdeCarrito ? "carrito.html" : "historial.html");
    }
  } catch {
    avisoCuenta.textContent = "No se pudo completar la operación. Abre la tienda desde un servidor local y verifica el almacenamiento del navegador.";
  } finally {
    boton.disabled = false;
  }
});

if (cuentaCreada && !registrando) {
  avisoCuenta.textContent = "Cuenta creada. Ya puedes iniciar sesión.";
}
