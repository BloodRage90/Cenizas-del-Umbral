// La orden y el desenlace de la secundaria son dos puntos de guardado distintos.
(function (root) {
  function river({ state, reviewBooks = false, say, note, item, hud, refresh, fight, skillCheck }) {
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
          reviewBooks
            ? 'La orden de entrega al Monasterio lleva una horqueta dibujada y un sello en el margen. Las raciones se cuentan por celda.'
            : 'La orden de entrega señala un arco con tres rayas. Las raciones se cuentan por celda.',
        );
        hud();
      }
      if (b.errand === 'repair') return repair();
      if (b.errand) return b.water ? say('Elara', summary()) : chooseBank();
      if (b.route) return b.water ? say('Orden de entrega', summary()) : chooseBank();
      say(
        'Elara',
        (reviewBooks ? 'La horqueta marca el camino. ' : 'Un arco con tres rayas. ') +
          'Guardemos la orden. Oigo tres golpes en el muelle y hay viajeros junto a la rueda rota. Solo nos dará tiempo a una parada.',
        [
          ['Investigar el muelle', () => depart('dock')],
          [
            'Recuperar el carro',
            () => {
              b.errand = 'repair';
              step(
                'repair',
                'animal',
                'El animal tiene la cincha enredada. Hay que dejarle una salida.',
              );
              repair();
            },
          ],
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
    function step(key, phase, text) {
      b[key] = phase;
      note(text);
      hud();
    }
    function visit(id) {
      if (river.target(state)?.[0] !== id) return;
      if (id === 'post') {
        step(
          'rescue',
          'rigged',
          'Elara ha fijado el cabo al poste. Vuelve al arriero con la palanca.',
        );
        say('Elara', 'Yo sostengo la cuerda. Apoya la palanca contra la viga cuando baje el agua.');
      } else if (id === 'axle') {
        step('repair', 'chocked', 'La rueda está calzada. Coloca el eje desde el otro lado.');
      } else if (id === 'mount') {
        say('El eje', 'La muesca de la madera coincide con el cubo de la rueda.', [
          [
            'Encajar el eje y asegurar la rueda',
            () => {
              b.repair = 'mounted';
              depart('medicine', true);
            },
          ],
          [
            'Retirar el calzo y salvar las medicinas',
            () => {
              b.repair = 'partial';
              depart('medicine');
            },
          ],
        ]);
      } else if (id === 'freeDriver') dock();
    }
    function dock() {
      if (b.errand !== 'dock' || state.place !== 'embarcadero') return;
      if (b.rescue === 'free') return fragment();
      const rope = ['Tender la cuerda de salida y retirarse', () => finish('rope')];
      if (b.rescue === 'post')
        return say('Elara', 'La palanca cuelga del poste seco al oeste. El cabo sigue suelto.');
      if (b.rescue === 'rigged')
        return say('El arriero', 'Cuando afloje el agua, tira. Yo sacaré la pierna.', [
          ['Levantar la viga con la palanca', release],
          rope,
        ]);
      if (b.rescue === 'signal') return leverage();
      const options = [['Pedir dos golpes y una pausa', signal], rope];
      if (!b.listened)
        options.push([
          'Escuchar · CD 12',
          async () => {
            const q = await skillCheck('Escuchar', 13, 4, 12);
            if (!q) return;
            b.listened = q.ok ? 'heard' : 'echo';
            if (q.ok) return signal();
            note('El eco repite los golpes sin pausa. Falta comprobar la señal.');
            say('Elara', 'El eco repite el ruido del agua. Probemos con una pausa.', [
              ['Pedir dos golpes y una pausa', signal],
              rope,
            ]);
          },
        ]);
      say('La baranda', 'Se oye hierro contra madera. Entre las vigas asoma una mano.', options);
      function signal() {
        step(
          'rescue',
          'signal',
          'El hombre responde con dos golpes y espera. El eje lo tiene atrapado.',
        );
        leverage();
      }
      function leverage() {
        const choices = [
          [
            'Usar palanca y cuerda',
            () => step('rescue', 'post', 'Busca la palanca en el poste seco al oeste del arriero.'),
          ],
          rope,
        ];
        if (!b.strain)
          choices.push([
            'Levantar el eje · Fuerza CD 12',
            async () => {
              const q = await skillCheck('Fuerza', -1, 0, 12);
              if (!q) return;
              if (q.ok) return release();
              b.strain = true;
              note('El eje no cede. Queda el poste de amarre.');
              leverage();
            },
          ]);
        say(
          'Elara',
          'Ha esperado la pausa. Es él. Podemos usar la palanca del poste seco.',
          choices,
        );
      }
      function release() {
        step(
          'rescue',
          'free',
          'El arriero se aparta de la viga. Queda decidir qué hacer con el fragmento.',
        );
        fragment();
      }
      function fragment() {
        const putOut = ['Apagar el fragmento', () => finish('guide')];
        say(
          'El arriero',
          'Ya puedo salir. Os enseñaré la senda de los juncos para cuando vuelvan los cautivos.',
          [
            putOut,
            [
              'Contener otro pulso',
              () =>
                say(
                  'El embarcadero',
                  'El agua se arquea sobre el recipiente. La voz vuelve a llamarte.',
                  [['Cerrar la tapa al bajar el agua', () => finish('sealed')], putOut],
                ),
            ],
          ],
        );
      }
    }
    function repair() {
      const medicineOnly = [
        'Recuperar solo las medicinas',
        () => {
          b.repair = 'partial';
          depart('medicine');
        },
      ];
      if (b.repair === 'animal')
        return say('La cincha', 'El animal tira de la lona. El talud deja un paso libre.', [
          [
            'Apartarse y dejarle paso',
            () => {
              step('repair', 'clear', 'El animal se ha apartado. La rueda queda al descubierto.');
              repair();
            },
          ],
          medicineOnly,
        ]);
      if (b.repair === 'clear')
        return say(
          'La rueda',
          'Bajo la lona hay un eje de repuesto. Primero hay que calzar la rueda suelta.',
          [
            [
              'Preparar el montaje a mano',
              () => step('repair', 'wheel', 'Calza la rueda junto al costado derecho del carro.'),
            ],
            medicineOnly,
            [
              'Ajustar el eje · Artesanía CD 12',
              async () => {
                const q = await skillCheck('Artesanía', 1, 3, 12);
                if (!q) return;
                b.repair = q.ok ? 'mounted' : 'failed';
                note(
                  q.ok
                    ? 'La rueda gira sobre el eje nuevo.'
                    : 'El ajuste falló. La caja de medicinas sigue intacta.',
                );
                depart('medicine', q.ok);
              },
            ],
          ],
        );
      say('La rueda', summary(), [medicineOnly, ['Continuar el montaje', () => {}]]);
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
          (reviewBooks
            ? ' Esa horqueta de ramas no es la del dibujo. Sigamos las huellas de las ruedas.'
            : '') +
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
      if (b.errand === 'repair') return 'Recupera la caja y asegura el eje en el claro.';
      if (b.errand === 'dock' && b.rescue)
        return {
          post: 'Recoge la palanca del poste seco.',
          rigged: 'Usa la palanca junto al arriero.',
          signal: 'El arriero ha respondido.',
          free: 'El arriero está libre. Revisa el fragmento.',
        }[b.rescue];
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
    return { proof, cart, summary, dock, medicine, visit };
  }
  river.target = ({ place, book2: b }) => {
    if (!b || b.route) return;
    if (place === 'embarcadero' && b.errand === 'dock') {
      if (b.rescue === 'post') return ['post', 'Fijar la cuerda al poste', 1050, 520];
      if (b.rescue === 'rigged') return ['freeDriver', 'Liberar al arriero', 1230, 505];
    }
    if (place === 'bosque' && b.errand === 'repair') {
      if (b.repair === 'wheel') return ['axle', 'Calzar la rueda', 654, 578];
      if (b.repair === 'chocked') return ['mount', 'Montar el eje', 549, 487];
    }
  };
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
