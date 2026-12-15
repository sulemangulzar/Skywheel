from collections import defaultdict, deque
from math import ceil
from time import monotonic

from fastapi import Request
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address, storage_uri="memory://")

# This deliberately stays process-local because the project is currently a local,
# single-instance app. Move this state to a shared store before horizontal scaling.
_WINDOWS: dict[tuple[str, str], deque[float]] = defaultdict(deque)
_RULES = {
    "/api/v1/auth/login": (5, 60),
    "/api/v1/auth/refresh": (20, 60),
    "/api/v1/checkout": (5, 60),
}
_MAX_TRACKED_KEYS = 10_000


async def abuse_limit_middleware(request: Request, call_next):
    rule = _RULES.get(request.url.path)
    if rule is None or request.method not in {"POST", "PUT", "PATCH", "DELETE"}:
        return await call_next(request)

    client = request.client.host if request.client else "unknown"
    key = (request.url.path, client)
    maximum, window = rule
    now = monotonic()
    attempts = _WINDOWS[key]
    while attempts and now - attempts[0] >= window:
        attempts.popleft()
    if len(_WINDOWS) > _MAX_TRACKED_KEYS:
        expired = [
            tracked_key
            for tracked_key, timestamps in _WINDOWS.items()
            if not timestamps or now - timestamps[-1] >= window
        ]
        for tracked_key in expired:
            _WINDOWS.pop(tracked_key, None)
    if len(attempts) >= maximum:
        retry_after = max(1, ceil(window - (now - attempts[0])))
        return JSONResponse(
            {"detail": "Too many requests. Try again later."},
            status_code=429,
            headers={"Retry-After": str(retry_after)},
        )
    attempts.append(now)
    return await call_next(request)
