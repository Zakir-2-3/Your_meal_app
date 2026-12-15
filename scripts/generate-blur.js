const { createClient } = require("@supabase/supabase-js");
const sharp = require("sharp");
const { loadEnvConfig } = require("@next/env");

loadEnvConfig(process.cwd());

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local",
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey);

async function generateBlur() {
  console.log("Fetching products without blur...");
  const { data: products, error } = await supabase
    .from("products")
    .select("id, image")
    .is("image_blur", null);

  if (error) {
    console.error("Fetch error:", error);
    process.exit(1);
  }

  if (!products.length) {
    console.log("All products already have blur. Nothing to do.");
    return;
  }

  console.log(`Found ${products.length} products`);

  for (const p of products) {
    try {
      console.log(`[${p.id}] processing...`);

      const res = await fetch(p.image);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());

      const blurBuf = await sharp(buf)
        .resize({ width: 16 })
        .webp({ quality: 20 })
        .toBuffer();

      const dataUri = `data:image/webp;base64,${blurBuf.toString("base64")}`;

      const { error: updErr } = await supabase
        .from("products")
        .update({ image_blur: dataUri })
        .eq("id", p.id);

      if (updErr) throw updErr;
      console.log(`[${p.id}] OK (${dataUri.length} chars)`);
    } catch (e) {
      console.error(`[${p.id}] FAILED:`, e.message);
    }
  }

  console.log("Done.");
}

generateBlur();
