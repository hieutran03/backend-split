# 017 — Fork (tách nhánh) hội thoại

> Task: CONV-03 (route A12a) · Ngày: 2026-11-11 · Trạng thái: chờ review
>
> **Cập nhật 2026-11-20 — tách database ([021](021-tach-database.md)):** Khoá lượt chỉ còn backend dùng, trên DB của mình (không chung với Python). `conversation.forked` là **sự kiện**: Engine tạo job tóm tắt cho hội thoại con tới `forkedThroughSequence` (đọc tin qua B2, không dùng summary của nguồn), thay việc ghi `conversation_summary_jobs` trong transaction fork. Rà lại 2026-11-25: các đoạn trong bài còn theo kế hoạch DB dùng chung đã được gạch và sửa ngay tại chỗ.

## Đọc thêm

- **Trong [PLAN](../PLAN.md):** `CONV-03` ở bảng "Đợt W1"; phần còn lại theo Python là `CONV-05` (chờ bảng của W2–W4).
- **Đọc trước:** [010](010-hoi-thoai-crud.md), [012](012-doc-tin-nhan.md).
- **Spec:** sơ đồ [S8 · fork hội thoại qua một câu trả lời đã hoàn tất](../spec/chatbot-backend-split.html#seq-s8) và [S8.1 · lượt đầu của hội thoại con](../spec/chatbot-backend-split.html#seq-s8-1).
- **Tra cứu:** [route A12a](../reference/route-mapping.md#conversations) — điều kiện từ chối, mã lỗi.
- **Đã đổi về sau:** [019](019-doi-chieu-hanh-vi-python.md) fingerprint, tiêu đề "(fork)", giữ `sequence` khi copy, `conversation_turn_conflict` theo Python (TC-53, TC-57) · [021](021-tach-database.md) khoá lượt nằm trong DB backend sau khi tách.

## Tóm tắt dễ hiểu

Người dùng có thể **tách nhánh** một cuộc trò chuyện tại một câu trả lời của AI. Kết quả là một cuộc trò
chuyện mới chứa bản sao mọi tin nhắn **tới và gồm** câu trả lời đó, để hỏi tiếp theo hướng khác mà không
làm rối cuộc trò chuyện gốc.

- Bấm lại (mạng chập chờn, gửi lại cùng mã yêu cầu) **không** tạo bản sao thứ hai. Hệ thống trả lại đúng
  cuộc trò chuyện đã tạo.
- Nếu AI đang trả lời trong cuộc trò chuyện gốc, việc tách nhánh sẽ **chờ** lượt đó xong (tối đa 30 giây).
- Cuộc trò chuyện quá dài (hơn 5.000 tin nhắn hoặc 32 MB) không tách được, báo lỗi 413.

## Vấn đề cần giải quyết

Theo spec A12a và sơ đồ S8:

- body `{ messageId, requestId, title? }`;
- `201` khi tạo mới, `200` khi replay cùng `requestId` + fingerprint;
- các trường hợp từ chối:

| Mã | Khi nào |
|---|---|
| 404 | message không thuộc hội thoại nguồn |
| 409 | không phải câu trả lời assistant hoàn tất · còn generation active · có tài liệu · `requestId` đã dùng cho fork khác |
| 410 | hội thoại con của `requestId` đã bị xoá |
| 413 | prefix > 5.000 message hoặc > 32 MB |

Cách làm theo S8:

- `fingerprint = sha256(sourceId, messageId, title yêu cầu)`;
- preflight kiểm `(owner_id, fork_request_id)`;
- giữ **khoá lượt của hội thoại nguồn** (≤ 30 s);
- transaction **REPEATABLE READ**: khoá project `FOR SHARE` rồi hội thoại nguồn `FOR UPDATE`; gặp `40001`
  thì chạy lại.

Python ghi `conversation_summary_jobs` (bảng Engine) trong transaction. Bản mới thay bằng ~~outbox~~ sự kiện
`conversation.forked` (outbox): Engine tự tạo job tóm tắt cho hội thoại con tới `forkedThroughSequence`, đọc tin
qua B2, **không** dùng summary của nguồn — như Python (tách DB).

## Đã giải quyết thế nào

- **Khoá lượt là hạ tầng dùng chung trong backend** (port `ConversationTurnLock` ở `platform/`). W4 dùng lại khi chạy lượt
  chat.
  - Dùng `pg_try_advisory_xact_lock`, poll 50 ms, tối đa 30 s, trên **một connection riêng** giữ suốt thao
    tác (giống Python). Hết giờ ⇒ 409 ~~`conversation_busy`~~ `conversation_turn_conflict`
    như Python (sửa 18/11, TC-57).
  - Key đúng công thức §11~~, nên khi chạy song song với Python vẫn loại trừ được nhau~~. Tách DB: khoá nằm trong DB
    backend và chỉ backend lấy (Engine không khoá), nên không còn loại trừ với tiến trình Python; giữ công thức để
    khớp spec. Đã có test vector tính bằng chính công thức Python, gồm cả số dương và số âm.
- **`TransactionManager`** có thêm tuỳ chọn `retriesOnSerializationFailure`: gặp `40001` thì chạy lại
  **toàn bộ** transaction. Fork dùng 2 lần thử lại.
- **Copy tin nhắn do module messages làm** (`FORK_MESSAGE_SOURCE` xuất qua `public-api.ts`), nên
  conversations không ghi bảng `messages`.
  - Copy bằng một câu `INSERT … SELECT`, đánh số lại `1..n` bằng `row_number()`, **bỏ tin đã xoá**, giữ
    thời gian và metadata gốc.
- **Chạy đồng thời cùng `requestId`:** request thua sẽ chạm unique `uq_conversations_owner_fork_request`.
  Repository đổi lỗi đó thành `ForkRequestTakenError`, use case chạy lại preflight rồi trả về như replay
  (200).
- **Domain `Conversation.forkFrom`:** copy persona, chế độ planning và project. Đặt các cột `forked_*`, đặt
  `next_message_sequence = n + 1`, **không** copy `plan_lifecycle`.
- Thêm mã lỗi `payload_too_large` ⇒ HTTP 413 vào bảng ánh xạ lỗi chung.
- Không đổi schema. Các cột fork đã có từ CONV-01.

## Chi tiết kỹ thuật

### File chính

```text
src/platform/ports/turn-lock.port.ts                   ConversationTurnLock
src/platform/database/pg-turn-lock.ts                  advisory lock trên connection riêng + turnLockKey (§11)
src/platform/database/db-context.ts                    retry khi gặp 40001
src/modules/messages/application/message-fork.ts       ForkMessageSource (findMessage / prefixSize / copyPrefix)
src/modules/messages/infrastructure/typeorm-fork-message-source.ts
src/modules/conversations/domain/conversation.ts       forkFrom
src/modules/conversations/application/fork.use-case.ts ForkConversationUseCase
src/modules/conversations/infrastructure/fork-adapters.ts   Sha256ForkFingerprint, adapter sang messages
src/modules/conversations/infrastructure/typeorm-conversation.repository.ts   findForkRequest / insertFork
```

### Luồng (rút gọn)

```ts
const replay = await this.replay(actor, requestId, fingerprint);   // 200 / 409 / 410
if (replay) return replay;
return this.turnLock.withLock(sourceId, () =>
  this.transactions.run(() => this.forkInTransaction(...),
    { isolation: 'REPEATABLE READ', retriesOnSerializationFailure: 2 }));
// forkInTransaction: project FOR SHARE → source FOR UPDATE → message (404/409) → size (413)
//                    → insertFork → copyPrefix → outbox conversation.forked
```

### Request / Response mẫu (chạy thật 2026-11-11)

Nguồn có 5 tin: `q1`, `a1 (đã xoá)`, `a1 retry`, `q2`, `a2`.

```http
POST /api/v1/conversations/45b8adf9-…/forks
{"messageId":"dddddddd-…-000000000003","requestId":"11111111-…-00000000000a","title":"Branch A"}
```
```json
{"success":true,"code":"ok","message":"OK","data":{"id":"27e3cc42-…","title":"Branch A",
 "personaPrompt":"Be terse","forkedFromConversationId":"45b8adf9-…",
 "forkedFromMessageId":"dddddddd-…-000000000003","forkedThroughSequence":3,"…":"…"}}
```

Tin nhắn của con: `1:user:q1 | 2:assistant:a1 retry (+metadata)`. Tin đã xoá không được copy và số thứ tự
được đánh lại. `next_message_sequence = 3`, fingerprint dài 64 ký tự.

| # | Kịch bản | Kết quả |
|---|---|---|
| 1 | fork tại `a1 retry` (seq 3) | 201 |
| 2 | gửi lại y hệt | 200, cùng id |
| 3 | cùng `requestId`, khác message | 409 `request_conflict` |
| 4 | fork tại tin của user | 409 `message_not_forkable` |
| 5 | fork tại tin đã xoá | 404 `message_not_found` |
| 6 | bob fork hội thoại của dev | 404 `conversation_not_found` |
| 7 | `title: "  "` | 400 |
| 8 | xoá con rồi gửi lại | 410 `result_deleted` |
| 9 | **5 request đồng thời** cùng `requestId` | một 201, bốn 200; DB có đúng 1 con |
| 10 | outbox | có một `conversation.forked` cho mỗi con |
| 11 | **một session psql giữ khoá lượt** (cùng key) trong 3 s | fork chờ khoảng 2,7 s rồi trả 201 |
| 12 | prefix 5.002 tin | 413 `fork_too_large` `{messages: 5002, bytes: 23903}` |
| 13 | prefix đúng 5.000 tin | 201; con có 5.000 tin, seq 1..5000 |

Dữ liệu thử đã xoá sau khi chạy.

### Test

Thêm 8 unit test, tổng cộng 116:

- 5 test fork: tạo mới (lineage, copy, outbox, khoá); replay; 409/410; các trường hợp từ chối; 413 theo số
  tin và theo dung lượng;
- 3 test vector cho `turnLockKey`.

## Giới hạn & việc còn lại

- **Chưa kiểm vì bảng chưa có** (TC-56):
  - "còn generation active ⇒ 409" (W4, `generations`);
  - "có tài liệu ⇒ 409" (W3, `documents`);
  - copy `conversation_custom_agents` (W2);
  - "bỏ media owner không đọc được" (W3, `chat_images`).
- "**Hoàn tất**" hiện chỉ kiểm `sender = assistant`. Khi có `generations` cần kiểm thêm câu trả lời không
  thuộc một lượt còn đang chạy (TC-56).
- Bên Engine: nhận sự kiện `conversation.forked` để tạo job tóm tắt cho con ⇒ ~~bộ phát outbox OBX-02 và hợp đồng phía Engine~~ relay BUS-01 (thay OBX-02) và checklist phía Engine ENG-04 ([integration.md §11](../integration.md)).
- ~~`ck_conversations_fork_request_fields_together` vẫn chờ biểu thức thật (TC-29).~~ **Sửa 26/11:** đã có biểu thức thật từ dump Alembic (TC-29 đóng, `conversation.record.ts`).

## Điểm tranh cãi & quyết định

### TC-53 — Cách ghép chuỗi để tính fingerprint
- **Bối cảnh:** spec chỉ ghi `sha256(sourceId, messageId, title yêu cầu)`.
- **Đang chọn:** ~~`sha256(JSON.stringify([sourceId, messageId, title|null]))` dạng hex, id viết thường.~~ Công thức
  của Python (dòng đối chiếu bên dưới).
- **Ảnh hưởng:** chỉ khi replay một fork **do Python tạo** bằng backend mới. Khi đó fingerprint khác nhau sẽ
  cho 409 thay vì 200.
- **Trạng thái:** ~~tạm chọn — cần code `conversation_fork_service.py` để khớp.~~ **Đóng (2026-11-18)** — như Python,
  có test vàng.
- **Đối chiếu Python (2026-11-18):** ~~tạm chọn~~ **đã sửa (2026-11-18)** — công thức Python: JSON object khoá sắp xếp, không khoảng trắng, `ensure_ascii=False`; test vàng sinh bằng Python ([019](019-doi-chieu-hanh-vi-python.md)).

### TC-54 — Hội thoại con copy những gì
- **Đang chọn:**
  - copy: persona, `planningModeEnabled`, `projectId` (sơ đồ S8 ghi `project_id`);
  - không copy: `planLifecycle`;
  - tiêu đề mặc định = ~~tiêu đề nguồn~~ `"<gốc[:248]> (fork)"` (sửa 18/11).
- **Trạng thái:** ~~tạm chọn.~~ **Đóng phần W1 (2026-11-18)**; phần còn lại hoãn tới CONV-05.
- **Đối chiếu Python (2026-11-18):** **đã sửa một phần (2026-11-18)** — tiêu đề mặc định `"<gốc[:248]> (fork)"`, tin copy **giữ `sequence` gốc**, `next_message_sequence = cutoff + 1`. Phần viết lại metadata / copy agent ⇒ CONV-05 ([019](019-doi-chieu-hanh-vi-python.md)).

### TC-55 — Cách đo "32 MB"
- **Đang chọn:** tổng `octet_length(content) + octet_length(message_metadata::text)` của các tin chưa xoá
  trong prefix.
- **Trạng thái:** ~~tạm chọn.~~ **Đóng (2026-11-18)** — khớp Python.
- **Đối chiếu Python (2026-11-18):** **khớp Python** ([019](019-doi-chieu-hanh-vi-python.md)).

### TC-56 — Các điều kiện từ chối phụ thuộc bảng chưa có
- Xem mục "Giới hạn". Sẽ bổ sung khi W2, W3, W4 tạo bảng.
- **Đối chiếu Python (2026-11-18):** Thứ tự kiểm của Python đã ghi vào [019](019-doi-chieu-hanh-vi-python.md); làm ở CONV-05 khi có bảng.

### TC-57 — Khoá lượt chờ quá 30 s ⇒ 409 ~~`conversation_busy`~~ `conversation_turn_conflict`
- Không rõ Python trả mã gì khi chờ khoá quá lâu. Đang chọn 409, giống `CONVERSATION_TURN_CONFLICT` của S7.
- **Đối chiếu Python (2026-11-18):** **đã sửa (2026-11-18)** — mã lỗi đổi thành `conversation_turn_conflict` như Python; key khoá khớp ([019](019-doi-chieu-hanh-vi-python.md)).

### TC-58 — Response message khi fork
- Envelope trả `message: "OK"` cho cả 201 lẫn 200, vì interceptor chỉ có một message cố định cho mỗi route.
  Phân biệt tạo mới hay replay bằng status code.
- **Đối chiếu Python (2026-11-18):** Python: 201 "Conversation forked successfully", 200 "Conversation fork replayed"; user khác ⇒ 403. NestJS giữ 404 (TC-12) ([019](019-doi-chieu-hanh-vi-python.md)).

## Lịch sử phiên bản

| Phiên bản | Ngày | Thay đổi | Lý do |
|---|---|---|---|
| v1 | 2026-11-11 | A12a; port khoá lượt dùng chung; retry 40001; mã lỗi 413 | CONV-03 |
| v1.1 | 2026-11-18 | Fingerprint theo Python, tiêu đề mặc định "(fork)", giữ `sequence` gốc, mã `conversation_turn_conflict`; CHECK fork request đã có | [019](019-doi-chieu-hanh-vi-python.md) |
| v1.2 | 2026-11-20 | Ghi chú tách DB: khoá lượt chỉ backend; `conversation.forked` là sự kiện | [021](021-tach-database.md) |
| v1.3 | 2026-11-25 | Khoá lượt không còn loại trừ với Python; fork: Engine tạo job cho con, không dùng summary nguồn; OBX-02 ⇒ BUS-01/ENG-04 | Hiếu thấy bài còn theo quyết định cũ (DB dùng chung) |
| v1.4 | 2026-11-26 | CHECK fork_request_fields_together đã có (TC-29) | Rà 26/11: đoạn còn ghi là chưa làm, dù task đã xong |
| v1.5 | 2026-11-30 | TC-53, TC-54, TC-55 ⇒ đóng; mã lỗi khoá lượt ⇒ `conversation_turn_conflict` ở thân bài và TC-57 | Rà bảng điểm tranh cãi 30/11: dòng trạng thái chưa theo kết quả đã có |
