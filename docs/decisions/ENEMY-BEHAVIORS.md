# Comportamientos enemigos experimentales

## Contrato

Los enemigos ya declaran un identificador `behavior` en sus variantes. La rama
experimental lo resuelve únicamente cuando `Battle.setExperimentalTactics(true)`
está activo; sin esa marca el motor mantiene los patrones publicados.

## Primera tanda implementada

| ID | Enemigo | Aviso | Resolución |
| --- | --- | --- | --- |
| `spore` | Bruto micelial | Nube de esporas | Daño de área reducido por defensa activa a cada aliado vivo |
| `web` | Araña umbría | Telaraña umbría | Marca al objetivo y aplica ralentización ATB cuando corresponde |
| `charge` | Jabalí de hierro | Embestida | Se acerca y ejecuta un golpe con potencia adicional |

Todos los comportamientos tienen una ventana de un turno, se registran en el log y
se resuelven una sola vez. El enfriamiento evita encadenarlos sin respuesta.

## Pendiente

`water`, `haste`, `bleed`, `mirror`, `bell`, `burn`, `curse`, `guard`, `mine`,
`root`, `copper`, `reflect`, `frost`, `rune`, `ash` y `ember` continúan declarados
como datos de variante, pero aún usan los patrones existentes. Su implementación
requiere una revisión de balance y telegráficos antes de activarse.
