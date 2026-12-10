# Bản sao spec "Chatbot Backend Split"

[chatbot-backend-split.html](chatbot-backend-split.html) là bản sao của trang artifact
[Chatbot Backend Split](https://claude.ai/artifact/QCAKa1Fexexkv4asbNwWQ1) — spec gốc của việc tách backend, chia sẻ
cho cả tổ chức. Artifact vẫn là bản người khác đọc; bản trong repo để:

- đọc cùng chỗ với PLAN và nhật ký (`pnpm docs:dev` → mục **Spec**, xem [docs-site/README.md](../../docs-site/README.md));
- nhật ký và tài liệu trỏ thẳng tới từng mục, máy kiểm được link còn đúng không;
- `git diff` thấy spec đổi gì giữa hai lần đồng bộ;
- script [sync-route-mapping.mjs](../../scripts/reference/sync-route-mapping.mjs) sinh bảng route từ file này.

Hai bản **phải giống nhau từng byte**. Lệch nhau thì bản nào mới hơn thắng, rồi đồng bộ bản kia ngay trong cùng phiên.

## Phiên bản đang giữ

| Ngày kéo | Version artifact | Nội dung |
|---|---|---|
| 2026-12-10 | `1795668101-38f1` | Lần kéo đầu. Nội dung trùng bản sửa ngày 26/11 (mục 0b chép thuật ngữ, mục 5 viết lại theo kiến trúc repo), đối chiếu tới chatbot `80d9bc9b`. Sinh lại bảng route từ file này: không đổi. |

## File là gì

Đúng những byte server artifact trả về: dòng 1 là khung server tự thêm (`<!doctype html>…<body>`), cuối file là
`</body></html>`, không có dòng trống cuối. Vì vậy:

- không chạy prettier hay trình định dạng nào lên file này; `.editorconfig` đã tắt tự thêm dòng cuối và cắt khoảng trắng;
- mở thẳng file bằng trình duyệt cũng xem được (font tải từ Google Fonts, không có mạng thì dùng font máy).

## Trỏ tới một mục của spec

Từ một file trong `docs/`, dùng đường dẫn tương đối tới file HTML kèm `#id`, ví dụ từ nhật ký:
`[mục 6 · Database mapping](../spec/chatbot-backend-split.html#database)`. Trang đọc đổi link này thành trang **Spec**
mở đúng mục; `pnpm docs:build` báo lỗi nếu `#id` không có.

| `#id` | Mục | `#id` | Mục |
|---|---|---|---|
| `tong-quan` | 0 · Tóm tắt | `api-hien-tai` | 3b · API hiện tại (tham chiếu) |
| `thuat-ngu` | 0b · Thuật ngữ & ký hiệu | `api` | 4 · API migration |
| `tach-db-2011` | ◇ · Tách database 20/11 | `modules` | 5 · Module NestJS |
| `doi-chieu-1811` | ◆ · Đối chiếu 18/11 | `database` | 6 · Database mapping |
| `thay-doi-1014` | ★ · Thay đổi 14–15/10 | `luong` | 7 · Luồng chính sau khi tách |
| `thay-doi` | ☆ · Thay đổi 29/09 | `sequence` | 7b · Sequence diagram |
| `kien-truc` | 1 · Kiến trúc trước / sau | `internal-api` | 8 · Hợp đồng với AI Engine |
| `engine-graph` | 1b · Graph multi-agent (Engine) | `rui-ro` | 9 · Rủi ro & cái giá phải trả |
| `gom-tool` | 1c · Gom tool khi gọi LLM | `ke-hoach` | 10 · Kế hoạch & đợt cutover |
| `ranh-gioi` | 2 · Tách được gì, khó ở đâu | `checklist` | 11 · Checklist cho dev backend |
| `phu-thuoc` | 3 · Điểm phụ thuộc | `gates` | 12 · Gate trước từng đợt |
| | | `nguon` | 13 · Nguồn & tài liệu gốc |

Thêm hai dạng do script của trang mở: `#seq-<id>` mở một sơ đồ tuần tự (vd. `#seq-s8-3` là S8.3 "Xoá hội thoại"), `#ar-<slug>`
mở một route trong mục 3b. Mục con (4.1, 6.3…) không có `id` riêng: trỏ tới mục cha và ghi tên mục con trong chữ của link.

## Kéo artifact về repo (artifact đổi trước)

Agent (Claude) làm, qua công cụ artifact:

1. Đọc version đang sống của artifact; trùng version ở bảng trên thì không cần làm gì.
2. Tải `index.html` của artifact ra đĩa (công cụ đọc file artifact với danh sách `paths`, file đi thẳng ra đĩa, không qua
   ngữ cảnh) rồi chép đè `chatbot-backend-split.html`.
3. `git diff --stat docs/spec` rồi đọc phần đổi; thêm một dòng vào bảng "Phiên bản đang giữ".
4. Phần đổi đụng bảng route (`const ROUTES=`, `const ROUTES_NEW=`) ⇒ sinh lại tra cứu:
   `node scripts/reference/sync-route-mapping.mjs docs/spec/chatbot-backend-split.html <commit chatbot đã đối chiếu>`.
   Đụng mục 0b ⇒ sửa [glossary.md](../glossary.md) cho khớp (luật 10 của AGENTS). Đụng thiết kế ⇒ sửa tài liệu repo theo.
5. `pnpm docs:build` (kiểm link còn đúng), commit cùng các file sinh lại.

## Đẩy thay đổi lên artifact (repo đổi trước)

1. Sửa `chatbot-backend-split.html` trong repo như mọi tài liệu (commit, review được bằng diff). Giữ cách viết của
   trang: sửa thẳng chỗ cũ, gắn nhãn `Cập nhật <ngày>`, nhật ký thay đổi trong trang giữ nguyên.
2. Kiểm: `pnpm docs:build`; khối `<script>` sửa thì chạy được trong trình duyệt (mở file, xem console).
3. Agent đăng file lên artifact với `base_version` = version ở bảng trên. Server từ chối nếu artifact đã đổi sau lần
   kéo ⇒ kéo về trước (mục trên), gộp, rồi đăng lại.
4. Kéo lại ngay sau khi đăng và so byte với file trong repo, rồi ghi version mới vào bảng.

> Chưa đăng lần nào theo cách này (tính tới 10/12). Lần đầu đăng phải làm bước 4: file đã có khung `<!doctype html>`
> nên server không được thêm khung lần nữa; nếu thêm thì bỏ dòng 1 và dòng `</body></html>` cuối trước khi đăng.
