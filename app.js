
const API = 'https://script.google.com/macros/s/AKfycbxD5_CGRX6KGjNHSANkjM4ftTfKF-t8volgCAIqnZgVPu3rbsRy4Wt-3Uk0G92SZALZ/exec';

const $ = s => document.querySelector(s);
const date = new Date('2027-09-25T13:00:00+02:00');
const key = 'boda.invitacion.v1';

let token = '', guests = [];

function remembered() {
  try {
    return sessionStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

function remember(t) {
  try {
    sessionStorage.setItem(key,t);
  } catch {}
}

function forget() {
  try {
    sessionStorage.removeItem(key);
  } catch {}
}

function show(el, yes) {
  if (!el) return;
  el.hidden = !yes;
  el.style.display = yes ? '' : 'none';
}

// CUENTA ATRÁS

function tick() {
  if (!$('#countdown')) return;

  const n = Math.max(0, Math.floor((date-Date.now())/1000));

  const values = [
    Math.floor(n/86400),
    Math.floor(n%86400/3600),
    Math.floor(n%3600/60),
    n%60
  ];

  $('#countdown').innerHTML = values.map((v,i) =>
    `<span class="clock" style="--progress:${v/[365,24,60,60][i]*100}%">
      <b>${String(v).padStart(2,'0')}</b>
      <small>${['Días','Horas','Minutos','Segundos'][i]}</small>
    </span>`
  ).join('');
}

tick();
setInterval(tick,1000);

// CONEXIÓN CON GOOGLE APPS SCRIPT

async function request(action,data) {
  const r = await fetch(API,{
    method:'POST',
    body:JSON.stringify({action,...data}),
    redirect:'follow'
  });

  const j = await r.json();

  if (!j.ok) {
    throw Error(j.error || 'No se pudo completar la solicitud');
  }

  return j;
}

// CAMBIAR INVITACIÓN

function changeInvitation() {
  forget();
  location.replace(location.pathname+location.search);
}

if ($('#change-invitation')) {
  $('#change-invitation').onclick = changeInvitation;
}

function authenticated(t) {
  remember(t);
  show($('#change-invitation'),true);
}

// CONFIRMACIÓN DE ASISTENCIA

if ($('#lookup')) {

  const lookup = $('#lookup');
  const response = $('#response');
  const status = $('#status');

  show(response,false);

  lookup.onsubmit = async e => {
    e.preventDefault();

    const b = lookup.querySelector('button');

    if (b.disabled) return;

    b.disabled = true;

    show(response,false);

    status.textContent = 'Buscando vuestra invitación…';

    try {

      const candidate = $('#code').value.trim().toLowerCase();

      const result = await request('lookup',{
        token:candidate
      });

      token = candidate;
      guests = result.guests;

      $('#guests').replaceChildren();

      for (const g of guests) {

        const f = document.createElement('fieldset');

        f.innerHTML = `
          <legend></legend>

          <label>
            Asistencia
            <select class="attendance" required>
              <option value="">Selecciona</option>
              <option value="yes">Sí, asistiré</option>
              <option value="no">No podré asistir</option>
            </select>
          </label>

          <label class="allergies-label">
            Alergias o intolerancias
            <textarea class="allergies"
              maxlength="300"
              rows="2"></textarea>
          </label>
        `;

        f.querySelector('legend').textContent = g.name;

        const a = f.querySelector('.attendance');
        const al = f.querySelector('.allergies');

        a.value = g.attendance || '';
        al.value = g.allergies || '';

        const update = () => {
          show(
            f.querySelector('.allergies-label'),
            a.value !== 'no'
          );

          al.disabled = a.value === 'no';
        };

        a.onchange = update;

        update();

        $('#guests').append(f);
      }

      authenticated(token);

      show(lookup,false);
      show(response,true);

      status.textContent = '';

      $('#confirmation-message')?.remove();

    } catch (err) {

      forget();

      status.textContent = err.message;

      show(lookup,true);

    } finally {

      b.disabled = false;

    }
  };

  // GUARDAR RESPUESTA

  response.onsubmit = async e => {

    e.preventDefault();

    const b = response.querySelector('button');

    if (b.disabled) return;

    const original = b.textContent;

    b.disabled = true;
    b.textContent = 'Guardando respuesta…';

    status.textContent = '';

    try {

      const answers = [...$('#guests').children].map((f,i) => {

        const attendance = f.querySelector('.attendance').value;

        return {
          id:guests[i].id,
          attendance,
          allergies:attendance === 'yes'
            ? f.querySelector('.allergies').value
            : ''
        };
      });

      await request('save',{token,answers});

      show(response,false);

      $('#confirmation-message')?.remove();

      const c = document.createElement('div');

      c.id = 'confirmation-message';

      c.setAttribute('role','status');

      c.innerHTML = `
        <div style="
          text-align:center;
          padding:40px 22px;
          background:#f8f6f0;
          color:#172b49;
          border:1px solid #172b49;
          border-radius:12px;
          margin:25px 0
        ">

          <div style="font-size:50px">✓</div>

          <h2 style="color:#172b49">
            ¡Respuesta guardada!
          </h2>

          <p>
            Hemos registrado correctamente vuestra respuesta.
          </p>

          <p>
            Gracias por formar parte de nuestro gran día.
          </p>

          <p>
            <i>Con cariño, Adrián y Sonia</i>
          </p>

          <a href="index.html" style="
            display:inline-block;
            background:#172b49;
            color:white;
            padding:13px 25px;
            border-radius:6px;
            margin:10px;
            text-decoration:none
          ">
            Volver al inicio
          </a>

          <button type="button" id="edit-response">
            Modificar respuesta
          </button>

        </div>
      `;

      response.after(c);

      $('#edit-response').onclick = () => {

        c.remove();

        show(response,true);

        response.scrollIntoView({
          behavior:'smooth'
        });
      };

      c.scrollIntoView({
        behavior:'smooth',
        block:'center'
      });

    } catch (err) {

      status.textContent =
        'No se ha podido confirmar el guardado. ' + err.message;

      status.scrollIntoView({
        behavior:'smooth',
        block:'center'
      });

    } finally {

      b.disabled = false;
      b.textContent = original;

    }
  };
}

// MÚSICA Y VOTACIONES

if ($('#music-login')) {

  let mt = '';

  const login = $('#music-login');
  const area = $('#music-area');
  const status = $('#music-status');

  show(area,false);

  const music = (action,data={}) =>
    request(action,{
      token:mt,
      ...data
    });

  function render(data) {

    $('#songs').replaceChildren();

    for (const s of data.songs) {

      const row = document.createElement('div');

      row.className = 'song-row';

      const text = document.createElement('span');

      text.textContent = s.artist + ' — ' + s.song;

      const b = document.createElement('button');

      b.type = 'button';

      b.textContent =
        s.votes + ' votos · ' +
        (s.voted ? 'Votado' : 'Votar');

      b.disabled = s.voted;

      b.onclick = async () => {

        b.disabled = true;

        try {

          render(await music('song_vote',{
            id:s.id
          }));

          status.textContent = '¡Voto registrado!';

        } catch (e) {

          status.textContent = e.message;

          b.disabled = false;

        }
      };

      row.append(text,b);

      $('#songs').append(row);
    }
  }

  login.onsubmit = async e => {

    e.preventDefault();

    const b = login.querySelector('button');

    if (b.disabled) return;

    b.disabled = true;

    mt = $('#music-code').value.trim().toLowerCase();

    show(area,false);

    status.textContent = 'Cargando canciones…';

    try {

      render(await music('song_list'));

      authenticated(mt);

      show(login,false);
      show(area,true);

      status.textContent = '';

    } catch (e) {

      forget();

      show(login,true);

      status.textContent = e.message;

    } finally {

      b.disabled = false;

    }
  };

  $('#song-form').onsubmit = async e => {

    e.preventDefault();

    const b = e.currentTarget.querySelector('button');

    if (b.disabled) return;

    b.disabled = true;

    try {

      render(await music('song_add',{
        artist:$('#artist').value.trim(),
        song:$('#song').value.trim()
      }));

      e.target.reset();

      status.textContent = '¡Propuesta registrada!';

    } catch (e) {

      status.textContent = e.message;

    } finally {

      b.disabled = false;

    }
  };
}

// RECORDAR INVITACIÓN DURANTE LA NAVEGACIÓN

const linkToken = new URLSearchParams(
  location.hash.slice(1)
).get('invitacion');

if (linkToken) {

  forget();

  if (!$('#lookup') && !$('#music-login')) {

    location.replace(
      'confirmar-asistencia.html#invitacion=' +
      encodeURIComponent(linkToken)
    );

  } else {

    history.replaceState(
      null,
      '',
      location.pathname+location.search
    );

  }
}

const initial = linkToken || remembered();

if (initial && $('#lookup')) {

  $('#code').value = initial;

  $('#lookup').requestSubmit();
}

if (initial && $('#music-login')) {

  $('#music-code').value = initial;

  $('#music-login').requestSubmit();
}

// EVITAR RECUPERAR UNA INVITACIÓN ANTERIOR

window.addEventListener('pageshow',e => {

  if (
    e.persisted &&
    ($('#lookup') || $('#music-login'))
  ) {
    location.reload();
  }
});

// ANIMACIONES DE LA WEB

if (
  'IntersectionObserver' in window &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches
) {

  const observer = new IntersectionObserver(entries => {

    for (const entry of entries) {

      if (entry.isIntersecting) {

        entry.target.classList.add('visible');

        observer.unobserve(entry.target);

      }
    }

  },{
    threshold:0.1
  });

  document.querySelectorAll('main section').forEach(el => {

    el.classList.add('reveal');

    observer.observe(el);

  });
}
