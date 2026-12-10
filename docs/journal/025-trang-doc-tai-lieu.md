# 025 — Spec về repo, trang đọc tài liệu, mục "Đọc thêm"

> Task: SYNC-04, SYNC-05 · Ngày: 2026-12-10 · Trạng thái: chờ review

## Đọc thêm

- **Trong [PLAN](../PLAN.md):** `SYNC-04`, `SYNC-05` ở bảng "Song song".
- **Dùng ngay:** [hướng dẫn đọc & duyệt](../huong-dan-doc.md) — đọc nhật ký thế nào, lộ trình duyệt W1, bước tiếp theo.
- **Tài liệu repo:** [bản sao spec và cách đồng bộ](../spec/README.md) · [trang đọc tài liệu](../../docs-site/README.md).
- **Đọc cùng:** [018](018-dong-bo-schema-alembic.md) — các lần đồng bộ artifact ↔ repo trước đây (`SYNC-03`) · [023](023-tong-hop-diem-tranh-cai.md) — điểm tranh cãi của nhật ký này nằm ở mục 5.

## Tóm tắt dễ hiểu

Tài liệu của dự án nằm ở hai nơi: spec ở trang artifact "Chatbot Backend Split" trên claude.ai, mọi thứ khác ở `docs/`
trong repo. Nhật ký chức năng thì nhắc "spec §6.3", "S8", "D19"… mà không có link, nên đọc một nhật ký phải tự đi tìm.
Sau lượt này:

- **Spec có bản sao trong repo** (`docs/spec/`), giống từng byte với artifact, kèm cách kéo về và đẩy lên.
- **`pnpm docs:dev` mở một trang web đọc tài liệu**: PLAN, 25 nhật ký, spec, tra cứu, thuật ngữ ở cùng một chỗ, có tìm kiếm,
  có trang **Tiến độ** đếm từ PLAN, nhật ký chờ duyệt có nhãn riêng.
- **Mỗi nhật ký 001–024 có mục "Đọc thêm"** ở đầu: việc nào trong PLAN, mục spec nào, tra cứu nào, đọc nhật ký nào
  trước và sau, việc nào cần Hiếu quyết.
- **Có [hướng dẫn đọc & duyệt](../huong-dan-doc.md)**: đọc một nhật ký theo thứ tự nào, báo kết quả duyệt thế nào, lộ
  trình duyệt W1 theo bốn buổi, quyết định nào chặn việc nào tiếp theo.

Code backend không đổi.

## Vấn đề cần giải quyết

- Hiếu (10/12): rối vì nhiều lượt chat mà chưa theo dõi được tiến độ; nhật ký "chỉ ghi đại khái", không trỏ tới tài liệu
  liên quan; tài liệu phân tán giữa artifact và repo. Muốn kéo artifact về repo cho dễ đồng bộ, có giao diện đọc (được
  dùng framework FE), và được hướng dẫn đọc nhật ký để duyệt, đẩy bước tiếp theo.
- Ràng buộc: tài liệu vẫn là `.md` đọc được trong VS Code và trên git host (không cú pháp riêng của một công cụ); artifact
  vẫn là bản chia sẻ cho tổ chức; không ghi đường dẫn tuyệt đối vào file (luật 7); thuật ngữ không thêm họ mã mới.

## Đã giải quyết thế nào

**Bản sao spec.** File artifact tải thẳng ra đĩa bằng công cụ đọc file của artifact (không đi qua ngữ cảnh của agent),
chép vào `docs/spec/chatbot-backend-split.html`. So với bản lưu ngày 26/11 ở phiên trước: chỉ khác khung server thêm vào,
tức artifact chưa đổi từ 26/11. Sinh lại bảng route từ file này: không đổi một dòng. Cách kéo/đẩy về sau, bảng `#id` của
23 mục: [docs/spec/README.md](../spec/README.md).

**Trang đọc.** Một gói riêng `docs-site/` (VitePress, như `dev-ui/` là gói riêng). Trang chính là các file `.md` có sẵn,
đường dẫn giữ nguyên, nên link tương đối giữa các tài liệu chạy luôn. Ba trang riêng: trang chủ, `/spec` (hiện bản sao
spec toàn màn hình, mở đúng mục theo `#id`), `/tien-do` (đếm trạng thái các bảng của PLAN lúc build). Link tới file code
mở trong VS Code. Build báo lỗi khi link tới trang, file hay `#mục` không có — kể cả mục của spec.

**Đọc thêm.** Mỗi nhật ký 001–024 thêm một mục ngắn ngay sau dòng đầu. Nội dung lấy từ chính nhật ký (route, bảng, §
được nhắc), PLAN (task, việc chờ quyết), mục lục spec (23 mục, 40 sơ đồ) và các lần sửa về sau (vd. 019 sửa lại 005,
010, 013, 016, 017). Mọi link đều qua máy kiểm. Viết thêm mục này không đổi chức năng nên không thêm dòng lịch sử phiên
bản ở từng nhật ký; mẫu nhật ký mới trong [README](README.md#mẫu-cho-file-mới) có sẵn mục này.

**Lỗi tài liệu tìm ra khi build.** Nhật ký 024 viết định dạng toast `<tên thao tác> failed — …` ngoài code: GitHub và
VS Code coi `<tên …>`, `<message>` là thẻ HTML và ẩn đi, VitePress dừng build ⇒ đưa vào code. Các link `#mục` có sẵn
trong tài liệu (khoảng 80 link trong 023) đều đúng.

**Thử bằng trình duyệt thật.** Chrome headless bấm như người đọc (script tạm ngoài repo, như UI-02): 15/15 bước đạt —
xem mục "Kết quả kiểm". Từ ảnh chụp sửa một chỗ: tiêu đề nhật ký 008 có code (`GET /users/me`) hiện dấu backtick trần
trong sidebar ⇒ hiện thành code.

**Thanh bên chia cụm 10, nhãn đợt, trang lọc (SYNC-05, 10/12).** Hiếu thấy mục "Nhật ký chức năng" sẽ dài mãi khi
nhật ký nhiều lên. Bản đầu (v1.1) chia nhóm theo đợt; Hiếu thấy theo đợt khó tìm, muốn chia theo cụm số và thêm nhãn để
lọc theo đợt. Bản hiện tại:

- Thanh bên chia **cụm 10 nhật ký** (001–010, 011–020, 021–030…), cụm nào cũng đóng sẵn; nhãn cụm ghi số nhật ký và số
  chờ duyệt ("011–020 · 10 · 10 chờ"); mở một nhật ký thì cụm của nó tự mở.
- Mỗi nhật ký có **nhãn đợt** (`W1`, `Nền tảng`, `Tách DB`, `Song song`; `W2`–`W6` tự có khi có nhật ký đầu tiên), lấy
  từ bảng của PLAN chứa việc đầu tiên ở cột Task của [README](README.md); rê chuột vào nhãn thấy tên đầy đủ của bảng.
  Nhãn "chờ duyệt" rút thành "chờ" cho gọn. Nhật ký có việc không tìm thấy trong PLAN mang nhãn
  "Chưa gắn task trong PLAN" để dễ thấy.
- Trang mới **Nhật ký — lọc theo đợt** `/nhat-ky` (thanh trên → Nhật ký): bấm nhãn đợt, trạng thái (chờ/đã duyệt), gõ
  số/tên/task; bộ lọc nằm trên thanh địa chỉ (`/nhat-ky?dot=W1&status=cho-duyet`) nên gửi link là thấy đúng danh sách.
  Bấm nhãn đợt ở một dòng cũng lọc theo nhãn đó.

Thanh bên và trang lọc đọc cùng một danh sách (`lib/journals.ts`), hàm đọc bảng PLAN dùng chung với trang Tiến độ
(`lib/plan.ts`), nên ba chỗ luôn khớp nhau.

## Chi tiết kỹ thuật

### File chính

```
docs/spec/chatbot-backend-split.html   bản sao artifact (byte-identical), README.md cách đồng bộ
docs/huong-dan-doc.md                  hướng dẫn đọc & duyệt
docs-site/
  package.json                         vitepress 1.6.4, vue; scripts dev (:5174) / build
  .vitepress/config.mts                srcDir = repo root, trang = docs/**, README, AGENTS, dev-ui/README
  .vitepress/lib/links.ts              đổi link (spec → /spec, file khác → vscode://), kiểm #mục sau build
  .vitepress/lib/sidebar.ts            sidebar nhật ký (cụm 10, xổ xuống, nhãn đợt + chờ) và mục lục spec
  .vitepress/lib/journals.ts           danh sách nhật ký + nhãn đợt (dùng chung cho sidebar và trang lọc)
  .vitepress/lib/plan.ts               đọc bảng trạng thái của PLAN (dùng chung cho Tiến độ và nhãn đợt)
  .vitepress/theme/plan.data.ts        loader của trang Tiến độ, gọi lib/plan.ts
  .vitepress/theme/journals.data.ts    loader của trang lọc nhật ký, gọi lib/journals.ts
  .vitepress/theme/JournalIndex.vue    trang lọc nhật ký (nhãn đợt, trạng thái, tìm; bộ lọc trên URL)
  .vitepress/theme/PlanProgress.vue    trang Tiến độ
  .vitepress/theme/SpecFrame.vue       iframe spec, đồng bộ #id hai chiều
  pages/{index,spec,tien-do,nhat-ky}.md  bốn trang riêng của site
```

Gốc repo: `pnpm-workspace.yaml` thêm `docs-site`; `package.json` thêm `docs:dev`, `docs:build`, `verify` chạy thêm
`docs:build` (tên `pnpm docs` không dùng được: pnpm có sẵn lệnh `docs` và lệnh đó thắng script cùng tên); `docs-site/.gitignore` bỏ `node_modules/`, `cache/`, `dist/` như dev-ui; `.editorconfig` giữ nguyên byte file spec.

### Code then chốt

Trang lấy từ cả repo nhưng chỉ nhận đúng các file tài liệu; site đặt ở `docs-site/` mà trang nằm ngoài nó nên phải tự
chỉ chỗ lấy `vue` khi build SSR (VitePress chỉ alias `vue` cho bản client):

```ts
srcDir: '..',
srcExclude: ['.claude/**', 'src/**', 'test/**', 'scripts/**', 'logs/**', 'coverage/**', 'dev-ui/src/**', 'docs-site/.vitepress/**', 'CLAUDE.md'],
rewrites: { 'docs-site/pages/:page': ':page' },
// …
resolveId(source, importer, options) {          // plugin vue-from-docs-site
  if (!/^(vue|@vue\/[^/]+)(\/|$)/.test(source) || !importer || importer.startsWith(siteRoot)) return null;
  return this.resolve(source, siteImporter, { ...options, skipSelf: true });
}
```

Đổi link trước khi plugin link của VitePress chạy (plugin đó bỏ qua link đã có `target`, nên link `vscode://` không bị
mở tab mới):

```ts
if (target === SPEC_FILE) return { href: SPEC_ROUTE + (hash ? `#${hash}` : ''), leavesSite: false };
if (target.endsWith('.md') && state.isPage(target)) return null;           // để VitePress lo
if (!existsSync(abs)) { state.missing.add(`${fromRepoRel}: ${href}`); return null; }
return { href: `vscode://file/${abs}${line ? `:${line}` : ''}`, leavesSite: true };
```

Heading id theo kiểu GitHub (giữ chữ có dấu) để một link đúng ở cả site, VS Code và git host:

```ts
text.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '').replace(/\s/g, '-')
```

Sau build, `checkBuiltSite` đọc mọi trang HTML đã sinh, gom `id` từng trang, rồi kiểm mọi `href` có `#`: `/spec#x` so với
`id` của file spec (thêm `#seq-<id>`, `#ar-<slug>` mà script của trang mở), link khác so với trang đích.

### Kết quả kiểm (lần chạy thật)

- `pnpm verify`: xanh trong 38 s — backend 224 test, kiến trúc 156 module, dev-ui 111 test, `docs:build` khoảng 5,4 s.
- Kiểm máy kiểm bằng một trang thử có 7 link (đã xoá): báo đúng 4 lỗi, cho qua 3 link đúng, exit 1:

```
docs-site: 4 broken link(s)
  missing file: docs-site/pages/probe.md: ../../src/khong-co.ts
  missing anchor: /probe.html: /docs/PLAN#khong-co
  missing anchor: /probe.html: /spec#khong-co
  missing anchor: /probe.html: /spec#seq-zzz
```

- `node scripts/reference/sync-route-mapping.mjs docs/spec/chatbot-backend-split.html 80d9bc9b` ⇒ `route-mapping: 132 routes,
  6 new endpoints`, `git status docs/reference` sạch.
- Chrome headless trên `pnpm docs:dev` (playwright-core, Chrome của máy), 15/15:

```
PASS  home loads  -> Backend Split — tài liệu
PASS  progress legend  -> đã duyệt: 18 | chờ duyệt: 21 | đang làm: 0 | bị chặn: 0 | chưa làm: 47
PASS  progress groups  -> 9 groups
PASS  review queue  -> 16 journals in queue
PASS  where paragraph is full
PASS  sidebar waiting badges  -> 17 badges (expect 009–025 = 17)
PASS  journal has Đọc thêm
PASS  code links open VS Code (001)  -> 10 links, e.g. vscode://file/…/src/platform/config/app-config.ts
PASS  journal link goes to /spec#seq-s8-3
PASS  frame opened at the same hash  -> #seq-s8-3
PASS  sequence panel shows S8.3  -> Fork & project › S8 Fork hội thoại › S8.3 Xoá hội thoại …
PASS  parent hash follows the frame  -> …/spec#database
PASS  sidebar spec link scrolls the frame to the section  -> top=0
PASS  Vietnamese heading anchor  -> top=110
PASS  no page errors
```

  Đếm tay trong PLAN khớp: 18 việc `[x]` (14 nền tảng + 4 tài khoản), 21 việc `[r]`.

- SYNC-05: Chrome headless trên bản build (`vitepress preview`), 21/21; ảnh chụp sáng/tối đã xem. Lỗi console duy nhất là
  trình duyệt tự xin `/favicon.ico` (site chưa có favicon, có từ trước), không tính:

```
PASS three blocks of ten — 001–010 10 1 chờ | 011–020 10 10 chờ | 021–030 5 5 chờ
PASS block sizes 10/10/5
PASS all blocks collapsed off-journal
PASS first sidebar link is the filter page
PASS 011–020 opens on journal 012
PASS every journal entry has a tag — 25
PASS 012 tagged W1 with full section in tooltip — ["W1","Đợt W1 — Tài khoản & dữ liệu đọc (39 route)"]
PASS nav "Nhật ký" opens /nhat-ky with 25 rows
PASS tag chips in PLAN order with counts — Nền tảng 5 | W1 14 | Tách DB 1 | Song song 5
PASS W1 filter -> 14 rows — 005,006,007,008,010,011,012,013,014,015,016,017,019,020
PASS W1 + chờ duyệt -> 10 rows (010–017, 019, 020) — 010,011,012,013,014,015,016,017,019,020
PASS filters in the URL — http://localhost:4179/nhat-ky?dot=W1&status=cho-duyet
PASS status counts follow the tag — Tất cả 14 | Chờ duyệt 10 | Đã duyệt 4
PASS reload keeps the filter — 10
PASS search "fork" -> 017 — 017
PASS search by task SYNC-0 -> 018, 019, 023, 025 — 018,019,023,025
PASS row tag click filters to Tách DB — http://localhost:4179/nhat-ky?dot=T%C3%A1ch+DB
PASS deep link Nền tảng + đã duyệt -> 001–004, 009 — 001,002,003,004,009
PASS unknown tag falls back to all
PASS row link opens the journal
PASS no page errors (favicon.ico excluded)
```

## Cách thử

```bash
pnpm install
pnpm docs:dev            # http://localhost:5174
```

- Trang chủ → **Hướng dẫn đọc & duyệt**; thanh trên → **Tiến độ**: đếm đúng như PLAN, hàng đợi duyệt theo nhật ký.
- Sidebar: "Nhật ký chức năng" có ba cụm đóng sẵn (001–010, 011–020, 021–030), nhãn "N chờ"; mở nhật ký 012 thì cụm
  011–020 tự mở, mỗi dòng có nhãn đợt (`W1`) và "chờ" nếu chưa duyệt.
- Thanh trên → **Nhật ký**: bấm `W1` rồi "Chờ duyệt" ⇒ 10 nhật ký (010–017, 019, 020), thanh địa chỉ thành
  `/nhat-ky?dot=W1&status=cho-duyet`; tải lại trang vẫn giữ bộ lọc.
- Mở nhật ký 011 → mục "Đọc thêm" → bấm "S8.3 · xoá hội thoại" ⇒ trang Spec mở đúng sơ đồ; bấm một mục khác trong spec
  ⇒ thanh địa chỉ đổi `#id` theo.
- Bấm một link file `.ts` (có ↗) ⇒ VS Code mở file.
- Sửa một heading đang được trỏ tới rồi `pnpm docs:build` ⇒ báo `missing anchor`.

## Giới hạn & việc còn lại

- Chưa đẩy bản sao lên artifact lần nào theo cách mới; lần đầu đẩy phải kéo lại so byte ([docs/spec/README.md](../spec/README.md)).
- Kéo/đẩy artifact cần công cụ artifact của agent; người không có công cụ đó đọc spec trên claude.ai hoặc bản sao trong repo.
- Link `vscode://` chứa đường dẫn tuyệt đối lúc build: bản build chỉ dùng trên máy đã build.
- Trang Tiến độ đọc bảng PLAN theo dạng hiện tại (ô đầu là mã việc `ABC-01`, ô cuối là `[x]`/`[r]`/…); đổi dạng bảng
  thì sửa `lib/plan.ts` (nhãn đợt của nhật ký cũng dựa vào đây).
- Mỗi nhật ký chỉ có một nhãn đợt, theo việc đầu tiên ở cột Task: 019 (`SYNC-02, TP-02`) là `W1`; 018 (đồng bộ schema
  các bảng W1, việc `SYNC-01`) là `Song song` vì `SYNC-01` nằm ở bảng "Song song suốt dự án" (TC-83).
- Mục "Đọc thêm" do Claude viết dựa trên nội dung nhật ký, PLAN và mục lục spec; máy kiểm link còn sống, không kiểm
  link có đúng chủ đề — Hiếu thấy chỗ nào trỏ sai thì ghi vào "Ghi chú review".

## Điểm tranh cãi & quyết định

### TC-79 — Trang đọc: gói VitePress riêng hay thêm vào dev-ui

- **Bối cảnh:** Hiếu muốn đọc tài liệu ở một chỗ, được dùng framework FE. dev-ui đã có React + Vite nhưng là công cụ thử
  API, có luật tầng riêng.
- **Phương án:** A) gói riêng `docs-site/` bằng VitePress: markdown thành trang sẵn (sidebar, tìm kiếm, mục lục trang,
  sáng/tối), tài liệu giữ nguyên `.md`; thêm Vue vào workspace. B) trang Docs trong dev-ui bằng react-markdown: một app,
  nhưng phải tự làm sidebar, tìm kiếm, anchor, và trộn việc thử API với việc đọc tài liệu. C) Docusaurus hoặc Starlight:
  nặng hơn hoặc thêm Astro, không được gì hơn A cho nhu cầu này.
- **Đang chọn:** A — ít code nhất cho đủ tính năng đọc, không đụng dev-ui.
- **Trạng thái:** tạm chọn, chốt khi Hiếu review.
- **Nếu đổi ý:** xoá `docs-site/`, bỏ khỏi `pnpm-workspace.yaml` và `verify`; tài liệu `.md` không phải sửa.

### TC-80 — Bản sao spec giữ nguyên byte server trả về, hay chỉ phần thân

- **Bối cảnh:** server artifact trả nội dung kèm một khung `<!doctype html>…<body>` ở dòng 1. Các phiên trước lưu phần
  thân (bỏ khung) và đăng phần thân.
- **Phương án:** A) giữ nguyên byte: đồng bộ chỉ cần so byte; mở thẳng bằng trình duyệt hiện như trên claude.ai; khi đăng
  là một tài liệu HTML đầy đủ. Nhược: chưa thử đăng theo cách này. B) chỉ phần thân: giống cách đăng trước đây, nhưng mở
  thẳng thiếu doctype và mỗi lần so phải bỏ khung.
- **Đang chọn:** A.
- **Trạng thái:** tạm chọn, chốt khi Hiếu review.
- **Nếu đổi ý:** bỏ dòng 1 và `</body></html>` của file, sửa [docs/spec/README.md](../spec/README.md).

### TC-81 — `pnpm verify` có build trang đọc (kiểm link) không

- **Bối cảnh:** link trong tài liệu chỉ có ích khi còn đúng; heading đổi là `#mục` gãy mà không ai thấy.
- **Phương án:** A) có, thêm khoảng 6 s; B) chỉ chạy khi sửa tài liệu (dễ quên); C) để CI sau này (`F-14`).
- **Đang chọn:** A — cùng lý do với dev-ui (TC-76). Hệ quả có chủ ý: đổi tiêu đề một mục đang được trỏ tới ⇒ verify đỏ
  tới khi sửa link.
- **Trạng thái:** tạm chọn, chốt khi Hiếu review.
- **Nếu đổi ý:** bỏ `&& pnpm docs:build` khỏi `verify` trong `package.json`.

### TC-82 — Link tới file code trong trang đọc mở bằng gì

- **Bối cảnh:** nhật ký trỏ tới nhiều file `.ts`, `.sql`; trang web không phục vụ được các file này như trang.
- **Phương án:** A) `vscode://file/…` mở trong VS Code (đường dẫn tính lúc build, không ghi vào file nào của repo);
  B) trang xem code trong site (thêm việc, đọc được nhưng không sửa được); C) link tới git host (chưa thống nhất host).
- **Đang chọn:** A — người đọc là người đang mở repo trong VS Code.
- **Trạng thái:** tạm chọn, chốt khi Hiếu review.
- **Nếu đổi ý:** sửa `rewriteRepoLink` trong `docs-site/.vitepress/lib/links.ts`.

### TC-83 — Nhãn đợt của nhật ký: suy từ PLAN hay khai tay trong nhật ký

- **Bối cảnh:** Hiếu muốn lọc nhật ký theo đợt. Một nhật ký có thể gồm việc ở nhiều bảng của PLAN (018: `SYNC-01` ở bảng
  "Song song" nhưng nội dung là schema W1).
- **Phương án:** A) suy từ PLAN: bảng chứa việc đầu tiên ở cột Task của README, mỗi nhật ký một nhãn, không phải khai
  gì thêm và không lệch PLAN. B) khai tay `tags:` ở đầu từng nhật ký: được nhiều nhãn (018 vừa `W1` vừa `Song song`),
  nhưng mỗi nhật ký mới phải nhớ khai, sửa PLAN thì nhãn không tự theo.
- **Đang chọn:** A.
- **Trạng thái:** tạm chọn, chốt khi Hiếu review.
- **Nếu đổi ý:** thêm đọc frontmatter `tags` trong `readJournals` (`docs-site/.vitepress/lib/journals.ts`), giữ A làm
  mặc định khi nhật ký không khai.

## Lịch sử phiên bản

| Phiên bản | Ngày | Thay đổi | Lý do |
|---|---|---|---|
| v1 | 2026-12-10 | Bản đầu: bản sao spec, trang đọc `docs-site/`, "Đọc thêm" cho 001–024, hướng dẫn đọc & duyệt, TC-79–82 | Hiếu rối vì tài liệu phân tán, nhật ký thiếu tham chiếu, chưa theo dõi được tiến độ |
| v1.1 | 2026-12-10 | SYNC-05: sidebar nhật ký chia nhóm theo bảng PLAN, mỗi nhóm xổ xuống, nhãn số nhật ký và số chờ duyệt; hàm đọc PLAN dùng chung ở `lib/plan.ts` | Hiếu: tránh lướt bị tràn khi nhật ký nhiều lên |
| v1.2 | 2026-12-10 | SYNC-05 sửa lại: sidebar chia cụm 10 (001–010…), mỗi nhật ký có nhãn đợt; trang `/nhat-ky` lọc theo đợt, trạng thái, chữ; nhãn "chờ duyệt" ở sidebar rút thành "chờ"; thêm TC-83. Viết lại đoạn SYNC-05 tại chỗ | Hiếu: chia theo đợt khó tìm, muốn theo cụm số và có nhãn để lọc theo đợt |

## Gợi ý review

- Chạy `pnpm docs:dev`, đọc thử một nhật ký đã duyệt (vd. 005) bằng trang mới: mục "Đọc thêm" có giúp hiểu nhanh hơn không,
  có link nào trỏ sai chủ đề.
- Trang Tiến độ có đủ để mở đầu mỗi buổi thay cho đọc cả PLAN không.
- Lộ trình bốn buổi trong [hướng dẫn](../huong-dan-doc.md#5-lộ-trình-duyệt-đợt-w1) có hợp lịch của Hiếu không.
