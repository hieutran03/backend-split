# Nhật ký chức năng

Mỗi chức năng làm xong có **một file riêng** ở đây. Mỗi file có 2 lớp:

Đọc thế nào và duyệt thế nào: [hướng dẫn đọc & duyệt](../huong-dan-doc.md). Đọc trên web: `pnpm docs:dev`.

1. **Phần dễ hiểu** — viết bằng lời thường: chức năng này để làm gì, người dùng thấy gì,
   giải quyết vấn đề gì. Người không đọc code cũng hiểu.
2. **Phần kỹ thuật** — file nào, code chính, request/response thật, cách thử, giới hạn còn lại.

File đặt tên `NNN-ten-chuc-nang.md`, số tăng dần theo thứ tự làm. Task ID khớp với
[PLAN.md](../PLAN.md).

## Danh sách

| # | Chức năng | Task | Ngày | Trạng thái |
|---|---|---|---|---|
| 001 | [Nền tảng & kiến trúc](001-nen-tang-kien-truc.md) | F-01…F-06, F-12 | 2026-11-09 | đã review |
| 002 | [AI Engine giả lập (mock)](002-mock-ai-engine.md) | F-07…F-09, F-11 | 2026-11-09 | đã review |
| 003 | [Quản lý Project](003-projects.md) | F-10 (PJ1–PJ5) | 2026-11-09 | đã review |
| 004 | [Tài liệu API (Swagger)](004-swagger.md) | F-16 | 2026-11-09 | đã review |
| 005 | [Đăng ký & đăng nhập](005-dang-ky-dang-nhap.md) | AUTH-01 (A1, A2) | 2026-11-09 | đã review |
| 006 | [Refresh & logout](006-refresh-logout.md) | AUTH-02 (A3, A4, D19) | 2026-11-09 | đã review |
| 007 | [Guard kiểm phiên bản token](007-guard-token-version.md) | AUTH-03 | 2026-11-09 | đã review |
| 008 | [Hồ sơ của tôi](008-users-me.md) | USR-01 (A5) | 2026-11-09 | đã review |
| 009 | [Migration sinh bằng script](009-migration-sinh-bang-script.md) | F-17 | 2026-11-10 | đã review |
| 010 | [Hội thoại: tạo/xem/sửa/danh sách](010-hoi-thoai-crud.md) | CONV-01 | 2026-11-10 | đã review |
| 011 | [Xoá hội thoại](011-xoa-hoi-thoai.md) | CONV-02 (A12, A25) | 2026-11-11 | chờ review |
| 012 | [Đọc tin nhắn](012-doc-tin-nhan.md) | MSG-01 (A10, A19, A20) | 2026-11-11 | chờ review |
| 013 | [Danh sách hội thoại kèm tin nhắn](013-danh-sach-hoi-thoai-kem-tin-nhan.md) | CONV-04 (A9) | 2026-11-11 | chờ review |
| 014 | [Đánh giá câu trả lời](014-feedback.md) | FB-01 (A30, A32–A34) | 2026-11-11 | chờ review |
| 015 | [Gắn hội thoại vào project, xoá project](015-project-va-hoi-thoai.md) | PJ-06, PJ-05 (PJ5–PJ7) | 2026-11-11 | chờ review |
| 016 | [Kế hoạch công việc](016-task-plans.md) | TP-01 (A36–A42) | 2026-11-11 | chờ review |
| 017 | [Fork hội thoại](017-fork-hoi-thoai.md) | CONV-03 (A12a) | 2026-11-11 | chờ review |
| 018 | [Đồng bộ schema với DB Alembic](018-dong-bo-schema-alembic.md) | SYNC-01, SYNC-03 | 2026-11-18 | chờ review |
| 019 | [Đối chiếu hành vi đợt W1 với Python](019-doi-chieu-hanh-vi-python.md) | SYNC-02, TP-02 | 2026-11-18 | chờ review |
| 020 | [Tin nhắn dạng UIMessage cho AI SDK](020-ui-message-projection.md) | MSG-02 (A26) | 2026-11-18 | chờ review |
| 021 | [Tách database backend ↔ Engine](021-tach-database.md) | DS-01 | 2026-11-20 | chờ review |
| 022 | [Script demo chạy toàn bộ chức năng](022-demo-script.md) | DEMO-01 | 2026-11-26 | chờ review |
| 023 | [Tổng hợp điểm tranh cãi](023-tong-hop-diem-tranh-cai.md) | SYNC-03 | 2026-11-30 | chờ review |
| 024 | [Giao diện thử (dev-ui) bằng React + AI SDK v6](024-dev-ui.md) | UI-01, UI-02, UI-03 | 2026-12-01 | chờ review |
| 025 | [Spec về repo, trang đọc tài liệu, mục "Đọc thêm"](025-trang-doc-tai-lieu.md) | SYNC-04, SYNC-05 | 2026-12-10 | chờ review |
| 026 | [Hướng dẫn cho agent](026-huong-dan-agent.md) | SYNC-06 | 2026-12-18 | chờ review |

## Điểm tranh cãi

Xếp theo nhóm (ai cần quyết, hạn, đang chạy tạm gì) và theo mốc: [023](023-tong-hop-diem-tranh-cai.md). Bảng dưới là danh sách phẳng.

| TC | Câu hỏi | Trạng thái | File |
|---|---|---|---|
| TC-1 | Layered hay clean architecture | **đóng 26/11** — clean vừa phải | 001 |
| TC-2 | Module mỗi context hay 1 composition root | **đóng 26/11** — mỗi miền một Nest module | 001 |
| TC-3 | zod hay class-validator | tạm chọn | 001 |
| TC-4 | TypeORM có quản schema không | chốt: không `synchronize`; từ 20/11 migration là schema DB backend | 001 |
| TC-5 | Chấp nhận token cũ không `type` | chốt (D19) | 001 |
| TC-6 | Mock in-process hay HTTP server | tạm chọn in-process | 002 |
| TC-7 | Hợp đồng V3 DRAFT | **mở** — Claude đối chiếu ở ENG-01 | 002 |
| TC-8 | Marker trong tin nhắn hay header | tạm chọn marker | 002 |
| TC-9 | Client ngắt có huỷ lượt (D5) | **mở** | 002 |
| TC-10 | Xoá project có hội thoại | **đóng** — gỡ liên kết (PJ5) | 003 |
| TC-11 | Giới hạn instructions | tạm chọn | 003 |
| TC-12 | Luôn 404 khi không sở hữu | chốt (D15) | 003 |
| TC-13 | Báo Engine khi xoá project | chốt: outbox | 003 |
| TC-14 | Cầu nối zod→OpenAPI tự viết | tạm chọn | 004 |
| TC-15 | Bật Swagger ở môi trường nào | tạm chọn | 004 |
| TC-16 | Response schema lệch dữ liệu thật | tạm chọn | 004 |
| TC-17 | Email phân biệt hoa/thường | **đóng** — như Python | 005, 019 |
| TC-18 | Mật khẩu ≤ 72 byte | **đóng** | 005, 019 |
| TC-19 | TTL refresh token 30 ngày | chờ Hiếu | 005 |
| TC-20 | Context `identity` gộp auth + users | tạm chọn | 005 |
| TC-21 | Refresh song song: nghiêm ngặt hay ân hạn | tạm chọn nghiêm ngặt — chờ Hiếu | 006 |
| TC-22 | Logout allDevices vô hiệu access token | chờ Hiếu | 006 |
| TC-23 | Logout vé người khác ⇒ 0 | tạm chọn | 006 |
| TC-24 | Logout cần access token | tạm chọn | 006 |
| TC-25 | Lý do lỗi tách `user_inactive` / `token_revoked` | tạm chọn | 007 |
| TC-26 | Cache trong process hay Redis | tạm chọn process | 007 |
| TC-27 | Token thiếu `ver` = 0 | theo spec | 007 |
| TC-28 | `aggregate_id` varchar | **chốt 10/12** — giữ `varchar(255)` | 009 |
| TC-29 | CHECK fork_request_fields_together | **đóng** | 009, 018 |
| TC-30 | Giữ nguyên file migration sinh ra | **chốt 10/12** — giữ nguyên văn | 009 |
| TC-31 | Tìm hội thoại: tiêu đề hoặc nội dung tin, độ liên quan | **đóng** | 010, 013, 019 |
| TC-32 | `planningModeEnabled: null` ⇒ 400 | **đóng** | 010 |
| TC-33 | Lượt đang chạy không chặn xoá hội thoại | **đóng 26/11** — cho xoá, spec D24 sửa theo | 011 |
| TC-34 | `threadIds` chụp lúc xoá | tạm chọn | 011 |
| TC-35 | messages join thẳng bảng `conversations` | tạm chọn — **Hiếu xem** | 012 |
| TC-36 | Index FTS tin nhắn: 1 migration viết tay | **đóng 26/11** — ngoại lệ được phép | 012, 018 |
| TC-37 | Trường MessageView so với Python (`suggestedQuestions`, `interrupt`) | chờ Hiếu | 012 |
| TC-38 | `include=feedback` ⇒ 400 tới FB-01 | **đóng** (FB-01) | 012, 014 |
| TC-39 | Phân trang S2, không cursor | theo spec | 012 |
| TC-40 | `messageCount` luôn có | tạm chọn | 013 |
| TC-41 | Tin trong item: cũ → mới | **đóng** — như Python | 013, 019 |
| TC-42 | CHECK rating 1–5 | **đóng** | 014, 018 |
| TC-43 | Unique `message_id` không partial | theo spec | 014 |
| TC-44 | Projects ghi `conversations.project_id` | tạm chọn — **Hiếu xem** | 015 |
| TC-45 | Copy custom agent khi gắn ⇒ PJ-08 | hoãn | 015 |
| TC-46 | Gắn/gỡ đổi `updated_at` | **đóng** | 015 |
| TC-47 | Response PJ6/PJ7 | tạm chọn | 015 |
| TC-48 | Ghi `plan_lifecycle` (TP-02) | **đóng** | 016, 019 |
| TC-49 | Cách tính % và nextTask | **đóng** | 016 |
| TC-50 | Xoá không đánh lại thứ tự | **đóng** | 016 |
| TC-51 | `task_order` từ 0 | **đóng** — như Python | 016, 019 |
| TC-52 | Task list không phân trang | **đóng** | 016 |
| TC-53 | Fingerprint fork | **đóng** — như Python | 017, 019 |
| TC-54 | Con copy gì | đóng phần W1 (còn CONV-05) | 017, 019 |
| TC-55 | Đo 32 MB | **đóng** | 017 |
| TC-56 | Kiểm generation/documents/agents khi có bảng | hoãn | 017 |
| TC-57 | Chờ khoá > 30 s ⇒ 409 `conversation_turn_conflict` | **đóng** | 017, 019 |
| TC-58 | Fork message "OK" | tạm chọn | 017 |
| TC-59 | Tên ràng buộc theo dump Alembic | tạm chọn | 018 |
| TC-60 | GET planning-status bật planning mode | **đóng 26/11** — như Python | 019 |
| TC-61 | Ghi lifecycle trong cùng transaction | tạm chọn | 019 |
| TC-62 | `include` + `format=ui-message` ⇒ 400 | tạm chọn | 020 |
| TC-63 | Cờ rich snake_case + bool FastAPI | tạm chọn | 020 |
| TC-64 | Làm sạch metadata ở mọi MessageView | tạm chọn | 020 |
| TC-65 | Bus sự kiện Redis Streams hay RabbitMQ | tạm chọn — chờ Hiếu | 021 |
| TC-66 | Lịch sử chat: Engine kéo qua B2 | tạm chọn | 021 |
| TC-67 | Key provider đã giải mã đi trong E1/B4 | tạm chọn — chờ Hiếu | 021 |
| TC-68 | Cutover dữ liệu một lần (ETL) | tạm chọn — chờ Hiếu | 021 |
| TC-69 | DB riêng, giữ schema giống Alembic | tạm chọn | 021 |
| TC-70 | Xoá object tài liệu ngay, không chờ Engine | tạm chọn | 021 |
| TC-71 | Engine tự dừng run khi hội thoại bị xoá | tạm chọn | 021 |
| TC-72 | Gỡ E5/E8/E9/B1 trước khi có relay | tạm chọn | 021 |
| TC-73 | Email đăng ký có khoảng trắng đầu/cuối ⇒ cắt như Python | **đóng 26/11** | 005, 022 |
| TC-74 | `sort` lạ ⇒ thứ tự mặc định, không 400 | **đóng 26/11** (Hiếu) | 022 |
| TC-75 | Tin assistant rỗng ⇒ UIMessage không có part, `ai@6.0.0` từ chối | tạm chọn | 024 |
| TC-76 | `pnpm verify` chạy cả dev-ui | tạm chọn | 024 |
| TC-77 | dev-ui lấy kiểu từ code backend, không sinh từ OpenAPI | tạm chọn | 024 |
| TC-78 | Lỗi thao tác trong dev-ui hiện bằng toast chung, lỗi tải hiện tại chỗ | tạm chọn | 024 |
| TC-79 | Trang đọc tài liệu: gói VitePress riêng, không gộp vào dev-ui | tạm chọn | 025 |
| TC-80 | Bản sao spec giữ nguyên byte server trả về (kể cả khung) | tạm chọn | 025 |
| TC-81 | `pnpm verify` build trang đọc để kiểm link | tạm chọn | 025 |
| TC-82 | Link tới file code trong trang đọc mở bằng VS Code | tạm chọn | 025 |
| TC-83 | Nhãn đợt của nhật ký suy từ PLAN, không khai tay | tạm chọn | 025 |
| TC-84 | Hướng dẫn cho agent ở file riêng, AGENTS.md trỏ tới | tạm chọn | 026 |

Số `TC-n` đánh liên tục toàn dự án (không reset theo file) để trích dẫn ngắn gọn.

## Mẫu cho file mới

```markdown
# NNN — <Tên chức năng>

> Task: <ID trong PLAN> · Ngày: <YYYY-MM-DD> · Trạng thái: chờ review / đã review

## Đọc thêm
- **Trong PLAN:** <ID, bảng nào>
- **Spec:** <mục spec, link ../spec/chatbot-backend-split.html#id; sơ đồ #seq-…> — <để xem gì>
- **Tra cứu:** <route-mapping#nhóm, database-schema#bảng, glossary#…>
- **Đọc trước / đọc sau / đã đổi về sau:** <nhật ký liên quan, mỗi cái một vế ngắn>
- **Hiếu cần quyết:** <TC-n đang chờ, link tới khối bên dưới> (nếu có)

## Tóm tắt dễ hiểu
<2–5 câu: chức năng này làm gì, ai dùng, khác gì so với trước>

## Vấn đề cần giải quyết
<Vì sao phải làm; ràng buộc từ spec>

## Đã giải quyết thế nào
<Lời thường, có thể dùng ví dụ đời thường>

## Chi tiết kỹ thuật
### File chính
### Code then chốt
### Request / Response mẫu (lấy từ lần chạy thật)

## Cách thử

## Giới hạn & việc còn lại

## Điểm tranh cãi & quyết định
Mỗi điểm một khối, đủ để người đọc hiểu bối cảnh mà không cần mở spec:

### TC-n — <Câu hỏi ngắn>
- **Bối cảnh:** <vì sao phải chọn; spec/Python đang làm gì>
- **Phương án:** A) … B) … (ưu / nhược ngắn gọn)
- **Đang chọn:** <A/B> — <lý do>
- **Trạng thái:** đã chốt (ai, ngày) / tạm chọn, chờ Hiếu chốt / mở
- **Nếu đổi ý:** <phải sửa những gì>

## Lịch sử phiên bản
| Phiên bản | Ngày | Thay đổi | Lý do |
|---|---|---|---|
| v1 | YYYY-MM-DD | Bản đầu | — |

## Gợi ý review
```

Quy ước:
- Mỗi lần sửa chức năng sau review ⇒ thêm 1 dòng **Lịch sử phiên bản** (v1.1, v2…) và cập nhật
  trạng thái của **TC** liên quan, không xoá nội dung cũ (gạch đi nếu bị thay thế) — để đọc lại vẫn
  thấy vì sao từng đổi ý.
- Mục **Đọc thêm** đặt ngay sau dòng đầu, mỗi link kèm một vế "để xem gì". Link tới mục spec dùng
  `../spec/chatbot-backend-split.html#<id>` (bảng `id` ở [docs/spec/README.md](../spec/README.md)); `pnpm docs:build` kiểm
  mọi link và `#mục`. Sửa riêng mục này không cần thêm dòng lịch sử phiên bản (thêm cho 001–024 ngày 10/12, nhật ký 025).
- Điểm tranh cãi cần Hiếu quyết được liệt kê ở mục "Việc cần Hiếu quyết" của PLAN (gọi bằng tên, trỏ về `TC-n`); điểm khác chỉ nằm ở bảng trên.
- Điểm đổi trạng thái mà chức năng không đổi ⇒ sửa nhật ký tổng hợp [023](023-tong-hop-diem-tranh-cai.md) và bảng trên, không cần sửa dòng trạng thái ở từng nhật ký gốc (Hiếu, 30/11).
