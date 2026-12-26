

<!-- SERIAL_AGENT_POLICY_START -->
## Local resource policy: parallel work allowed
The user uses a 32 GB Windows workstation. User 2026-11-16: "đổi lại rule là chạy song song đi, bỏ rule chỉ 1 việc nặng" — the old "one heavy job / one worker at a time" rule is dropped.
- Heavy jobs (builds, test suites, Word/Office automation runs) and agents/subagents may run in parallel; do not wait for another session's or agent's heavy job to finish just because it is running.
- Before starting a heavy job, still check free physical RAM: do not start one while less than 8 GB is free; wait instead.
- Coordinate only where jobs share one resource in a way that changes results (same app instance, same server state, same output files, timing measurements that need a quiet machine) — say so and agree the order with the other session.
- Per-command worker caps still apply (they stop a single command from exploding): for Jest use `--runInBand` or `--maxWorkers=1` (not both), Vitest `--maxWorkers=1 --no-file-parallelism`, Playwright `--workers=1`; no CPU-count or percentage worker defaults; do not raise Node heap limits to work around memory pressure. Feedback 2026-10-05: Jest in `n5a-be` spawned 19 Node workers and used over 10 GB of RAM. Higher per-command concurrency requires an explicit user request for that run.
- Do not kill, interrupt, suspend, or apply hard memory caps to active work to save RAM. If memory is tight, defer starting new work and wait.
- In Agent Orchestrator, check `ao session ls --all --json` before spawning a worker. Exit only workers you own after their job has completed using `ao session exit-agent <id>`; keep their session and workspace.
This is a resource policy, not authorization to create agents, send messages, or change unrelated sessions. Explicit later user instructions can override it.
<!-- SERIAL_AGENT_POLICY_END -->

<!-- KIET_WORKFLOW_INVOCATION_START -->
## kiet-workflow: explicit request only
Use `kiet-workflow` only when the user explicitly asks to apply that workflow, such as "dùng kiet-workflow" or `$kiet-workflow`. Do not invoke it automatically for coding, bug fixes, QA, status checks, handoff, or delegation, or merely because another skill references it. Asking about or changing this skill's settings does not activate its workflow. Do not automatically run its lifecycle skill chain without that request. The workstation resource policy above applies independently.
<!-- KIET_WORKFLOW_INVOCATION_END -->

<!-- PAID_API_APPROVAL_START -->
## API tính phí: chỉ chạy sau khi người dùng duyệt
Người dùng 2026-10-25: "nếu tôi chưa duyệt không được tự tiện charge api". Ngân sách có hạn, nên áp dụng cho mọi dự án và nhà cung cấp (Higgsfield, fal.ai, TTS trả phí...).
- Trước khi gửi request tốn tiền hoặc credits, hãy có phê duyệt rõ cho đúng lần chạy đó. Việc đã đưa key, đã nạp tiền, đã cho tích hợp API hoặc đã duyệt lần trước không phải là phê duyệt.
- Khi xin duyệt, nêu model, thông số chính, số request và chi phí ước tính từ nguồn chính thức. Chưa biết giá thì nói rõ. Nếu người dùng còn đang hỏi giá thì trả lời và chờ.
- Làm xong phần miễn phí trước: prompt, input, kiểm schema, chạy thử offline. Không dùng request có phí để thử kết nối.
- Chỉ chạy trong phạm vi đã duyệt. Gửi lại, đổi model, tăng chất lượng/thời lượng, thêm biến thể hoặc fallback có phí đều cần duyệt thêm.
- Lưu request_id ngay khi API nhận. Khi lỗi mạng, kiểm trạng thái request cũ thay vì gửi request mới.
- Ngoại lệ Google Colab (người dùng 2026-12-22): không cần hỏi CU từng lần chạy, nhưng chọn GPU nhỏ nhất đủ dùng, gom nhiều việc vào một phiên và tự ngắt khi xong. Mua thêm CU vẫn cần duyệt.
<!-- PAID_API_APPROVAL_END -->
