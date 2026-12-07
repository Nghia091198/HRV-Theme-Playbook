# AGENTS.md — Haravan Theme Playbook

Repo này dựng theme Haravan mới từ một theme nền đã bán (`base-theme/`, FOX ActiveWear v2.000) theo quy trình có kiểm
soát. Áp dụng cho mọi agent (Claude Code, Codex…).

## 1. Điểm vào

| Yêu cầu của user | Làm gì |
|---|---|
| "Tạo theme", "làm cho tôi một theme", "dựng theme mới" | Đọc **`playbook/ORCHESTRATOR.md`** trước tiên; phiên chính là orchestrator, giao từng giai đoạn cho agent `delivery` (`playbook/DELIVERY.md`) |
| Tiếp tục theme đang dựng | `node scripts/playbook-check.mjs --name=<slug>` rồi làm theo `next` |
| Sửa một chỗ trong theme đang dựng | Chỉ trong `themes/<slug>/`; đọc guide đúng chủ đề (mục 4) |
| Sửa `base-theme/`, `guides/`, `playbook/`, `scripts/` | Chỉ khi user yêu cầu rõ; chạy `npm test` và `playbook-check` sau khi sửa |

## 2. Cấu trúc repo

```text
base-theme/              theme nền (không sửa khi đang dựng theme mới)
src/critical-css/        nguồn critical.css của base
themes/<slug>/           mỗi theme mới: theme/, src/critical-css/, brand/, design/, groups/, reports/, progress.json
playbook/                ORCHESTRATOR, DELIVERY, phases.json, phases/*.md, templates/
guides/                  quy ước chuyên môn
scripts/                 công cụ settings / build / audit / playbook (mọi công cụ theme nhận --theme=<thư mục theme>)
tools/content-manager/   MCP đăng nội dung + script QA trên store (npm install riêng)
tests/                   npm test
```

## 3. Invariant (không bao giờ vi phạm)

1. **Haravan, không phải Shopify OS 2.0**: không `sections/`, không `{% liquid %}`, `{% echo %}`, `{% render %}`,
   `{% schema %}`; snippet gọi bằng `{% include %}`.
2. **Liquid render markup, JS chỉ tăng cường**: nội dung chính (tiêu đề, link, thông tin sản phẩm, slide) có trước khi JS
   chạy; không dựng khối UI lớn bằng chuỗi HTML trong JS.
3. **Settings v2**: `settings_schema.json` + `settings_data.json` là nguồn duy nhất; `settings.html` (nếu có) giữ như
   bản phát hành, không chỉnh. Ảnh setting đọc `settings[id]` qua `render-img`, không `asset_url`.
4. **Không sửa trực tiếp `assets/critical.css`**: sửa nguồn `src/critical-css/` rồi build.
5. **Đặt tên**: `cpn-*` asset dùng chung, tên tính năng cho asset riêng, `component-*` snippet dùng chung, `fox-*` cho
   class / ID / `data-*` / custom element, `FOX*` / `window.FOX` cho API JS; key settings không prefix `fox_`. Không tạo
   identifier `tyt`.
6. **Custom element**: guard trước khi define, đăng ký trong asset JS (không trong Liquid), không DOM nặng trong
   constructor, cleanup listener / observer / timer khi disconnect, khai báo `display` trong CSS.
7. **Slider**: chỉ slider core gọi `new Swiper(...)`; slide do Liquid render.
8. **Commerce**: mọi request giỏ hàng qua `FOX.cart` (`cart.js`); xử lý idle / loading / success / empty / error.
9. **Bảo mật**: không đưa token / secret vào theme, chat hay file; không chỉnh `.haravan-cli_local.json` khi không được
   yêu cầu; không `innerHTML` dữ liệu runtime không tin cậy.
10. **Trung thực**: không tuyên bố đã kiểm tra trên store / trình duyệt khi chưa đo; ghi rõ phần chưa kiểm tra.

## 4. Guide theo chủ đề

| Chủ đề | Guide |
|---|---|
| Kiến trúc, lớp, đặt tên | `guides/architecture.md` |
| Quy ước code JS / Liquid / HTML / CSS | `guides/coding-standard.md` |
| Đặc thù Haravan | `guides/haravan-guidelines.md` |
| Settings v2 | `guides/settings-v2-guide.md` |
| Tính năng chuẩn bắt buộc | `guides/core-features.md` |
| Contract component | `guides/component-library.md` |
| UI mới: tìm pattern trước | `guides/pattern-discovery.md` |
| Section cuộn | `guides/scroll-viewport.md` |
| Theme onepage (trang chủ trọng tâm, tính năng / hiệu ứng đặc trưng) | `guides/onepage-guide.md` |
| Ảnh, icon, logo | `guides/image-guide.md`, `guides/icon-guide.md`, `guides/brand-logo-guide.md` |
| Hiệu năng | `guides/performance.md` |
| Lỗi đã gặp | `guides/lessons-learned.md` |

Mâu thuẫn: invariant mục 3 → guide đúng chủ đề → playbook. Code trong theme là nguồn đúng khi guide mô tả khác; sửa guide
trong cùng task.

## 5. Quy trình mỗi thay đổi

Trước khi sửa: đọc file, tìm mọi nơi tham chiếu (class, selector, event, snippet, asset, key settings), kiểm tra thứ tự
nạp script / CSS và hành vi khi JS chưa sẵn sàng. **Trước khi tạo file mới**: báo đường dẫn, mục đích, caller / load
point, có deploy lên Haravan hay không; phát sinh file ngoài danh sách thì báo bổ sung.

Sau khi sửa: cú pháp, selector đúng scope, không define custom element hai lần, cleanup listener, trạng thái rỗng / một
item, mobile + desktop, bàn phím + ARIA, công cụ liên quan (`settings-validate`, `check-liquid-blocks`, audit). Báo cáo:
thay đổi, file đã sửa, đối chiếu file dự kiến / thực tế, kiểm tra đã chạy, rủi ro / phần chưa kiểm tra.

## 6. Agent

| Agent | Vai trò |
|---|---|
| phiên chính | orchestrator khi dựng theme (`playbook/ORCHESTRATOR.md`) |
| `delivery` | làm một giai đoạn theo `playbook/DELIVERY.md` |
| `code-mapper` | map read-only trước thay đổi cross-file / UI không nhỏ |
| `frontend-implementer` | implement phạm vi rõ |
| `haravan-reviewer` | review tương thích Haravan, regression |
| `ui-qc` | QA giao diện, responsive, accessibility, runtime |
| Kiro CLI (worker) | code unit theo gói job, chạy trong git worktree riêng (`playbook/AGENT-JOBS.md`) |
| Codex CLI (worker) | ảnh / sản phẩm / bài viết demo theo `content-prompts/` |

Không giao việc vụn chỉ để tạo nghi thức.
