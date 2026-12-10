const API = 'https://script.google.com/macros/s/AKfycbxD5_CGRX6KGjNHSANkjM4ftTfKF-t8volgCAIqnZgVPu3rbsRy4Wt-3Uk0G92SZALZ/exec';
const $ = s => document.querySelector(s);
const date = new Date('2027-09-25T13:00:00+02:00');
const key = 'boda.invitacion.v1';
let token = '', guests = [];
function remembered() { try { return sessionStorage.getItem(key) || ''; } catch { return ''; } }
function remember(t) { try { sessionStorage.setItem(key, t); } catch { } }
function forget() { try { sessionStorage.removeItem(key); } catch { } }
function show(el, yes) { if (!el) return; el.hidden = !yes; el.style.display = yes ? '' : 'none'; }
function tick() { if (!$('#countdown')) return; const n = Math.max(0, Math.floor((date - Date.now()) / 1000)); const values = [Math.floor(n / 86400), Math.floor(n % 86400 / 3600), Math.floor(n % 3600 / 60), n % 60]; $('#countdown').innerHTML = values.map((v, i) => `<span class="clock" style="--progress:${v / [365, 24, 60, 60][i] * 100}%"><b>${String(v).padStart(2, '0')}</b><small>${['Días', 'Horas', 'Minutos', 'Segundos'][i]}</small></span>`).join(''); }
tick(); setInterval(tick, 1000);
async function request(action, data) { const r = await fetch(API, { method: 'POST', body: JSON.stringify({ action, ...data }), redirect: 'follow' }); const j = await r.json(); if (!j.ok) throw Error(j.error || 'No se pudo completar la solicitud'); return j; }
function changeInvitation() { forget(); location.replace(location.pathname + location.search); }
if ($('#change-invitation')) $('#change-invitation').onclick = changeInvitation;
function authenticated(t) { remember(t); show($('#change-invitation'), true); }
if ($('#lookup')) {
    const lookup = $('#lookup'), response = $('#response'), status = $('#status');
    show(response, false);
    const loading = $('#invitation-loading'), hotel = $('#hotel-choice'), rooms = $('#rooms');
    function updateHotel() { const count = [...$('#guests').querySelectorAll('.attendance')].filter(a => a.value === 'yes').length; const active = count > 0; show($('#hotel-section'), active); hotel.disabled = !active; rooms.max = String(Math.max(1, count)); const needs = active && hotel.value === 'yes'; show($('#rooms-label'), needs); rooms.disabled = !needs; rooms.required = needs; }
    hotel.onchange = updateHotel;
    lookup.onsubmit = async e => {
        e.preventDefault(); const b = lookup.querySelector('button'); if (b.disabled) return; b.disabled = true; show(response, false); status.textContent = ''; show(lookup, false); show(loading, true);
        try {
            const candidate = $('#code').value.trim().toLowerCase(); const result = await request('lookup', { token: candidate }); token = candidate; guests = result.guests; $('#guests').replaceChildren();
            for (const g of guests) { const f = document.createElement('fieldset'); f.innerHTML = '<legend></legend><label>Asistencia<select class="attendance" required><option value="">Selecciona</option><option value="yes">Sí, asistiré</option><option value="no">No podré asistir</option></select></label><label class="allergies-label">Alergias o intolerancias<textarea class="allergies" maxlength="300" rows="2"></textarea></label>'; f.querySelector('legend').textContent = g.name; const a = f.querySelector('.attendance'), al = f.querySelector('.allergies'); a.value = g.attendance || ''; al.value = g.allergies || ''; const update = () => { show(f.querySelector('.allergies-label'), a.value !== 'no'); al.disabled = a.value === 'no'; }; a.onchange = () => { update(); updateHotel(); }; update(); $('#guests').append(f); }
            hotel.value = result.rooms == null ? '' : result.rooms > 0 ? 'yes' : 'no'; rooms.value = result.rooms > 0 ? result.rooms : 1; updateHotel();
            authenticated(token); show(lookup, false); show(response, true); status.textContent = ''; $('#confirmation-message')?.remove();
        } catch (err) { forget(); status.textContent = err.message; show(lookup, true); } finally { show(loading, false); b.disabled = false; }
    };
    response.onsubmit = async e => {
        e.preventDefault(); const b = response.querySelector('button'); if (b.disabled) return; const original = b.textContent; b.disabled = true; b.textContent = 'Guardando respuesta…'; status.textContent = '';
        try {
            const answers = [...$('#guests').children].map((f, i) => { const attendance = f.querySelector('.attendance').value; return { id: guests[i].id, attendance, allergies: attendance === 'yes' ? f.querySelector('.allergies').value : '' }; }); const roomCount = answers.some(a => a.attendance === 'yes') && hotel.value === 'yes' ? Number(rooms.value) : 0; await request('save', { token, answers, rooms: roomCount }); show(response, false); $('#confirmation-message')?.remove(); const c = document.createElement('div'); c.id = 'confirmation-message'; c.setAttribute('role', 'status'); c.innerHTML = `<div style="text-align:center;padding:40px 22px;background:#f8f6f0;color:#172b49;border:1px solid #172b49;border-radius:12px;margin:25px 0"><div style="font-size:50px">✓</div><h2 style="color:#172b49">¡Respuesta guardada!</h2><p>Hemos registrado correctamente vuestra respuesta.</p><p>Gracias por formar parte de nuestro gran día.</p><p><i>Con cariño, Adrián y Sonia</i></p><a href="index.html" style="display:inline-block;background:#172b49;color:white;padding:13px 25px;border-radius:6px;margin:10px;text-decoration:none">Volver al inicio</a><button type="button" id="edit-response">Modificar respuesta</button></div>`; response.after(c); $('#edit-response').onclick = () => { c.remove(); show(response, true); response.scrollIntoView({ behavior: 'smooth' }); }; c.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch (err) { status.textContent = 'No se ha podido confirmar el guardado. ' + err.message; status.scrollIntoView({ behavior: 'smooth', block: 'center' }); } finally { b.disabled = false; b.textContent = original; }
    };
}

if ($('#music-login')) {
    let mt = '';

    const login = $('#music-login');
    const area = $('#music-area');
    const status = $('#music-status');
    const loading = $('#invitation-loading');

    show(area, false);

    const music = (action, data = {}) =>
        request(action, { token: mt, ...data });

    function render(data) {
        $('#songs').replaceChildren();

        for (const s of data.songs) {
            const row = document.createElement('div');
            row.className = 'song-row';

            const text = document.createElement('span');
            text.textContent = s.artist + ' — ' + s.song;

            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = s.votes + ' votos · ' +
                (s.voted ? 'Votado' : 'Votar');

            b.disabled = s.voted;

            b.onclick = async () => {
                if (b.disabled) return;

                const original = b.textContent;

                b.disabled = true;
                b.textContent = '⏳ Votando…';
                status.textContent = 'Registrando tu voto…';

                try {
                    render(await music('song_vote', {
                        id: s.id
                    }));

                    status.textContent = '✓ ¡Voto registrado!';

                } catch (e) {
                    status.textContent = e.message;
                    b.textContent = original;
                    b.disabled = false;
                }
            };

            row.append(text, b);
            $('#songs').append(row);
        }
    }

    login.onsubmit = async e => {
        e.preventDefault();

        const b = login.querySelector('button');

        if (b.disabled) return;

        b.disabled = true;

        mt = $('#music-code').value.trim().toLowerCase();

        show(area, false);
        show(login, false);
        show(loading, true);

        status.textContent = '';

        try {
            render(await music('song_list'));

            authenticated(mt);

            show(login, false);
            show(area, true);

            status.textContent = '';

        } catch (e) {
            forget();

            show(login, true);

            status.textContent = e.message;

        } finally {
            show(loading, false);

            b.disabled = false;
        }
    };
    $('#song-form').onsubmit = async e => {
        e.preventDefault();

        const b = e.currentTarget.querySelector('button');

        if (b.disabled) return;

        const original = b.textContent;

        b.disabled = true;
        b.textContent = '⏳ Añadiendo canción…';
        status.textContent = 'Estamos añadiendo tu canción a nuestra lista…';

        try {
            render(await music('song_add', {
                artist: $('#artist').value.trim(),
                song: $('#song').value.trim()
            }));

            e.target.reset();

            status.textContent = '✓ ¡Canción añadida correctamente!';

        } catch (e) {
            status.textContent = e.message;

        } finally {
            b.disabled = false;
            b.textContent = original;
        }
    };

}
// Un enlace nuevo siempre tiene prioridad sobre la sesión anterior.
const linkToken = new URLSearchParams(location.hash.slice(1)).get('invitacion');
if (linkToken) { forget(); if (!$('#lookup') && !$('#music-login') && !$('#photo-login')) { location.replace('confirmar-asistencia.html#invitacion=' + encodeURIComponent(linkToken)); } else { history.replaceState(null, '', location.pathname + location.search); } }
const initial = linkToken || remembered();
if (initial && $('#lookup')) { $('#code').value = initial; $('#lookup').requestSubmit(); }
if (initial && $('#music-login')) { $('#music-code').value = initial; $('#music-login').requestSubmit(); }
// Evitar que el historial restaure datos de otra invitación tras cambiarla.
window.addEventListener('pageshow', e => { if (e.persisted && ($('#lookup') || $('#music-login') || $('#photo-login'))) location.reload(); });
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const observer = new IntersectionObserver(entries => { for (const entry of entries) { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } } }, { threshold: 0.1 }); document.querySelectorAll('main section').forEach(el => { el.classList.add('reveal'); observer.observe(el); }); }

// Menú móvil accesible; no altera la sesión de invitación.
(() => {
    const nav = document.querySelector('nav');
    const links = nav?.querySelector(':scope > div');
    if (!links || nav.querySelector('.mobile-menu-toggle')) return;
    if (!links.querySelector('a[href="fotos.html"]')) { const a = document.createElement('a'); a.href = 'fotos.html'; a.textContent = 'Nuestros recuerdos'; links.append(a); }
    links.id = 'mobile-navigation';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'mobile-menu-toggle';
    toggle.setAttribute('aria-controls', links.id);
    function setOpen(open) {
        nav.classList.toggle('menu-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = open ? '✕ Cerrar' : '☰ Menú';
    }
    setOpen(false);
    nav.insertBefore(toggle, links);
    nav.classList.add('menu-ready');
    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('menu-open')));
    links.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
    nav.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('menu-open')) { setOpen(false); toggle.focus(); } });
})();


if ($('#photo-login')) {
    const login = $('#photo-login');
    const area = $('#photo-area');
    const status = $('#photo-status');
    const form = $('#photo-form');
    const loading = $('#invitation-loading');

    let pt = '';

    const api = (action, data = {}) =>
        request(action, { token: pt, ...data });

    const read = file => new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result.split(',')[1]);
        r.onerror = reject;
        r.readAsDataURL(file);
    });

    async function thumbnail(file) {
        const url = URL.createObjectURL(file);

        try {
            const img = new Image();
            img.src = url;
            await img.decode();

            const c = document.createElement('canvas');
            const scale = Math.min(
                1, 640 / Math.max(img.width, img.height)
            );

            c.width = Math.max(1, Math.round(img.width * scale));
            c.height = Math.max(1, Math.round(img.height * scale));

            const ctx = c.getContext('2d');

            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, c.width, c.height);
            ctx.drawImage(img, 0, 0, c.width, c.height);

            return c.toDataURL('image/jpeg', .65).split(',')[1];

        } finally {
            URL.revokeObjectURL(url);
        }
    }

    async function gallery() {
        const list = await api('photo_list');
        const grid = $('#photo-grid');

        grid.replaceChildren();

        $('#photo-empty').textContent = list.photos.length
            ? ''
            : 'Todavía no hay fotos aprobadas.';

        for (const photo of list.photos) {
            const img = document.createElement('img');

            img.alt = 'Recuerdo de la boda';
            grid.append(img);

            try {
                const r = await api('photo_view', {
                    id: photo.id
                });

                img.src = 'data:image/jpeg;base64,' + r.data;

            } catch {
                img.remove();
            }
        }
    }

    login.onsubmit = async e => {
        e.preventDefault();

        const b = login.querySelector('button');

        if (b.disabled) return;

        b.disabled = true;

        pt = $('#photo-code').value.trim().toLowerCase();

        show(login, false);
        show(area, false);
        show(loading, true);

        status.textContent = '';

        try {
            const r = await api('photo_status');

            authenticated(pt);

            show(form, r.open);
            show($('#photo-refresh'), r.open);

            status.textContent = r.open
                ? ''
                : 'El álbum abrirá el 25 de septiembre de 2027.';

            if (r.open) await gallery();

            show(area, true);

        } catch (e) {
            forget();

            show(login, true);

            status.textContent = e.message;

        } finally {
            show(loading, false);

            b.disabled = false;
        }
    };

    form.onsubmit = async e => {
        e.preventDefault();

        const b = form.querySelector('button');
        const files = [...$('#photo-files').files];

        if (!files.length || b.disabled) return;

        b.disabled = true;

        let ok = 0;
        const failures = [];
        const progress = $('#photo-progress');

        progress.max = files.length;
        progress.value = 0;

        show(progress, true);

        for (const [i, file] of files.entries()) {
            status.textContent =
                `Subiendo foto ${i + 1} de ${files.length}…`;

            try {
                if (file.size > 10 * 1024 ** 2) {
                    throw Error('Supera 10 MB');
                }

                if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                    throw Error('Formato no admitido');
                }

                await api('photo_upload', {
                    data: await read(file),
                    thumb: await thumbnail(file)
                });

                ok++;

            } catch (e) {
                failures.push(file.name + ': ' + e.message);
            }

            progress.value = i + 1;
        }

        status.textContent =
            `${ok} de ${files.length} fotos recibidas, pendientes de aprobación. `
            + failures.join(' · ');

        form.reset();

        b.disabled = false;
    };

    $('#photo-refresh').onclick = () =>
        gallery().catch(e => {
            status.textContent = e.message;
        });

    if (initial) {
        $('#photo-code').value = initial;
        login.requestSubmit();
    }
}
