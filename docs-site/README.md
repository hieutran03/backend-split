# docs-site — trang đọc tài liệu

Trang web chạy trên máy để đọc mọi tài liệu của repo ở một chỗ: PLAN, nhật ký chức năng, spec (bản sao artifact),
tài liệu tra cứu, thuật ngữ. Dựng bằng [VitePress](https://vitepress.dev) (Vue). Chỉ dùng khi dev, không deploy.

```bash
pnpm docs:dev      # http://localhost:5174, tự tải lại khi sửa file .md hoặc PLAN
pnpm docs:build    # build + kiểm link (nằm trong pnpm verify)
```

Không có nội dung riêng: mỗi trang là chính file `.md` trong repo, đường dẫn giữ nguyên
(`docs/PLAN.md` → `/docs/PLAN`, `docs/journal/005-….md` → `/docs/journal/005-…`). Sửa tài liệu thì sửa file trong `docs/`,
trang tự cập nhật. Link tương đối giữa các file vẫn là link GitHub/VS Code bình thường, không cần cú pháp riêng.

## Có gì

| Phần | Lấy từ đâu |
|---|---|
| Thanh trên, sidebar "Bắt đầu", "Thiết kế", "Tra cứu" | khai báo trong [.vitepress/config.mts](.vitepress/config.mts) |
| Sidebar "Nhật ký chức năng" | tiêu đề `#` của từng `docs/journal/NNN-*.md`, chia cụm 10 xổ xuống; nhãn "chờ" lấy từ cột Trạng thái của [journal/README.md](../docs/journal/README.md); nhãn đợt (W1, Nền tảng…) là bảng của [PLAN](../docs/PLAN.md) chứa việc đầu tiên ở cột Task. Danh sách đọc bằng `.vitepress/lib/journals.ts` |
| Trang `/nhat-ky` (lọc theo đợt) | `pages/nhat-ky.md` + `JournalIndex.vue`, cùng danh sách với sidebar; bộ lọc trên URL: `?dot=W1&status=cho-duyet&q=fork` |
| Sidebar "Spec" và trang `/spec` | mục lục của [docs/spec/chatbot-backend-split.html](../docs/spec/README.md); trang `/spec` hiện file đó toàn màn hình, `#id` trên thanh địa chỉ đi theo mục đang xem |
| Trang `/tien-do` | đếm trạng thái `[x] [r] [~] [!] [ ]` trong các bảng của [PLAN](../docs/PLAN.md) lúc build ([.vitepress/theme/plan.data.ts](.vitepress/theme/plan.data.ts)); hàng đợi duyệt gom theo nhật ký |
| Tìm kiếm (Ctrl+K) | tìm cục bộ trên mọi trang |

Trang riêng của site (trang chủ, `/spec`, `/tien-do`) nằm ở `docs-site/pages/` và chỉ dùng link tuyệt đối (`/docs/PLAN`),
vì VitePress tính link tương đối của các trang này theo đường dẫn đã đổi tên.

## Link được xử lý thế nào

- Link tới file `.md` là trang ⇒ để VitePress xử lý. Trang là: mọi `.md` trong `docs/`, `README.md`, `AGENTS.md`,
  `dev-ui/README.md`, `docs-site/README.md`.
- Link tới `docs/spec/chatbot-backend-split.html#id` ⇒ trang `/spec#id`.
- Link tới file khác trong repo (`src/…ts`, `*.sql`, thư mục…) ⇒ `vscode://file/…`, bấm là mở trong VS Code (có dấu ↗);
  `#L42` thành dòng 42.
- Heading id theo kiểu GitHub/VS Code (giữ chữ tiếng Việt có dấu, bỏ dấu câu), nên `#điểm-tranh-cãi` đúng ở cả ba nơi.

`pnpm docs:build` báo lỗi và dừng khi:

1. link tới trang không có (kiểm sẵn của VitePress; link `localhost` được bỏ qua);
2. link tới file trong repo không có;
3. link có `#mục` mà trang đích không có mục đó — kể cả `#id` của spec, `#seq-…` (sơ đồ) và `#ar-…` (route mục 3b).

## Giới hạn

- Link `vscode://` chứa đường dẫn tuyệt đối của máy đang build; chỉ dùng trên máy đó. Bản build không để chia sẻ.
- Trang `/spec` cần file HTML phục vụ riêng (`/raw/chatbot-backend-split.html`): lúc dev do một plugin Vite trả, lúc
  build được chép vào `dist/raw/`.
- Trong `.md`, chữ dạng `<tên>` nằm ngoài code là thẻ HTML: GitHub và VS Code ẩn nó đi, còn VitePress dừng build với lỗi
  "Element is missing end tag". Viết nó trong code (giữa hai dấu backtick).
- File `.md` trong `src/`, `test/`, `scripts/`, `.claude/` và `CLAUDE.md` không thành trang (`srcExclude` trong config).
