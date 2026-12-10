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

**Thanh bên chia theo đợt (SYNC-05, 10/12).** Hiếu thấy mục "Nhật ký chức năng" sẽ dài mãi khi nhật ký nhiều lên. Giờ
nhật ký được xếp vào nhóm theo bảng của PLAN chứa việc đầu tiên của nó (cột Task ở [README](README.md)): Nền tảng, W1,
tách database, song song; đợt W2–W6 tự hiện khi có nhật ký đầu tiên. Mỗi nhóm đóng sẵn, nhãn ghi số nhật ký và số
chờ duyệt (vd. "W1 — Tài khoản & dữ liệu đọc 14 · 10 chờ"); mở một nhật ký thì nhóm của nó tự mở. Nhật ký có việc không
tìm thấy trong PLAN rơi vào nhóm "Chưa gắn task trong PLAN" ở cuối để dễ thấy. Hàm đọc bảng PLAN chuyển sang
`lib/plan.ts` để trang Tiến độ và thanh bên chia nhóm giống nhau.

## Chi tiết kỹ thuật

### File chính

```
docs/spec/chatbot-backend-split.html   bản sao artifact (byte-identical), README.md cách đồng bộ
docs/huong-dan-doc.md                  hướng dẫn đọc & duyệt
docs-site/
  package.json                         vitepress 1.6.4, vue; scripts dev (:5174) / build
  .vitepress/config.mts                srcDir = repo root, trang = docs/**, README, AGENTS, dev-ui/README
  .vitepress/lib/links.ts              đổi link (spec → /spec, file khác → vscode://), kiểm #mục sau build
  .vitepress/lib/sidebar.ts            sidebar nhật ký (nhóm theo bảng PLAN, xổ xuống, nhãn chờ duyệt) và mục lục spec
  .vitepress/lib/plan.ts               đọc bảng trạng thái của PLAN (dùng chung cho Tiến độ và sidebar)
  .vitepress/theme/plan.data.ts        loader của trang Tiến độ, gọi lib/plan.ts
  .vitepress/theme/PlanProgress.vue    trang Tiến độ
  .vitepress/theme/SpecFrame.vue       iframe spec, đồng bộ #id hai chiều
  pages/{index,spec,tien-do}.md        ba trang riêng của site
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

- SYNC-05: Chrome headless trên bản build (`vitepress preview`), 11/11; ảnh chụp sáng/tối đã xem:

```
PASS four journal groups — 4
PASS all groups collapsed on a non-journal page
PASS no journal link visible while collapsed
PASS W1 label shows count and waiting badge — W1 — Tài khoản & dữ liệu đọc 14 10 chờ
PASS 25 journals in total
PASS click expands Tách database
PASS other groups stay collapsed
PASS W1 opens on a W1 journal
PASS Nền tảng stays collapsed there
PASS active link is 012 — 012 · Đọc tin nhắn chờ duyệt
PASS Nền tảng opens on 009, no waiting badge — Nền tảng 5
```

## Cách thử

```bash
pnpm install
pnpm docs:dev            # http://localhost:5174
```

- Trang chủ → **Hướng dẫn đọc & duyệt**; thanh trên → **Tiến độ**: đếm đúng như PLAN, hàng đợi duyệt theo nhật ký.
- Sidebar: "Nhật ký chức năng" có bốn nhóm đóng sẵn (Nền tảng 5, W1 14, tách database 1, song song 5), nhãn "N chờ";
  bấm tên nhóm để mở; mở nhật ký 012 thì nhóm W1 tự mở. Nhật ký chưa duyệt có nhãn "chờ duyệt".
- Mở nhật ký 011 → mục "Đọc thêm" → bấm "S8.3 · xoá hội thoại" ⇒ trang Spec mở đúng sơ đồ; bấm một mục khác trong spec
  ⇒ thanh địa chỉ đổi `#id` theo.
- Bấm một link file `.ts` (có ↗) ⇒ VS Code mở file.
- Sửa một heading đang được trỏ tới rồi `pnpm docs:build` ⇒ báo `missing anchor`.

## Giới hạn & việc còn lại

- Chưa đẩy bản sao lên artifact lần nào theo cách mới; lần đầu đẩy phải kéo lại so byte ([docs/spec/README.md](../spec/README.md)).
- Kéo/đẩy artifact cần công cụ artifact của agent; người không có công cụ đó đọc spec trên claude.ai hoặc bản sao trong repo.
- Link `vscode://` chứa đường dẫn tuyệt đối lúc build: bản build chỉ dùng trên máy đã build.
- Trang Tiến độ đọc bảng PLAN theo dạng hiện tại (ô đầu là mã việc `ABC-01`, ô cuối là `[x]`/`[r]`/…); đổi dạng bảng
  thì sửa `lib/plan.ts` (thanh bên chia nhóm nhật ký cũng dựa vào đây).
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

## Lịch sử phiên bản

| Phiên bản | Ngày | Thay đổi | Lý do |
|---|---|---|---|
| v1 | 2026-12-10 | Bản đầu: bản sao spec, trang đọc `docs-site/`, "Đọc thêm" cho 001–024, hướng dẫn đọc & duyệt, TC-79–82 | Hiếu rối vì tài liệu phân tán, nhật ký thiếu tham chiếu, chưa theo dõi được tiến độ |
| v1.1 | 2026-12-10 | SYNC-05: sidebar nhật ký chia nhóm theo bảng PLAN, mỗi nhóm xổ xuống, nhãn số nhật ký và số chờ duyệt; hàm đọc PLAN dùng chung ở `lib/plan.ts` | Hiếu: tránh lướt bị tràn khi nhật ký nhiều lên |

## Gợi ý review

- Chạy `pnpm docs:dev`, đọc thử một nhật ký đã duyệt (vd. 005) bằng trang mới: mục "Đọc thêm" có giúp hiểu nhanh hơn không,
  có link nào trỏ sai chủ đề.
- Trang Tiến độ có đủ để mở đầu mỗi buổi thay cho đọc cả PLAN không.
- Lộ trình bốn buổi trong [hướng dẫn](../huong-dan-doc.md#5-lộ-trình-duyệt-đợt-w1) có hợp lịch của Hiếu không.
