# 018 — Đồng bộ schema với DB Alembic thật

> Task: SYNC-01, SYNC-03 (v1.1, v1.4) · Ngày: 2026-11-18 · Trạng thái: chờ review
>
> **Cập nhật 2026-11-20 — tách database ([021](021-tach-database.md)):** Backend và Engine **không dùng chung DB** nữa. Dump `python-schema.sql` giờ là nguồn cho ETL-01 và cho danh sách 20 FK chéo phía Engine phải bỏ; schema NestJS vẫn giữ giống để chép 1:1. Rà lại 2026-11-25: các đoạn trong bài còn theo kế hoạch DB dùng chung đã được gạch và sửa ngay tại chỗ.

## Đọc thêm

- **Trong [PLAN](../PLAN.md):** `SYNC-01`, `SYNC-03` ở bảng "Song song".
- **Spec:** [mục ◆ · Đối chiếu 18/11](../spec/chatbot-backend-split.html#doi-chieu-1811) — artifact so với DB thật và code Python mới · [mục 0b · Thuật ngữ](../spec/chatbot-backend-split.html#thuat-ngu) — bản chép của glossary · [mục 6 · Database mapping](../spec/chatbot-backend-split.html#database).
- **Tra cứu:** [database-schema.md](../reference/database-schema.md) · dump [python-schema.sql](../reference/python-schema.sql).
- **Tài liệu repo:** [glossary.md](../glossary.md) · [bản sao spec trong repo và cách đồng bộ](../spec/README.md) (từ 10/12).
- **Đọc cùng:** [009](009-migration-sinh-bang-script.md) migration sinh bằng script · [019](019-doi-chieu-hanh-vi-python.md) đối chiếu hành vi · [023](023-tong-hop-diem-tranh-cai.md) tổng hợp điểm tranh cãi (phần 30/11 của `SYNC-03`).

## Tóm tắt dễ hiểu

~~Backend NestJS và chatbot Python **dùng chung một database**.~~ Backend NestJS có database riêng (tách DB 20/11), nhưng bảng backend phải giống hệt DB Alembic của chatbot Python để lúc cutover chép dữ liệu 1:1 (TC-69). Tới nay bảng của NestJS được mô tả theo
tài liệu spec — mà spec chỉ chép lại *tên* vài ràng buộc, không chép *nội dung*, và thiếu giá trị mặc
định phía DB. Giờ đã có repo Python, nên tôi dựng một DB bằng chính migration Alembic của Python, so
từng cột, ràng buộc, chỉ mục với DB do NestJS tạo, rồi sửa NestJS cho khớp. Kết quả: với 6 bảng của W1
~~dùng chung~~ của backend, hai bên giờ giống nhau; phần khác duy nhất là những thứ NestJS **cố ý thêm** (`refresh_tokens`,
`outbox_events`, cột `users.role`).

## Vấn đề cần giải quyết

- Ba câu hỏi mở chờ "định nghĩa thật": TC-29 (CHECK fork), TC-36 (index FTS tin nhắn), TC-42 (CHECK rating).
- Tài liệu [database-schema.md](../reference/database-schema.md) khẳng định "Python không đặt DB default" —
  cần kiểm lại.
- Nhật ký 009 hẹn: khi có schema thật thì chạy `db:migrate:check` trỏ vào đó để thấy chính xác chỗ lệch.

## Đã giải quyết thế nào

1. Chạy `alembic upgrade head` của repo chatbot (head `c4f1a7b9d2e6`) vào DB rỗng `pyschema` — trong
   container `python:3.11-slim` chỉ cài `alembic`, `sqlalchemy`, `psycopg`, `pydantic-settings`
   (psycopg trên máy Windows bị Application Control chặn DLL).
2. Lưu `pg_dump --schema-only` thành [docs/reference/python-schema.sql](../reference/python-schema.sql) —
   từ nay là **nguồn chính xác** cho tên ràng buộc, biểu thức CHECK/index, default.
3. Chạy migration NestJS vào DB rỗng `nestschema`, so catalog (`information_schema.columns`, `pg_constraint`,
   `pg_indexes`, `pg_enum`) của 6 bảng `users, projects, conversations, messages, feedbacks, task_plans`.
4. Sửa Record ⇒ sinh migration bằng script; phần TypeORM không thấy được thì viết tay **một** migration nhỏ.

## Chi tiết kỹ thuật

### Lệch tìm thấy và cách sửa

| Bảng | Lệch | Sửa |
|---|---|---|
| conversations | thiếu `CHECK ck_conversations_fork_request_fields_together` | khai `(fork_request_id IS NULL) = (fork_request_fingerprint IS NULL)` |
| conversations | CHECK `…forked_through_sequence_positive` khác chữ | đổi thành `forked_through_sequence IS NULL OR forked_through_sequence > 0` (migration viết tay) |
| conversations | thiếu default `next_message_sequence 1`, `planning_mode_enabled false` | khai `default` |
| conversations | tên FK: `fk_conversations_project_id_projects`, `fk_conversations_forked_from_conversation_id`, `fk_conversations_forked_from_message_id` | đổi tên |
| messages | thiếu index `idx_messages_content_simple_fts` = `gin (to_tsvector('simple', content))` | `@Index(..., { synchronize: false })` + migration viết tay |
| messages | thiếu default `message_metadata '{}'::jsonb` | khai `default` |
| feedbacks | PK/FK tên cũ `feedback_pkey`, `feedback_message_id_fkey`, `feedback_user_id_fkey` (Alembic đổi tên bảng nhưng giữ tên ràng buộc) | đổi tên (PK: migration viết tay) |
| feedbacks | CHECK rating | **không lệch**: Python `rating BETWEEN 1 AND 5` được Postgres lưu đúng như bản NestJS `rating >= 1 AND rating <= 5` |
| projects | thiếu default `created_at/updated_at now()`; FK tên `fk_projects_owner_id_users` | khai `default`, đổi tên |
| task_plans | thiếu default `created_at/updated_at now()`, `task_metadata '{}'::jsonb`; FK tên `fk_task_plans_conversation_id` | khai `default`, đổi tên |
| users | khớp hết (NestJS thêm `role`, theo S1) | — |

### File chính

| Việc | File |
|---|---|
| Dump schema Python | [docs/reference/python-schema.sql](../reference/python-schema.sql) |
| Migration sinh bằng script | `src/platform/database/migrations/1794969244459-AlignWithAlembicSchema.ts` |
| Migration viết tay (ngoại lệ duy nhất) | `src/platform/database/migrations/1794969244460-AlembicOnlyDifferences.ts` |
| Record đã sửa | `conversation.record.ts`, `message.record.ts`, `feedback.record.ts`, `project.record.ts`, `task-plan.record.ts` |

### Vì sao cần một migration viết tay

`migration:generate` của TypeORM **không biểu diễn hoặc không phát hiện** được 3 thứ: index biểu thức
(FTS), đổi tên khoá chính, và đổi biểu thức của một CHECK đã có cùng tên (TypeORM so CHECK theo tên). Ba thứ
đó nằm trong `AlembicOnlyDifferences`, có comment giải thích; mọi thứ còn lại vẫn sinh bằng script.

### Hai chi tiết TypeORM

- Default jsonb phải khai `default: () => "'{}'"` (TypeORM đọc lại default của DB thành `'{}'`; khai
  `'{}'::jsonb` thì `check` báo lệch mãi).
- Default bigint khai `default: 1` ⇒ Postgres lưu `'1'::bigint` (Alembic: `1`). Cùng giá trị, chỉ khác chữ;
  khai dạng biểu thức `() => '1'` thì `check` lại báo lệch mãi — nên giữ `default: 1`.

### Kết quả chạy thật (2026-11-18)

```text
db:migrate          AlignWithAlembicSchema…, AlembicOnlyDifferences… executed successfully
db:migrate:check    No changes in database schema were found
db:migrate:revert ×2  reverted successfully (cả hai)
db:migrate          executed successfully
db:migrate:check    No changes in database schema were found
```

Diff catalog `pyschema` ↔ `nestschema` (6 bảng) sau khi sửa:

```text
< COL conversations.next_message_sequence ... default=1
> COL conversations.next_message_sequence ... default='1'::bigint
> COL users.role character varying(16) null=NO default='user'::character varying
< ENUM decision_type / generation_command_action / generation_status / hitl_interrupt_status /
  tool_execution_receipt_status   (bảng của W2–W4, chưa làm)
```

`DATABASE_URL=<pyschema> pnpm db:migrate:check` (entity NestJS so với DB Alembic) chỉ đề xuất đúng phần NestJS thêm:
`CREATE TABLE outbox_events`, `CREATE TABLE refresh_tokens` (+ index, FK), `ALTER TABLE users ADD role`. ~~Đây chính
là nội dung migration "P-cutover" cho DB thật.~~ Tách DB: không chạy migration nào trên DB cũ nữa; DB backend mới
đã có sẵn các phần này (migration NestJS), lúc cutover ETL-01 chép dữ liệu từ DB cũ, điền `users.role = 'user'`, để
trống `refresh_tokens`, `outbox_events` ([integration.md §10](../integration.md)).

`pnpm verify`: 19 suite, 116 test xanh; dependency-cruiser không vi phạm.

## Cách thử

```bash
# Dựng schema Python (cần Docker; repo chatbot cạnh repo này)
docker exec backend-split-postgres-1 psql -U chatbot -c "CREATE DATABASE pyschema"
# chạy alembic upgrade head trong container python:3.11-slim (xem mục "Đã giải quyết thế nào")
DATABASE_URL=postgres://chatbot:chatbot@localhost:5432/pyschema pnpm db:migrate:check
```

## Đồng bộ với artifact và Python mới (v1.1, 2026-11-18)

- **Repo Python sau mốc artifact** (`4bf74a95` → `80d9bc9b`, 41 commit): không có migration; 2 thay đổi API:
  cờ `answerVisualsV1`/`sourceFiguresV1` (A26 và body Chat/Resume/Continue, truyền vào `WorkflowExecutionRequest`),
  và WS thiết bị đóng mã 1012 khi heartbeat trên phiên runtime đã hết hạn.
- **Artifact** (version 9, cùng link): thêm mục ◆ "Đối chiếu 18/11" (DB thật, Python mới, hành vi đã rõ); sửa 4 dòng
  §11 đã sai/thiếu (default DB, CHECK rating, fingerprint, index FTS); ghi chú route A17, A18, A26, A27a, A28, A29, R1.
  Nội dung cũ giữ nguyên, phần thêm có nhãn ngày.
- **Bảng route trong repo** giờ sinh bằng `node scripts/reference/sync-route-mapping.mjs <artifact.html> <commit>`.
  Kiểm script trên bản artifact cũ: tái tạo đúng bản trích ngày 09/11, chỉ khác là escape `|` trong ô bảng
  (bản cũ không escape nên dòng A15, A18, H13 bị vỡ cột khi hiển thị).
- **Hợp đồng Engine** (DRAFT): thêm `RichCapabilitiesV1` cho E3/E4 và 2 cờ mới cho E1 (`src/contracts/engine/internal-api.ts`,
  `docs/reference/engine-contract.md`). Bản DRAFT trước thiếu cả `inlineRichResponseV1` ở E3/E4.

## Thống nhất thuật ngữ, kế hoạch, kiến trúc (v1.4, 2026-11-26)

**Vì sao:** Hiếu thấy tài liệu có quá nhiều mã (TC, Q, D, R, S, phase…) và artifact với repo nói khác nhau ở vài chỗ:
- artifact gợi ý kiến trúc Layered, còn code là clean;
- artifact có "giai đoạn P0–P6" và "đợt M1–M6", còn PLAN có "Phase 0–6" với nghĩa khác;
- vài quyết định trong spec tự mâu thuẫn (xoá hội thoại khi lượt đang chạy, nơi giữ registry MCP).

Yêu cầu: thống nhất, sửa artifact hay tài liệu repo đều được, miễn không còn xung đột; `sort` lạ thì dùng mặc định.

**Đã làm:**
- [glossary.md](../glossary.md) là nơi duy nhất định nghĩa thuật ngữ và ký hiệu. Quy ước: viết bằng lời trước, mã để
  trong ngoặc; không đặt họ mã mới; chữ cái trùng nghĩa thì ghi kèm loại ("route D3", "quyết định D19").
  Artifact có mục "Thuật ngữ" chép lại.
- PLAN:
  - "Nền tảng" và "đợt W1–W6" thay cho "Phase 0–6";
  - một bảng "Việc cần Hiếu quyết" gọi việc bằng tên, thay cho hai bảng mã Q và mã TC;
  - bảng "Đã chốt ngày 26/11" ghi 10 điểm vừa chốt và nơi đã sửa.
- Artifact version 15:
  - mục 5 tả đúng kiến trúc của repo;
  - bỏ "đợt M1–M6"; module `identity` gộp auth + users như code;
  - thẻ module auth không còn đọc `server_secrets` (khoá lấy từ env, theo rủi ro R25);
  - quyết định D24, mục 1c.6, rủi ro R28 sửa theo các điểm đã chốt;
  - quy tắc phân trang S2 ghi rõ thứ tự mặc định;
  - bỏ mã Q, thêm mục "Thuật ngữ".
- Code: `sort` theo trường không được phép dùng thứ tự mặc định (đã vậy từ trước); Swagger ghi thứ tự mặc định và các
  trường cho phép của từng danh sách; thêm test `parseSort`.

**Cách chọn khi hai bên nói khác nhau:** theo code đang chạy nếu đã có; không thì theo Python; không thì theo phần lớn
spec. Điểm nào thuộc chính sách bảo mật, FE, hạ tầng hay phân công người thì vẫn để Hiếu quyết (8 việc trong PLAN).

## Giới hạn & việc còn lại

- Mới so 6 bảng của W1. Bảng W2–W6 sẽ so khi làm task tương ứng — dump đã có sẵn.
- Dump chụp ở head `c4f1a7b9d2e6`; repo Python có migration mới thì dump lại.
- `users.role` vẫn là cột NestJS thêm (S1) — ~~khi cutover cần chạy trên DB thật~~ DB cũ không có; ETL-01 điền `'user'` khi chép sang DB backend (tách DB).

## Điểm tranh cãi & quyết định

### TC-29 — CHECK `ck_conversations_fork_request_fields_together`
- **Trạng thái:** **đóng** — biểu thức thật `(fork_request_id IS NULL) = (fork_request_fingerprint IS NULL)` đã khai.

### TC-36 — Index FTS tin nhắn + một migration viết tay
- **Bối cảnh:** Biểu thức thật `gin (to_tsvector('simple', content))`. TypeORM không sinh được index biểu thức.
- **Đang chọn:** record khai `synchronize: false`; một migration viết tay `AlembicOnlyDifferences` gom cả 3 thứ
  TypeORM không thấy (FTS, tên PK feedbacks, chữ của CHECK forked_through).
- **Trạng thái:** **đóng phần biểu thức**; ~~việc cho phép 1 migration viết tay — chờ Hiếu duyệt.~~ **Chốt 26/11:**
  cho phép đúng một loại ngoại lệ: thứ TypeORM không sinh được, viết tay trong migration riêng có comment lý do
  (định nghĩa xong trong PLAN).
- **Nếu đổi ý:** ~~bỏ index khỏi NestJS (DB thật vẫn có do Alembic tạo), giữ `synchronize: false` để `check` không đòi xoá.~~ **Sửa 25/11 (tách DB):** bỏ index khỏi NestJS thì DB backend **không có** index này (Alembic giờ chỉ quản DB Engine); tìm theo nội dung (CONV-04) và B3 tìm tin nhắn cho Engine ([integration.md §5.2](../integration.md)) phải chạy không index.

### TC-42 — CHECK rating
- **Trạng thái:** **đóng** — Python `BETWEEN 1 AND 5`, Postgres lưu giống hệt bản NestJS.

### TC-59 — Tên ràng buộc theo DB thật thay vì quy ước `<table>_<column>_fkey`
- **Bối cảnh:** Quy ước ở `identity/infrastructure/records.ts` đoán tên theo mặc định Postgres; DB thật có các
  tên `fk_*` (Alembic naming) và `feedback_*` (tên trước khi đổi tên bảng).
- **Đang chọn:** theo **tên thật trong dump**, kể cả tên "xấu" `feedback_pkey` — ~~để cutover không phải đổi tên gì~~ giữ schema DB backend giống hệt DB Alembic để ETL chép 1:1 và `db:migrate:check` trên dump sạch (TC-69, tách DB); đổi tên di sản để sau cutover.
- **Trạng thái:** tạm chọn.

## Lịch sử phiên bản

| Phiên bản | Ngày | Thay đổi | Lý do |
|---|---|---|---|
| v1 | 2026-11-18 | Dump schema Alembic; sửa 5 Record; migration `AlignWithAlembicSchema` (sinh) + `AlembicOnlyDifferences` (viết tay); cập nhật database-schema.md | Có repo Python để đối chiếu |
| v1.1 | 2026-11-18 | Đồng bộ artifact (mục ◆, §11, 7 route) với code Python `80d9bc9b`; script sinh route-mapping; cờ rich trong hợp đồng E1/E3/E4 | Hiếu yêu cầu đồng bộ 3 nguồn |
| v1.2 | 2026-11-20 | Vai trò mới của dump: nguồn ETL + danh sách 20 FK chéo | [021](021-tach-database.md) |
| v1.3 | 2026-11-25 | Gạch và sửa tại chỗ: "dùng chung một database", migration "P-cutover" trên DB thật, lý do giữ tên ràng buộc (TC-59) và index FTS (TC-36) | Hiếu thấy bài còn theo quyết định cũ (DB dùng chung) |
| v1.4 | 2026-11-26 | Thống nhất thuật ngữ, kế hoạch, kiến trúc giữa artifact và repo: `glossary.md`, PLAN theo đợt W1–W6 và một danh sách việc cần quyết, artifact version 15, chốt 10 điểm; TC-36 chốt | Hiếu yêu cầu thống nhất tài liệu, bớt mã |
| v1.5 | 2026-11-30 | Rà bảng điểm tranh cãi: sửa dòng trạng thái lệch ở 11 nhật ký; TC-37 vào "Việc cần Hiếu quyết" | Hiếu hỏi cần chốt những gì để làm tiếp |

## Gợi ý review

- ~~Duyệt ngoại lệ "một migration viết tay" (TC-36).~~ Đã chốt 26/11.
- Đọc [glossary.md](../glossary.md) và bảng "Đã chốt ngày 26/11" trong PLAN: còn chỗ nào artifact và repo nói khác nhau?
- Mở `python-schema.sql` đối chiếu phần còn lại của database-schema.md khi làm W2+.
