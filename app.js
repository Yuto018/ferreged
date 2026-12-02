(() => {
  "use strict";

  const WHATSAPP = "51936357235";
  const CLAVE_PEDIDO = "ferreged-pedido";
  const CLAVE_ULTIMO = "ferreged-ultimo";
  const CLAVE_CLIENTE = "ferreged-cliente";

  // Foto representativa de cada gaveta
  const FOTO_GAVETA = {
    fijacion: "p39-0", cerrajeria: "p14-0", muebles: "p04-0", herramientas: "p82-0",
    electricidad: "p58-1", construccion: "p66-0", pintura: "p69-0", amarre: "p77-1",
    seguridad: "p50-1", limpieza: "p70-1", plagas: "p54-5",
  };

  const DISTRITOS = ["Ancón", "Ate", "Barranco", "Breña", "Carabayllo", "Cercado de Lima", "Chaclacayo", "Chorrillos", "Cieneguilla", "Comas", "El Agustino", "Independencia", "Jesús María", "La Molina", "La Victoria", "Lince", "Los Olivos", "Lurigancho-Chosica", "Lurín", "Magdalena del Mar", "Miraflores", "Pachacámac", "Pucusana", "Pueblo Libre", "Puente Piedra", "Punta Hermosa", "Punta Negra", "Rímac", "San Bartolo", "San Borja", "San Isidro", "San Juan de Lurigancho", "San Juan de Miraflores", "San Luis", "San Martín de Porres", "San Miguel", "Santa Anita", "Santa María del Mar", "Santa Rosa", "Santiago de Surco", "Surquillo", "Villa El Salvador", "Villa María del Triunfo", "Callao", "Bellavista", "Carmen de la Legua", "La Perla", "La Punta", "Mi Perú", "Ventanilla"];

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const normal = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const slug = (t) => normal(t).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* modo privado */ } };

  const CATS = window.CATEGORIAS;
  const catPorId = Object.fromEntries(CATS.map((c) => [c.id, c]));
  const PRODUCTOS = window.PRODUCTOS.map(([cat, nombre, foto, detalle]) => ({
    id: slug(nombre), cat, nombre, foto, detalle,
    busqueda: normal(`${nombre} ${detalle} ${catPorId[cat].nombre}`),
  }));
  const prodPorId = Object.fromEntries(PRODUCTOS.map((p) => [p.id, p]));

  const TUERCA = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4 56 18v28L32 60 8 46V18z"/><circle cx="32" cy="32" r="11"/></svg>';
  const foto = (p, clase = "") => p.foto
    ? `<img src="img/${p.foto}.jpg" alt="" loading="lazy" decoding="async" class="${clase}">`
    : "";

  let pedido = leer(CLAVE_PEDIDO, []); // [{id, nombre, cant, nota}]
  let filtroCat = "todo";
  let texto = "";
  const buscar = $("#buscar");

  // ---------- Cajonera ----------
  const cajonera = $("[data-cajonera]");
  const contar = (id) => PRODUCTOS.filter((p) => p.cat === id).length;
  cajonera.innerHTML = CATS.map((c) => `
    <button class="gaveta" type="button" data-cat="${c.id}" aria-pressed="false">
      <img src="img/${FOTO_GAVETA[c.id]}.jpg" alt="" decoding="async">
      <span class="gaveta__etiqueta">${esc(c.nombre)}<span class="gaveta__cantidad">${contar(c.id)} productos</span></span>
    </button>`).join("") + `
    <button class="gaveta gaveta--todo" type="button" data-cat="todo" aria-pressed="false">
      <span class="gaveta__etiqueta">Todo el catálogo<span class="gaveta__cantidad">${PRODUCTOS.length} productos</span></span>
    </button>`;

  // ---------- Filtros ----------
  const filtros = $("[data-filtros]");
  filtros.innerHTML = [{ id: "todo", corto: "Todo" }, ...CATS]
    .map((c) => `<button class="filtro" type="button" data-cat="${c.id}" aria-pressed="${c.id === "todo"}">${esc(c.corto)}</button>`).join("");

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    if (texto) { buscar.value = ""; texto = ""; } // elegir categoría reemplaza la búsqueda
    elegirCategoria(b.dataset.cat);
    if (b.classList.contains("gaveta")) $("#catalogo").scrollIntoView();
  });

  function elegirCategoria(id) {
    filtroCat = id;
    $$(".filtro").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === id)));
    $$(".gaveta").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === id && id !== "todo")));
    const f = $(`.filtro[data-cat="${id}"]`);
    f && f.scrollIntoView({ block: "nearest", inline: "center" });
    pintarProductos();
  }

  // ---------- Buscador ----------
  let tBusca;
  buscar.addEventListener("input", () => {
    clearTimeout(tBusca);
    tBusca = setTimeout(() => {
      texto = buscar.value.trim();
      if (texto && filtroCat !== "todo") elegirCategoria("todo"); else pintarProductos();
    }, 120);
  });
  buscar.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); $("#catalogo").scrollIntoView(); }
  });

  // ---------- Productos ----------
  const lista = $("[data-productos]");
  function pintarProductos() {
    const palabras = normal(texto).split(/\s+/).filter(Boolean);
    const vis = PRODUCTOS.filter((p) =>
      (filtroCat === "todo" || p.cat === filtroCat) && palabras.every((w) => p.busqueda.includes(w)));

    $("[data-titulo-catalogo]").textContent = filtroCat === "todo" ? "Catálogo" : catPorId[filtroCat].nombre;
    $("[data-conteo]").textContent = texto
      ? `${vis.length} ${vis.length === 1 ? "resultado" : "resultados"} para “${texto}”`
      : `${vis.length} productos`;

    lista.innerHTML = vis.map((p) => `
      <li class="producto" data-id="${p.id}">
        <div class="producto__foto${p.foto ? "" : " producto__foto--vacia"}">${p.foto ? foto(p) : TUERCA}</div>
        <p class="producto__cat">${esc(catPorId[p.cat].corto)}</p>
        <h3>${esc(p.nombre)}</h3>
        ${p.detalle ? `<p class="producto__detalle">${esc(p.detalle)}</p>` : ""}
        <div class="producto__accion">
          <div class="cantidad">
            <button type="button" data-menos aria-label="Restar uno">−</button>
            <input type="number" inputmode="numeric" min="1" value="1" aria-label="Cantidad de ${esc(p.nombre)}">
            <button type="button" data-mas aria-label="Sumar uno">+</button>
          </div>
          <button class="agregar" type="button" data-agregar>Agregar</button>
        </div>
      </li>`).join("");

    const vacio = $("[data-vacio]");
    vacio.hidden = vis.length > 0;
    $("[data-vacio-texto]").textContent = texto;
    $("[data-agregar-especial]").hidden = !texto;
  }

  // Botones +/− (catálogo y pedido)
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-mas],[data-menos]");
    if (!b) return;
    const input = b.parentElement.querySelector("input");
    const v = Math.max(1, (parseInt(input.value, 10) || 1) + (b.hasAttribute("data-mas") ? 1 : -1));
    input.value = v;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });

  lista.addEventListener("click", (e) => {
    const b = e.target.closest("[data-agregar]");
    if (!b) return;
    const li = b.closest(".producto");
    const p = prodPorId[li.dataset.id];
    const cant = Math.max(1, parseInt($("input", li).value, 10) || 1);
    agregar(p.id, p.nombre, cant);
    b.textContent = "Agregado";
    b.classList.add("agregado");
    setTimeout(() => { b.textContent = "Agregar"; b.classList.remove("agregado"); }, 1400);
    avisar(`${cant} × ${p.nombre} agregado a tu pedido`);
  });

  $("[data-agregar-especial]").addEventListener("click", () => {
    agregar("especial-" + slug(texto), texto, 1, "Pedido especial");
    avisar(`“${texto}” agregado como pedido especial`);
    abrirPedido();
  });

  // ---------- Pedido ----------
  function agregar(id, nombre, cant, nota = "") {
    const ya = pedido.find((l) => l.id === id);
    if (ya) ya.cant += cant; else pedido.push({ id, nombre, cant, nota });
    cambio(true);
  }

  function cambio(salta = false) {
    guardar(CLAVE_PEDIDO, pedido);
    const c = $("[data-contador]");
    c.textContent = pedido.length;
    if (salta) { c.classList.remove("salta"); void c.offsetWidth; c.classList.add("salta"); }
    pintarPedido();
  }

  const lineas = $("[data-lineas]");
  function pintarPedido() {
    lineas.innerHTML = pedido.map((l, i) => {
      const p = prodPorId[l.id];
      return `
      <li class="linea" data-i="${i}">
        ${p && p.foto ? `<img class="linea__foto" src="img/${p.foto}.jpg" alt="">` : '<span class="linea__foto linea__foto--vacia"></span>'}
        <p class="linea__nombre">${esc(l.nombre)}</p>
        <button class="icono linea__quitar" type="button" data-quitar aria-label="Quitar ${esc(l.nombre)}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
        <div class="linea__campos">
          <div class="cantidad">
            <button type="button" data-menos aria-label="Restar uno">−</button>
            <input type="number" inputmode="numeric" min="1" value="${l.cant}" data-cant aria-label="Cantidad de ${esc(l.nombre)}">
            <button type="button" data-mas aria-label="Sumar uno">+</button>
          </div>
          <input class="linea__nota" data-nota value="${esc(l.nota)}" placeholder="Medida, color o presentación" aria-label="Medida o detalle de ${esc(l.nombre)}">
        </div>
      </li>`;
    }).join("");
    const vacio = pedido.length === 0;
    $("[data-pedido-vacio]").hidden = !vacio;
    $("[data-cliente]").hidden = vacio;
    $("[data-enviar]").hidden = vacio;
    $("[data-vaciar]").hidden = vacio;
    $("[data-repetir]").hidden = !(vacio && leer(CLAVE_ULTIMO, []).length);
  }

  lineas.addEventListener("change", (e) => {
    const li = e.target.closest(".linea");
    if (!li) return;
    const l = pedido[li.dataset.i];
    if (e.target.matches("[data-cant]")) l.cant = Math.max(1, parseInt(e.target.value, 10) || 1);
    guardar(CLAVE_PEDIDO, pedido);
  });
  lineas.addEventListener("input", (e) => {
    if (!e.target.matches("[data-nota]")) return;
    pedido[e.target.closest(".linea").dataset.i].nota = e.target.value;
    guardar(CLAVE_PEDIDO, pedido);
  });
  lineas.addEventListener("click", (e) => {
    if (!e.target.closest("[data-quitar]")) return;
    pedido.splice(e.target.closest(".linea").dataset.i, 1);
    cambio();
    (lineas.querySelector("[data-quitar]") || $("[data-cerrar-pedido]")).focus();
  });

  $("[data-vaciar]").addEventListener("click", () => {
    if (!confirm("¿Vaciar todo el pedido?")) return;
    pedido = [];
    cambio();
  });
  $("[data-repetir]").addEventListener("click", () => {
    pedido = leer(CLAVE_ULTIMO, []).map((l) => ({ ...l }));
    cambio(true);
    avisar("Cargamos tu último pedido. Revisa las cantidades antes de enviar.");
  });

  // Datos del cliente (se recuerdan para el próximo pedido)
  const form = $("[data-cliente]");
  const cliente = leer(CLAVE_CLIENTE, {});
  for (const [k, v] of Object.entries(cliente)) if (form.elements[k]) form.elements[k].value = v;
  form.addEventListener("input", (e) => {
    e.target.removeAttribute("aria-invalid");
    const datos = Object.fromEntries(new FormData(form));
    delete datos.comentario;
    guardar(CLAVE_CLIENTE, datos);
  });
  $("#distritos").innerHTML = DISTRITOS.map((d) => `<option value="${d}">`).join("");

  $("[data-enviar]").addEventListener("click", () => {
    const err = $("[data-error]");
    const faltan = ["ferreteria", "distrito"].filter((k) => !form.elements[k].value.trim());
    faltan.forEach((k) => form.elements[k].setAttribute("aria-invalid", "true"));
    const ruc = form.elements.ruc.value.trim();
    if (faltan.length) {
      err.textContent = "Escribe el nombre de tu ferretería y el distrito de entrega para enviar el pedido.";
      err.hidden = false;
      form.elements[faltan[0]].focus();
      return;
    }
    if (ruc && !/^\d{11}$/.test(ruc)) {
      form.elements.ruc.setAttribute("aria-invalid", "true");
      err.textContent = "El RUC tiene 11 dígitos. Corrígelo o déjalo en blanco.";
      err.hidden = false;
      form.elements.ruc.focus();
      return;
    }
    err.hidden = true;

    const d = Object.fromEntries(new FormData(form));
    const items = pedido.map((l, i) => `${i + 1}. ${l.cant} x ${l.nombre}${l.nota.trim() ? ` (${l.nota.trim()})` : ""}`);
    const msg = [
      "Hola FERREGED, quiero cotizar este pedido:",
      "",
      ...items,
      "",
      `Ferretería: ${d.ferreteria.trim()}`,
      `Distrito: ${d.distrito.trim()}`,
      ruc ? `RUC: ${ruc}` : null,
      d.comentario.trim() ? `Comentario: ${d.comentario.trim()}` : null,
    ].filter((x) => x !== null).join("\n");

    guardar(CLAVE_ULTIMO, pedido);
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    avisar("Abrimos WhatsApp con tu pedido. Solo presiona enviar.");
  });

  // Enlaces directos a WhatsApp
  $$("[data-wa-directo]").forEach((a) => {
    a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hola FERREGED, tengo una ferretería y quiero hacer una consulta.")}`;
  });

  // Abrir / cerrar el panel
  const panel = $("#pedido");
  const velo = $("[data-velo]");
  let anterior = null;
  function abrirPedido() {
    anterior = document.activeElement;
    panel.hidden = false;
    velo.hidden = false;
    document.body.style.overflow = "hidden";
    $("[data-cerrar-pedido]").focus();
  }
  function cerrarPedido() {
    panel.hidden = true;
    velo.hidden = true;
    document.body.style.overflow = "";
    anterior && anterior.focus();
  }
  $$("[data-abrir-pedido]").forEach((b) => b.addEventListener("click", abrirPedido));
  $("[data-cerrar-pedido]").addEventListener("click", cerrarPedido);
  velo.addEventListener("click", cerrarPedido);
  document.addEventListener("keydown", (e) => {
    if (panel.hidden) return;
    if (e.key === "Escape") cerrarPedido();
    if (e.key === "Tab") { // mantener el foco dentro del panel
      const f = $$("button:not([hidden]), input, textarea, a[href]", panel).filter((x) => x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  });

  // Aviso breve
  const aviso = $("[data-aviso]");
  let tAviso;
  function avisar(t) {
    aviso.textContent = t;
    aviso.classList.add("visible");
    clearTimeout(tAviso);
    tAviso = setTimeout(() => aviso.classList.remove("visible"), 2600);
  }

  pintarProductos();
  cambio();
})();
