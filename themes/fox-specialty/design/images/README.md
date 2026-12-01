# Ảnh demo theo id setting — FOX Specialty

Mỗi dòng: ô `image_picker` trên editor → file cần upload. Upload thật ở bước 06.6 (playbook). Ảnh banner / section
sẽ được bổ sung ở bước 04.4 và tạo bằng Codex theo `content-prompts/05-banner-anh-setting.md` (bước 04.5).

## Thương hiệu (03.4)

| Id setting | Nhóm settings | File nguồn | Ghi chú |
|---|---|---|---|
| `logo` | 1. Thiết lập chung → Logo | `brand/02-lockup-ngang/*-header@2x.png` (bản **màu**, cho header nền ivory) | dùng bản @2x (≈444×184), PNG trong suốt |
| `favicon` | 1. Thiết lập chung → Favicon | `brand/05-favicon/favicon-32.png` | 32×32 PNG |

## Ảnh tĩnh của theme (không qua settings)

| File trong `theme/assets/` | Nguồn | Trạng thái |
|---|---|---|
| `share_fb_home.png` (ảnh chia sẻ trang chủ, `snippets/fb-open-graph-tags.liquid`) | `brand/06-mang-xa-hoi/og-share-1200x630.png` | chờ chép đè (agent không ghi được file nhị phân) |
