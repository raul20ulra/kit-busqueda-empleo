/* Tablero de búsqueda de empleo: HTML + JS sin dependencias.
   Datos: datos/vacantes.js (tuyo, fuera de git) o datos/ejemplo.js (ficticio). Se abre con doble clic, sin servidor.
   Los cambios hechos aquí se guardan en este navegador (localStorage); «Exportar JSON» los vuelca a un archivo. */
(() => {
  'use strict';

  const ESTADOS = [
    ['nueva', 'Nueva'], ['preparada', 'Preparada'], ['enviada', 'Enviada'], ['recordatorio', 'Recordatorio'],
    ['respuesta', 'Respuesta'], ['entrevista', 'Entrevista'], ['descartada', 'Descartada']
  ];
  const TIPOS = { dev: 'Desarrollo', startup: 'Startup', sistemas: 'Sistemas', seguridad: 'Seguridad' };
  const RUTINA = [
    'Escanear ofertas de las últimas 24 h (LinkedIn, InfoJobs, Indeed, Tecnoempleo) y noticias de rondas semilla',
    'Pasar las 3–5 mejores a «Preparada» con contacto público y borrador',
    'Reescribir cada borrador con mis palabras (máximo 5 líneas)',
    'Enviar y marcar «La he enviado hoy»',
    'Mandar el recordatorio a las que lo piden hoy'
  ];
  const CLAVE = 'tablero-empleo:cambios';
  const CLAVE_RUTINA = 'tablero-empleo:rutina:' + hoyISO();

  let base = [];
  let cambios = leer(CLAVE, {});
  const filtro = { tipos: new Set(), frescas: false, pendientes: false, texto: '' };
  let abierta = null;

  const $ = (s) => document.querySelector(s);

  function leer(k, def) { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } }
  function guardar() { localStorage.setItem(CLAVE, JSON.stringify(cambios)); }
  function hoyISO() { return new Date().toISOString().slice(0, 10); }
  function dias(desde) { if (!desde) return null; return Math.floor((Date.parse(hoyISO()) - Date.parse(desde)) / 864e5); }
  function esc(t) { return String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  function vacantes() {
    return base.map((v) => {
      const c = cambios[v.id] || {};
      return { ...v, ...c, borrador: { ...v.borrador, ...(c.borrador || {}) } };
    });
  }
  function cambiar(id, parche) {
    const c = cambios[id] || {};
    cambios[id] = { ...c, ...parche, borrador: { ...(c.borrador || {}), ...(parche.borrador || {}) } };
    guardar();
    pintar();
  }

  // Un recordatorio toca al día siguiente de enviar; a los 7 días sin respuesta se propone cerrar.
  function alertas(v) {
    const out = [];
    const d = dias(v.enviada);
    if (v.estado === 'enviada' && d >= 1) out.push(d >= 7 ? 'Sin respuesta: ¿cerrar?' : 'Toca recordatorio');
    if (v.estado === 'recordatorio' && d >= 7) out.push('Sin respuesta: ¿cerrar?');
    return out;
  }
  const tienePendiente = (v) => /PENDIENTE/.test(v.contacto + v.borrador.cuerpo + v.puesto) || alertas(v).length > 0;

  function pasaFiltro(v) {
    if (filtro.tipos.size && !filtro.tipos.has(v.tipo)) return false;
    if (filtro.frescas && !(dias(v.publicada) <= 2)) return false;
    if (filtro.pendientes && !tienePendiente(v)) return false;
    if (filtro.texto && !(v.empresa + ' ' + v.puesto).toLowerCase().includes(filtro.texto)) return false;
    return true;
  }

  function pintarMetricas(lista) {
    const semana = lista.filter((v) => v.enviada && dias(v.enviada) < 7);
    const enviadas = lista.filter((v) => v.enviada);
    const respondidas = enviadas.filter((v) => ['respuesta', 'entrevista'].includes(v.estado));
    const tasa = enviadas.length ? Math.round((respondidas.length / enviadas.length) * 100) + ' %' : '—';
    const avisos = lista.filter((v) => alertas(v).length).length;
    const m = [
      [lista.filter((v) => ['nueva', 'preparada'].includes(v.estado)).length, 'por enviar'],
      [semana.length, 'enviadas esta semana'],
      [tasa, 'tasa de respuesta'],
      [lista.filter((v) => v.estado === 'entrevista').length, 'entrevistas'],
      [avisos, 'recordatorios hoy', avisos > 0]
    ];
    $('#metricas').innerHTML = m.map(([n, t, a]) => `<div class="metrica${a ? ' alerta' : ''}"><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join('');
  }

  function tarjeta(v) {
    const d = dias(v.publicada);
    const etiquetas = [`<span class="etiqueta">${esc(TIPOS[v.tipo] || v.tipo)}</span>`];
    if (d !== null && d <= 1 && v.tipo !== 'startup') etiquetas.push('<span class="etiqueta fresca">&lt; 48 h</span>');
    if (v.ubicacion) etiquetas.push(`<span class="etiqueta">${esc(v.ubicacion)}</span>`);
    if (/PENDIENTE/.test(v.contacto + v.borrador.cuerpo)) etiquetas.push('<span class="etiqueta pendiente">Falta dato</span>');
    alertas(v).forEach((a) => etiquetas.push(`<span class="etiqueta alerta">${esc(a)}</span>`));
    const encaje = '●'.repeat(v.encaje || 0) + '○'.repeat(3 - (v.encaje || 0));
    return `<button type="button" class="tarjeta" draggable="true" data-id="${esc(v.id)}" data-tipo="${esc(v.tipo)}">
      <div class="empresa">${esc(v.empresa)} <span class="encaje" title="Encaje ${v.encaje || 0} de 3" aria-label="Encaje ${v.encaje || 0} de 3">${encaje}</span></div>
      <div class="puesto">${esc(v.puesto)}</div>
      <div class="meta">${etiquetas.join('')}</div>
      <div class="proximo">${esc(v.proximo || '')}</div>
    </button>`;
  }

  function pintar() {
    const lista = vacantes();
    pintarMetricas(lista);
    const visibles = lista.filter(pasaFiltro);
    $('#tablero').innerHTML = ESTADOS.map(([id, nombre]) => {
      const col = visibles.filter((v) => (v.estado || 'nueva') === id)
        .sort((a, b) => (b.encaje || 0) - (a.encaje || 0) || String(b.publicada).localeCompare(String(a.publicada)));
      return `<section class="columna" data-estado="${id}" aria-label="${nombre}"><h2><span>${nombre}</span><span>${col.length}</span></h2>${col.map(tarjeta).join('')}</section>`;
    }).join('');
  }

  function pintarFiltros() {
    $('#chips-tipo').innerHTML = Object.entries(TIPOS).map(([k, t]) =>
      `<button type="button" class="chip" data-tipo="${k}" aria-pressed="${filtro.tipos.has(k)}">${t}</button>`).join('');
  }

  function pintarRutina() {
    const hecho = leer(CLAVE_RUTINA, []);
    $('#rutina-lista').innerHTML = RUTINA.map((t, i) =>
      `<li><label><input type="checkbox" data-paso="${i}" ${hecho.includes(i) ? 'checked' : ''}> ${esc(t)}</label></li>`).join('');
    $('#rutina-progreso').textContent = `(${hecho.length}/${RUTINA.length})`;
  }

  function lineas(t) { return t.split('\n').filter((l) => l.trim()).length; }
  function contarLineas() {
    const n = lineas($('#ficha-cuerpo').value);
    const el = $('#ficha-lineas');
    el.textContent = `${n} líneas`;
    el.classList.toggle('mal', n > 7);
  }
  function actualizarMailto(v) {
    const correo = (v.contacto.match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [])[0];
    const a = $('#mailto');
    if (correo) {
      a.href = `mailto:${correo}?subject=${encodeURIComponent($('#ficha-asunto').value)}&body=${encodeURIComponent($('#ficha-cuerpo').value)}`;
      a.removeAttribute('aria-disabled');
      a.title = 'Abre tu programa de correo con el borrador; lo envías tú';
    } else {
      a.removeAttribute('href');
      a.setAttribute('aria-disabled', 'true');
      a.title = 'Primero apunta un correo público en el contacto';
    }
  }

  function abrir(id) {
    const v = vacantes().find((x) => x.id === id);
    if (!v) return;
    abierta = id;
    $('#ficha-titulo').textContent = v.puesto;
    $('#ficha-empresa').textContent = v.empresa;
    const filas = [['Tipo', TIPOS[v.tipo]], ['Fuente', v.fuente], ['Publicada', v.publicada + (dias(v.publicada) !== null ? ` (hace ${dias(v.publicada)} d)` : '')],
      ['Solicitudes', v.solicitantes], ['Lugar', [v.ubicacion, v.modalidad].filter(Boolean).join(' · ')], ['Contacto', v.contacto], ['Vía', v.via], ['Próximo paso', v.proximo]];
    $('#ficha-datos').innerHTML = filas.filter(([, x]) => x).map(([k, x]) => `<dt>${k}</dt><dd>${esc(x)}</dd>`).join('')
      + (v.notas ? `<dt>Por qué</dt><dd>${esc(v.notas)}</dd>` : '');
    $('#ficha-estado').innerHTML = ESTADOS.map(([k, t]) => `<option value="${k}" ${k === (v.estado || 'nueva') ? 'selected' : ''}>${t}</option>`).join('');
    $('#ficha-enviada').value = v.enviada || '';
    $('#ficha-asunto').value = v.borrador.asunto || '';
    $('#ficha-cuerpo').value = v.borrador.cuerpo || '';
    $('#ficha-notas').value = v.notasPropias || '';
    const oferta = $('#abrir-oferta');
    if (v.url) { oferta.href = v.url; oferta.removeAttribute('aria-disabled'); } else { oferta.removeAttribute('href'); oferta.setAttribute('aria-disabled', 'true'); }
    contarLineas();
    actualizarMailto(v);
    $('#ficha').showModal();
  }

  function guardarFicha() {
    if (!abierta) return;
    cambiar(abierta, {
      estado: $('#ficha-estado').value,
      enviada: $('#ficha-enviada').value || null,
      notasPropias: $('#ficha-notas').value,
      borrador: { asunto: $('#ficha-asunto').value, cuerpo: $('#ficha-cuerpo').value }
    });
  }

  function exportar() {
    const datos = { actualizado: hoyISO(), vacantes: vacantes() };
    const url = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 1)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `vacantes-${hoyISO()}.json` });
    a.click();
    URL.revokeObjectURL(url);
  }

  function cargarDatos(datos, origen) {
    base = Array.isArray(datos) ? datos : datos.vacantes || [];
    $('#fuente').textContent = `${base.length} vacantes · ${origen}${datos.actualizado ? ' · actualizado ' + datos.actualizado : ''}`;
    pintar();
  }

  function iniciar() {
    pintarFiltros();
    pintarRutina();
    if (window.VACANTES) { cargarDatos(window.VACANTES, 'datos/vacantes.js'); return; }
    if (window.VACANTES_EJEMPLO) { $('#aviso-demo').hidden = false; cargarDatos(window.VACANTES_EJEMPLO, 'datos/ejemplo.js'); return; }
    $('#fuente').textContent = 'Sin datos: crea datos/vacantes.js o usa «Importar JSON».';
    pintar();
  }

  // Eventos
  $('#tablero').addEventListener('click', (e) => { const t = e.target.closest('.tarjeta'); if (t) abrir(t.dataset.id); });
  $('#tablero').addEventListener('dragstart', (e) => { const t = e.target.closest('.tarjeta'); if (t) e.dataTransfer.setData('text/plain', t.dataset.id); });
  $('#tablero').addEventListener('dragover', (e) => { const c = e.target.closest('.columna'); if (c) { e.preventDefault(); c.classList.add('sobre'); } });
  $('#tablero').addEventListener('dragleave', (e) => { const c = e.target.closest('.columna'); if (c) c.classList.remove('sobre'); });
  $('#tablero').addEventListener('drop', (e) => {
    const c = e.target.closest('.columna'); if (!c) return;
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain');
    const parche = { estado: c.dataset.estado };
    if (c.dataset.estado === 'enviada' && !vacantes().find((v) => v.id === id)?.enviada) parche.enviada = hoyISO();
    cambiar(id, parche);
  });
  $('#chips-tipo').addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b) return;
    filtro.tipos.has(b.dataset.tipo) ? filtro.tipos.delete(b.dataset.tipo) : filtro.tipos.add(b.dataset.tipo);
    pintarFiltros(); pintar();
  });
  $('#solo-frescas').addEventListener('change', (e) => { filtro.frescas = e.target.checked; pintar(); });
  $('#solo-pendientes').addEventListener('change', (e) => { filtro.pendientes = e.target.checked; pintar(); });
  $('#buscar').addEventListener('input', (e) => { filtro.texto = e.target.value.trim().toLowerCase(); pintar(); });
  $('#rutina-lista').addEventListener('change', (e) => {
    const i = Number(e.target.dataset.paso);
    const hecho = new Set(leer(CLAVE_RUTINA, []));
    e.target.checked ? hecho.add(i) : hecho.delete(i);
    localStorage.setItem(CLAVE_RUTINA, JSON.stringify([...hecho]));
    pintarRutina();
  });
  $('#ficha-cuerpo').addEventListener('input', () => { contarLineas(); actualizarMailto(vacantes().find((v) => v.id === abierta)); });
  $('#ficha-asunto').addEventListener('input', () => actualizarMailto(vacantes().find((v) => v.id === abierta)));
  // Se guarda al editar cualquier campo de la ficha (y otra vez al cerrarla).
  $('#ficha').addEventListener('change', guardarFicha);
  $('#ficha').addEventListener('input', guardarFicha);
  $('#ficha').addEventListener('close', guardarFicha);
  $('#copiar').addEventListener('click', async (e) => {
    await navigator.clipboard.writeText(`${$('#ficha-asunto').value}\n\n${$('#ficha-cuerpo').value}`);
    e.target.textContent = 'Copiado';
    setTimeout(() => { e.target.textContent = 'Copiar correo'; }, 1500);
  });
  $('#marcar-enviada').addEventListener('click', () => {
    $('#ficha-estado').value = 'enviada';
    $('#ficha-enviada').value = hoyISO();
    guardarFicha();
    $('#ficha').close();
  });
  $('#exportar').addEventListener('click', exportar);
  $('#importar').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { $('#aviso-demo').hidden = true; cargarDatos(JSON.parse(await f.text()), f.name); }
    catch { alert('Ese archivo no es un JSON válido.'); }
  });

  iniciar();
})();
