export interface WeatherSnapshot {
  temperatureC?: number;
  humidityPercent?: number;
  precipitationMm?: number;
  maxPrecipitationProb24h?: number;
  forecastTime?: string;
  isSimulated?: boolean;
  summary: string;
}

export async function fetchWeatherForecast(
  latitude: number,
  longitude: number
): Promise<WeatherSnapshot> {
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error("Invalid coordinates supplied.");
  }

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set("current", "temperature_2m,relative_humidity_2m,precipitation");
  url.searchParams.set("hourly", "precipitation_probability,precipitation");
  url.searchParams.set("forecast_days", "2");

  const response = await fetch(url.toString(), { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Weather provider returned HTTP ${response.status}`);
  }

  const data = await response.json();
  const current = data.current ?? {};
  const hourlyProb: number[] = data.hourly?.precipitation_probability ?? [];
  const next24hProb = hourlyProb.slice(0, 24);
  const maxProb = next24hProb.length > 0 ? Math.max(...next24hProb) : undefined;

  const temp = current.temperature_2m;
  const humidity = current.relative_humidity_2m;
  const precip = current.precipitation;
  const time = current.time ?? new Date().toISOString();

  const summary = `Observed at ${time}: Temperature ${temp ?? "N/A"}°C, Relative Humidity ${humidity ?? "N/A"}%, Current Precipitation ${precip ?? 0} mm${
    maxProb !== undefined ? `, Peak 24h Rain Probability ${maxProb}%` : ""
  }.`;

  return {
    temperatureC: temp,
    humidityPercent: humidity,
    precipitationMm: precip,
    maxPrecipitationProb24h: maxProb,
    forecastTime: time,
    isSimulated: false,
    summary,
  };
}

export function buildSimulatedWeather(params: {
  temperatureC: number;
  humidityPercent: number;
  precipitationMm: number;
}): WeatherSnapshot {
  const now = new Date().toISOString();
  return {
    temperatureC: params.temperatureC,
    humidityPercent: params.humidityPercent,
    precipitationMm: params.precipitationMm,
    forecastTime: now,
    isSimulated: true,
    summary: `[SIMULATED VIVA WEATHER — ${now}]: Temperature ${params.temperatureC}°C, Relative Humidity ${params.humidityPercent}%, Precipitation ${params.precipitationMm} mm.`,
  };
}
