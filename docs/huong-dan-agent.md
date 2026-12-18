# Hướng dẫn cho agent

> Cho agent (Claude Code, Codex…) và người mới vào repo. [AGENTS.md](../AGENTS.md) là **luật**; file này là **cách làm**:
> đầu phiên làm gì, đổi một thứ thì phải cập nhật những chỗ nào, duyệt với Hiếu ra sao. Hai file nói khác nhau thì
> AGENTS.md thắng, rồi sửa file này cho khớp. Viết ngày 2026-12-18 (cuối đợt W1).

## 0. Đầu mỗi phiên

1. Đọc [AGENTS.md](../AGENTS.md), rồi trong [PLAN](PLAN.md): dòng **Đang ở đâu**, mục **Ghi chú review**, **Việc cần
   Hiếu quyết**, và việc nào đang `[~]` (WIP = 1: đang có việc dở thì làm tiếp việc đó).
2. `git status` và `git log --oneline -5`. Có thay đổi chưa commit mà mình không làm ⇒ hỏi Hiếu, không ghi đè.
3. Xếp yêu cầu vào một loại ở [mục 2](#2-đổi-gì-thì-cập-nhật-những-đâu) và làm theo checklist của loại đó.
4. Yêu cầu chưa có dòng nào trong PLAN ⇒ **thêm dòng trước khi làm** (dùng họ mã có sẵn: `F-`, `CONV-`, `SYNC-`,
   `UI-`…), đặt `[~] <ngày>`. Hiếu theo dõi tiến độ bằng PLAN; việc làm ngoài PLAN sẽ bị mất dấu giữa các phiên.
5. Hiếu giao việc mới khi đang có việc `[~]`: việc mới chỉ là chỉnh sửa của chính việc đang dở thì gộp vào (thêm dòng
   lịch sử phiên bản ở nhật ký của nó). Việc khác hẳn thì commit phần đã xong, ghi ở PLAN việc dở dừng ở đâu
   (`[~] tạm dừng <ngày> — <lý do>`), rồi mới chuyển. Không rõ làm việc nào trước thì hỏi Hiếu.

Người duyệt duy nhất là Hiếu. Hiếu đọc tài liệu bằng tiếng Việt và theo dõi bằng [trang Tiến độ](/tien-do)
(`pnpm docs:dev`). Viết cho Hiếu thì dùng lời thường, gọi việc bằng tên rồi mới kèm mã trong ngoặc
([glossary.md](glossary.md#quy-ước-viết)).

## 1. Bản đồ repo

| Chỗ | Là gì | Đọc trước khi sửa |
|---|---|---|
| `src/` | Backend NestJS: `modules/<miền>/{domain,application,infrastructure,presentation}`, `platform/`, `shared/` | [architecture.md](architecture.md), [how-to-add-a-module.md](how-to-add-a-module.md) |
| `src/contracts/` | Hợp đồng với AI Engine: E-API (`engine/`), B-API (`backend/`), sự kiện (`events/`). Chỉ type và hằng số | [engine-contract.md](reference/engine-contract.md), [integration.md](integration.md) |
| `src/platform/ai-engine/mock/` | AI Engine giả: stream V3 theo kịch bản `[mock:*]` | [ai-engine-mock.md](ai-engine-mock.md) |
| `test/` | `fixtures/ui-message-golden.json` (dữ liệu vàng sinh từ Python), `support/` (fake repo cho unit test) | — |
| `scripts/` | `demo/` (kịch bản HTTP thật), `seed-*.ts`, `golden/` (script Python sinh dữ liệu vàng), `reference/` (sinh bảng route), `migration-generate.js` | [demo.md](demo.md) |
| `dev-ui/` | **Frontend thử** (React + AI SDK v6), chỉ chạy lúc dev, không deploy | [dev-ui/README.md](../dev-ui/README.md) |
| `docs-site/` | Trang đọc tài liệu (VitePress), build kiểm mọi link | [docs-site/README.md](../docs-site/README.md) |
| `docs/PLAN.md` | Anchor: trạng thái từng việc, việc cần Hiếu quyết, nhật ký thay đổi | — |
| `docs/journal/` | Mỗi chức năng một nhật ký; [README](journal/README.md) có danh sách, bảng điểm tranh cãi và mẫu | [huong-dan-doc.md](huong-dan-doc.md) |
| `docs/reference/` | Tra cứu: bảng route (sinh tự động), cột từng bảng, hợp đồng Engine, dump schema Alembic | — |
| `docs/spec/` | Bản sao spec artifact "Chatbot Backend Split", giống từng byte | [docs/spec/README.md](spec/README.md) |
| `docs/glossary.md` | Nơi duy nhất định nghĩa thuật ngữ và ký hiệu | — |
| Repo chatbot (Python) | Nguồn sự thật về hành vi và DB của hệ thống cũ. **Chỉ đọc**, repo này không sửa nó ([integration.md mục 11](integration.md#11-việc-phía-engine-phải-làm-task-này-không-sửa-repo-chatbot)) | — |

## 2. Đổi gì thì cập nhật những đâu

Tìm dòng khớp với thay đổi; một việc thường khớp nhiều dòng. "Nhật ký" nghĩa là nhật ký của chức năng đang làm
(mới hoặc thêm dòng lịch sử phiên bản), xem [mục 6](#6-tài-liệu).

| Thay đổi | Backend & test | dev-ui (frontend thử) | Mock, demo, seed | Tài liệu |
|---|---|---|---|---|
| **Thêm hoặc sửa route FE gọi** | zod schema + controller + use case + unit test (có ca "user khác ⇒ 404"); Swagger sinh từ chính schema zod | type trong `contract.ts`, `api.ts` + `hooks.ts` + component của feature, ghép vào page ([mục 4](#4-dev-ui-frontend-thử)) | kịch bản demo cho route ([mục 5](#5-mock-engine-demo-seed-dữ-liệu-vàng)) | route lệch spec ⇒ sửa spec trước rồi sinh lại bảng route ([mục 7](#7-đồng-bộ-ba-nguồn)); dòng trong bảng màn hình của dev-ui/README |
| **Route mới chưa có trong spec** | như dòng trên, sau khi spec đã có route | như dòng trên | như dòng trên | **không tự đặt mã**: tra [route-mapping.md](reference/route-mapping.md) lấy số kế tiếp còn trống của nhóm (vd. PJ8, PJ9 đã có), thêm vào bản sao spec (`ROUTES_NEW`) rồi sinh lại bảng route; việc mới đặt ở bảng của đợt cần nó, cột Route ghi "mới" như `OBX-03`. **Đăng lên artifact cần Hiếu đồng ý** (bản chia sẻ cho tổ chức); chưa đăng thì ghi chỗ lệch vào PLAN ([mục 7](#7-đồng-bộ-ba-nguồn)) |
| **Đổi hình dạng response/view** | sửa view + `z.ZodType<View>` | `pnpm dev-ui:verify` sẽ đỏ ở typecheck ⇒ sửa chỗ dùng | sửa điều kiện kiểm trong kịch bản demo | nhật ký ghi rõ khác Python ở đâu (nếu có) |
| **Bảng hoặc cột mới** | Record + `app.entities.ts`; **sinh** migration (`db:migrate:generate`), `db:migrate:check`, revert rồi migrate lại; thêm tên bảng vào `src/app.entities.spec.ts` | — | seed nếu dev-ui cần dữ liệu (`scripts/seed-showcase.ts`); demo kiểm bằng `ctx.sql()` | [database-schema.md](reference/database-schema.md); tên cột snake_case giữ nguyên |
| **Module nghiệp vụ mới** | theo [how-to-add-a-module.md](how-to-add-a-module.md); `public-api.ts` là bề mặt duy nhất | feature mới cùng tên module trong `dev-ui/src/features/` | kịch bản demo mới | nhật ký mới |
| **Hợp đồng Engine** (E-API, sự kiện V3, B-API, sự kiện Redis) | [engine-contract.md](reference/engine-contract.md) và [integration.md](integration.md) (bảng sự kiện mục 6.4) **trước**, rồi `src/contracts/`; compiler chỉ ra chỗ phải sửa | `engine-playground/` (`markers.ts`, `v3-to-ui-chunks.ts`) và test của nó | mock Engine + `mock-ai-engine.client.spec.ts`; kịch bản `engine-mock` | [ai-engine-mock.md](ai-engine-mock.md) (bảng marker) |
| **Side effect sang miền khác hoặc sang Engine** | `outbox.enqueue` **trong transaction**; loại sự kiện mới thêm vào `src/contracts/events/backend-events.ts` | — | kịch bản `outbox` kiểm sự kiện đã ghi | integration.md mục 6.4 |
| **Hành vi phải giống Python** | đọc code Python trước, port đúng; cần thì sinh dữ liệu vàng bằng code Python thật | — | — | nhật ký: khớp hay khác Python, dẫn file/hàm Python đã đọc; khác thì thành điểm tranh cãi |
| **Thuật ngữ, ký hiệu** | — | — | — | [glossary.md](glossary.md) **và** spec mục 0b (`docs/spec/…#thuat-ngu`) trong cùng lượt (luật 10) |
| **Spec artifact đổi, hoặc phải đổi** | — | — | — | kéo/đẩy theo [docs/spec/README.md](spec/README.md); sinh lại bảng route; sửa tài liệu repo cho khớp |
| **Chỉ dev-ui (UX, giao diện)** | — | `pnpm dev-ui:verify`; kiểm bằng trình duyệt thật ([mục 4](#4-dev-ui-frontend-thử)) | — | [nhật ký 024](journal/024-dev-ui.md) (thêm phiên bản), dev-ui/README |
| **Trang đọc tài liệu** | — | — | — | [docs-site/README.md](../docs-site/README.md), [nhật ký 025](journal/025-trang-doc-tai-lieu.md) |
| **Chỉ tài liệu** | — | — | — | `pnpm docs:build` phải xanh (link và `#mục` còn đúng) |

### Thứ tự một lượt làm (định nghĩa xong ở [PLAN](PLAN.md#cách-đọc))

1. PLAN: `[ ]` → `[~] <ngày>`.
2. Hợp đồng trước code (luật 4): route FE gọi ⇒ spec và `docs/reference/` (route-mapping, database-schema); hợp đồng
   Engine hay sự kiện ⇒ `src/contracts/` và `docs/reference/engine-contract.md`. `src/contracts/` chỉ dành cho Engine và
   sự kiện; hình dạng request/response cho FE nằm ở schema zod và view của module.
3. Code theo [architecture.md](architecture.md); máy canh là `pnpm test:architecture`.
4. Unit test use case với fake repo (`test/support/`).
5. Migration nếu đổi schema (sinh bằng script, không viết tay; ngoại lệ duy nhất ghi ở PLAN).
6. dev-ui: bấm được chức năng mới ([mục 4](#4-dev-ui-frontend-thử)).
7. Demo: thêm kịch bản, chạy `pnpm demo --only <id>` (cần `pnpm docker:up`).
8. Chạy thật: `pnpm dev` rồi Swagger `/docs` hoặc dev-ui. Lấy request/response thật cho nhật ký.
9. `pnpm verify` xanh. Chưa chạy được bước nào (vd. Docker tắt nên chưa chạy demo) thì ghi rõ là chưa chạy.
10. Tài liệu ([mục 6](#6-tài-liệu)): nhật ký, README nhật ký, 023 nếu có điểm tranh cãi, PLAN.
11. PLAN: `[~]` → `[r]` + một dòng ở bảng Nhật ký cuối PLAN. Commit (message tiếng Anh, không `Co-Authored-By`).
    **Không push** trừ khi Hiếu bảo trong lượt đó.

## 3. Backend

- **Spec là nguồn:** route theo [route-mapping.md](reference/route-mapping.md), cột theo
  [database-schema.md](reference/database-schema.md). Không `synchronize`.
- **Hai database:** backend chỉ kết nối DB của mình. Cần dữ liệu Engine ⇒ gọi API Engine; Engine cần dữ liệu backend
  ⇒ kèm trong request E1 hoặc B-API ([integration.md](integration.md)). Chỗ spec còn ghi "DB dùng chung" thì theo
  integration.md.
- **Module gặp nhau** chỉ qua `public-api.ts`. Kiểm sở hữu bằng join đọc bảng module khác là chấp nhận được (điểm
  kiến trúc chờ Hiếu xem: [023 mục 2](journal/023-tong-hop-diem-tranh-cai.md#2-hiếu-xem-lại-kiến-trúc)); **ghi** bảng
  module khác thì không. Cần dữ liệu khác của module kia (đếm, tóm tắt…) ⇒ module đó export một port qua
  `public-api.ts`, không join thêm.
- **Spec không nói rõ** (có tính bản ghi đã xoá mềm không, project đã xoá trả gì…) ⇒ làm như Python nếu Python có;
  không có thì tự chọn và ghi thành điểm tranh cãi "tạm chọn" trong nhật ký.
- **Lỗi:** `AppError` + envelope chuẩn; không tồn tại và của người khác đều trả 404 (quyết định D15).
- **Ngôn ngữ trong code:** comment, message lỗi, Swagger summary, tên test viết tiếng Anh (luật 9).
- Chạy local: `pnpm docker:up` (Postgres 5432, Redis 6379, MinIO), chép `.env.example` thành `.env`,
  `pnpm db:migrate && pnpm db:seed`, `pnpm dev` (:3000, Swagger ở `/docs`), token thử: `pnpm -s token:dev`.

## 4. dev-ui (frontend thử)

dev-ui là frontend giả, dựng bằng cùng thư viện FE thật đang dùng (React, `useChat` của Vercel AI SDK, ghim
`ai@6.0.0`, **không nâng bản**). Dùng để nhìn bằng mắt những thứ unit test khó thấy: stream, phân trang, refresh nhiều
tab. Nó còn là người dùng API lúc compile: nhờ `contract.ts`, backend đổi view mà dev-ui chưa theo thì typecheck đỏ.

**Backend thêm hoặc sửa một route FE dùng ⇒ cập nhật dev-ui theo thứ tự:**

1. `dev-ui/src/shared/api/contract.ts`: `export type` view/body từ code backend. Đây là file duy nhất được chạm `../src`,
   và chỉ được import type.
2. `features/<x>/api.ts`: gọi HTTP (chỗ duy nhất biết URL). `hooks.ts`: TanStack Query, key cache để ở
   `shared/api/query-keys.ts`, mutation đặt `meta: { action: '<tên thao tác>' }` để lỗi tự hiện thành toast.
3. Component trong feature, export qua `features/<x>/index.ts`. Feature khác và page chỉ import từ `index.ts`.
4. Ghép vào `pages/*.tsx`; route mới thì thêm ở `app/router.tsx`. Page không gọi API trực tiếp.
5. Logic thuần (chiếu dữ liệu, store) có test Vitest đặt cạnh file.
6. Thêm hoặc sửa dòng ở bảng "Màn hình và cần nhìn gì" của [dev-ui/README.md](../dev-ui/README.md).
7. `pnpm dev-ui:verify` (typecheck, lint, test, luật tầng `app → pages → features → shared`, build).
8. Kiểm trên trình duyệt thật: `pnpm dev` + `pnpm dev-ui`, dùng dữ liệu từ `pnpm db:seed:showcase`. Agent không có mắt
   thì dùng Chrome headless qua `playwright-core` cài **ngoài repo** (thư mục tạm), bấm như người dùng rồi xem ảnh chụp.
   Cách này đã tìm ra lỗi mà unit test bỏ sót ([nhật ký 024](journal/024-dev-ui.md)). Không thêm playwright vào repo.

Riêng phần tin nhắn và stream:

- Lịch sử tin nhắn đi qua validator của `ai@6.0.0` (`features/messages/to-chat-message.ts`). Ca bị từ chối có chủ đích
  khoá bằng danh sách `KNOWN_REJECTED` (TC-75); thêm ca mới vào đó phải có lý do trong nhật ký.
- Hợp đồng stream V3 đổi ⇒ sửa `features/engine-playground/` và test của nó (test chạy mock Engine thật của backend).
- Trước W4 chưa có API ghi tin nhắn, nên dữ liệu mẫu được chèn bằng SQL trong `scripts/seed-showcase.ts`. Màn hình
  cần loại dữ liệu mới thì thêm vào script này (chỉ thêm, không xoá).
- Đến W4 chỉ thay `playground-transport.ts` bằng transport trỏ vào route chat thật, rồi xoá `v3-to-ui-chunks.ts`
  (dev-ui/README, mục "Đến W4 đổi gì").

## 5. Mock Engine, demo, seed, dữ liệu vàng

| Thứ | Ở đâu | Khi nào sửa |
|---|---|---|
| Mock AI Engine | `src/platform/ai-engine/mock/`; marker `[mock:tool]`, `[mock:interrupt]`, `[mock:slow]`… trong nội dung tin | hợp đồng V3 đổi, hoặc cần kịch bản mới để thử. Thêm marker ⇒ sửa bảng marker trong [ai-engine-mock.md](ai-engine-mock.md) và `markers.ts` của dev-ui |
| Demo | `scripts/demo/scenarios/*.ts`, đăng ký ở `index.ts` | mỗi task xong có một kịch bản cho thấy nó chạy. Bảng kịch bản trong [demo.md](demo.md) thêm một dòng. Chạy trên DB `<tên DB>_demo`, không đụng DB dev |
| Seed | `scripts/seed-dev.ts` (user dev), `scripts/seed-showcase.ts` (hội thoại mẫu cho dev-ui) | dev-ui hoặc thử tay cần dữ liệu mới |
| Dữ liệu vàng | `test/fixtures/ui-message-golden.json`, sinh bằng `scripts/golden/ui_message_golden.py` chạy với virtualenv của repo chatbot | Python đổi cách chiếu UIMessage, hoặc cần thêm ca. **Không sửa tay**: sinh lại từ code Python thật |

- **Demo:** mỗi file trong `scenarios/` gom kịch bản của một module; mỗi kịch bản (`id`) là một luồng người dùng thấy được.
  Task thêm route vào luồng đã có thì thêm bước vào kịch bản đó; luồng mới thì thêm kịch bản mới trong file của module.
  Cả hai trường hợp đều sửa bảng kịch bản trong demo.md (cột Task).
- **Seed:** chỉ seed dữ liệu mà API chưa tạo được (tin nhắn trước W4, thứ Engine ghi). Tạo được qua API thì tạo bằng
  dev-ui hoặc demo, không seed.
- Chuỗi trong kịch bản demo viết tiếng Anh. Câu giải thích trong kịch bản chỉ ghi hành vi đã kiểm.

## 6. Tài liệu

Tài liệu viết tiếng Việt, bằng lời trước, mã để trong ngoặc. Không đặt họ mã mới: cần ký hiệu mới thì thêm vào
glossary trước. Đổi thiết kế ⇒ **sửa thẳng mọi chỗ cũ** (gạch chỗ bị thay nếu cần giữ lý do), không chỉ thêm một mục
"cập nhật" ở cuối.

| Tài liệu | Sửa khi | Cách |
|---|---|---|
| [PLAN](PLAN.md) | bắt đầu, xong một việc; có yêu cầu mới; Hiếu quyết hoặc duyệt | đổi trạng thái; thêm dòng việc; "Việc cần Hiếu quyết"; một dòng ở bảng Nhật ký cuối file; sửa "Cập nhật lần cuối" |
| Nhật ký `docs/journal/NNN-*.md` | mỗi chức năng xong; sửa chức năng sau review | việc mới trong PLAN ⇒ nhật ký mới (số kế tiếp); chỉnh sửa hay mở rộng một việc đã có nhật ký ⇒ thêm phiên bản vào nhật ký đó (vd. UI-02 là 024 v1.1). Theo [mẫu](journal/README.md#mẫu-cho-file-mới): **Đọc thêm**, phần dễ hiểu, kỹ thuật, request/response thật, điểm tranh cãi `TC-n`, **lịch sử phiên bản**. Kết quả test chép từ lần chạy thật |
| [README nhật ký](journal/README.md) | nhật ký mới; trạng thái đổi; điểm tranh cãi mới | dòng ở bảng Danh sách (cột Task dùng mã PLAN, trang đọc lấy nhãn đợt từ đây); dòng ở bảng Điểm tranh cãi |
| [023 tổng hợp điểm tranh cãi](journal/023-tong-hop-diem-tranh-cai.md) | thêm điểm mới; điểm đổi trạng thái | chuyển dòng giữa các nhóm, sửa số đếm, thêm dòng lịch sử phiên bản. Điểm đổi trạng thái mà chức năng không đổi thì không sửa dòng trạng thái ở nhật ký gốc |
| [glossary.md](glossary.md) | thuật ngữ, ký hiệu mới hoặc đổi | sửa cả spec mục 0b trong cùng lượt |
| `docs/reference/route-mapping.*` | spec đổi bảng route | **chỉ sinh lại** bằng `node scripts/reference/sync-route-mapping.mjs docs/spec/chatbot-backend-split.html <commit chatbot đã đối chiếu>`, không sửa tay |
| [database-schema.md](reference/database-schema.md) | bảng hoặc cột mới | sửa cùng lúc với Record và migration |
| [engine-contract.md](reference/engine-contract.md), [integration.md](integration.md) | hợp đồng Engine, sự kiện, việc phía Engine | sửa trước code (luật 4) |
| [architecture.md](architecture.md), [how-to-add-a-module.md](how-to-add-a-module.md) | đổi luật tầng, cấu trúc module, máy canh | — |
| [huong-dan-doc.md](huong-dan-doc.md) | đổi cách duyệt, lộ trình duyệt, bước tiếp theo | viết cho Hiếu |
| File này | đổi quy trình làm việc, gặp bẫy mới | viết cho agent |
| dev-ui/README, docs-site/README, [demo.md](demo.md), [ai-engine-mock.md](ai-engine-mock.md), README gốc | đổi màn hình, trang, kịch bản, marker, lệnh | — |

Bẫy khi viết markdown (trang đọc dừng build hoặc ẩn chữ):

- Chữ dạng thẻ HTML như `<tên thao tác>` hay `<message>` nằm ngoài code ⇒ để trong backtick.
- Link trong `docs/` dùng đường dẫn tương đối; link tới mục spec dùng `../spec/chatbot-backend-split.html#<id>` (bảng `id`
  ở [docs/spec/README.md](spec/README.md)). Trang riêng của site (`docs-site/pages/`) dùng link tuyệt đối (`/docs/PLAN`).
- Đổi tiêu đề một mục đang được trỏ tới ⇒ `pnpm docs:build` báo `missing anchor` ⇒ sửa các link theo.

## 7. Đồng bộ ba nguồn

Ba nguồn phải khớp nhau: **spec artifact** (bản chia sẻ cho tổ chức, có bản sao ở `docs/spec/`), **repo chatbot
Python** (hành vi và DB thật của hệ cũ), **repo này**.

- **Spec:** kéo về hoặc đẩy lên theo [docs/spec/README.md](spec/README.md). Kéo/đẩy cần công cụ artifact của agent;
  agent không có công cụ đó thì báo Hiếu, không tự chép tay. Artifact là bản chia sẻ cho tổ chức: **đẩy lên cần Hiếu
  đồng ý** như push. Sửa bản sao trong repo rồi code tiếp được; chưa đẩy thì ghi chỗ lệch vào PLAN tới khi đẩy. Spec đổi bảng route ⇒ sinh lại route-mapping; đổi mục 0b
  ⇒ sửa glossary; đổi thiết kế ⇒ sửa tài liệu repo.
- **Python:** artifact đã đối chiếu tới commit `80d9bc9b` của repo chatbot. Đầu mỗi đợt, ở repo chatbot chạy
  `git log 80d9bc9b..HEAD -- app/api app/alembic app/models app/schemas`. Có thay đổi ⇒ cập nhật spec rồi sinh lại
  tra cứu. Schema: [python-schema.sql](reference/python-schema.sql) là dump sau `alembic upgrade head`; so bằng
  `DATABASE_URL=<DB dựng bằng Alembic> pnpm db:migrate:check`.
- **Repo này và artifact không được nói khác nhau** (luật 10). Thấy lệch thì sửa cho khớp và ghi vào PLAN.

## 8. Duyệt với Hiếu

- Trạng thái: `[ ]` → `[~]` → `[r]` (code xong, verify xanh) → `[x]`. Chỉ Hiếu chuyển `[r]` → `[x]`, hoặc agent sau
  khi đã sửa theo review.
- **Duyệt theo từng nhật ký:** Hiếu nhắn "xong NNN" khi đọc xong nhật ký NNN. Agent đọc các khối `TC-n` còn "tạm chọn"
  hoặc "mở" của đúng nhật ký đó, kiểm lại bằng code và spec, rồi hỏi Hiếu từng điểm. Có công cụ hỏi đáp thì dùng; không
  có thì liệt kê câu hỏi đánh số. Mỗi câu gồm phương án đang chạy (đặt đầu, ghi là khuyên dùng), phương án khác, và đổi
  thì phải sửa gì. Câu cuối là "Chốt NNN?". Trước khi hỏi, rà mục "Giới hạn & việc còn lại": việc hẹn làm sau mà PLAN
  chưa có dòng thì nêu trong câu hỏi.
- **Chốt xong:** việc của nhật ký `[r]` → `[x]`; dòng trạng thái nhật ký thành "đã review (ngày)" kèm một dòng lịch sử
  phiên bản; điểm tranh cãi chuyển nhóm ở 023 và README; một dòng ở bảng Nhật ký của PLAN; `pnpm verify`; commit. Hiếu
  chọn khác phương án đang chạy ⇒ báo phần code phải sửa trước khi sửa.
- **Cần Hiếu quyết** mà chưa tới hạn ⇒ ghi vào "Việc cần Hiếu quyết" (gọi bằng tên, trỏ về `TC-n`, ghi hạn), chạy
  tiếp theo phương án tạm, hỏi lại đúng lúc bắt đầu task ở cột Hạn. Không chặn việc khác.
- **Không tự push, tạo PR, deploy hay đăng lên artifact** (luật 6). Hiếu bảo push trong lượt nào thì push lượt đó,
  không suy ra cho lượt sau.

## 9. Lệnh hay dùng

| Lệnh | Việc |
|---|---|
| `pnpm verify` | typecheck, lint, unit, kiến trúc, build, `dev-ui:verify`, `docs:build`: phải xanh trước khi đánh `[r]` |
| `pnpm docker:up` | Postgres, Redis, MinIO của backend |
| `pnpm db:migrate` · `db:migrate:generate <Tên>` · `db:migrate:check` · `db:migrate:revert` | migration, sinh migration từ Record, kiểm Record khớp DB, lùi một bước |
| `pnpm db:seed` · `db:seed:showcase` | user dev; hội thoại mẫu cho dev-ui |
| `pnpm dev` · `pnpm -s token:dev` | backend :3000; access token cho user dev |
| `pnpm demo` · `--list` · `--only <id>` | kịch bản HTTP thật trên DB `_demo` ([demo.md](demo.md)) |
| `pnpm dev-ui` · `pnpm dev-ui:verify` | frontend thử :5173; kiểm riêng dev-ui |
| `pnpm docs:dev` · `pnpm docs:build` | trang đọc :5174; build và kiểm link |
| `pnpm test:unit` · `pnpm test:architecture` | jest; luật phụ thuộc |

## 10. Bẫy đã gặp

- `pnpm docs` là lệnh có sẵn của pnpm, không chạy script ⇒ dùng `pnpm docs:dev`.
- Line ending LF. Script Python sửa file phải mở với `newline='\n'`, nếu không sẽ ghi CRLF trên Windows.
- `docs/spec/chatbot-backend-split.html`: không chạy prettier, không thêm dòng trống cuối (giữ đúng byte server trả).
- Không sửa tay: bảng route, dữ liệu vàng, file migration đã sinh (thư mục migrations được lint/format bỏ qua để giữ
  nguyên văn).
- Git Bash trên Windows: `curl -d` với tiếng Việt có dấu bị lỗi mã hoá ⇒ ghi body ra file, gửi bằng
  `--data-binary @file.json`.
- `vitepress preview` giữ bản build cũ: build lại thì khởi động lại preview.
- Máy của Hiếu có thêm một Postgres ở cổng 5433 là của repo Python: không trỏ `DATABASE_URL` vào đó. Backend dùng
  compose của repo này (5432).
- Demo và migration cần Docker. Docker tắt thì ghi "chưa chạy demo", không báo xanh.

## 11. Khi không chắc

Không bịa tên file, hàm, kết quả test hay hành vi của code Python (luật 8). Chưa đọc được thì ghi thành điểm tranh cãi
"mở" trong nhật ký. Cần Hiếu quyết thì thêm vào "Việc cần Hiếu quyết" của PLAN. Báo kết quả đúng như đã chạy: lệnh nào
chưa chạy, bước nào bỏ qua, test nào đỏ.
