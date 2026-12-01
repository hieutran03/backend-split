# 024 — Giao diện thử (dev-ui) bằng React + AI SDK v6

> Task: UI-01 · Ngày: 2026-12-01 · Trạng thái: chờ review

## Tóm tắt dễ hiểu

Có thêm một frontend giả ở thư mục `dev-ui/`, chỉ chạy trên máy dev, không bao giờ deploy. Mở trình duyệt là bấm được
mọi chức năng backend đã làm: đăng nhập, conversation, tin nhắn dạng UIMessage, feedback, fork, project, task plan, và
một trang xem stream của AI Engine (mock) đến dần từng event.

Nó dùng đúng thư viện FE thật đang dùng (Vercel AI SDK v6, `useChat`, ghim `ai@6.0.0`), nên khi trang thử hiển thị đúng
thì FE thật nhiều khả năng cũng hiển thị đúng. Nó còn đọc kiểu dữ liệu thẳng từ code backend: backend đổi hình dạng
response là typecheck của dev-ui báo lỗi ngay.

Ngay lần chạy đầu, test của dev-ui đã tìm ra một điểm: tin nhắn assistant có nội dung rỗng được chiếu thành UIMessage
không có part nào, và validator của AI SDK v6 từ chối nó (TC-75).

## Vấn đề cần giải quyết

Hiếu hỏi mock test có đủ không. Test bằng mock chỉ chứng minh "code gọi dependency đúng như mình tin". Có những thứ chỉ
nhìn mới thấy:

- stream có thật sự đến dần, hay bị proxy/gzip gom lại rồi trả một cục;
- UIMessage (MSG-02) hiện ra thế nào khi bật/tắt cờ rich;
- phân trang có trùng/hụt ở ranh giới trang không;
- refresh token dùng một lần: hai tab cùng refresh thì tab sau làm thu hồi cả chuỗi (A3).

Hiếu chọn hướng C trong ba hướng đã bàn (sửa Streamlit của Python / trang HTML thuần / React + AI SDK), và yêu cầu code
frontend chia kiến trúc rõ để đọc được.

## Đã giải quyết thế nào

- Một package mới `dev-ui` trong pnpm workspace của repo. Code backend không đổi gì; thêm một script seed dữ liệu.
- Kiến trúc bốn tầng giống tinh thần backend: `app → pages → features/<x> → shared`. Mỗi feature khớp một module backend
  và chỉ lộ ra qua `index.ts`, như `public-api.ts`. Có máy canh (dependency-cruiser) như `pnpm test:architecture`.
- Kiểu dữ liệu: `shared/api/contract.ts` re-export **type** của view và schema request từ `../src`. Không có code backend
  nào vào bundle (đã kiểm: build không chứa định danh nào của backend). Đổi tên `messageCount` trong view backend thử
  ⇒ `pnpm typecheck` của dev-ui báo lỗi ở `ConversationSidebar.tsx` (đã thử rồi hoàn lại).
- Trước W4 chưa có route chat thật. Trang **Engine stream** dùng `useChat` với một transport tự viết, gọi route dev
  `POST /dev/engine/turns` (trả V3 NDJSON) và chiếu tạm V3 → chunk AI SDK ngay trên trình duyệt. Đến W4 chỉ thay
  transport bằng `DefaultChatTransport` trỏ vào A27a; bộ chiếu tạm bị xoá.
- Chưa có API ghi tin nhắn, nên `pnpm db:seed:showcase` chèn hai conversation mẫu bằng SQL như `pnpm demo`: 13 input
  golden của MSG-02 và 45 tin tiếng Việt trong một project. Mỗi lần chạy chỉ thêm, không xoá/sửa gì; tất cả trong một
  transaction.

## Chi tiết kỹ thuật

### File chính

| File | Vai trò |
|---|---|
| `dev-ui/README.md` | cách chạy, bản đồ thư mục, màn hình nào nhìn gì |
| `dev-ui/src/shared/api/contract.ts` | chỗ duy nhất chạm backend, chỉ `export type` |
| `dev-ui/src/shared/api/http-client.ts` | envelope S1, query, bearer, thử lại 1 lần sau 401 qua port `TokenProvider` |
| `dev-ui/src/features/auth/session-store.ts` | phiên đăng nhập trong localStorage; refresh single-flight trong tab và giữa các tab |
| `dev-ui/src/features/messages/to-chat-message.ts` | từng tin qua `safeValidateUIMessages` của `ai@6.0.0` |
| `dev-ui/src/features/engine-playground/v3-to-ui-chunks.ts` | bộ chiếu **tạm** V3 → `UIMessageChunk` |
| `dev-ui/.dependency-cruiser.cjs` | 8 luật phụ thuộc |
| `scripts/seed-showcase.ts` | dữ liệu mẫu cho dev-ui |
| `pnpm-workspace.yaml`, `package.json` | thêm package `dev-ui`; lệnh `dev-ui`, `dev-ui:verify`, `db:seed:showcase`; `verify` gồm dev-ui (TC-76) |

Phiên bản: `ai@6.0.0` và `@ai-sdk/react@3.0.0` ghim cứng (bản React này phụ thuộc đúng `ai 6.0.0`); React 19.2,
react-router 7, TanStack Query 5, Vite 7, Vitest 4. Lockfile: các package của backend giữ nguyên phiên bản, chỉ đổi hậu
tố peer (esbuild/postcss giờ có trong workspace).

### Code then chốt

Refresh token dùng một lần (A3), nên mọi 401 trong một tab phải dùng chung một lần refresh, và tab đến sau phải nhận token
tab kia vừa xoay thay vì refresh lần nữa:

```ts
// features/auth/session-store.ts (rút gọn)
public renew(): Promise<string | null> {
  this.inFlight ??= this.runRefresh().finally(() => { this.inFlight = null; });
  return this.inFlight;
}
// trong runRefresh, sau khi lấy được Web Lock:
const stored = this.read();                       // tab khác có thể vừa xoay token
if (startedWith && stored.refreshToken !== startedWith) return stored.accessToken; // dùng luôn
```

Các tầng không phụ thuộc nhau: nút feedback và fork nằm dưới mỗi tin assistant nhưng feature `messages` không biết hai
feature đó; trang ghép chúng qua `renderActions`.

### Kết quả chạy thật (2026-12-01)

Backend build từ code hiện tại, cổng 3100, DB nháp `chatbot_demo` (vừa dựng lại bằng `pnpm demo`, 258/258 check), mock
Engine; dev-ui chạy `vite` cổng 5173, mọi call đi qua proxy của Vite. Script smoke gọi qua proxy:

```text
PASS  login via proxy  — status 200
PASS  conversation list has seeded data
PASS  Vietnamese title round-trips
PASS  ui-message (cờ tắt) validated by ai@6.0.0  — 13 messages, rejected: assistant:"   "
PASS  ui-message (cờ bật) validated by ai@6.0.0  — 13 messages, rejected: assistant:"   "
PASS  45 messages over 9 pages, -sequence, no gap/dup
PASS  search with Vietnamese diacritics  — 1 hit(s)
PASS  fork 201 then replay 200 with the same child  — 201 / 200
PASS  stream via proxy arrives incrementally  — 23 events, first at 3 ms, last at 8089 ms, terminal complete
PASS  refresh rotates, replay ⇒ 401 refresh_token_reused, chain revoked  — 200 / 401 / 401
10/10 passed
```

`pnpm dev-ui:verify`: typecheck (2 cấu hình) + lint + 88 test + luật phụ thuộc + build đều xanh. Ba luật phụ thuộc đã
thử cố ý vi phạm (shared → feature, chạm ruột feature khác, chạm `../src` ngoài `contract.ts`) và luật "contract chỉ
import type": đều báo lỗi.

## Cách thử

Xem [dev-ui/README.md](../../dev-ui/README.md#chạy). Ngắn gọn: `pnpm docker:up && pnpm db:migrate && pnpm db:seed &&
pnpm db:seed:showcase`, `pnpm dev`, `pnpm dev-ui`, mở http://localhost:5173, đăng nhập `dev@example.local` /
`dev-password-123`.

## Giới hạn & việc còn lại

- **Chưa mở bằng trình duyệt thật**: phiên này không có trình duyệt. Đã kiểm build, test, và mọi đường gọi backend qua
  proxy (kết quả trên); phần vẽ React (bố cục, CSS, tương tác) cần Hiếu mở xem.
- Chưa gửi được tin vào conversation thật: chờ W4 (A14/A27a, GEN-06).
- Bộ chiếu V3 → AI SDK trong `v3-to-ui-chunks.ts` chỉ để trang Engine stream chạy được trước W4. Tên chunk theo
  `ai_sdk_v6.py` của Python, payload rút gọn, mọi data part giữ trong tin (Python đánh `transient` cho vài loại). Không
  phải đặc tả của GEN-06.
- Text hiện nguyên văn (không render markdown) để thấy đúng thứ backend gửi, kể cả marker rich.
- Chưa có test e2e trên trình duyệt (Playwright); đáng thêm cho 2–3 kịch bản stream khi có W4.
- Ảnh trong tin golden trỏ tới URL mẫu, có thể không tải được: đó là dữ liệu, không phải lỗi giao diện.

## Điểm tranh cãi & quyết định

### TC-75 — Tin assistant rỗng chiếu thành UIMessage không có part nào

- **Bối cảnh:** tin assistant có `content` toàn khoảng trắng (ca golden "assistant blank content", sinh từ Python
  `get_conversation_messages_ai_sdk`) được chiếu thành `parts: []` ở cả 5 tổ hợp cờ. `validateUIMessages` của
  `ai@6.0.0` từ chối: "Message must contain at least one part". Đã kiểm trong `ai@6.0.0`: `useChat`/`AbstractChat`
  **không** tự validate lịch sử truyền vào; hàm này chỉ được gọi trong `createAgentUIStream` (phía server). Nên FE thật
  hiển thị tin này không vỡ; chỉ vỡ ở chỗ nào cố ý validate lịch sử (server làm theo mẫu của AI SDK, hoặc FE tự gọi).
- **Phương án:** A) giữ như Python (`parts: []`); B) thêm một text part rỗng `{type:'text', text:''}`; C) bỏ tin đó
  khỏi danh sách `format=ui-message`.
- **Đang chọn:** A, vì MSG-02 cam kết khớp từng byte với Python (65 test golden) và chưa thấy chỗ nào validate lịch sử.
  dev-ui hiện tin này viền đỏ kèm lý do; test của dev-ui khoá đúng một ca này (`KNOWN_REJECTED`).
- **Trạng thái:** tạm chọn, chốt khi Hiếu review. Nên hỏi lại khi làm A27a (W4) nếu route chat nhận lịch sử từ client.
- **Nếu đổi ý:** B hoặc C sửa `src/modules/messages/domain/ui-message/ui-message.ts`, cập nhật ca golden tương ứng
  (khác Python, ghi chú trong nhật ký 020), xoá dòng trong `KNOWN_REJECTED`.

### TC-76 — `pnpm verify` có chạy cả dev-ui không

- **Bối cảnh:** dev-ui đọc kiểu từ backend, nên backend đổi view sẽ làm typecheck của dev-ui đỏ. Nếu `verify` không chạy
  dev-ui, lỗi chỉ lộ khi ai đó mở dev-ui.
- **Phương án:** A) `verify` gồm `dev-ui:verify` (thêm khoảng 15 giây: typecheck, lint, 88 test, build); B) chỉ thêm
  typecheck của dev-ui; C) tách riêng, chạy tay.
- **Đang chọn:** A — hợp đồng vỡ phải đỏ ở cùng một lệnh mà AGENTS bắt chạy trước khi đánh `[r]`.
- **Trạng thái:** tạm chọn, chốt khi Hiếu review.
- **Nếu đổi ý:** sửa dòng `verify` trong `package.json` gốc.

### TC-77 — Kiểu dữ liệu của dev-ui lấy từ code backend hay từ OpenAPI

- **Bối cảnh:** FE thật không đọc được code backend; nó chỉ có Swagger (`/docs-json`). dev-ui nằm cùng repo nên chọn
  được.
- **Phương án:** A) `import type` từ view/schema của backend (một file `contract.ts`); B) sinh kiểu từ `/docs-json` bằng
  `openapi-typescript` — giống FE thật hơn và kiểm luôn Swagger, nhưng phải chạy backend để sinh, kiểu sinh ra khó đọc,
  thêm một bước; C) khai tay — dễ lệch.
- **Đang chọn:** A — không cần chạy gì để kiểm, đọc dễ, lệch là đỏ ngay. Swagger đã có `z.ZodType<View>` bắt lệch giữa
  schema và view (TC-16).
- **Trạng thái:** tạm chọn, chốt khi Hiếu review.
- **Nếu đổi ý:** thay `contract.ts` bằng file sinh từ OpenAPI và alias tên dễ đọc; bỏ alias `@shared/*`… trong
  `dev-ui/tsconfig.json`.

## Lịch sử phiên bản

| Phiên bản | Ngày | Thay đổi | Lý do |
|---|---|---|---|
| v1 | 2026-12-01 | Bản đầu: dev-ui (React + AI SDK v6), seed showcase, TC-75–77 | Hiếu chọn hướng C để kiểm bằng mắt những gì mock không thấy |

## Gợi ý review

- Mở dev-ui, đi theo bảng "Màn hình và cần nhìn gì" trong README của dev-ui; trang Session thử với 2 tab.
- Đọc code theo thứ tự: `app/wiring.ts` → `shared/api/contract.ts` → một feature (`features/projects` ngắn nhất) →
  `pages/ChatPage.tsx`.
- TC-75: có cần đổi trước W4 không. TC-76: 15 giây thêm vào `verify` có chấp nhận được không.
