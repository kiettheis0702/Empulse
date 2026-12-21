"""Cooperative cancellation at safe boundaries."""


class JobCancelled(Exception):
    """The caller requested cancellation."""


class JobInputError(ValueError):
    """An input error whose message is safe to return to the client."""


class PlanChanged(JobInputError):
    def __init__(self):
        super().__init__("Kế hoạch đã thay đổi. Hãy kiểm tra và xác nhận lại.")


def check_cancelled(cancel_check):
    if cancel_check is not None and cancel_check():
        raise JobCancelled("Đã hủy công việc.")


def checkpoint(cancel_check, progress_event, stage: str, done: int, total: int):
    check_cancelled(cancel_check)
    if progress_event is not None:
        progress_event({"stage": stage, "done": done, "total": total})
