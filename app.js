
// CONEXIÓN CON GOOGLE APPS SCRIPT
const API = 'https://script.google.com/macros/s/AKfycbxD5_CGRX6KGjNHSANkjM4ftTfKF-t8volgCAIqnZgVPu3rbsRy4Wt-3Uk0G92SZALZ/exec';

const date = new Date('2027-09-25T13:00:00+02:00');
const $ = s => document.querySelector(s);

let token = '';
let guests = [];

// CUENTA ATRÁS
function tick() {
  if (!$('#countdown')) return;

  let n = Math.max(
    0,
    Math.floor((date - Date.now()) / 1000)
  );

  const values = [
    Math.floor(n / 86400),
    Math.floor(n % 86400 / 3600),
    Math.floor(n % 3600 / 60),
    n % 60
  ];

  $('#countdown').innerHTML = values.map((v, i) =>
    `<span class="clock" style="--progress:${v / [365,24,60,60][i] * 100}%">
      <b>${String(v).padStart(2,'0')}</b>
      <small>${['Días','Horas','Minutos','Segundos'][i]}</small>
    </span>`
  ).join('');
}

tick();
setInterval(tick, 1000);

// MODO DEMOSTRACIÓN
if ($('#demo')) {
  $('#demo').textContent = API
    ? ''
    : 'Modo demostración: código DEMO2027. No se guardan datos reales.';
}

// COMUNICACIÓN CON EL SERVIDOR
async function request(action, data) {
  if (!API) {
    if (action === 'lookup') {
      if (data.token !== 'DEMO2027') {
        throw Error('Invitación no encontrada');
      }

      return {
        guests: [
          {id:'1', name:'Laura García'},
          {id:'2', name:'Pablo Martín'}
        ]
      };
    }

    return {ok:true};
  }

  const r = await fetch(API, {
    method: 'POST',
    body: JSON.stringify({action, ...data}),
    redirect: 'follow'
  });

  const j = await r.json();

  if (!j.ok) {
    throw Error(
      j.error || 'No se pudo completar la solicitud'
    );
  }

  return j;
}

// BUSCAR INVITACIÓN
if ($('#lookup')) {
  $('#lookup').addEventListener('submit', async e => {
    e.preventDefault();

    const b = e.submitter ||
      e.currentTarget.querySelector('button, input[type="submit"]');

    if (b) b.disabled = true;

    $('#response').hidden = true;
    $('#status').textContent = 'Buscando vuestra invitación…';

    try {
      token = $('#code').value.trim();

      const result = await request('lookup', {token});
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

        const attendance = f.querySelector('.attendance');
        const allergies = f.querySelector('.allergies');
        const allergiesLabel = f.querySelector('.allergies-label');

        attendance.value = g.attendance || '';
        allergies.value = g.allergies || '';

        function updateAllergies() {
          const hide = attendance.value === 'no';

          allergiesLabel.style.display = hide ? 'none' : '';
          allergies.disabled = hide;
        }

        attendance.addEventListener('change', updateAllergies);
        updateAllergies();

        $('#guests').append(f);
      }

      $('#response').hidden = false;
      $('#lookup').hidden = true;
      $('#status').textContent = '';

      const oldConfirmation = $('#confirmation-message');

      if (oldConfirmation) {
        oldConfirmation.remove();
      }

    } catch (err) {
      $('#status').textContent = err.message;
      $('#lookup').hidden = false;
    } finally {
      if (b) b.disabled = false;
    }
  });
}

// GUARDAR CONFIRMACIÓN DE ASISTENCIA
if ($('#response')) {
  $('#response').addEventListener('submit', async e => {
    e.preventDefault();

    const b = e.submitter ||
      e.currentTarget.querySelector('button, input[type="submit"]');

    const originalText = b ? b.textContent : '';

    if (b) {
      b.disabled = true;
      b.textContent = 'Guardando respuesta…';
    }

    try {
      const answers = [...$('#guests').children].map((f, i) => {
        const attendance = f.querySelector('.attendance').value;

        return {
          id: guests[i].id,
          attendance: attendance,
          allergies: attendance === 'yes'
            ? f.querySelector('.allergies').value
            : ''
        };
      });

      await request('save', {token, answers});

      $('#response').hidden = true;
      $('#lookup').hidden = true;
      $('#status').textContent = '';

      const previous = $('#confirmation-message');

      if (previous) previous.remove();

      const confirmation = document.createElement('div');

      confirmation.id = 'confirmation-message';
      confirmation.setAttribute('role', 'status');

      confirmation.innerHTML = `
        <div style="
          text-align:center;
          padding:40px 22px;
          background:#f8f6f0;
          color:#172b49;
          border:1px solid #172b49;
          border-radius:12px;
          margin:25px 0;
        ">

          <div style="
            font-size:50px;
            margin-bottom:15px;
          ">✓</div>

          <h2 style="color:#172b49;">
            ${API ? '¡Respuesta guardada!' : '¡Demostración completada!'}
          </h2>

          <p>
            ${API
              ? 'Hemos registrado correctamente vuestra respuesta.'
              : 'No se han guardado datos reales.'}
          </p>

          <p>
            Gracias por formar parte de nuestro gran día.
          </p>

          <p style="margin-top:25px;">
            <i>Con cariño, Adrián y Sonia</i>
          </p>

          <a href="index.html" style="
            display:inline-block;
            background:#172b49;
            color:#ffffff;
            padding:13px 25px;
            border-radius:6px;
            text-decoration:none;
            margin:15px 5px 5px;
          ">
            Volver al inicio
          </a>

          <button type="button"
            id="edit-response"
            style="
              display:inline-block;
              background:transparent;
              color:#172b49;
              border:1px solid #172b49;
              padding:12px 25px;
              border-radius:6px;
              margin:15px 5px 5px;
              cursor:pointer;
            ">
            Modificar respuesta
          </button>

        </div>
      `;

      $('#response').after(confirmation);

      $('#edit-response').addEventListener('click', () => {
        confirmation.remove();

        $('#response').hidden = false;

        $('#response').scrollIntoView({
          behavior:'smooth',
          block:'start'
        });
      });

      confirmation.scrollIntoView({
        behavior:'smooth',
        block:'center'
      });

    } catch (err) {
      let errorBox = $('#save-error');

      if (!errorBox) {
        errorBox = document.createElement('p');
        errorBox.id = 'save-error';
        errorBox.setAttribute('role', 'alert');
        errorBox.style.color = '#a12626';
        errorBox.style.textAlign = 'center';

        $('#response').append(errorBox);
      }

      errorBox.textContent =
        'No se ha podido confirmar el guardado. ' + err.message;

      errorBox.scrollIntoView({
        behavior:'smooth',
        block:'center'
      });

    } finally {
      if (b) {
        b.disabled = false;
        b.textContent = originalText;
      }
    }
  });
}

// ACCESO AUTOMÁTICO MEDIANTE ENLACE PERSONALIZADO
const linkToken = new URLSearchParams(
  location.hash.slice(1)
).get('invitacion');

if (linkToken && !$('#code')) {
  location.replace(
    'confirmar-asistencia.html#invitacion=' +
    encodeURIComponent(linkToken)
  );

} else if (linkToken && $('#lookup')) {
  $('#code').value = linkToken;

  $('#lookup').requestSubmit();
}

// ANIMACIONES AL DESPLAZARSE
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
  }, {
    threshold:0.1
  });

  document.querySelectorAll('main section').forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
}

// MÚSICA Y VOTACIONES
if ($('#music-login')) {
  let mt = '';
  let list = [];
  let voted = new Set();

  async function music(action, data = {}) {
    if (API) {
      return request(action, {
        token:mt,
        ...data
      });
    }

    if (mt !== 'DEMO2027') {
      throw Error('Invitación no encontrada');
    }

    if (action === 'song_add') {
      if (!list.some(s =>
        s.artist.toLowerCase() === data.artist.toLowerCase() &&
        s.song.toLowerCase() === data.song.toLowerCase()
      )) {
        list.push({
          id:String(list.length + 1),
          artist:data.artist,
          song:data.song,
          votes:0
        });
      }
    }

    if (action === 'song_vote' && !voted.has(data.id)) {
      const s = list.find(x => x.id === data.id);

      if (s) {
        s.votes++;
        voted.add(data.id);
      }
    }

    return {
      songs:list.map(s => ({
        ...s,
        voted:voted.has(s.id)
      }))
    };
  }

  function render(data) {
    $('#songs').replaceChildren();

    for (const s of data.songs) {
      const row = document.createElement('div');
      row.className = 'song-row';

      const text = document.createElement('span');
      text.textContent = s.artist + ' — ' + s.song;

      const b = document.createElement('button');

      b.textContent =
        s.votes + ' votos · ' +
        (s.voted ? 'Votado' : 'Votar');

      b.disabled = s.voted;

      b.onclick = async () => {
        b.disabled = true;

        try {
          render(await music('song_vote', {
            id:s.id
          }));

        } catch (e) {
          $('#music-status').textContent = e.message;
          b.disabled = false;
        }
      };

      row.append(text, b);
      $('#songs').append(row);
    }
  }

  $('#music-login').onsubmit = async e => {
    e.preventDefault();

    mt = $('#music-code').value.trim();
    $('#music-area').hidden = true;

    try {
      render(await music('song_list'));

      $('#music-area').hidden = false;

      $('#music-status').textContent = API
        ? ''
        : 'Modo demo: los cambios no se guardan.';

    } catch (e) {
      $('#music-status').textContent = e.message;
    }
  };

  $('#song-form').onsubmit = async e => {
    e.preventDefault();

    try {
      render(await music('song_add', {
        artist:$('#artist').value.trim(),
        song:$('#song').value.trim()
      }));

      e.target.reset();

    } catch (e) {
      $('#music-status').textContent = e.message;
    }
  };
}
