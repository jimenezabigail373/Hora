/**
 * MICROSERVICIO DE HORA (versión Vercel Serverless)
 * ------------------------------------------------------------
 * Responsabilidad única: calcular la hora actual de un país
 * (a partir de su timezone IANA) y la diferencia horaria
 * respecto a Nicaragua. Misma lógica que el original Express.
 *
 * Endpoint:
 *   GET /api/hora?timezone=Asia/Tokyo
 */
const TIMEZONE_NICARAGUA = "America/Managua";

function obtenerOffsetMinutos(timezone, fecha = new Date()) {
  const fechaUTC = new Date(fecha.toLocaleString("en-US", { timeZone: "UTC" }));
  const fechaTZ = new Date(fecha.toLocaleString("en-US", { timeZone: timezone }));
  return (fechaTZ.getTime() - fechaUTC.getTime()) / (1000 * 60);
}

function obtenerHoraDeTimezone(timezone) {
  const ahora = new Date();

  const formateador = new Intl.DateTimeFormat("es-NI", {
    timeZone: timezone,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  const horaISO = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(ahora);

  return {
    timezone,
    fechaHoraLegible: formateador.format(ahora),
    horaExacta: horaISO,
    offsetMinutos: obtenerOffsetMinutos(timezone, ahora),
  };
}

module.exports = (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const { timezone } = req.query;

  if (!timezone) {
    return res.status(400).json({ error: "Debe enviar el parámetro 'timezone'" });
  }

  try {
    const horaPais = obtenerHoraDeTimezone(timezone);
    const horaNicaragua = obtenerHoraDeTimezone(TIMEZONE_NICARAGUA);

    const diferenciaHoras = (horaPais.offsetMinutos - horaNicaragua.offsetMinutos) / 60;

    res.json({
      pais: horaPais,
      nicaragua: horaNicaragua,
      diferenciaHoras: diferenciaHoras,
      mensajeDiferencia:
        diferenciaHoras === 0
          ? "Misma hora que Nicaragua"
          : diferenciaHoras > 0
          ? `${Math.abs(diferenciaHoras)} hora(s) ADELANTE de Nicaragua`
          : `${Math.abs(diferenciaHoras)} hora(s) ATRÁS de Nicaragua`,
    });
  } catch (error) {
    res.status(400).json({ error: `Timezone inválido: ${timezone}` });
  }
};
