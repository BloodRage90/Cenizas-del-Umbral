// La orden y el desenlace de la secundaria son dos puntos de guardado distintos.
(function (root) {
  function river({ state, say, note, item, hud, refresh, fight }) {
    const b = state.book2,
      f = state.flags;
    function proof() {
      if (b.brooch || f.forest)
        return say(
          'Elara',
          'La lámpara de mi madre. Darien habría sabido qué rompió. La voz solo repetía su promesa.',
        );
      function inspect(help) {
        say(
          'La réplica',
          help === 'hand'
            ? 'Elara acepta tu mano. Desde la piedra veis un broche prendido en la tela.'
            : 'El limo llega hasta la marca larga. Elara se detiene en la repisa. Algo brilla en la tela.',
          [
            ['Levantarlo con la vara', () => compare(help, 'rod')],
            ['Observar desde la senda', () => compare(help, 'bank')],
          ],
        );
      }
      function compare(help, method) {
        say(
          'Elara',
          (method === 'rod'
            ? 'En seco, el metal se deshace sobre la vara.'
            : 'La espuma borra el borde del broche.') +
            ' Al nuestro le hicieron una muesca bajo la bisagra. A ese le falta media bisagra. Pero ¿y si Darien está ahí?',
          [
            [
              'Dejar que Elara haga una pregunta nueva',
              () =>
                say('Elara', '¿Qué rompiste la noche que juraste no volver a mentirme?', [
                  [
                    'Escuchar la respuesta',
                    () =>
                      say(
                        'Voz entre raíces',
                        '«No voy a mentirte, Elara». Al insistir ella, la voz repite la promesa.',
                        [
                          [
                            'Retroceder a suelo seco',
                            () =>
                              say(
                                'Elara',
                                'La lámpara de mi madre. Encontré un asa en su delantal. Casi le hago caso.',
                                [
                                  [
                                    'Yo también habría dudado.',
                                    () => end('empathy', 'Gracias. Un momento más y seguimos.'),
                                  ],
                                  [
                                    'Tú elegiste la pregunta.',
                                    () => end('trust', 'Y la próxima vez sabré qué escuchar.'),
                                  ],
                                  [
                                    'Guardar silencio',
                                    () =>
                                      end(
                                        'silence',
                                        'Elara afloja el guante. Un pájaro parte una nuez.',
                                      ),
                                  ],
                                ],
                              ),
                          ],
                        ],
                      ),
                  ],
                ]),
            ],
          ],
        );
        function end(response, line) {
          b.brooch = { help, method, response };
          note(
            'La réplica perdió la bisagra. La voz repite lo oído, pero no responde a preguntas nuevas. Conservamos el broche auténtico.',
          );
          hud();
          say('Elara', line + ' Mira la harina que sube junto al carro. Sale del fresno.');
        }
      }
      say(
        'Voz entre raíces',
        '«Elara… ven». La voz de Darien llega de la otra orilla. El barro cede bajo las botas.',
        [
          ['Ofrecerle la mano', () => inspect('hand')],
          ['Señalar la crecida', () => inspect('mark')],
        ],
      );
    }
    function cart() {
      if (!f.forest) {
        if (!b.brooch)
          return say(
            'Elara',
            'Oigo a mi hermano entre las raíces. Volvamos a la repisa antes de tocar la carga.',
          );
        return say(
          'El fresno',
          'La harina sube hacia un nudo del tronco aunque el viento ha cesado. La voz sale siempre de allí. En la caja hay un paño grueso.',
          [
            [
              'Envolver el foco con el paño',
              () => {
                f.forest = true;
                b.ash = 'cloth';
                item('Residuo frío');
                note('El paño apagó el foco del fresno.');
                refresh();
                cart();
              },
            ],
            ['Enfrentar al eco', fight],
          ],
        );
      }
      if (!f.supplies) {
        f.supplies = true;
        item('Orden de entrega al monasterio');
        note(
          'La orden de entrega señala un arco con tres rayas. Las raciones se cuentan por celda.',
        );
        hud();
      }
      if (b.errand) return b.water ? say('Elara', summary()) : chooseBank();
      if (b.route) return b.water ? say('Orden de entrega', summary()) : chooseBank();
      say(
        'Elara',
        'Un arco con tres rayas. Guardemos la orden. Oigo tres golpes en el muelle y hay viajeros junto a la rueda rota. Solo nos dará tiempo a una parada.',
        [
          ['Investigar el muelle', () => depart('dock')],
          ['Recuperar el carro', repair],
          ['Seguir explorando', () => finish('base')],
        ],
      );
    }
    function depart(errand, wagon = false) {
      b.errand = errand;
      b.wagon = wagon;
      note(summary());
      chooseBank();
    }
    function dock() {
      if (b.errand !== 'dock' || state.place !== 'embarcadero') return;

      say(
        'La baranda',
        'Pides dos golpes y una pausa. Un hombre golpea dos veces y levanta la mano. El eje lo tiene atrapado.',
        [
          [
            'Usar palanca y cuerda',
            () =>
              say(
                'El arriero',
                'El cabo aguanta otro pulso. Ya puedo salir. Conozco una senda de vuelta para los cautivos.',
                [
                  ['Apagar el fragmento', () => finish('guide')],
                  [
                    'Contener otro pulso',
                    () =>
                      say(
                        'El embarcadero',
                        'La superficie del agua se arquea sobre el recipiente. La voz vuelve a pedirte que te acerques.',
                        [
                          ['Cerrar la tapa al bajar el agua', () => finish('sealed')],
                          ['Apagar el fragmento', () => finish('guide')],
                        ],
                      ),
                  ],
                ],
              ),
          ],
          ['Tender la cuerda de salida y retirarse', () => finish('rope')],
        ],
      );
    }
    function repair() {
      say(
        'La rueda',
        'Dejáis libre la salida del animal asustado. Bajo la lona hay un eje de repuesto y una caja de medicinas.',
        [
          ['Calzar la rueda y montar el eje', () => depart('medicine', true)],
          ['Recuperar solo las medicinas', () => depart('medicine')],
        ],
      );
    }
    function medicine() {
      if (b.errand !== 'medicine' || state.place !== 'bosque') return;
      const wagon = b.wagon;
      f.iriaMet = true;
      say(
        'Iria',
        'Una mujer tiene la muñeca abierta. Puedo vendarla con mi camisa y guardar la caja para los cautivos. Si usamos las vendas aquí, podrán volver a pie. ¿Qué hacemos?',
        [
          ['Reservar para los cautivos', () => finish('captives', wagon)],
          ['Atender a los viajeros', () => finish('travellers', wagon)],
        ],
      );
    }
    function finish(route, wagon = false) {
      if (b.route) return;
      const returned = Boolean(b.errand);
      delete b.errand;
      b.route = route;
      b.wagon = wagon;
      if (route === 'sealed') item('Fragmento aislado para Ordan');
      note(summary());
      refresh();
      if (returned && b.water)
        return say(
          'Elara',
          summary() +
            (state.place === 'embarcadero'
              ? ' Volvamos por el sendero del norte.'
              : ' Sigamos hasta el mirador.'),
        );
      chooseBank();
    }
    function chooseBank() {
      say(
        'Elara',
        summary() +
          ' Los surcos acaban en una pasarela rota. El desagüe está lleno de ramas. Podemos liberar las losas o subir por la grava.',
        [
          ['Despejar el desagüe', () => channel('low')],
          ['Limpiar el carril alto', () => channel('high')],
        ],
      );
      function channel(level) {
        b.water = level;
        note(
          level === 'low'
            ? 'El cauce bajó y dejó las losas al aire.'
            : 'El agua cubre el rebaje. La grava firme rodea el paso por arriba.',
        );
        refresh();
      }
    }
    function summary() {
      if (b.errand === 'dock')
        return 'Tres golpes junto al cargamento perdido. Baja al embarcadero al sur del mirador y busca el cajón de la orilla este.';
      if (b.errand === 'medicine')
        return (
          (b.wagon ? 'El carro vuelve a rodar. ' : '') +
          'Lleva la caja de medicinas a Iria junto al claro.'
        );

      return (
        (b.wagon ? 'Carro reparado en el claro. ' : '') +
        ({
          guide: 'El arriero nos enseñó la senda de evacuación. El fragmento quedó inerte.',
          sealed:
            'El arriero trazó la senda de evacuación. Ordan aún debe estudiar el fragmento sellado.',
          rope: 'El arriero tiene otra salida. Seguimos sin guía.',
          captives: 'Las medicinas quedan para los cautivos.',
          travellers: 'Los viajeros vendados nos esperarán a la vuelta.',
          base: 'Seguiremos a pie con la orden a salvo.',
        }[b.route] || 'Conservamos la orden de entrega.')
      );
    }
    return { proof, cart, summary, dock, medicine };
  }
  // La grava conecta las dos orillas por encima del rebaje inundable.
  river.terrain = function (room, high) {
    if (!high) return room;
    return {
      ...room,
      polys: [
        ...room.polys,
        [
          [885, 623],
          [945, 552],
          [1020, 552],
          [1090, 670],
          [1065, 690],
          [997, 593],
          [962, 593],
          [914, 638],
        ],
      ],
      blockedPolys: [
        ...(room.blockedPolys || []),
        [
          [959, 601],
          [1010, 601],
          [1010, 699],
          [959, 699],
        ],
      ],
    };
  };
  root.CenizasRiver = river;
})(typeof window === 'undefined' ? module.exports : window);
