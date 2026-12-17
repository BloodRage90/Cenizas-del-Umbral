(function (root) {
  function paths({ state, say, item, note, hud, skillCheck, opposedCheck, travel }) {
    const f = state.flags;
    const onward = ['Buscar a Ordan', () => travel('taller')];
    function finish(text) {
      f.branchDone = true;
      note(text);
      hud();
      say('Maela', text, [onward, ['Quedarme en la plaza', () => {}]]);
    }
    function change(key, value, text) {
      f[key] = value;
      note(text);
      hud();
    }
    function visit(id) {
      if (state.place !== 'plaza' || f.branchDone) return;
      if (id === 'portal' && f.escort === 'portal') {
        say(
          'Vecina',
          'Me quedaré a tu lado hasta la botica. Puedo contarle a Maela lo que vi, pero no quiero firmar.',
          [
            [
              'Acompañarla sin tomar declaración',
              () =>
                change(
                  'escort',
                  'walking',
                  'La vecina quiere llegar a la botica, al oeste de la fuente.',
                ),
            ],
            ['Dejarle espacio', () => {}],
          ],
        );
      } else if (id === 'botica' && f.escort === 'walking') {
        change(
          'escort',
          'safe',
          'La vecina llegó a la botica. Lo hablado sigue siendo confidencial.',
        );
        say(
          'Vecina',
          'Aquí estoy bien. El aviso que buscabas está en el tablón. Pregunta a Maela por los recibos.',
        );
      } else if (id === 'board' && f.courtyard === 'board') {
        say(
          'Tablón de servicio',
          f.officeAlerted
            ? 'El escriba busca la orden. Una bisagra suelta tapa el aviso de salida.'
            : 'La esquina del tablón se ha soltado. Detrás se ve el trazado de servicio.',
          [
            [
              'Sujetar el tablón y seguir la salida del sur',
              () => change('courtyard', 'gate', 'El paso de servicio sale al sur del patio.'),
            ],
            ['Examinar después', () => {}],
          ],
        );
      } else if (id === 'courtyardGate' && f.courtyard === 'gate') {
        f.courtyard = 'out';
        finish(
          f.document === 'partial'
            ? 'La copia incompleta todavía señala el registro bajo el río.'
            : 'Ya estás fuera del patio. Lleva la prueba a Ordan.',
        );
      }
    }
    function witnesses() {
      if (f.branchDone) return;
      item('Testimonio de los vecinos');
      if (!f.receiptSeen) {
        f.receiptSeen = true;
        note('Una vecina reconoce el recibo. El segundo testigo teme perder su puesto.');
      }
      async function ask(show) {
        const result = await skillCheck('Diplomacia', 8, 5, 15, show ? 2 : 0);
        if (!result) return;
        f.witnesses = result.ok;
        f.receiptShown = show;
        if (!result.ok) {
          f.statement = 'partial';
          return finish(
            'Se acerca la patrulla. El hombre se marcha. Guardaré el primer testimonio y el recibo en la botica.',
          );
        }
        f.statement = 'pending';
        note('El testigo acepta hablar con Maela. Él decide quién puede conocer su nombre.');
        consent();
      }
      function consent() {
        say(
          'Testigo',
          'Vi el traslado. Si mi nombre aparece en el tablón, mañana no tendré trabajo. ¿Qué le diré a mi familia?',
          [
            ['Ofrecer una firma reservada', () => escort('private')],
            [
              'Preguntar si quiere hablar en público',
              () =>
                say(
                  'Testigo',
                  'En la plaza, no. A Maela sí puedo contárselo. Dejemos la firma fuera.',
                  [['Respetar su decisión', () => escort('oral')]],
                ),
            ],
          ],
        );
      }
      function escort(choice) {
        if (f.branchDone) return;
        f.statement = choice;
        state.potions += 1;
        item(choice === 'private' ? 'Declaración reservada' : 'Segundo testimonio oral');
        finish(
          'Guardaré los dos relatos sin publicar nombres. Los vecinos recibirán a quienes vuelvan. Llévate esta poción.',
        );
      }
      if (f.statement === 'pending') return consent();
      say(
        'Maela',
        'Ella me dejó este recibo. Él vio el traslado, pero teme que lo reconozcan. Podemos mostrarle la fecha sin enseñar la firma.',
        [
          ['Pedir que permanezcan juntos · Diplomacia', () => ask(false)],
          ['Mostrar el recibo · Diplomacia +2', () => ask(true)],
        ],
      );
    }
    function depot() {
      if (f.branchDone) return;
      if (f.courtyard)
        return say(
          'El depósito',
          f.courtyard === 'board'
            ? 'Busca el tablón junto al muro norte.'
            : 'La salida está al sur del patio.',
        );
      function leave(line) {
        change('courtyard', 'board', line);
        say('El depósito', line + ' Busca el tablón de servicio al norte del patio.');
      }
      async function access(stealth) {
        const q = await opposedCheck(stealth);
        if (!q) return;
        if (!q.success) {
          item('Copia parcial de los traslados');
          f.document = 'partial';
          return leave('Te descubren. Alcanzas a leer el destino. El registro está bajo el río.');
        }
        f.document = 'pending';
        note('El escriba guardó la orden en el armario de los traslados.');
        documentChoice();
      }
      function take(kind) {
        if (f.branchDone) return;
        f.document = kind;
        f.seal = true;
        const original = kind === 'original';
        f.officeAlerted = original;
        item(original ? 'Orden de traslado sellada' : 'Copia del sello de traslado');
        const line = original
          ? 'El escriba ha visto el hueco en la carpeta. Llevas el original.'
          : 'Devuelves la orden al armario. La tinta del sello queda en tu copia.';
        leave(line);
      }
      function documentChoice() {
        say(
          'El escriba',
          '¿Nombres tachados? Me pagan por corregir los papeles. El armario queda abierto mientras se vuelve hacia el encargado.',
          [
            ['Copiar el sello en secreto', () => take('copy')],
            ['Llevarme el original por el patio', () => take('original')],
          ],
        );
      }
      if (f.document === 'pending') return documentChoice();
      say(
        'La tinta del silencio',
        'El escriba entrega una carpeta. El encargado se aparta para recibir una carga. Tras las cajas hay un hueco.',
        [
          ['Pedir una revisión · Engañar', () => access(false)],
          ['Entrar entre las cajas · Esconderse', () => access(true)],
        ],
      );
    }
    return { witnesses, depot, visit };
  }
  paths.target = function (state) {
    const f = state.flags;
    if (state.place !== 'plaza' || f.branchDone) return;
    if (f.courtyard === 'board') return ['board', 'Leer el tablón del patio', 968, 548];
    if (f.courtyard === 'gate') return ['courtyardGate', 'Salir por el patio', 980, 764];
    if (f.escort === 'portal') return ['portal', 'Hablar con la vecina', 529, 483];
    if (f.escort === 'walking') return ['botica', 'Entrar en la botica', 408, 622];
  };
  root.CenizasPaths = paths;
})(typeof window === 'undefined' ? module.exports : window);
