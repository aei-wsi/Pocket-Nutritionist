// Kroger API proxy
// Handles OAuth2 client_credentials flow + product search
// Required env vars: KROGER_CLIENT_ID, KROGER_CLIENT_SECRET

let cachedToken = null;
let tokenExpiry = 0;

async function getKrogerToken() {
  if (cachedToken && Date.now() < tokenExpiry) return cachedToken;

  const credentials = Buffer.from(
    `${process.env.KROGER_CLIENT_ID}:${process.env.KROGER_CLIENT_SECRET}`
  ).toString("base64");

  const res = await fetch("https://api.kroger.com/v1/connect/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${credentials}`,
    },
    body: "grant_type=client_credentials&scope=product.compact",
  });

  if (!res.ok) throw new Error(`Kroger auth failed: ${res.status}`);
  const data = await res.json();
  cachedToken = data.access_token;
  tokenExpiry = Date.now() + (data.expires_in - 60) * 1000;
  return cachedToken;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { query, locationId = "70100487" } = req.body; // default: Kroger Round Rock TX
  if (!query) return res.status(400).json({ error: "query required" });

  try {
    const token = await getKrogerToken();

    // Search for products
    const searchRes = await fetch(
      `https://api.kroger.com/v1/products?filter.term=${encodeURIComponent(query)}&filter.locationId=${locationId}&filter.limit=5`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      }
    );

    if (!searchRes.ok) throw new Error(`Kroger search failed: ${searchRes.status}`);
    const searchData = await searchRes.json();

    const products = (searchData.data || []).map((p) => {
      const priceInfo = p.items?.[0]?.price;
      const size = p.items?.[0]?.size || "";
      return {
        name: p.description,
        brand: p.brand || "",
        price: priceInfo?.regular ? `$${priceInfo.regular.toFixed(2)}` : null,
        salePrice: priceInfo?.promo ? `$${priceInfo.promo.toFixed(2)}` : null,
        unit: size,
        upc: p.upc,
        inStock: p.items?.[0]?.fulfillment?.inStore ?? true,
        imageUrl: p.images?.find((i) => i.perspective === "front")?.sizes?.find((s) => s.size === "medium")?.url || null,
        url: `https://www.kroger.com/p/${p.description.toLowerCase().replace(/\s+/g, "-")}/${p.upc}`,
      };
    });

    return res.status(200).json({ store: "Kroger", products });
  } catch (err) {
    console.error("Kroger error:", err.message);
    return res.status(500).json({ error: err.message });
  }
}
