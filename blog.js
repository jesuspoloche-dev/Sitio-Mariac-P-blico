const API_BASE = "https://mariac-backend.onrender.com";

document.addEventListener("DOMContentLoaded", async() =>{
    const contenedor = document.getElementById("lista-posts");

    try {
        const res = await fetch('${API_BASE}/blog');
        const posts = await res.json();

        if (!posts.length){
            contenedor.innerHTML = "<p>Todavía no hay articulos publicados. Vuelve pronto</p>";
            return;
        }

        contenedor.innerHTML = "";
        posts.forEach((post) => {
            const fecha = new Date(post.createdAt).toLocaleDateString();
            const card = document.createElement("div");
            card.className = "servicio";
            card.style.marginBottom = "1.5rem";
            card.innerHTML = `
                <h3><a href="post.html?slug=${post.slug}" style="color: inherit; text-decoration: none;">${post.titulo}</a></h3>
                <p style="font-size: 0.85rem; color: #777;">${fecha}</p>
                <p>${post.resumen || ""}</p>
                <a href="post.html?slug=${post.slug}" class="boton">Leer más</a>
                `;
            contenedor.appendChild(card);
        });
    } catch (error){
        contenedor.innerHTML = "<p>No se pudieron cargar los artículos. Intenta más tarde.</p>";
    }
});
