# dev-ui — giao diện thử cho backend-split

Frontend giả, chỉ chạy lúc dev, **không bao giờ deploy**. Dùng để nhìn tận mắt những thứ test tự động khó thấy: stream
có đến dần không, UIMessage hiện ra sao, phân trang có trùng/hụt không, refresh token giữa nhiều tab có đúng không.

Dựng bằng React 19 + **Vercel AI SDK v6** (`useChat`), cùng thư viện FE thật đang dùng. Ghim đúng `ai@6.0.0` vì test
parser của FE thật ghim bản này. Nhật ký: [docs/journal/024-dev-ui.md](../docs/journal/024-dev-ui.md).

## Chạy

```bash
# ở thư mục gốc repo
pnpm install                 # cài cả backend lẫn dev-ui (pnpm workspace)
pnpm docker:up               # postgres + redis của backend
pnpm db:migrate && pnpm db:seed
pnpm db:seed:showcase        # dữ liệu mẫu: 13 tin golden + 45 tin tiếng Việt (chưa có API ghi tin trước W4)
pnpm dev                     # backend :3000
pnpm dev-ui                  # http://localhost:5173 — đăng nhập dev@example.local / dev-password-123
```

- Vite chuyển `/api` sang backend (mặc định `http://localhost:3000`, đổi bằng `DEV_UI_API_TARGET`). Trình duyệt chỉ thấy
  một origin nên không dính CORS.
- Muốn thử CORS thật của backend: đặt `VITE_API_BASE_URL=http://localhost:3000/api/v1` (file `dev-ui/.env.local`) và
  `CORS_ORIGINS=http://localhost:5173` cho backend.
- `pnpm dev-ui:verify` (hoặc `pnpm verify` ở gốc, đã gồm dev-ui): typecheck + lint + test + luật phụ thuộc + build.

## Màn hình và cần nhìn gì

| Màn hình | Route backend | Nhìn gì |
|---|---|---|
| **Conversations** (trái) | A7, A9, PJ1–PJ7 | tạo/tìm (tìm có dấu), lọc theo project, "Load more" kèm `page/totalPages · total` |
| **Conversations** (giữa, tab *Thread*) | A10 `format=ui-message`, A30–A34, A12a | từng tin qua validator của `ai@6.0.0` (tin bị từ chối viền đỏ, ghi lý do); bật/tắt 3 cờ rich; page size 5 để soi ranh giới trang; fork rồi *replay* phải ra 200 cùng conversation con; chấm sao feedback |
| **Conversations** (giữa, tab *Stored rows*) | A10 `include=feedback` | cột `seq` để thấy thứ tự và lỗ hổng; đảo `sort` |
| **Conversations** (phải) | A36–A42 | thêm task, đổi trạng thái, % tiến độ, `planLifecycle` của conversation đổi theo |
| **Engine stream** | `POST /dev/engine/turns` | gõ tin + marker `[mock:*]`; bên trái `useChat` hiển thị, bên phải từng event V3 với `+ms` và khoảng cách; `[mock:slow]` phải thấy event đến rải rác chứ không dồn cục |
| **Session** | A2–A5 | đếm ngược access token; *Break* rồi gọi `/users/me` ⇒ một 401, một refresh, gọi lại thành công; *Replay old refresh token* ⇒ 401 `refresh_token_reused` và cả chuỗi bị thu hồi; mở 2 tab để thấy chỉ một tab refresh |

Gửi tin nhắn thật vào conversation phải chờ W4 (A14/A27a). Khi đó chỉ đổi transport của `useChat` (xem dưới).

## Kiến trúc (đọc code bắt đầu từ đây)

Bốn tầng, phụ thuộc chỉ đi từ ngoài vào trong — cùng ý với backend (`modules/<x>/public-api.ts`):

```text
src/
  main.tsx                 mount React, gọi wire()
  app/                     composition root — nơi DUY NHẤT nối các mảnh với nhau
    wiring.ts              http client ← session (port TokenProvider), lắng nghe tab khác, QueryClient
    router.tsx             mọi route; mọi trang trừ /login cần session
    Layout.tsx, App.tsx, styles.css
  pages/                   mỗi route một file, CHỈ ghép feature (không gọi API)
  features/<x>/            một mảng nghiệp vụ, khớp module backend
    api.ts                 gọi HTTP — chỗ duy nhất của feature biết URL
    hooks.ts               TanStack Query: cache, phân trang, mutation + làm mới cache
    *.tsx                  component
    index.ts               public API — feature/trang khác chỉ import từ đây
  shared/                  không biết feature nào
    api/contract.ts        kiểu dữ liệu LẤY THẲNG từ backend (type-only)
    api/http-client.ts     fetch + envelope + bearer + thử lại 1 lần sau 401
    api/query-keys.ts      key cache của mọi feature (để feature này làm mới cache feature kia mà không import nhau)
    api/ndjson.ts, envelope.ts, http.ts, config.ts, format.ts, ui/
```

| Feature | Khớp module backend | Ghi chú |
|---|---|---|
| `auth` | identity | `session-store.ts` không phụ thuộc React: refresh **single-flight** trong tab (chung một promise) và giữa các tab (Web Locks + đọc lại localStorage) vì refresh token dùng một lần, dùng lại là bị thu hồi cả chuỗi |
| `conversations` | conversations | danh sách, header, nút fork |
| `messages` | messages | `to-chat-message.ts` chạy từng tin qua `safeValidateUIMessages` của AI SDK; `MessageParts.tsx` vẽ part cho cả lịch sử lẫn stream |
| `feedback`, `projects`, `task-plans` | cùng tên | |
| `engine-playground` | dev-tools | `useChat` + transport tự viết cho route dev; `v3-to-ui-chunks.ts` là bộ chiếu **tạm** V3 → AI SDK |

Luật được máy canh (`pnpm --filter dev-ui test:architecture`, file `.dependency-cruiser.cjs`):

1. `shared/` không import feature/page/app.
2. Feature dùng feature khác chỉ qua `index.ts`; page/app cũng vậy.
3. Feature không import page/app; page không import app.
4. Chỉ `shared/api/contract.ts` được chạm code backend (`../src`), và chỉ **import type** ⇒ bundle không chứa code
   backend, nhưng backend đổi view/schema thì `pnpm typecheck` của dev-ui đỏ ngay.

Ví dụ tách tầng: nút feedback và nút fork nằm dưới mỗi tin assistant, nhưng `messages` không biết hai feature đó —
`pages/ChatPage.tsx` truyền chúng vào qua `renderActions`.

### Đến W4 đổi gì

`features/engine-playground/playground-transport.ts` là chỗ duy nhất thay: dùng `DefaultChatTransport` của AI SDK trỏ vào
`/conversations/{id}/chat` (A27a), backend tự chiếu V3 → AI SDK (GEN-06). Khi đó xoá `v3-to-ui-chunks.ts`.

## Test

`pnpm --filter dev-ui test` (Vitest, chạy trong Node):

- `messages/to-chat-message.test.ts`: 65 ca golden UIMessage của backend (sinh từ Python) qua validator `ai@6.0.0`.
  Một ca bị từ chối có chủ đích, khoá lại bằng danh sách `KNOWN_REJECTED` (TC-75).
- `engine-playground/v3-to-ui-chunks.test.ts`: **mock Engine thật của backend** → bộ chiếu tạm → `readUIMessageStream`
  của AI SDK, cho từng marker.
- `auth/session-store.test.ts`: refresh single-flight, tab khác refresh trước, 401 kết thúc phiên.
- `shared/api/http-client.test.ts`: envelope, query, thử lại sau 401.

Test được chạy code backend thuần (mock Engine) nên dùng `tsconfig.test.json` có kiểu Node; code chạy trên trình duyệt
(`tsconfig.json`) không có.
