export default {
  async fetch(request: Request, env: any) {
    return new Response(
      JSON.stringify(await getValue(env)),
      {
        headers: { "content-type": "application/json" }
      }
    );
  },

  async scheduled(event: any, env: any) {
    await updateValue(env);
  }
};


async function updateValue(env: any) {
  let value: any = null;

  try {
    // Try Peeonauts live data first
    const r1 = await fetch("https://peeonauts.com/api/status.json");
    if (r1.ok) {
      const data = await r1.json();
      value = data?.urineTankPercentage;
    }
  } catch {}

  // fallback → your Render API
  if (!value) {
    try {
      const r2 = await fetch("https://iss-urine-api.onrender.com/urine");
      const json = await r2.json();
      value = json.urineTankPercentage;
    } catch {}
  }

  if (value) {
    await env.URINE_TANK.put("value", value.toString());
  }
}


async function getValue(env: any) {
  const saved = await env.URINE_TANK.get("value");

  if (!saved) {
    return {
      status: "loading",
      message: "No data cached yet – wait a minute."
    };
  }

  return {
    urineTankPercentage: Number(saved),
    source: "Cloudflare Worker Cache"
  };
}
