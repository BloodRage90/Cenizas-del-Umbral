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
          'Acompañáis al testigo a la botica. Guardaré los dos relatos sin publicar nombres. Los vecinos recibirán a quienes vuelvan. Llévate esta poción.',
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
      async function access(stealth) {
        const q = await opposedCheck(stealth);
        if (!q) return;
        if (!q.success) {
          item('Copia parcial de los traslados');
          f.document = 'partial';
          return finish(
            'Te descubren. Alcanzas a leer el destino antes de volver a la plaza. El registro está bajo el río.',
          );
        }
        f.document = 'pending';
        note('El escriba guardó la orden en el armario de los traslados.');
        documentChoice();
      }
      function take(kind) {
        if (f.branchDone) return;
        f.document = kind;
        f.seal = true;
        f.branchDone = true;
        const original = kind === 'original';
        f.officeAlerted = original;
        item(original ? 'Orden de traslado sellada' : 'Copia del sello de traslado');
        const line = original
          ? 'El escriba ha visto el hueco en la carpeta. Sales por el patio con el original.'
          : 'Devuelves la orden al armario. La tinta del sello queda en tu copia.';
        note(line);
        hud();
        say('El depósito', line, [onward, ['Volver a la plaza', () => {}]]);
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
    return { witnesses, depot };
  }
  root.CenizasPaths = paths;
})(typeof window === 'undefined' ? module.exports : window);
