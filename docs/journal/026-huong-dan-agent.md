# 026 — Hướng dẫn cho agent

> Task: SYNC-06 · Ngày: 2026-12-18 · Trạng thái: chờ review

## Đọc thêm

- **Trong [PLAN](../PLAN.md):** `SYNC-06` ở bảng "Song song".
- **Sản phẩm:** [docs/huong-dan-agent.md](../huong-dan-agent.md) — file agent đọc đầu phiên; [AGENTS.md](../../AGENTS.md) trỏ tới.
- **Đọc cùng:** [hướng dẫn đọc & duyệt](../huong-dan-doc.md) — bản cho Hiếu (người duyệt); file mới là bản cho người làm ·
  [how-to-add-a-module.md](../how-to-add-a-module.md) — thêm bước dev-ui và demo.
- **Nguồn đã gom:** [dev-ui/README.md](../../dev-ui/README.md) · [demo.md](../demo.md) · [docs/spec/README.md](../spec/README.md) ·
  [mẫu nhật ký](README.md#mẫu-cho-file-mới) · [023](023-tong-hop-diem-tranh-cai.md) (điểm tranh cãi của nhật ký này ở mục 5).

## Tóm tắt dễ hiểu

Sau đợt W1, cách làm việc với repo đã rõ nhưng nằm rải ở nhiều nơi: luật ở AGENTS.md, cách thêm module ở một file, cách
cập nhật giao diện thử ở README của dev-ui, cách đồng bộ spec ở `docs/spec/`, quy ước nhật ký ở README nhật ký, còn cách
duyệt theo từng nhật ký thì mới chỉ nằm trong các lượt chat. Agent mới vào phải tự gom, dễ sót: thêm route mà quên cập
nhật dev-ui, sửa thuật ngữ mà quên spec.

Giờ có **một file** [docs/huong-dan-agent.md](../huong-dan-agent.md) trả lời ba câu: đầu phiên làm gì; đổi một thứ thì
phải cập nhật những đâu (bảng theo loại thay đổi: backend, dev-ui, mock Engine, demo, seed, tài liệu, spec); duyệt với
Hiếu ra sao. AGENTS.md có thêm một dòng ở đầu trỏ tới file này. Code không đổi.

## Vấn đề cần giải quyết

- Hiếu (18/12): mọi thứ đã gom về repo, cần một hướng dẫn để agent đọc lên là biết phải làm gì, gồm cả việc cập nhật
  frontend thử và tài liệu.
- Ràng buộc: AGENTS.md vẫn là luật (luật thắng khi hai file nói khác); không chép lại nội dung dài của các tài liệu
  chuyên đề mà trỏ tới chúng; chỉ ghi tên file, lệnh có thật (luật 8); không ghi đường dẫn tuyệt đối (luật 7).

## Đã giải quyết thế nào

File chia 11 mục, viết cho agent:

1. **Đầu phiên:** đọc gì trong PLAN, kiểm git, xếp yêu cầu vào loại nào, yêu cầu mới thì thêm dòng PLAN trước.
2. **Bản đồ repo:** mỗi thư mục là gì, đọc tài liệu nào trước khi sửa. Repo chatbot Python ghi rõ là chỉ đọc.
3. **Bảng "đổi gì thì cập nhật những đâu"** (phần chính): 12 loại thay đổi × 4 cột (backend & test, dev-ui, mock/demo/seed,
   tài liệu), kèm 11 bước của một lượt làm theo định nghĩa xong trong PLAN.
4. **Backend, dev-ui, mock/demo/seed/dữ liệu vàng:** các bước cụ thể. Phần dev-ui đi theo thứ tự `contract.ts` → `api.ts`
   / `hooks.ts` → component → page → test → README → `dev-ui:verify` → kiểm bằng trình duyệt thật.
5. **Tài liệu:** bảng từng tài liệu, sửa khi nào, sửa thế nào; bẫy khi viết markdown làm trang đọc dừng build.
6. **Đồng bộ ba nguồn** (spec artifact, Python, repo này) và **duyệt với Hiếu**: lần đầu cách duyệt theo từng nhật ký
   ("xong NNN" ⇒ hỏi từng điểm ⇒ "Chốt?") được ghi thành văn bản cho mọi agent, không chỉ trong trí nhớ của một agent.
7. **Lệnh hay dùng** và **bẫy đã gặp** (gom từ CLAUDE.md, các nhật ký và các phiên trước).

Kèm theo:

- [AGENTS.md](../../AGENTS.md): thêm một khối ngắn ở đầu, nói rõ đây là luật và cách làm ở file mới, đọc trước khi bắt đầu.
- [how-to-add-a-module.md](../how-to-add-a-module.md): thêm mục 7 "dev-ui và demo". Trước đây file này dừng ở backend nên
  agent làm theo sẽ quên giao diện thử. Sửa ba chỗ cũ mà lần thử bằng agent tìm ra: ví dụ Swagger summary viết tiếng
  Việt (code thật là `'Rate a message (A30)'`, luật 9), bảo commit riêng khi đặt `[~]` (luật 1 bảo đổi trạng thái trong
  cùng commit với việc), mô tả `pnpm verify` thiếu `dev-ui:verify` và `docs:build`.
- [AGENTS.md](../../AGENTS.md) luật 4 viết rõ hơn, nghĩa không đổi: route FE gọi ⇒ spec và `docs/reference/` trước; hợp
  đồng Engine hay sự kiện ⇒ `src/contracts/` và `docs/reference/` trước. Câu cũ ("đổi API/hợp đồng Engine ⇒ sửa
  `src/contracts/`") khiến agent tưởng route FE cũng phải sửa `src/contracts/`, vốn chỉ chứa hợp đồng Engine.
- [README gốc](../../README.md) và thanh bên trang đọc (mục "Bắt đầu") có link tới hướng dẫn.

## Chi tiết kỹ thuật

### File chính

| Việc | File |
|---|---|
| Hướng dẫn | [docs/huong-dan-agent.md](../huong-dan-agent.md) |
| Trỏ tới từ luật | [AGENTS.md](../../AGENTS.md) (CLAUDE.md nạp AGENTS.md nên Claude Code cũng thấy) |
| Bước dev-ui, demo cho module mới | [how-to-add-a-module.md](../how-to-add-a-module.md) mục 7 |
| Link | [README.md](../../README.md), `docs-site/.vitepress/config.mts` (thanh bên "Bắt đầu") |

### Kết quả kiểm (chạy thật 2026-12-18)

- Rà mọi đường dẫn và lệnh `pnpm` nằm trong code span của hướng dẫn bằng một script tạm (đọc file, so với đĩa và
  `package.json`): mọi file và lệnh đều có. Năm mục script báo thiếu đều là cố ý: hai đường dẫn viết tương đối theo cột
  của bảng (`fixtures/ui-message-golden.json` ở dòng `test/`, `migration-generate.js` ở dòng `scripts/`), một chỗ giữ chỗ
  (`docs/spec/…#thuat-ngu`), một tham số curl, và `pnpm docs` (chính là bẫy được nêu).
- **Thử bằng một agent mới** (chạy riêng, chỉ được bảo đọc AGENTS.md, không biết cuộc trò chuyện; giao lập kế hoạch cho
  một route giả định "thống kê project", không sửa file). Agent tự mở hướng dẫn từ AGENTS.md và kể đủ 11 bước: PLAN,
  spec trước rồi sinh lại bảng route, backend + test "user khác ⇒ 404", dev-ui (`contract.ts`, feature, page, README,
  kiểm bằng Chrome headless), kịch bản demo, chạy thật, `pnpm verify`, nhật ký + README + 023 + PLAN, commit không
  push. Nó cũng thấy đúng là phiên đang có việc `[~]` và file chưa commit nên phải hỏi trước.
  Nó chỉ ra 11 điểm mập mờ hoặc mâu thuẫn, đã sửa cả 11:

  | Điểm agent nêu | Sửa |
  |---|---|
  | Mã PJ8 đã có; ai đặt mã route mới, việc đặt ở bảng nào | hướng dẫn mục 2 thêm dòng "Route mới chưa có trong spec" |
  | Đang có việc `[~]` mà Hiếu giao việc mới | mục 0 bước 5 |
  | Luật 4 đọc như route FE cũng phải sửa `src/contracts/` | sửa câu luật 4; mục 2 bước 2 |
  | Đăng spec lên artifact có tính là push không | mục 7, mục 8: cần Hiếu đồng ý |
  | Đọc dữ liệu module khác ngoài việc kiểm sở hữu | mục 3: qua port ở `public-api.ts` |
  | Spec không nói rõ chi tiết (xoá mềm…) | mục 3: theo Python, không có thì ghi điểm tranh cãi |
  | Nhật ký mới hay thêm phiên bản | mục 6, dòng Nhật ký |
  | how-to-add-a-module mâu thuẫn luật (3 chỗ) | sửa cả 3 (xem trên) |
  | Kịch bản demo: thêm mới hay mở rộng | mục 5 |
  | Khi nào sửa `seed-showcase.ts` | mục 5: chỉ seed thứ API chưa tạo được |
  | Việc thuộc đợt nào khi route không có ở Python | dòng "Route mới" (đặt ở bảng của đợt cần nó, như `OBX-03`) |

- Lần build đầu, máy kiểm link của trang đọc báo đúng link PLAN trỏ tới nhật ký này khi file chưa có (`Found dead link
  ./journal/026-huong-dan-agent`); hết lỗi sau khi viết nhật ký.
- `pnpm verify` xanh: backend 224 test, dev-ui 111 test, trang đọc build khoảng 6 s.

## Cách thử

- Mở [docs/huong-dan-agent.md](../huong-dan-agent.md) (hoặc `pnpm docs:dev` → Bắt đầu → Hướng dẫn cho agent).
- Thử lại bằng một agent mới như mục "Kết quả kiểm": chỉ cho nó đọc AGENTS.md, giao lập kế hoạch cho một route giả định,
  rồi xem nó có kể đủ các bước và còn hỏi điều gì không.

## Giới hạn & việc còn lại

- Hướng dẫn chỉ đúng khi được sửa cùng quy trình: đổi cách làm (vd. chốt bus sự kiện, có CI ở F-14, W4 đổi transport của
  dev-ui) thì sửa file này trong cùng lượt. Không có máy kiểm nội dung, chỉ kiểm link.
- Agent đọc AGENTS.md tự động nhưng có thể không mở file được trỏ tới; khối đầu AGENTS.md yêu cầu đọc, không ép được (TC-84).
- Phần duyệt với Hiếu nhắc "công cụ hỏi đáp": agent không có công cụ đó thì liệt kê câu hỏi đánh số; chưa thử với agent
  khác Claude Code.

## Điểm tranh cãi & quyết định

### TC-84 — Hướng dẫn cho agent: file riêng hay viết thẳng vào AGENTS.md

- **Bối cảnh:** agent (Claude Code qua CLAUDE.md, Codex…) tự nạp AGENTS.md mỗi phiên. Hướng dẫn dài khoảng 250 dòng.
- **Phương án:** A) file riêng `docs/huong-dan-agent.md`, AGENTS.md giữ 10 luật và một khối trỏ tới: mỗi phiên chỉ nạp
  phần luật ngắn, hướng dẫn đọc khi cần; nhược: agent có thể bỏ qua link. B) gộp hết vào AGENTS.md: chắc chắn được đọc,
  nhưng mỗi phiên tốn thêm ngữ cảnh và trộn luật (bắt buộc) với cách làm (hay đổi).
- **Đang chọn:** A — luật ít đổi, cách làm đổi theo từng đợt; khối đầu AGENTS.md ghi rõ "đọc trước khi bắt đầu việc".
- **Trạng thái:** tạm chọn, chốt khi Hiếu review.
- **Nếu đổi ý:** chép nội dung vào AGENTS.md (sau 10 luật), xoá file và sửa các link tới nó (README, how-to-add-a-module,
  thanh bên trang đọc, PLAN).

## Lịch sử phiên bản

| Phiên bản | Ngày | Thay đổi | Lý do |
|---|---|---|---|
| v1 | 2026-12-18 | Bản đầu: `docs/huong-dan-agent.md`, khối trỏ tới trong AGENTS.md, luật 4 viết rõ hơn, mục dev-ui/demo và 3 chỗ sửa trong how-to-add-a-module, link ở README và trang đọc; thử bằng agent mới, sửa 11 điểm nó nêu; TC-84 | Hiếu muốn một hướng dẫn để agent đọc lên là biết phải làm gì với repo |

## Gợi ý review

- Đọc mục 2 (bảng "đổi gì thì cập nhật những đâu"): có loại thay đổi nào bạn hay yêu cầu mà bảng chưa có?
- Mục 8 (duyệt với Hiếu) có đúng cách bạn muốn được hỏi không?
