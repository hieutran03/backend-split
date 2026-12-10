# Hướng dẫn đọc tài liệu & duyệt việc

> Cho người review (Hiếu). Viết ngày 2026-12-10, lúc đợt W1 đã code xong và 16 nhật ký (009–024) chờ duyệt.
> Tiến độ lúc này: trang [Tiến độ](/tien-do) khi chạy `pnpm docs:dev`, hoặc [PLAN](PLAN.md).

## 1. Mở trang đọc

```bash
pnpm docs:dev        # http://localhost:5174
```

Một chỗ có đủ: PLAN, nhật ký 001–025, spec (bản sao artifact, mở đúng mục), tài liệu tra cứu, thuật ngữ. Sidebar trái
chia nhật ký theo cụm 10 (001–010…), mỗi nhật ký có nhãn đợt (`W1`…) và nhãn **chờ** nếu chưa duyệt; thanh trên →
**Nhật ký** mở [trang lọc](/nhat-ky) theo đợt và trạng thái; Ctrl+K tìm trên mọi trang; link tới file code (có dấu ↗) mở thẳng trong VS Code.
Không chạy được trang thì đọc file `.md` trong VS Code như cũ, link vẫn bấm được. Chi tiết: [docs-site/README.md](../docs-site/README.md).

## 2. Muốn biết gì thì đọc ở đâu

| Câu hỏi | Đọc ở |
|---|---|
| Đang ở đâu, việc nào chờ duyệt, làm gì tiếp? | dòng "Đang ở đâu" của [PLAN](PLAN.md), trang Tiến độ |
| Một chức năng làm gì, vì sao làm thế? | nhật ký của nó ([danh sách](journal/README.md)) |
| Việc nào cần tôi quyết, hạn khi nào? | [PLAN — Việc cần Hiếu quyết](PLAN.md#việc-cần-hiếu-quyết); xếp theo mốc ở [nhật ký 023](journal/023-tong-hop-diem-tranh-cai.md#theo-mốc-cần-chốt-gì-để-làm-tiếp) |
| Hệ thống sau khi tách trông thế nào? | [spec mục 0 · Tóm tắt](spec/chatbot-backend-split.html#tong-quan), [mục 1 · Kiến trúc trước / sau](spec/chatbot-backend-split.html#kien-truc); [integration.md](integration.md) cho phần tách database |
| Route, cột, hợp đồng Engine chính xác ra sao? | [route-mapping](reference/route-mapping.md), [database-schema](reference/database-schema.md), [engine-contract](reference/engine-contract.md) |
| Code tổ chức thế nào? | [architecture.md](architecture.md) |
| Một chữ hay một mã lạ (TC-n, D19, S2, đợt W3…) | [thuật ngữ](glossary.md) |

## 3. Đọc một nhật ký

Mọi nhật ký cùng một khung (mẫu ở [journal/README.md](journal/README.md#mẫu-cho-file-mới)). Đọc theo thứ tự này, khoảng
10–20 phút một nhật ký:

1. **Dòng đầu** — việc nào trong PLAN, ngày, trạng thái.
2. **Đọc thêm** — mục "Đọc trước" chưa đọc thì đọc trước; mở mục spec được trỏ nếu muốn biết yêu cầu gốc.
3. **Tóm tắt dễ hiểu → Vấn đề cần giải quyết → Đã giải quyết thế nào** — đủ để duyệt tính năng, không cần đọc code.
4. **Chi tiết kỹ thuật** — lướt; đọc kỹ khi nghi điều gì ở bước 3.
5. **Điểm tranh cãi** — chỗ cần ý kiến của bạn. Mỗi điểm có "Đang chọn" và "Nếu đổi ý" (đổi thì tốn gì).
6. **Lịch sử phiên bản** — nhật ký sửa nhiều lần thì đọc bảng này để biết bản nào mới. Đoạn bị gạch ngang là ý cũ đã
   thay, ngay cạnh có bản đúng với nhãn `Sửa <ngày>`.
7. **Gợi ý review** (cuối file, nếu có) — các câu nên tự hỏi.

Trạng thái mới nhất của một điểm tranh cãi nằm ở [023](journal/023-tong-hop-diem-tranh-cai.md) và bảng trong
[journal/README.md](journal/README.md#điểm-tranh-cãi); dòng "Trạng thái" trong nhật ký gốc có thể cũ hơn.

## 4. Duyệt và báo kết quả

Với mỗi nhật ký, tự hỏi:

- Làm **đúng yêu cầu** không? So với mục spec và route trong "Đọc thêm".
- **Chạy thật** có đúng không? Lệnh `pnpm demo --only …` ở bảng dưới, hoặc bấm tay trên dev-ui ([024](journal/024-dev-ui.md)).
- Các điểm tranh cãi "tạm chọn": **đồng ý** không?
- Kiến trúc: PLAN chỉ nêu hai chỗ nên xem — module messages đọc thẳng bảng hội thoại ([012](journal/012-doc-tin-nhan.md),
  TC-35), module projects ghi cột `project_id` của hội thoại ([015](journal/015-project-va-hoi-thoai.md), TC-44).

Báo kết quả bằng một trong ba cách, trong chat hoặc ghi vào [PLAN — Ghi chú review](PLAN.md#ghi-chú-review) (ghi vào
PLAN thì phiên chat sau vẫn thấy):

| Bạn nói | Claude làm |
|---|---|
| "Xong 009" (đọc xong một nhật ký) | hỏi bằng hộp câu hỏi các điểm còn mở của đúng nhật ký đó (mỗi câu ghi phương án đang chạy, phương án khác và đổi thì tốn gì), cuối cùng hỏi "chốt 009?". Chốt thì làm như dòng dưới; chọn khác phương án đang chạy thì Claude báo phần phải sửa trước |
| "Duyệt 010–017" | chuyển việc của các nhật ký đó `[r]` → `[x]`, đổi trạng thái nhật ký thành "đã review", điểm tranh cãi "tạm chọn" của chúng coi như chốt (cập nhật 023), commit |
| "012: TC-37 trả thêm `suggestedQuestions` như Python" | sửa code + test + nhật ký (thêm dòng lịch sử phiên bản), rồi `[x]` |
| "Bus dùng Redis Streams" (một việc trong "Việc cần Hiếu quyết") | ghi quyết định vào PLAN, 023 và nhật ký gốc; sửa code/tài liệu nếu khác phương án tạm |

## 5. Lộ trình duyệt đợt W1

Đề xuất chia bốn buổi. Lệnh demo cần `pnpm docker:up` trước ([demo.md](demo.md)).

**Buổi 1 — xem W1 chạy, chưa cần đọc gì.** `pnpm demo` chạy 14 kịch bản HTTP thật trên DB nháp và in từng
request/response; dev-ui cho bấm tay. Đọc [022](journal/022-demo-script.md) và [024](journal/024-dev-ui.md) để biết
đang nhìn gì.

**Buổi 2 — hội thoại và tin nhắn.**

| Nhật ký | Việc | Xem chạy |
|---|---|---|
| [010](journal/010-hoi-thoai-crud.md) tạo/xem/sửa/danh sách hội thoại | `CONV-01` | `pnpm demo --only conversations,conversation-list` |
| [011](journal/011-xoa-hoi-thoai.md) xoá hội thoại | `CONV-02` | `--only delete-conversation` |
| [012](journal/012-doc-tin-nhan.md) đọc tin nhắn | `MSG-01` | `--only messages` |
| [013](journal/013-danh-sach-hoi-thoai-kem-tin-nhan.md) danh sách kèm tin nhắn | `CONV-04` | `--only conversation-list` |
| [014](journal/014-feedback.md) đánh giá câu trả lời | `FB-01` | `--only feedback` |
| [015](journal/015-project-va-hoi-thoai.md) gắn hội thoại vào project, xoá project | `PJ-05`, `PJ-06` | `--only project-membership` |
| [016](journal/016-task-plans.md) kế hoạch công việc | `TP-01` | `--only task-plans` |
| [017](journal/017-fork-hoi-thoai.md) fork hội thoại | `CONV-03` | `--only fork` |
| [020](journal/020-ui-message-projection.md) tin nhắn dạng UIMessage | `MSG-02` | `--only messages` |
| [019](journal/019-doi-chieu-hanh-vi-python.md) đối chiếu với Python — **đọc cuối**, nó sửa lại nhiều điểm của các nhật ký trên | `SYNC-02`, `TP-02` | `--only auth,conversation-list,fork,task-plans` |

**Buổi 3 — nền dữ liệu và tách database.** Có ba việc cần bạn quyết nằm ở đây.

| Nhật ký | Việc | Xem chạy |
|---|---|---|
| [009](journal/009-migration-sinh-bang-script.md) migration sinh bằng script | `F-17` | mục "Cần làm trên máy của bạn" trong nhật ký |
| [018](journal/018-dong-bo-schema-alembic.md) đồng bộ schema với DB Alembic, thống nhất tài liệu | `SYNC-01`, `SYNC-03` | mục "Cách thử" trong nhật ký |
| [021](journal/021-tach-database.md) tách database backend ↔ Engine — đọc [integration.md](integration.md) §1–4 trước | `DS-01` | `--only outbox` |

**Buổi 4 — chốt.** Đọc [023 — theo mốc](journal/023-tong-hop-diem-tranh-cai.md#theo-mốc-cần-chốt-gì-để-làm-tiếp) rồi trả
lời bảng [Việc cần Hiếu quyết](PLAN.md#việc-cần-hiếu-quyết) (mục 6 dưới đây). Cuối cùng xem
[025](journal/025-trang-doc-tai-lieu.md) — trang đọc này.

## 6. Bước tiếp theo sau khi duyệt W1

Claude lấy việc theo thứ tự của PLAN, mỗi lúc một việc. Thứ tự hiện tại:

1. **Nền tảng còn hai việc:** integration test với Postgres thật + CI (`F-14`); request id và log JSON (`F-15`).
2. **Đợt W2 — cấu hình:** giải mã khoá Fernet (`CRY-01`) → provider (`PRV-01`) → cấu hình model của agent (`AMC-01`) →
   custom agent (`CA-01`…`CA-03`) → custom agent của project (`PJ-08`) → chuyển tiếp quản trị MCP (`MCP-01`).
3. **Song song, tới mốc thì làm:** phía phát của bus sự kiện (`BUS-01`) trước W3; đối chiếu và chốt hợp đồng Engine
   (`ENG-01`) trước W4. Phần còn lại của fork (`CONV-05`) chờ bảng của W2–W4.

Quyết định nào chặn việc nào (chưa quyết thì Claude chạy phương án tạm và hỏi lại đúng lúc):

| Cần bạn quyết | Trước việc | Ghi chú |
|---|---|---|
| Gửi key provider **đã giải mã** sang Engine, hay Engine giữ khoá Fernet ([021](journal/021-tach-database.md#tc-67--key-provider-đã-giải-mã-đi-sang-engine)) | provider (`PRV-01`), việc thứ hai của W2 | gần nhất |
| Cutover một lần khi đủ W1–W6, hay từng đợt ([021](journal/021-tach-database.md#tc-68--cutover-dữ-liệu-một-lần)) | càng sớm càng tốt | định hạn cho ba việc về token |
| Bus sự kiện: Redis Streams hay RabbitMQ ([021](journal/021-tach-database.md#tc-65--bus-sự-kiện-redis-streams-hay-rabbitmq)) | `BUS-01`, trước W3 | |
| Client ngắt kết nối có huỷ lượt chat ([002](journal/002-mock-ai-engine.md#tc-9--client-ngắt-kết-nối-có-huỷ-lượt-chat-không-d5)) | `GEN-04`, đợt W4 | |
| Ai làm phần việc phía Engine ([integration.md §11](integration.md#11-việc-phía-engine-phải-làm-task-này-không-sửa-repo-chatbot)) | ghép lượt chat với Engine thật | phân công người |
| Thời hạn refresh token, refresh tuần tự, logout huỷ access token, tin nhắn có `suggestedQuestions`/`interrupt` | cutover | xem [PLAN](PLAN.md#việc-cần-hiếu-quyết) |

Muốn đổi thứ tự (ví dụ làm W2 trước `F-14`) thì nói, hoặc ghi vào "Ghi chú review".

## 7. Giữ tiến độ, đỡ rối

- **Một lượt chat, một việc trong PLAN.** Yêu cầu chưa có trong PLAN (như nâng giao diện dev-ui, hay trang đọc này) thì
  Claude thêm dòng vào PLAN trước rồi mới làm, nên mọi thứ đã làm đều tra lại được ở PLAN và trang Tiến độ.
- **Đầu buổi:** mở trang Tiến độ, hoặc hỏi "PLAN đang ở đâu".
- **Góp ý, quyết định:** ghi vào PLAN ("Ghi chú review" hoặc trả lời trong "Việc cần Hiếu quyết"). Chat trôi mất, PLAN thì không.
