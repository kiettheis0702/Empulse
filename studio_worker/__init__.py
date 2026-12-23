"""Video operations, run only under the repository Python."""


class Conflict(Exception):
    """The client base revision is stale."""


class JobError(ValueError):
    """A job failure with a message safe to show outside the diagnostic log."""
