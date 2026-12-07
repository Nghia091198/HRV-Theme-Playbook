# Job {id} — {tên unit}

## Mục tiêu
{một câu}. Mẫu chốt: `themes/{slug}/design-confirmed/{NN-file}.jpg` (mở và đối chiếu).

## Spec số đo (từ design/spec/{mẫu}.json — phải khớp, sai số ±2px)
| ref | font | cỡ / line-height | màu | khoảng cách | radius | kích thước |
|---|---|---|---|---|---|---|

## File
- Sửa / tạo (chỉ những file này): …
- Đọc tham khảo (không sửa): …
- Settings: ghi mảnh `themes/{slug}/groups/{group}.json` (không sửa settings_schema / settings_data).
- CSS chặn hiển thị (nếu cần): `themes/{slug}/jobs/{id}/out/critical.css`.
- Map ref → selector: `themes/{slug}/design/spec/{unit}.map.json` (`{ "ref": "selector duy nhất trong trang" }`).

## Ràng buộc (trích, bắt buộc)
- Haravan Liquid: không `{% render %}`, `{% liquid %}`, `{% schema %}`; snippet gọi `{% include %}`.
- Liquid render markup; JS chỉ tăng cường. Ảnh setting qua `render-img` với id setting.
- Chữ từ settings có `setting-id`. Class `fox-*`. Không comment giải thích code.
- …(chỉ thêm ràng buộc liên quan unit)

## Tự kiểm trước khi kết thúc
```
node scripts/check-liquid-blocks.mjs --theme=themes/{slug}/theme
node scripts/check-js-syntax.mjs <từng file .js đã sửa>
```

## Kết quả: ghi `.job/result.json`
{"status":"done|blocked","files":["…mọi file đã đổi…"],"checks":[{"cmd":"…","result":"…"}],"notes":"…","risks":["…"]}
