const API_BASE = "http://localhost:3000/api";

function getToken() {
  return localStorage.getItem("mariac_admin_token");
}

// ===== Página de login =====
const loginForm = document.getElementById("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const mensajeDiv = document.getElementById("login-mensaje");
    mensajeDiv.textContent = "";
    mensajeDiv.className = "form-mensaje";

    try {
      const res = await fetch(`${API_BASE}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginForm.email.value,
          password: loginForm.password.value,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "No se pudo iniciar sesión");

      localStorage.setItem("mariac_admin_token", data.token);
      window.location.href = "dashboard.html";
    } catch (error) {
      mensajeDiv.textContent = error.message;
      mensajeDiv.classList.add("error");
    }
  });
}

// ===== Página del panel =====
const cuerpoCitas = document.getElementById("cuerpo-citas");
if (cuerpoCitas) {
  const token = getToken();
  if (!token) {
    window.location.href = "login.html";
  }

  document.getElementById("logout").addEventListener("click", () => {
    localStorage.removeItem("mariac_admin_token");
    window.location.href = "login.html";
  });

  async function authFetch(url, options = {}) {
    const res = await fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    });
    if (res.status === 401) {
      localStorage.removeItem("mariac_admin_token");
      window.location.href = "login.html";
      throw new Error("Sesión expirada");
    }
    return res.json();
  }

  async function cargarCitas() {
    const citas = await authFetch(`${API_BASE}/appointments`);
    cuerpoCitas.innerHTML = "";
    if (!citas.length) {
      cuerpoCitas.innerHTML = "<tr><td colspan='8'>No hay citas registradas todavía.</td></tr>";
      return;
    }
    citas.forEach((cita) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${cita.fecha}</td>
        <td>${cita.hora}</td>
        <td>${cita.nombre}</td>
        <td>${cita.telefono}</td>
        <td>${cita.modalidad}</td>
        <td>${cita.pagado ? "✅ Pagado" : "— Sin pagar"}</td>
        <td><span class="estado ${cita.estado}">${cita.estado}</span></td>
        <td class="acciones"></td>
      `;
      const accionesTd = tr.querySelector(".acciones");
      if (cita.estado !== "confirmada") {
        const btnConfirmar = document.createElement("button");
        btnConfirmar.textContent = "Confirmar";
        btnConfirmar.onclick = () => cambiarEstado(cita._id, "confirmada");
        accionesTd.appendChild(btnConfirmar);
      }
      if (cita.estado !== "cancelada") {
        const btnCancelar = document.createElement("button");
        btnCancelar.textContent = "Cancelar";
        btnCancelar.onclick = () => cambiarEstado(cita._id, "cancelada");
        accionesTd.appendChild(btnCancelar);
      }
      cuerpoCitas.appendChild(tr);
    });
  }

  async function cambiarEstado(id, estado) {
    await authFetch(`${API_BASE}/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado }),
    });
    cargarCitas();
  }

  async function cargarMensajes() {
    const cuerpoMensajes = document.getElementById("cuerpo-mensajes");
    const mensajes = await authFetch(`${API_BASE}/contact`);
    cuerpoMensajes.innerHTML = "";
    if (!mensajes.length) {
      cuerpoMensajes.innerHTML = "<tr><td colspan='5'>No hay mensajes todavía.</td></tr>";
      return;
    }
    mensajes.forEach((m) => {
      const tr = document.createElement("tr");
      const fecha = new Date(m.createdAt).toLocaleDateString();
      tr.innerHTML = `
        <td>${fecha}</td>
        <td>${m.nombre} ${m.apellido}</td>
        <td>${m.telefono}</td>
        <td>${m.email}</td>
        <td>${m.mensaje}</td>
      `;
      cuerpoMensajes.appendChild(tr);
    });
  }

  cargarCitas();
  cargarMensajes();
}
