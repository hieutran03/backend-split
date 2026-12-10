# 024 — Giao diện thử (dev-ui) bằng React + AI SDK v6

> Task: UI-01, UI-02, UI-03 · Ngày: 2026-12-01 (UI-03: 02/12) · Trạng thái: chờ review

## Đọc thêm

- **Trong [PLAN](../PLAN.md):** `UI-01`, `UI-02`, `UI-03` ở bảng "Song song".
- **Tài liệu repo:** [dev-ui/README.md](../../dev-ui/README.md) — cách chạy, từng màn hình, cấu trúc thư mục · [demo.md](../demo.md) — dựng DB nháp `chatbot_demo`.
- **Đọc trước:** [002](002-mock-ai-engine.md) mock Engine và marker — màn "Engine stream" gọi `POST /dev/engine/turns` · [020](020-ui-message-projection.md) UIMessage.
- **Spec:** [mục 4 · API migration](../spec/chatbot-backend-split.html#api) · [route nhóm AI SDK](../reference/route-mapping.md#ai-sdk-surface) — dạng dữ liệu FE thật dùng.

## Tóm tắt dễ hiểu

Có thêm một frontend giả ở thư mục `dev-ui/`, chỉ chạy trên máy dev, không bao giờ deploy. Mở trình duyệt là bấm được
mọi chức năng backend đã làm: đăng nhập, conversation, tin nhắn dạng UIMessage, feedback, fork, project, task plan, và
một trang xem stream của AI Engine (mock) đến dần từng event.

Nó dùng đúng thư viện FE thật đang dùng (Vercel AI SDK v6, `useChat`, ghim `ai@6.0.0`), nên khi trang thử hiển thị đúng
thì FE thật nhiều khả năng cũng hiển thị đúng. Nó còn đọc kiểu dữ liệu thẳng từ code backend: backend đổi hình dạng
response là typecheck của dev-ui báo lỗi ngay.

Ngay lần chạy đầu, test của dev-ui đã tìm ra một điểm: tin nhắn assistant có nội dung rỗng được chiếu thành UIMessage
không có part nào, và validator của AI SDK v6 từ chối nó (TC-75).

Bản v1.1 (UI-02) làm cho dev-ui dễ dùng hơn, không làm đẹp hơn. Mỗi cột cuộn riêng như app chat: thread mở ở tin mới
nhất, cuộn lên tự tải trang cũ mà không nhảy chỗ đang đọc. Mọi thao tác đều có phản hồi: toast báo thành công hay lỗi
kèm status và mã lỗi, xoá thì hỏi lại bằng hộp thoại. Đổi tên bằng cách bấm vào tên. Bộ lọc nằm trên URL nên tải lại
trang không mất. Khi backend tắt thì có dải báo đỏ ở đầu trang. Lần này dev-ui được chạy trên Chrome thật (headless).
Ba lỗi của bản v1 đã được sửa, trong đó hai lỗi do lần chạy đó tìm ra (xem "Kết quả chạy thật").

Bản v1.2 (UI-03) chỉnh phần nhìn một chút, UX giữ nguyên. Tin nhắn thành bong bóng chat: tin user ở bên phải, tin
assistant ở bên trái. JSON của backend gom vào nút `{ }` ở góc mỗi tin, không chiếm một dòng riêng. Ảnh không tải được
hiện thành ô "image did not load" thay cho biểu tượng ảnh vỡ. Loại event trong nhật ký stream tô màu theo nhóm. Danh
sách conversation gọn lại mỗi mục hai dòng. Cả hai chế độ sáng và tối đều đã chụp ảnh để kiểm.

## Vấn đề cần giải quyết

Hiếu hỏi mock test có đủ không. Test bằng mock chỉ chứng minh "code gọi dependency đúng như mình tin". Có những thứ chỉ
nhìn mới thấy:

- stream có thật sự đến dần, hay bị proxy/gzip gom lại rồi trả một cục;
- UIMessage (MSG-02) hiện ra thế nào khi bật/tắt cờ rich;
- phân trang có trùng/hụt ở ranh giới trang không;
- refresh token dùng một lần: hai tab cùng refresh thì tab sau làm thu hồi cả chuỗi (A3).

Hiếu chọn hướng C trong ba hướng đã bàn (sửa Streamlit của Python / trang HTML thuần / React + AI SDK), và yêu cầu code
frontend chia kiến trúc rõ để đọc được.

Sau bản v1, Hiếu nhận xét giao diện "chưa tốt lắm" và yêu cầu: không cần đẹp nhưng phải tốt cho UX (UI-02). Những chỗ
v1 làm khó người thử:

- cả trang cuộn chung: thread dài thì header và ô nhập trôi mất; mở conversation thì thấy tin cũ nhất, phải tự cuộn
  xuống tin mới;
- thao tác xong không có phản hồi; lỗi hiện ở hộp đỏ cạnh từng component, mỗi chỗ một kiểu, và chỉ hiện lỗi đầu tiên;
- đổi tên và xoá dùng `window.prompt`/`window.confirm`; xoá task (xoá hẳn) không hỏi lại;
- tìm kiếm phải nhấn Enter; tải lại trang là mất bộ lọc và tab đang mở;
- marker của Engine stream là chữ phải tự gõ, gõ nhiều marker kết thúc thì mock chỉ dùng một mà không báo;
- không biết backend đang tắt hay đang lỗi.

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

UX (UI-02), theo từng chỗ khó ở trên:

- **Bố cục:** ứng dụng chiếm đúng cửa sổ, mỗi cột tự cuộn (danh sách, thread, task plan, nhật ký event). Hẹp dưới 900px
  thì quay về một trang cuộn dọc.
- **Thread:** mở ở tin mới nhất. Cuộn lên đầu thì tự tải trang cũ hơn, giữ nguyên tin đang đọc. Vạch "page N" giữa các
  trang để vẫn soi được ranh giới. Cách xa đáy thì có nút "↓ Latest". Nút "Load older" vẫn còn.
- **Phản hồi:** thao tác thất bại nào cũng ra toast tên thao tác + `status code / reason` (TC-78). Toast lỗi không tự
  tắt và có nút Copy. Dữ liệu tải hỏng thì hiện tại chỗ, có nút Retry. Thanh chạy mảnh dưới top bar khi có request.
  Chỗ chờ tải hiện khung xám (skeleton), chỗ trống có câu nói nên làm gì.
- **Thao tác:** bấm vào tên conversation/project để sửa (Enter lưu, Esc huỷ). Xoá conversation, project, task đều qua
  hộp thoại nói rõ hậu quả (soft/hard delete), con trỏ đặt sẵn ở Cancel. Checkbox planning, ô project, checkbox và ô
  trạng thái task hiện ngay giá trị vừa chọn trong lúc chờ server. Bấm vào id thì copy cả UUID.
- **Tìm và lọc:** tìm theo từng chữ gõ (chờ 300 ms); `/` nhảy vào ô tìm, Esc xoá. `?project`, `?q`, `?view=rows` nằm
  trên URL. Danh sách tự tải trang sau khi cuộn tới cuối. Tuỳ chọn hiển thị (cờ capability, page size, cột task plan
  mở/đóng, lọc event) nhớ trong localStorage của trình duyệt.
- **Engine stream:** marker thành nút bật/tắt. Nhóm "ending" chỉ chọn được một (như mock: disconnect > error >
  interrupt > continuation). Enter gửi, Shift+Enter xuống dòng. Có nút "↻ Run again" (`regenerate()` của `useChat`).
  Chat và nhật ký event bám đáy khi đang ở đáy. Dòng kết thúc mỗi lượt ghi số event, thời gian, khoảng lặng dài nhất,
  và kết thúc bằng event nào; thiếu event kết thúc thì ghi rõ `stream_incomplete`. Lượt bị Stop hay lỗi mạng cũng có
  dòng kết thúc. Ẩn được heartbeat/delta; bấm một dòng để xem JSON.
- **Khác:** dải đỏ "The backend does not answer" kèm cách sửa khi `GET /health` (H9) hỏng, tự hết khi backend lên lại.
  Đăng nhập một chạm bằng user seed. Trang Session ghi lại 10 kết quả gần nhất và nói trước mỗi nút sẽ nhận gì. Tiêu đề
  tab trình duyệt theo trang/conversation, để mở nhiều tab vẫn phân biệt được.

Giao diện (UI-03), Hiếu yêu cầu "nâng cấp UI một chút" sau UI-02:

- **Tin nhắn:** bong bóng chat. Tin user canh phải, rộng tối đa 80%; tin assistant canh trái. Đầu tin có avatar nhỏ (U /
  AI), tên vai, id và thời gian. Nút `{ }` bật/tắt JSON của backend; nút Rate / Fork màu nhạt, rê chuột mới đậm lên.
- **Part:** tool thành một khung riêng có viền màu; nguồn (source) có viền xanh ngọc; reasoning in nghiêng. Ảnh không
  tải được thì hiện ô xám ghi "image did not load", rê chuột thấy URL. Các ca golden cố ý dùng URL mẫu nên trước đây
  chỉ thấy biểu tượng ảnh vỡ.
- **Nhật ký event:** tên loại event tô màu theo nhóm: tool/subagent xanh dương, sources/rich_items xanh ngọc, delta để
  chữ thường, heartbeat/run_start xám. Event kết thúc tô theo kết quả: `complete` xanh lá, `interrupt` và
  `continuation_available` vàng, `error` đỏ. Cột số căn phải. Màu lấy từ `eventTone()` trong `event-log-model.ts`,
  có test.
- **Danh sách conversation:** mỗi mục hai dòng. Badge `fork` giữ nguyên chữ; badge tên project tự cắt khi hết chỗ. Mục
  đang mở có vạch màu bên trái.
- **Khung chung:** viền nhạt hơn, bo góc 10px, đổ bóng nhẹ cho thẻ, thanh cuộn mảnh. Top bar có logo nhỏ. Màn hình khi
  chưa chọn conversation có hướng dẫn phím tắt và thao tác. Trang đăng nhập: hai user seed thành hai thẻ có avatar.

## Chi tiết kỹ thuật

### File chính

| File | Vai trò |
|---|---|
| `dev-ui/README.md` | cách chạy, bản đồ thư mục, màn hình nào nhìn gì |
| `dev-ui/src/shared/api/contract.ts` | chỗ duy nhất chạm backend, chỉ `export type` |
| `dev-ui/src/shared/api/http-client.ts` | envelope S1, query, bearer, thử lại 1 lần sau 401 qua port `TokenProvider` |
| `dev-ui/src/app/wiring.ts` | composition root; `MutationCache` biến mọi thao tác lỗi thành toast (TC-78) |
| `dev-ui/src/shared/ui/` | toast (`toast-store.ts`, `Toaster.tsx`), hộp xác nhận (`confirm-store.ts`, `ConfirmHost.tsx`), `InlineEdit`, `CopyButton`/`IdChip`, `States` (skeleton, chỗ trống), `RelativeTime` |
| `dev-ui/src/shared/hooks/` | `use-stick-to-bottom` (bám đáy), `use-on-visible` (tự tải khi cuộn tới), `use-debounced-callback`, `use-persistent-state`, `use-hotkey`, `use-now`, `use-document-title` |
| `dev-ui/src/features/messages/use-thread-scroll.ts` | thread mở ở đáy, tải trang cũ không nhảy chỗ đọc |
| `dev-ui/src/features/auth/session-store.ts` | phiên đăng nhập trong localStorage; refresh single-flight trong tab và giữa các tab |
| `dev-ui/src/features/messages/to-chat-message.ts` | từng tin qua `safeValidateUIMessages` của `ai@6.0.0` |
| `dev-ui/src/features/engine-playground/v3-to-ui-chunks.ts` | bộ chiếu **tạm** V3 → `UIMessageChunk` |
| `dev-ui/src/features/engine-playground/markers.ts`, `event-log-model.ts` | marker bật/tắt; thống kê từng lượt và màu theo loại event (`eventTone`) của nhật ký event (thuần, có test) |
| `dev-ui/src/app/styles.css` | token màu (sáng/tối), bố cục cột, bong bóng chat, màu event |
| `dev-ui/src/app/BackendStatus.tsx` | chấm trạng thái + dải báo khi backend không trả lời |
| `dev-ui/.dependency-cruiser.cjs` | 8 luật phụ thuộc |
| `scripts/seed-showcase.ts` | dữ liệu mẫu cho dev-ui |
| `pnpm-workspace.yaml`, `package.json` | thêm package `dev-ui`; lệnh `dev-ui`, `dev-ui:verify`, `db:seed:showcase`; `verify` gồm dev-ui (TC-76) |

Phiên bản: `ai@6.0.0` và `@ai-sdk/react@3.0.0` ghim cứng (bản React này phụ thuộc đúng `ai 6.0.0`); React 19.2,
react-router 7, TanStack Query 5, Vite 7, Vitest 4. Lockfile: các package của backend giữ nguyên phiên bản, chỉ đổi hậu
tố peer (esbuild/postcss giờ có trong workspace). UI-02 và UI-03 không thêm package nào.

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

Lỗi thao tác đi một đường (TC-78). Component chỉ đặt tên cho thao tác:

```ts
// app/wiring.ts
mutationCache: new MutationCache({
  onError: (error, _v, _r, mutation) => {
    if (mutation.meta?.toastError === false) return;
    toast.failure(mutation.meta?.action ?? 'Request', error); // "Fork conversation failed" + "409 conflict / …"
  },
}),
// features/conversations/hooks.ts
useMutation({ mutationFn: …, meta: { action: 'Fork conversation' } })
```

Thread giữ chỗ đọc khi trang cũ chèn lên trên: nhớ khoảng cách tới đáy lúc cuộn, rồi đặt lại ngay sau khi DOM đổi,
trước khi vẽ. CSS `overflow-anchor: none` để trình duyệt không chỉnh thêm lần nữa:

```ts
// features/messages/use-thread-scroll.ts (rút gọn)
useLayoutEffect(() => {
  if (landedFor.current !== resetKey) { landedFor.current = resetKey; el.scrollTop = el.scrollHeight; }
  else el.scrollTop = el.scrollHeight - distanceFromBottom.current;
}, [resetKey, pageCount]);
```

### Kết quả chạy thật (2026-12-01)

Backend build từ code hiện tại, cổng 3100, DB nháp `chatbot_demo` (vừa dựng lại bằng `pnpm demo`, 258/258 check), mock
Engine; dev-ui chạy `vite` cổng 5173, mọi call đi qua proxy của Vite.

**v1, script smoke gọi API qua proxy:**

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

**v1.1, chạy giao diện trên Chrome headless:** dùng `playwright-core` cài vào thư mục tạm, điều khiển Chrome có sẵn trên
máy; script không nằm trong repo. Script bấm như người dùng, kiểm hành vi và chụp ảnh từng màn, mỗi lần chạy 27 kiểm
tra. Lần chạy cuối:

```text
PASS  thread opens on the newest message  — fromBottom 0
PASS  older page loads on scroll-up and keeps the reading position  — scrollTop 605 sau khi chèn trang
PASS  "/" focuses the search box · search goes to the URL without Enter · Esc clears the search
PASS  inline rename saves and shows a toast · the list shows the new title too · Esc cancels a rename
PASS  delete opens a dialog with focus on Cancel · Esc cancels the delete
PASS  changing stars keeps the comment
PASS  fork then replay says "same child ✓"
PASS  rows tab goes to the URL · reload keeps the rows tab
PASS  task checkbox reacts on the click  — route A40 bị làm chậm 1,5 s để kiểm
PASS  ending markers are one choice
PASS  turn summary line  — 30 events in 10.9 s · longest gap 1.63 s · ended with complete
PASS  Stop closes the turn in the log  — stopped by the client · no terminal event (stream_incomplete)
PASS  Stop sends nothing new  — 1 POST(s) for one run
PASS  replay old refresh token ⇒ refresh_token_reused in Results
PASS  backend-down banner · banner clears once the backend answers
PASS  no page errors / console errors
27/27 passed   (HTTP ≥ 400 thấy trong lúc chạy: 401 /users/me và 401 /auth/refresh — đều do cố ý bẻ token)
```

Các lỗi của bản v1 đã sửa. Lỗi 1, 3, 4 do lần chạy trên trình duyệt tìm ra; lỗi 2 tìm ra khi đọc lại code. Script có
kiểm cả ba lỗi đầu:

1. **Bấm Stop ở Engine stream làm gửi lại tin vừa gửi.** Nút Stop (`type="button"`) và nút Send (`type="submit"`) cùng
   một chỗ nên React dùng lại một `<button>`. Khi stream dừng, nút đó đổi thành submit trước khi trình duyệt xử lý cú
   click, thế là form submit và gửi lượt mới. Đã sửa: hai `key` khác nhau, Send cũng là `type="button"`.
2. **Bấm sao khi đã có comment làm mất comment.** Ô comment khởi đầu rỗng, và mỗi lần bấm sao gửi kèm `comment: null`
   (A34 xoá comment). Đã sửa: ô comment nạp comment đã lưu và gửi đúng thứ trong ô; comment có nút lưu riêng.
3. **React cảnh báo trùng key.** `<main key={conversationId}>` và `<TaskPlanPanel key={conversationId}>` là anh em
   cùng key. Ngoài ra, danh sách conversation dùng phân trang offset: một conversation vừa được cập nhật nhảy lên trang 1
   nhưng vẫn còn ở trang 2 đã tải trước đó. Đã sửa: key khác nhau. Danh sách bỏ bản lặp và ghi "N repeated across pages"
   để thấy chuyện này.
4. Request `favicon.ico` 404 làm bẩn console: thêm favicon rỗng.

**v1.2 (UI-03), 02/12:** script chụp ảnh các màn chính ở chế độ sáng và tối, trước và sau khi sửa, để so. Chạy lại
script 27 kiểm tra của v1.1 trên giao diện mới: 27/27. Khi kiểm thấy một lỗi do chính lần sửa này gây ra: quy tắc
căn phải cột số làm dòng ▶/■ của lượt cũng bị căn phải. Đã sửa, đo lại bằng style tính trên trình duyệt (`text-align:
left`).

`pnpm dev-ui:verify` gồm typecheck (2 cấu hình), lint, 111 test, luật phụ thuộc và build, xanh trong 15 giây. `pnpm
verify` ở gốc cũng xanh: backend 224 test, dev-ui 111 test. Ba luật phụ thuộc và luật "contract chỉ import type" đã
thử vi phạm cố ý ở v1, đều báo lỗi.

## Cách thử

Xem [dev-ui/README.md](../../dev-ui/README.md#chạy). Ngắn gọn: `pnpm docker:up && pnpm db:migrate && pnpm db:seed &&
pnpm db:seed:showcase`, `pnpm dev`, `pnpm dev-ui`, mở http://localhost:5173, bấm "Log in as dev@example.local".

## Giới hạn & việc còn lại

- Script chạy trên Chrome headless ở trên không nằm trong repo và không có trong `verify`, vì nó cần backend đang chạy
  và Chrome trên máy. Nếu Hiếu muốn giữ lại, có thể thêm thành `pnpm --filter dev-ui tour` (thêm `playwright-core` vào
  devDependencies). Khi có W4 thì nên có thêm 2–3 kịch bản stream thật.
- Chưa gửi được tin vào conversation thật: chờ W4 (A14/A27a, GEN-06).
- Bộ chiếu V3 → AI SDK trong `v3-to-ui-chunks.ts` chỉ để trang Engine stream chạy được trước W4. Tên chunk theo
  `ai_sdk_v6.py` của Python, payload rút gọn, mọi data part giữ trong tin (Python đánh `transient` cho vài loại). Không
  phải đặc tả của GEN-06.
- Text hiện nguyên văn (không render markdown) để thấy đúng thứ backend gửi, kể cả marker rich.
- Tuỳ chọn hiển thị nhớ trong localStorage của từng trình duyệt; xoá dữ liệu trang là về mặc định.
- Ảnh trong tin golden trỏ tới URL mẫu nên không tải được: đó là dữ liệu, không phải lỗi giao diện; giờ hiện thành ô
  "image did not load".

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
- **Phương án:** A) `verify` gồm `dev-ui:verify` (thêm khoảng 15 giây: typecheck, lint, 111 test, build); B) chỉ thêm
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

### TC-78 — Lỗi của một thao tác hiện ở đâu

- **Bối cảnh:** ở v1 mỗi component tự đặt một hộp lỗi cạnh nút của nó. Có chỗ gộp 4–6 lỗi vào một hộp và chỉ hiện lỗi
  đầu tiên, hộp không tự mất, và kiểu hiển thị mỗi chỗ một khác. Thao tác thành công thì không báo gì.
- **Phương án:** A) một đường chung: `MutationCache` trong `app/wiring.ts` biến mọi thao tác lỗi thành toast
  `<tên thao tác> failed — <status code / reason> — <message>`. Toast lỗi không tự tắt và có nút Copy. Lỗi khi **tải**
  dữ liệu vẫn hiện tại chỗ, có nút Retry. B) giữ hộp lỗi cạnh từng nút như v1, sửa cho đủ lỗi. C) cả hai.
- **Đang chọn:** A. Người thử luôn thấy lỗi ở một chỗ, đọc được mã lỗi, copy được để dán vào nhật ký hay báo lỗi. Code
  component ngắn hơn: chỉ đặt `meta: { action: '…' }`. Chỗ nào cần hiện lỗi ngay tại chỗ thì đặt `toastError: false`.
  Hiện chưa chỗ nào dùng cờ này; trang Session tự ghi kết quả vì nó không dùng mutation.
- **Trạng thái:** tạm chọn, chốt khi Hiếu review.
- **Nếu đổi ý:** bỏ `onError` trong `app/wiring.ts`, đặt lại `ErrorBox` cạnh nút ở từng component (lấy `error` của
  mutation).

## Lịch sử phiên bản

| Phiên bản | Ngày | Thay đổi | Lý do |
|---|---|---|---|
| v1 | 2026-12-01 | Bản đầu: dev-ui (React + AI SDK v6), seed showcase, TC-75–77 | Hiếu chọn hướng C để kiểm bằng mắt những gì mock không thấy |
| v1.1 | 2026-12-01 | UI-02: bố cục cột tự cuộn, thread mở ở đáy và tự tải trang cũ, toast + hộp xác nhận + sửa tại chỗ, bộ lọc trên URL, marker bật/tắt, thống kê từng lượt stream, dải báo backend tắt; chạy trên Chrome headless 27/27 và sửa 3 lỗi của v1 (Stop gửi lại tin, sao xoá comment, trùng key); TC-78 | Hiếu: "không cần đẹp nhưng phải tốt cho UX" |
| v1.2 | 2026-12-02 | UI-03: bong bóng chat, nút `{ }` thay dòng JSON, ô thay ảnh hỏng, màu theo loại event (`eventTone`, có test), danh sách gọn, token màu/bo góc/đổ bóng, logo, màn chào; kiểm sáng/tối bằng ảnh chụp, 27/27 | Hiếu: "nâng cấp UI một chút" |

## Gợi ý review

- Mở dev-ui, đi theo bảng "Màn hình và cần nhìn gì" trong README của dev-ui; trang Session thử với 2 tab.
- UX: mở "Hội thoại tiếng Việt", chọn page size 5, cuộn lên đầu, xem trang cũ chèn vào mà chỗ đọc không nhảy. Engine
  stream: bật `slow`, gửi, bấm Stop, xem dòng kết thúc lượt. Tắt backend một lúc để thấy dải báo.
- Giao diện: đổi hệ điều hành sang chế độ tối để xem bảng màu tối; mở "UIMessage showcase" để xem tool, nguồn, ảnh
  hỏng; nhật ký event với `tool` + `sources` + một ending bất kỳ để xem màu.
- Đọc code theo thứ tự: `app/wiring.ts` → `shared/api/contract.ts` → một feature (`features/projects` ngắn nhất) →
  `pages/ChatPage.tsx`.
- TC-75: có cần đổi trước W4 không. TC-76: 15 giây thêm vào `verify` có chấp nhận được không. TC-78: toast cho lỗi thao
  tác có hợp không.
