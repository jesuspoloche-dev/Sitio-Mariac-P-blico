const API_BASE = "https://mariac-backend.onrender.com/api/appointments";

async function iniciarPago(citaId, mensajeDiv) {
  try {
    const res = await fetch(`${API_BASE.replace("/appointments", "/payments")}/wompi-signature/${citaId}`);
    const datosPago = await res.json();

    if (!res.ok) {
      // Los pagos en línea todavía no están configurados: la cita queda registrada igual, pendiente de pago manual.
      mensajeDiv.textContent = "Tu cita quedó registrada. Te contactaremos para coordinar el pago.";
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.wompi.co/widget.js";
    script.setAttribute("data-render", "button");
    script.setAttribute("data-public-key", datosPago.publicKey);
    script.setAttribute("data-currency", datosPago.moneda);
    script.setAttribute("data-amount-in-cents", datosPago.montoEnCentavos);
    script.setAttribute("data-reference", datosPago.referencia);
    script.setAttribute("data-signature:integrity", datosPago.firma);

    const contenedor = document.createElement("div");
    contenedor.id = "wompi-widget-container";
    contenedor.style.marginTop = "1rem";
    contenedor.appendChild(script);
    mensajeDiv.after(contenedor);

    mensajeDiv.textContent = "Tu cita quedó registrada. Completa el pago para confirmarla:";
  } catch (error) {
    mensajeDiv.textContent = "Tu cita quedó registrada. Te contactaremos para coordinar el pago.";
  }
}

document.addEventListener("DOMContentLoaded", function () {
  const fechaInput = document.getElementById("fecha");
  const horariosDiv = document.getElementById("horarios");
  const form = document.getElementById("appointment-form");
  const horaOculta = document.getElementById("hora-elegida");
  const mensajeDiv = document.getElementById("appointment-mensaje");

  // No permitir elegir una fecha pasada
  const hoy = new Date().toISOString().slice(0, 10);
  fechaInput.min = hoy;

  async function cargarHorarios() {
    horariosDiv.innerHTML = "Buscando horarios...";
    form.style.display = "none";
    horaOculta.value = "";

    if (!fechaInput.value) return;

    try {
      const res = await fetch(`${API_BASE}/available?fecha=${fechaInput.value}`);
      const data = await res.json();

      if (!data.disponibles || data.disponibles.length === 0) {
        horariosDiv.innerHTML = "No hay horarios disponibles ese día. Prueba con otra fecha.";
        return;
      }

      horariosDiv.innerHTML = "";
      data.disponibles.forEach((hora) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = hora;
        btn.className = "boton hora-btn";
        btn.style.margin = "0.3rem";
        btn.addEventListener("click", () => {
          document.querySelectorAll(".hora-btn").forEach((b) => (b.style.opacity = "1"));
          btn.style.opacity = "0.6";
          horaOculta.value = hora;
          form.style.display = "flex";
        });
        horariosDiv.appendChild(btn);
      });
    } catch (error) {
      horariosDiv.innerHTML = "No se pudo conectar con el servidor. Intenta más tarde.";
    }
  }

  fechaInput.addEventListener("change", cargarHorarios);

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    const boton = form.querySelector("button[type='submit']");
    boton.disabled = true;
    boton.textContent = "Agendando...";
    mensajeDiv.textContent = "";
    mensajeDiv.className = "form-mensaje";

    const datos = {
      nombre: form.nombre.value,
      telefono: form.telefono.value,
      email: form.email.value,
      fecha: fechaInput.value,
      hora: horaOculta.value,
      modalidad: form.modalidad.value,
      notas: form.notas.value,
      aceptaTerminos: form.aceptaTerminos.checked,
    };

    try {
      const res = await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "No se pudo agendar la cita");

      mensajeDiv.textContent = "¡Listo! Tu cita quedó registrada. Preparando el pago...";
      mensajeDiv.classList.add("exito");
      form.style.display = "none";

      await iniciarPago(data.cita._id, mensajeDiv);
    } catch (error) {
      mensajeDiv.textContent = error.message;
      mensajeDiv.classList.add("error");
    } finally {
      boton.disabled = false;
      boton.textContent = "Confirmar cita";
    }
  });
});
