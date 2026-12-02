import json
import re
import unicodedata
from items_src import ITEMS, PK, REF

BATCH = "batch-foxsp-v2"
ROLE = {"hero": "hero", "xanh-hero": "hero", "open": "open", "spread": "spread", "texture": "texture", "use": "use", "gift": "gift"}


def slug(text):
    text = text.replace("đ", "d").replace("Đ", "D")
    text = unicodedata.normalize("NFD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^A-Z0-9]+", "", text.upper())


def body(item):
    parts = [f"<p>{item['intro']}</p>", f"<h3>Hương vị</h3><p>{item['taste']}</p>"]
    if item.get("inside"):
        parts.append("<h3>Trong hộp có</h3><ul>" + "".join(f"<li>{x}</li>" for x in item["inside"]) + "</ul>")
    parts.append("<h3>Bảo quản</h3><p>Để nơi khô ráo, tránh nắng trực tiếp; đậy kín từng món sau khi mở.</p>")
    parts.append(f"<h3>Gợi ý tặng</h3><p>{item['gift']}</p>")
    return "".join(parts)


items, products, scenes = {}, [], {}
for item in ITEMS:
    key = item["key"]
    items[key] = {"pk": PK[item["pk"]], "reference": REF.get(item["ref"]) if item["ref"] else None, "scenes": item["scenes"]}
    variants = []
    for variant in item["variants"]:
        entry = dict(variant)
        entry["sku"] = f"FOXSP-{key}-{slug(variant['option1'])}"
        variants.append(entry)
    products.append({
        "item_key": key, "title": item["title"], "handle": item["handle"], "product_type": item["type"],
        "vendor": "FOX Specialty", "tags": [BATCH],
        "options": [{"name": item["option"], "values": [v["option1"] for v in item["variants"]]}],
        "variants": variants,
        "seo_title": f"{item['title']} – Quà tặng FOX Specialty",
        "seo_description": item["intro"][:160],
        "body_html": body(item), "checkpoint": "PLANNED",
    })
    for sid in item["scenes"]:
        scenes[f"{key}/{sid}"] = {"item_key": key, "variant_key": sid.split("-")[0] if sid == "xanh-hero" else "default",
                                  "scene_id": sid, "role": ROLE[sid], "qc_status": "PLANNED", "attempts": [],
                                  "upload_status": "PENDING", "haravan_id": None}

manifest = {"batch_id": BATCH, "scenes": scenes, "scene_signatures": {}, "products": products}
json.dump(items, open("out/items.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
json.dump(products, open("out/products.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
json.dump(manifest, open("out/manifest.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
json.dump({"scene_ledger": {}}, open("out/visual-spec.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print(len(products), "products", len(scenes), "scenes")
