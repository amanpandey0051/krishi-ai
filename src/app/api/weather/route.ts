import { fetchWeatherForecast } from "@/lib/weather";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const latitude = Number(body.latitude);
    const longitude = Number(body.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return Response.json({ error: "Invalid latitude or longitude coordinates." }, { status: 400 });
    }

    const snapshot = await fetchWeatherForecast(latitude, longitude);
    return Response.json(snapshot);
  } catch (error) {
    console.error("Weather fetch error:", error);
    return Response.json({ error: "Unable to retrieve weather forecast." }, { status: 502 });
  }
}
