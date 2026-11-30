const temperature = document.getElementById("temperature");
const humidity = document.getElementById("humidity");
const status = document.getElementById("status");
const updated = document.getElementById("updated");
const format = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 1 });

async function readSensor(path) {
  const response = await fetch(path, {
    cache: "no-store",
    signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) throw new Error("Error HTTP " + response.status);
  const text = (await response.text()).trim();
  const value = Number(text);
  if (text === "" || !Number.isFinite(value)) throw new Error("Lectura inválida");
  return value;
}

async function updateReadings() {
  try {
    const [degrees, relativeHumidity] = await Promise.all([
      readSensor("/temperature"),
      readSensor("/humidity")
    ]);
    temperature.textContent = format.format(degrees);
    humidity.textContent = format.format(relativeHumidity);
    const now = new Date();
    updated.textContent = now.toLocaleTimeString("es-CO");
    updated.dateTime = now.toISOString();
    status.textContent = "Lecturas en vivo · actualización cada 10 s";
  } catch {
    status.textContent = "No se pudieron obtener lecturas del ESP32. Reintentando…";
  }
}

if (location.protocol === "file:") {
  status.textContent = "Vista previa. Abre la página desde la IP del ESP32 para ver las lecturas.";
} else {
  updateReadings();
  setInterval(updateReadings, 10000);
}
