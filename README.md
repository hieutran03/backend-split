# Chatbot Backend (NestJS)

Phần quản lý & lưu trữ của chatbot, tách khỏi FastAPI + LangGraph: auth, ownership, CRUD,
điều phối lượt chat, file/media, WebSocket thiết bị. Phần AI ở lại **AI Engine** (Python),
gọi qua `/internal/v1`. Khi chưa có Engine, dùng **mock** trong tiến trình.

Backend và Engine có **database riêng**; dữ liệu đi qua API nội bộ, sự kiện Redis Streams, key Redis
dùng chung và object storage — xem [docs/integration.md](docs/integration.md).

- Kế hoạch & tiến độ: **[docs/PLAN.md](docs/PLAN.md)** ← đọc trước
- Thuật ngữ & ký hiệu (dùng chung với artifact): [docs/glossary.md](docs/glossary.md)
- Kiến trúc: [docs/architecture.md](docs/architecture.md)
- Tách database & giao tiếp với Engine: [docs/integration.md](docs/integration.md)
- Thêm module: [docs/how-to-add-a-module.md](docs/how-to-add-a-module.md)
- Mock AI: [docs/ai-engine-mock.md](docs/ai-engine-mock.md)
- Tra cứu spec: [docs/reference/](docs/reference/)

## Chạy

Yêu cầu: Node ≥ 22, pnpm ≥ 10, Docker.

```bash
pnpm install
cp .env.example .env
pnpm docker:up          # postgres, redis, minio
pnpm db:migrate         # schema DB của backend (DB riêng, không dùng chung với Engine)
pnpm db:seed            # 2 user dev
pnpm dev                # http://localhost:3000/api/v1
pnpm -s token:dev       # access token cho user dev
```

Giao diện thử (chỉ dev): `pnpm db:seed:showcase && pnpm dev-ui` rồi mở **http://localhost:5173** — xem [dev-ui/README.md](dev-ui/README.md).

Swagger UI: **http://localhost:3000/docs** (JSON: `/docs-json`) — bấm *Authorize*, dán token.

```bash
T=$(pnpm -s token:dev)
curl -s localhost:3000/api/v1/projects -H "authorization: Bearer $T"
curl -s -X POST localhost:3000/api/v1/projects -H "authorization: Bearer $T" \
  -H 'content-type: application/json' -d '{"name":"Demo"}'
```

## Lệnh

| Lệnh | Việc |
|---|---|
| `pnpm verify` | typecheck + lint + unit + architecture + build, rồi `dev-ui:verify` — phải xanh trước khi đóng task |
| `pnpm test:unit` | jest |
| `pnpm test:architecture` | luật phụ thuộc (dependency-cruiser) |
| `pnpm demo` | chạy thử mọi chức năng đã làm qua HTTP thật trên DB `chatbot_demo`, log đầy đủ ra màn hình + `logs/` ([docs/demo.md](docs/demo.md)) |
| `pnpm dev-ui` | giao diện thử React + AI SDK v6 ở :5173, proxy `/api` sang backend ([dev-ui/README.md](dev-ui/README.md)) |
| `pnpm db:seed:showcase` | thêm 2 conversation mẫu cho user dev (13 tin golden UIMessage, 45 tin tiếng Việt); chỉ thêm, không xoá |
| `pnpm db:migrate` / `db:migrate:revert` | migration (bảng `backend_migrations`) |
