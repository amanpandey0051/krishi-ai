import { runDiagnosisPipeline } from "@/lib/diagnosis";
import { fetchWeatherForecast, buildSimulatedWeather, WeatherSnapshot } from "@/lib/weather";
import { supabaseAdmin } from "@/lib/supabase";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("image");
    const crop = String(form.get("crop") || "").trim();
    const growthStage = String(form.get("growthStage") || "").trim();
    const symptoms = String(form.get("symptoms") || "").trim();
    const language = form.get("language") === "hi" ? "hi" : "en";

    if (!crop) {
      return Response.json({ error: "Crop selection is required." }, { status: 400 });
    }

    if (!(file instanceof File)) {
      return Response.json({ error: "Leaf image is required." }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return Response.json({ error: "Use JPG, PNG, or WebP images only." }, { status: 415 });
    }

    if (file.size > MAX_BYTES) {
      return Response.json({ error: "Image exceeds 8 MB limit." }, { status: 413 });
    }

    // Handle live coordinates OR simulated viva weather
    let weather: WeatherSnapshot | null = null;
    const isSimulated = form.get("isSimulatedWeather") === "true";

    if (isSimulated) {
      const simTemp = Number(form.get("simTemp") ?? 25);
      const simHumidity = Number(form.get("simHumidity") ?? 70);
      const simRain = Number(form.get("simRain") ?? 0);
      weather = buildSimulatedWeather({
        temperatureC: simTemp,
        humidityPercent: simHumidity,
        precipitationMm: simRain,
      });
    } else {
      const latRaw = form.get("latitude");
      const lonRaw = form.get("longitude");
      if (latRaw && lonRaw) {
        const lat = Number(latRaw);
        const lon = Number(lonRaw);
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          try {
            weather = await fetchWeatherForecast(lat, lon);
          } catch (wErr) {
            console.warn("Weather fetch failed during diagnosis, continuing without weather:", wErr);
          }
        }
      }
    }

    const imageBytes = new Uint8Array(await file.arrayBuffer());

    const { visualAnalysis, retrievedEvidence, advisory } = await runDiagnosisPipeline({
      imageBytes,
      crop,
      growthStage,
      symptoms,
      weather,
      language,
    });

    // Persist analysis to Supabase if configured
    let analysisId: string = crypto.randomUUID();

    if (supabaseAdmin) {
      const { data: savedAnalysis, error: insertError } = await supabaseAdmin
        .from("crop_analyses")
        .insert({
          crop,
          growth_stage: growthStage || null,
          farmer_symptoms: symptoms || null,
          language,
          visual_report: visualAnalysis,
          advisory_json: advisory,
        })
        .select("id")
        .single();

      if (!insertError && savedAnalysis?.id) {
        analysisId = savedAnalysis.id;

        if (weather) {
          await supabaseAdmin.from("weather_snapshots").insert({
            analysis_id: analysisId,
            temperature: weather.temperatureC ?? null,
            humidity: weather.humidityPercent ?? null,
            precipitation: weather.precipitationMm ?? null,
            is_simulated: weather.isSimulated ?? false,
            forecast_time: weather.forecastTime ?? new Date().toISOString(),
          });
        }
      } else if (insertError) {
        console.error("Failed to save analysis to Supabase:", insertError.message);
      }
    }

    return Response.json({
      analysisId,
      visualAnalysis,
      weather,
      advisory,
      retrievedChunksCount: retrievedEvidence.length,
    });
  } catch (error) {
    console.error("Diagnosis pipeline error:", error);
    return Response.json(
      { error: "Failed to complete multimodal diagnosis. Check API keys and logs." },
      { status: 500 }
    );
  }
}
