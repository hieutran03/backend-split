# 023 — Tổng hợp điểm tranh cãi (tới 10/12)

> Task: SYNC-03 · Ngày: 2026-11-30 · Trạng thái: chờ review

## Đọc thêm

- **Trong [PLAN](../PLAN.md):** `SYNC-03` (phần 30/11) · bảng [Việc cần Hiếu quyết](../PLAN.md#việc-cần-hiếu-quyết).
- **Tra cứu:** [danh sách phẳng mọi điểm tranh cãi](README.md#điểm-tranh-cãi) · [thuật ngữ](../glossary.md).
- **Cách dùng khi duyệt:** [hướng dẫn đọc & duyệt](../huong-dan-doc.md).

## Tóm tắt dễ hiểu

Dự án có 84 điểm tranh cãi (TC-1…TC-84). Mỗi điểm nằm trong nhật ký của chức năng sinh ra nó, rải ở 25 file. Muốn biết
"còn gì phải quyết, quyết trước khi nào" thì phải mở từng file.

File này gom tất cả về một chỗ, xếp theo việc cần làm:

- việc nào **Hiếu phải chốt**, và chốt trước task nào;
- việc nào Claude đã tự chọn, đang chạy theo phương án nào;
- việc nào đã đóng, đóng thế nào.

Mỗi dòng có link về khối gốc trong nhật ký. Bối cảnh, các phương án và "nếu đổi ý thì sửa gì" vẫn nằm ở khối gốc, file
này không chép lại.

## Tổng quan

| Nhóm | Số điểm | Mục |
|---|---|---|
| Hiếu cần chốt | 8 + 1 việc phân công người | [1](#1-hiếu-cần-chốt) |
| Hiếu xem lại kiến trúc | 2 | [2](#2-hiếu-xem-lại-kiến-trúc) |
| Còn mở, Claude tự giải | 1 | [3](#3-còn-mở-claude-tự-giải) |
| Hoãn tới khi có bảng | 3 | [4](#4-hoãn-tới-khi-có-bảng) |
| Claude đã tự chọn, chốt khi Hiếu review | 36 | [5](#5-claude-đã-tự-chọn-chốt-khi-hiếu-review) |
| Đã đóng | 34 | [6](#6-đã-đóng) |

## Theo mốc: cần chốt gì để làm tiếp

Thứ tự trong [PLAN](../PLAN.md): F-14, F-15 → đợt W2 → BUS-01 → W3 → W4 → W5, W6 → cutover.

| Mốc | Task | Cần chốt trước |
|---|---|---|
| Bây giờ | F-14, F-15 | Không vướng gì |
| Trước W2 | CRY-01, PRV-01, CA-02, CA-03, PJ-08 | Cutover một lần hay từng đợt (định hạn cho các việc khác); gửi key đã giải mã sang Engine (hạn PRV-01); module đụng bảng của module khác (CA-02, PJ-08 lặp lại kiểu này) |
| Trước W3 | BUS-01, rồi DOC-01 | Bus sự kiện Redis Streams hay RabbitMQ |
| Trước W4 | GEN-04, ghép với Engine thật | Client ngắt có huỷ lượt; ai làm phần việc phía Engine. Claude đối chiếu hợp đồng V3 (ENG-01); khi làm A27a hỏi lại tin assistant rỗng chiếu thành UIMessage không có part (TC-75) |
| Trước cutover | ETL-01, cutover | Thời hạn refresh token; refresh tuần tự (cần FE); logout mọi thiết bị; trường `suggestedQuestions`, `interrupt` |

## 1. Hiếu cần chốt

Code đang chạy theo phương án ở cột "Đang chạy tạm". Claude hỏi lại khi bắt đầu task ở cột "Hạn" (quy ước ở
[PLAN](../PLAN.md#việc-cần-hiếu-quyết)).

| # | Việc | Đang chạy tạm | Hạn | Vì sao cần Hiếu | Gốc |
|---|---|---|---|---|---|
| 1 | Cutover một lần khi đủ W1–W6, hay từng đợt kèm đồng bộ tạm về DB cũ | Một lần (ETL) | Càng sớm càng tốt: định hạn của ba việc về token và cách làm ETL-01 | Lịch production | [021 · TC-68](021-tach-database.md#tc-68--cutover-dữ-liệu-một-lần) |
| 2 | Gửi key provider đã giải mã sang Engine, hay Engine giữ khoá Fernet | Đã giải mã, đi trên mạng nội bộ có TLS, không log | Trước PRV-01 (W2) và GEN-03 | Bảo mật bí mật của user | [021 · TC-67](021-tach-database.md#tc-67--key-provider-đã-giải-mã-đi-sang-engine) |
| 3 | Bus sự kiện Redis Streams hay RabbitMQ | Redis Streams, Redis bật AOF, relay dùng `WAITAOF` | Trước BUS-01 (W3 cần) | Hạ tầng, chuẩn team | [021 · TC-65](021-tach-database.md#tc-65--bus-sự-kiện-redis-streams-hay-rabbitmq) |
| 4 | Client ngắt kết nối có huỷ lượt chat | Không huỷ (quyết định D5); Python hiện huỷ | Trước GEN-04 (W4) | FE thấy khác | [002 · TC-9](002-mock-ai-engine.md#tc-9--client-ngắt-kết-nối-có-huỷ-lượt-chat-không-d5) |
| 5 | Ai làm phần việc phía Engine, khi nào | — | Trước khi ghép W4 với Engine thật; có 11 việc nên giao sớm hơn hạn | Phân công ngoài repo này | [integration.md mục 11](../integration.md#11-việc-phía-engine-phải-làm-task-này-không-sửa-repo-chatbot) |
| 6 | Thời hạn refresh token | 30 ngày, access 15 phút (Python: 7 ngày, 600 phút) | Trước cutover | Bảo mật, trải nghiệm đăng nhập | [005 · TC-19](005-dang-ky-dang-nhap.md#tc-19--thời-hạn-refresh-token) |
| 7 | Refresh xoay vòng nghiêm ngặt: FE và sidecar phải gọi refresh tuần tự | Nghiêm ngặt: dùng lại vé cũ ⇒ huỷ cả chuỗi | Trước cutover; nên báo FE sớm | Ràng buộc mới với FE, Python không có | [006 · TC-21](006-refresh-logout.md#tc-21--hai-lần-refresh-song-song-cùng-một-vé-có-nên-được-tha) |
| 8 | Logout mọi thiết bị có vô hiệu luôn access token đang sống | Không (access còn dùng được ≤ 15 phút) | Trước cutover | Bảo mật | [006 · TC-22](006-refresh-logout.md#tc-22--logout-có-huỷ-luôn-access-token-đang-sống-không) |
| 9 | Tin nhắn có trả thêm `suggestedQuestions`, `interrupt` như Python | Chưa trả (Python lấy cả hai từ `message_metadata`) | Trước cutover | FE thấy khác Python | [012 · TC-37](012-doc-tin-nhan.md#tc-37--trường-của-messageview-so-với-python-messageread) |

## 2. Hiếu xem lại kiến trúc

PLAN ghi hai điểm này "không chặn việc". Nhưng đợt W2 sẽ lặp lại đúng kiểu này, nên xem trước W2 thì đỡ phải sửa nhiều chỗ:

- CA-02 kiểm "agent đang được dùng" bằng query `generations` và `hitl_interrupts` (bảng của phần lượt chat);
- PJ-08 copy agent của project vào hội thoại khi gắn ([015 · TC-45](015-project-va-hoi-thoai.md#tc-45--chưa-copy-custom-agent-khi-gắn)): projects lại ghi bảng phía hội thoại.

| Điểm | Đang chọn | Gốc |
|---|---|---|
| Module messages đọc thẳng bảng `conversations` để kiểm sở hữu | Join theo tên bảng trong SQL, chỉ đọc; không import code chéo nên máy canh vẫn xanh | [012 · TC-35](012-doc-tin-nhan.md#tc-35--module-messages-join-thẳng-bảng-conversations) |
| Module projects ghi cột `conversations.project_id` | Projects sở hữu cột này (gỡ khi xoá project, gắn/gỡ); conversations chỉ đặt khi tạo (A7) | [015 · TC-44](015-project-va-hoi-thoai.md#tc-44--module-projects-ghi-cột-conversationsproject_id) |

## 3. Còn mở, Claude tự giải

| Điểm | Cách giải | Gốc |
|---|---|---|
| Hợp đồng V3 với Engine còn là bản nháp suy từ spec | Repo chatbot đã có; Claude đối chiếu với code Python ở ENG-01, trước W4 | [002 · TC-7](002-mock-ai-engine.md#tc-7--hợp-đồng-v3-tự-suy-ra-từ-spec-chấp-nhận-rủi-ro-sai) |

## 4. Hoãn tới khi có bảng

Quy tắc của Python đã chép sẵn trong [019](019-doi-chieu-hanh-vi-python.md).

| Điểm | Làm ở | Gốc |
|---|---|---|
| Copy custom agent của project khi gắn hội thoại | PJ-08 (W2) | [015 · TC-45](015-project-va-hoi-thoai.md#tc-45--chưa-copy-custom-agent-khi-gắn) |
| Fork: viết lại metadata, copy agent (phần của W1 đã đóng) | CONV-05 | [017 · TC-54](017-fork-hoi-thoai.md#tc-54--hội-thoại-con-copy-những-gì) |
| Fork: các điều kiện từ chối cần bảng generation, document, agent | CONV-05, khi W2–W4 tạo bảng | [017 · TC-56](017-fork-hoi-thoai.md#tc-56--các-điều-kiện-từ-chối-phụ-thuộc-bảng-chưa-có) |

## 5. Claude đã tự chọn, chốt khi Hiếu review

PLAN để Claude tự quyết các lựa chọn kỹ thuật này. Đã có code và test; khối gốc nào cũng có mục "Nếu đổi ý". Hiếu xem khi
review nhật ký gốc (phần lớn nằm trong các nhật ký còn "chờ review" ở [bảng nhật ký](README.md#danh-sách)); muốn đổi thì ghi vào "Ghi chú review" của PLAN.

### Công cụ và cấu trúc code

| Điểm | Đang chọn | Gốc |
|---|---|---|
| Validation | zod: một schema dùng cho validate, kiểu TypeScript và Swagger | [001 · TC-3](001-nen-tang-kien-truc.md#tc-3--validation-zod-hay-class-validator) |
| AI Engine giả lập | Chạy trong tiến trình; bản server HTTP riêng để ENG-02 | [002 · TC-6](002-mock-ai-engine.md#tc-6--mock-chạy-trong-tiến-trình-hay-là-một-server-http-riêng) |
| Chọn kịch bản mock | Marker `[mock:*]` trong nội dung tin nhắn | [002 · TC-8](002-mock-ai-engine.md#tc-8--chọn-kịch-bản-mock-bằng-marker-trong-tin-nhắn-hay-bằng-headercấu-hình) |
| Sinh Swagger từ zod | Tự viết cầu nối ~150 dòng bằng `z.toJSONSchema` | [004 · TC-14](004-swagger.md#tc-14--sinh-tài-liệu-từ-zod-bằng-thư-viện-ngoài-hay-tự-viết-cầu-nối) |
| Bật Swagger ở môi trường nào | Bật ở dev/test, tắt ở production trừ khi `SWAGGER_ENABLED=true`. Staging có bật không: chờ Hiếu (việc nhỏ) | [004 · TC-15](004-swagger.md#tc-15--bật-swagger-ở-môi-trường-nào) |
| Response schema có thể lệch dữ liệu thật | Khai `z.ZodType<View>` để compiler bắt lệch kiểu | [004 · TC-16](004-swagger.md#tc-16--response-schema-khai-báo-tay-có-thể-lệch-với-dữ-liệu-thật) |
| Auth và users | Gộp thành một context `identity`, hai controller | [005 · TC-20](005-dang-ky-dang-nhap.md#tc-20--gộp-auth--users-thành-một-context-identity) |
| Cache của guard kiểm phiên bản token | Trong process, 30 s như Python; port sẵn để đổi sang Redis | [007 · TC-26](007-guard-token-version.md#tc-26--cache-trong-process-hay-redis) |
| `pnpm verify` có chạy cả giao diện thử (dev-ui) | Có: hợp đồng vỡ phải đỏ ở cùng lệnh, thêm khoảng 15 giây | [024 · TC-76](024-dev-ui.md#tc-76--pnpm-verify-có-chạy-cả-dev-ui-không) |
| Kiểu dữ liệu của dev-ui | `import type` từ view/schema backend, không sinh từ OpenAPI | [024 · TC-77](024-dev-ui.md#tc-77--kiểu-dữ-liệu-của-dev-ui-lấy-từ-code-backend-hay-từ-openapi) |
| Lỗi của thao tác trong dev-ui hiện ở đâu | Toast chung (tên thao tác + status/code/reason); lỗi tải dữ liệu hiện tại chỗ, có Retry | [024 · TC-78](024-dev-ui.md#tc-78--lỗi-của-một-thao-tác-hiện-ở-đâu) |
| Trang đọc tài liệu | Gói VitePress riêng `docs-site/`, không gộp vào dev-ui | [025 · TC-79](025-trang-doc-tai-lieu.md#tc-79--trang-đọc-gói-vitepress-riêng-hay-thêm-vào-dev-ui) |
| Bản sao spec trong repo | Giữ nguyên byte server artifact trả về, kể cả khung `<!doctype html>` | [025 · TC-80](025-trang-doc-tai-lieu.md#tc-80--bản-sao-spec-giữ-nguyên-byte-server-trả-về-hay-chỉ-phần-thân) |
| `pnpm verify` có build trang đọc | Có: link hay `#mục` gãy là đỏ, thêm khoảng 6 giây | [025 · TC-81](025-trang-doc-tai-lieu.md#tc-81--pnpm-verify-có-build-trang-đọc-kiểm-link-không) |
| Link tới file code trong trang đọc | Mở trong VS Code (`vscode://file/…`) | [025 · TC-82](025-trang-doc-tai-lieu.md#tc-82--link-tới-file-code-trong-trang-đọc-mở-bằng-gì) |
| Nhãn đợt của nhật ký (lọc ở trang đọc) | Suy từ bảng PLAN chứa việc đầu tiên; mỗi nhật ký một nhãn | [025 · TC-83](025-trang-doc-tai-lieu.md#tc-83--nhãn-đợt-của-nhật-ký-suy-từ-plan-hay-khai-tay-trong-nhật-ký) |
| Hướng dẫn cho agent | File riêng `docs/huong-dan-agent.md`, AGENTS.md giữ luật và trỏ tới | [026 · TC-84](026-huong-dan-agent.md#tc-84--hướng-dẫn-cho-agent-file-riêng-hay-viết-thẳng-vào-agentsmd) |

### Đăng nhập và logout

| Điểm | Đang chọn | Gốc |
|---|---|---|
| Logout bằng vé của người khác | 200 `revokedCount: 0`, không báo lỗi | [006 · TC-23](006-refresh-logout.md#tc-23--logout-bằng-vé-của-người-khác-trả-gì) |
| Logout cần gì | Cần access token (Bearer) | [006 · TC-24](006-refresh-logout.md#tc-24--logout-cần-access-token-hay-chỉ-refresh-token) |
| Lý do lỗi khi token hết hiệu lực | Tách `user_inactive` và `token_revoked` | [007 · TC-25](007-guard-token-version.md#tc-25--hai-lý-do-lỗi-riêng-user_inactive-token_revoked-hay-một-lý-do-chung) |

### Schema và database

| Điểm | Đang chọn | Gốc |
|---|---|---|
| Giới hạn `instructions` của project | 20.000 ký tự, chỉ chặn khi sửa | [003 · TC-11](003-projects.md#tc-11--giới-hạn-độ-dài-instructions) |
| Tên ràng buộc | Theo tên thật trong dump Alembic, kể cả tên "xấu" | [018 · TC-59](018-dong-bo-schema-alembic.md#tc-59--tên-ràng-buộc-theo-db-thật-thay-vì-quy-ước-table_column_fkey) |
| DB riêng có giữ schema giống Alembic | Giữ, để ETL chép 1:1; dọn di sản sau cutover | [021 · TC-69](021-tach-database.md#tc-69--db-riêng-nhưng-giữ-schema-giống-alembic) |

### Khác Python nhưng không làm vỡ client

| Điểm | Đang chọn | Gốc |
|---|---|---|
| `threadIds` khi xoá hội thoại | Chụp lúc xoá, ghi vào payload; Python chỉ dọn một thread | [011 · TC-34](011-xoa-hoi-thoai.md#tc-34--threadids-lấy-lúc-xoá-hay-lúc-phát) |
| `messageCount` trong danh sách hội thoại | Luôn trả; Python chỉ trả khi `include=messages` | [013 · TC-40](013-danh-sach-hoi-thoai-kem-tin-nhan.md#tc-40--messagecount-luôn-có-trong-danh-sách) |
| Response gắn/gỡ hội thoại vào project | `{conversationId, projectId}`; Python trả `data: null` | [015 · TC-47](015-project-va-hoi-thoai.md#tc-47--response-của-pj6pj7) |
| Message khi fork | `"OK"` cho cả 201 lẫn 200, phân biệt bằng status code; Python có hai câu riêng | [017 · TC-58](017-fork-hoi-thoai.md#tc-58--response-message-khi-fork) |
| Ghi `plan_lifecycle` | Trong cùng transaction, khoá dòng hội thoại; Python ghi sau commit, kết quả cuối như nhau | [019 · TC-61](019-doi-chieu-hanh-vi-python.md#tc-61--ghi-lifecycle-trong-cùng-transaction-thay-vì-sau-commit-như-python) |

### Tin nhắn dạng UIMessage

| Điểm | Đang chọn | Gốc |
|---|---|---|
| `include=feedback` cùng `format=ui-message` | 400, vì UIMessage không có chỗ cho feedback | [020 · TC-62](020-ui-message-projection.md#tc-62--includefeedback-cùng-formatui-message) |
| Cờ rich dạng snake_case, giá trị bool kiểu FastAPI | Nhận cả hai như Python | [020 · TC-63](020-ui-message-projection.md#tc-63--nhận-cờ-dạng-snake_case-và-giá-trị-bool-kiểu-fastapi) |
| Làm sạch metadata | Ở mọi chỗ trả tin nhắn, như `MessageRead` của Python | [020 · TC-64](020-ui-message-projection.md#tc-64--làm-sạch-metadata-ở-a10a19a20-không-chỉ-ui-message) |
| Tin assistant rỗng ⇒ `parts: []`, validator của `ai@6.0.0` từ chối | Giữ như Python; `useChat` không tự validate lịch sử nên FE không vỡ. Hỏi lại khi làm A27a | [024 · TC-75](024-dev-ui.md#tc-75--tin-assistant-rỗng-chiếu-thành-uimessage-không-có-part-nào) |

### Hệ quả của việc tách database

| Điểm | Đang chọn | Gốc |
|---|---|---|
| Lịch sử chat cho Engine | Engine kéo qua B2; E1 gửi `history.throughSequence` | [021 · TC-66](021-tach-database.md#tc-66--lịch-sử-chat-kéo-đẩy-hay-giữ-bản-sao) |
| Xoá tài liệu | Xoá object ngay sau commit, không chờ Engine | [021 · TC-70](021-tach-database.md#tc-70--xoá-tài-liệu-xoá-object-ngay-không-chờ-engine) |
| Hội thoại bị xoá khi đang có lượt | Engine tự dừng run khi nhận `conversation.deleted` | [021 · TC-71](021-tach-database.md#tc-71--engine-tự-dừng-run-khi-hội-thoại-bị-xoá) |
| E5, E8, E9, B1 | Gỡ khỏi port ngay; làm lại bằng sự kiện ở BUS-01 | [021 · TC-72](021-tach-database.md#tc-72--gỡ-e5e8e9b1-ngay-chưa-có-relay) |

## 6. Đã đóng

### Theo spec từ đầu

| Điểm | Chốt | Gốc |
|---|---|---|
| TypeORM có quản schema không | Không `synchronize`; migration là schema DB backend | [001 · TC-4](001-nen-tang-kien-truc.md#tc-4--có-cho-typeorm-quản-lý-schema-không) |
| Token cũ của Python không có `type` | Chấp nhận tới cutover, có công tắc tắt (quyết định D19) | [001 · TC-5](001-nen-tang-kien-truc.md#tc-5--token-cũ-của-python-không-có-type-có-được-chấp-nhận) |
| Không tồn tại hay của người khác | Luôn 404 (quyết định D15) | [003 · TC-12](003-projects.md#tc-12--trả-404-cho-cả-không-tồn-tại-và-của-người-khác) |
| Báo Engine khi xoá project | Sự kiện `project.deleted` qua outbox | [003 · TC-13](003-projects.md#tc-13--xoá-project-báo-cho-engine-thế-nào) |
| Token cũ không có `ver` | Coi là 0 | [007 · TC-27](007-guard-token-version.md#tc-27--token-cũ-của-python-không-có-ver--coi-là-0) |
| Phân trang tin nhắn | Theo trang (S2), không theo cursor | [012 · TC-39](012-doc-tin-nhan.md#tc-39--phân-trang-theo-trang-s2-không-theo-cursor) |
| Unique `feedbacks.message_id` | Không có điều kiện `deleted_at` | [014 · TC-43](014-feedback.md#tc-43--unique-message_id-không-có-điều-kiện-deleted_at) |

### Khi làm task

| Điểm | Chốt | Gốc |
|---|---|---|
| Xoá project đang có hội thoại | Gỡ liên kết (`project_id = NULL`) ở PJ-05, theo spec PJ5 | [003 · TC-10](003-projects.md#tc-10--xoá-project-đang-có-hội-thoại-gỡ-liên-kết-hay-chặn) |
| `include=feedback` | Bật ở FB-01 | [012 · TC-38](012-doc-tin-nhan.md#tc-38--includefeedback-trả-400-tới-khi-có-fb-01) |

### Đối chiếu dump schema Alembic (18/11, [018](018-dong-bo-schema-alembic.md))

| Điểm | Chốt | Gốc |
|---|---|---|
| CHECK `fork_request_fields_together` | `(fork_request_id IS NULL) = (fork_request_fingerprint IS NULL)` | [009 · TC-29](009-migration-sinh-bang-script.md#tc-29--có-giữ-check-ck_conversations_fork_request_fields_together-không) |
| CHECK rating | `rating BETWEEN 1 AND 5`; Postgres lưu giống hệt bản NestJS | [014 · TC-42](014-feedback.md#tc-42--biểu-thức-check-ck_feedbacks_rating_range) |

### Đối chiếu code Python (18/11, [019](019-doi-chieu-hanh-vi-python.md))

| Điểm | Chốt | Gốc |
|---|---|---|
| Email phân biệt hoa/thường | Chuẩn hoá như `email_validator`: domain chữ thường, giữ local part; cả đăng ký lẫn đăng nhập | [005 · TC-17](005-dang-ky-dang-nhap.md#tc-17--email-có-phân-biệt-hoathường-không) |
| Mật khẩu > 72 byte | Chặn khi đăng ký, như Python | [005 · TC-18](005-dang-ky-dang-nhap.md#tc-18--giới-hạn-mật-khẩu-72-byte) |
| Tìm hội thoại | Tiêu đề hoặc nội dung tin, `lower() LIKE`, xếp theo độ liên quan | [010 · TC-31](010-hoi-thoai-crud.md#tc-31--tìm-kiếm-chỉ-trên-tiêu-đề-tạm-thời) |
| `planningModeEnabled: null` khi sửa | 400; Python cũng từ chối | [010 · TC-32](010-hoi-thoai-crud.md#tc-32--planningmodeenabled-null-khi-sửa) |
| Thứ tự tin trong danh sách hội thoại | Lấy N tin mới nhất, trả cũ → mới | [013 · TC-41](013-danh-sach-hoi-thoai-kem-tin-nhan.md#tc-41--thứ-tự-messages-trong-item-mới-nhất-trước-cũ--mới) |
| Gắn/gỡ hội thoại có đổi `updated_at` | Có, như Python | [015 · TC-46](015-project-va-hoi-thoai.md#tc-46--gắngỡ-có-đổi-updated_at-của-hội-thoại) |
| Tính lại `plan_lifecycle` | Port quy tắc Python (TP-02) | [016 · TC-48](016-task-plans.md#tc-48--không-ghi-plan_lifecycle-tới-khi-có-quy-tắc-python) |
| `progressPercentage`, `nextTask` | Khớp Python | [016 · TC-49](016-task-plans.md#tc-49--progresspercentage-và-nexttask-tạm) |
| Xoá task có đánh lại thứ tự không | Không, như Python | [016 · TC-50](016-task-plans.md#tc-50--xoá-task-không-đánh-lại-số-thứ-tự) |
| `task_order` | Bắt đầu từ 0 | [016 · TC-51](016-task-plans.md#tc-51--task_order-bắt-đầu-từ-1-0) |
| Danh sách task | Mảng, không phân trang | [016 · TC-52](016-task-plans.md#tc-52--a36a37-trả-mảng-không-phân-trang) |
| Fingerprint fork | Công thức Python, có test vàng | [017 · TC-53](017-fork-hoi-thoai.md#tc-53--cách-ghép-chuỗi-để-tính-fingerprint) |
| Cách đo 32 MB | Khớp Python | [017 · TC-55](017-fork-hoi-thoai.md#tc-55--cách-đo-32-mb) |
| Chờ khoá lượt quá 30 s | 409 `conversation_turn_conflict` | [017 · TC-57](017-fork-hoi-thoai.md#tc-57--khoá-lượt-chờ-quá-30-s--409-conversation_busy-conversation_turn_conflict) |

### Chốt 26/11 khi thống nhất tài liệu ([018](018-dong-bo-schema-alembic.md) v1.4)

| Điểm | Chốt | Gốc |
|---|---|---|
| Kiến trúc | Clean vừa phải | [001 · TC-1](001-nen-tang-kien-truc.md#tc-1--kiến-trúc-layered-theo-chuẩn-team-hay-clean-architecture) |
| Mỗi miền một Nest module hay một composition root | Mỗi miền một Nest module | [001 · TC-2](001-nen-tang-kien-truc.md#tc-2--mỗi-context-một-nest-module-hay-một-composition-root-như-platform) |
| Xoá hội thoại khi lượt đang chạy | Cho xoá; quyết định D24 sửa theo | [011 · TC-33](011-xoa-hoi-thoai.md#tc-33--đang-có-lượt-chat-thì-xoá-được-không) |
| Index full-text tin nhắn | Cho phép migration viết tay cho thứ TypeORM không sinh được | [012 · TC-36](012-doc-tin-nhan.md#tc-36--chưa-tạo-index-full-text-idx_messages_content_simple_fts) |
| GET trạng thái kế hoạch bật planning mode | Giữ như Python | [019 · TC-60](019-doi-chieu-hanh-vi-python.md#tc-60--get-planning-status-có-ghi-db-bật-planning-mode) |
| Email đăng ký có khoảng trắng đầu/cuối | Cắt rồi kiểm, như Python | [005 · TC-73](005-dang-ky-dang-nhap.md#tc-73--email-đăng-ký-có-khoảng-trắng-đầucuối) |
| `sort` theo trường không được phép | Dùng thứ tự mặc định (Hiếu chọn) | [022 · TC-74](022-demo-script.md#tc-74--sort-theo-trường-không-được-phép) |

### Hiếu chốt khi duyệt từng nhật ký (từ 10/12)

| Điểm | Chốt | Gốc |
|---|---|---|
| `outbox_events.aggregate_id` | Giữ `varchar(255)`: id interrupt không phải UUID; spec đã ghi như vậy | [009 · TC-28](009-migration-sinh-bang-script.md#tc-28--outbox_eventsaggregate_id-là-uuid-spec-hay-varchar255) |
| File migration sinh ra | Giữ nguyên văn script sinh, không định dạng lại | [009 · TC-30](009-migration-sinh-bang-script.md#tc-30--file-migration-sinh-ra-có-định-dạng-lại-không) |

## Chi tiết kỹ thuật

- Số liệu lấy từ dòng "Trạng thái" và các dòng cập nhật của từng khối `### TC-n` trong 22 nhật ký, sau commit `88e988c`
  (sửa dòng trạng thái còn lệch ở 11 nhật ký).
- Link "Gốc" trỏ vào tiêu đề khối trong nhật ký đầu tiên ghi điểm đó. Link sinh bằng script từ chính tiêu đề trong file
  (cách tạo anchor như GitHub); script kiểm đủ 78 điểm, mỗi điểm xếp vào đúng một nhóm và mọi link đều có tiêu đề đích.
- TC-75–78 thêm ngày 01/12 từ nhật ký [024](024-dev-ui.md) (giao diện thử; TC-78 từ UI-02).
- TC-79–82 thêm ngày 10/12 từ nhật ký [025](025-trang-doc-tai-lieu.md) (bản sao spec, trang đọc). Từ ngày này mọi link
  "Gốc" được `pnpm docs:build` kiểm ([docs-site/README.md](../../docs-site/README.md)).

## Cách cập nhật

Khi một điểm đổi trạng thái mà chức năng không đổi: chuyển dòng sang nhóm mới ở file này, thêm một dòng lịch sử phiên bản,
và sửa bảng trong [README](README.md#điểm-tranh-cãi). Không cần sửa dòng trạng thái ở từng nhật ký gốc. Sửa chức năng
sau review thì vẫn cập nhật nhật ký của chức năng đó như quy ước cũ.

## Điểm tranh cãi & quyết định

Không có điểm mới.

## Lịch sử phiên bản

| Phiên bản | Ngày | Thay đổi | Lý do |
|---|---|---|---|
| v1 | 2026-11-30 | Bản đầu: 74 điểm xếp theo nhóm và theo mốc, link về khối gốc | Hiếu muốn một chỗ xem tổng hợp thay vì mở từng nhật ký |
| v1.1 | 2026-12-01 | Thêm TC-75, 76, 77 (nhật ký 024) vào mục 5; mốc "Trước W4" nhắc TC-75 | Điểm mới từ giao diện thử |
| v1.2 | 2026-12-01 | Thêm TC-78 (nhật ký 024 v1.1, UI-02) vào mục 5 | Điểm mới khi nâng UX của giao diện thử |
| v1.3 | 2026-12-10 | Thêm TC-79–82 (nhật ký 025) vào mục 5; thêm mục "Đọc thêm" | Điểm mới từ trang đọc tài liệu |
| v1.4 | 2026-12-10 | TC-28, TC-30 chuyển từ mục 5 sang mục 6 (nhóm mới "Hiếu chốt khi duyệt từng nhật ký") | Hiếu duyệt nhật ký 009 |
| v1.5 | 2026-12-10 | Thêm TC-83 (nhật ký 025 v1.2) vào mục 5 | Điểm mới khi thêm nhãn đợt cho trang đọc |
| v1.6 | 2026-12-18 | Mục 5 trỏ tới bảng nhật ký thay vì ghi cứng dải "010–025 chờ review" | Dải này cũ đi mỗi lần duyệt một nhật ký (010 vừa duyệt) |
| v1.7 | 2026-12-18 | Thêm TC-84 (nhật ký 026) vào mục 5 | Điểm mới từ hướng dẫn cho agent |

## Gợi ý review

- Mục 1: chốt việc cutover trước, vì nó định hạn của các việc khác; việc về key provider trước PRV-01.
- Mục 2: xem trước khi vào W2.
- Mục 5: cách chia nhóm có dễ đọc không; điểm nào muốn đưa lên mục 1.
