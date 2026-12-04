# Libro I · telemetría local de tiempos

`dist/telemetry.js` conserva un único registro local, acotado y sin red. La
telemetría se puede apagar con `CenizasTelemetry.setConsent(false)` y borrar
con `forget()`. Los eventos se descartan mientras el consentimiento está
apagado; no se guarda nombre, raza, clase ni otro identificador del jugador.

La API `timing(category,duration,meta)` permite registrar intervalos no
superpuestos por episodio, misión, exploración, diálogo, cinemática, combate,
inventario, pausa, inactividad, reintento y opcionales. La categoría debe
marcar también el origen (`human`, `automated` o `design`) para no confundir
presupuesto con tiempo efectivo.

La integración actual registra entradas y resultados de escena, misión,
cinemática y combate. El desglose completo por intervalo queda como tarea de
instrumentación de la sesión continua; no se declara medido hasta disponer de
un manifiesto con capturas y marcas de tiempo.
