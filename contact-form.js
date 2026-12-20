// Cambia esta URL cuando despliegues el backend en un servidor real
const API_URL = "https://mariac-backend.onrender.com/api/contact";

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("contact-form");
  const mensajeDiv = document.getElementById("form-mensaje");
  if (!form) return;

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const boton = form.querySelector("button[type='submit']");
    boton.disabled = true;
    boton.textContent = "Enviando...";
    mensajeDiv.textContent = "";
    mensajeDiv.className = "form-mensaje";

    const datos = {
      nombre: form.nombre.value,
      apellido: form.apellido.value,
      telefono: form.telefono.value,
      email: form.email.value,
      mensaje: form.mensaje.value,
      aceptaTerminos: form.aceptaTerminos.checked,
    };

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "No se pudo enviar el mensaje");
      }

      mensajeDiv.textContent = "¡Gracias! Tu mensaje fue enviado, te contactaré pronto.";
      mensajeDiv.classList.add("exito");
      form.reset();
    } catch (error) {
      mensajeDiv.textContent = "No se pudo enviar el mensaje: " + error.message;
      mensajeDiv.classList.add("error");
    } finally {
      boton.disabled = false;
      boton.textContent = "Enviar mensaje";
    }
  });
});
