"""Validate the requested host and every resolved address, including redirects."""
import ctypes
from ipaddress import ip_address
import os
import socket
from urllib.parse import urlsplit


def public_ip(value):
    ip = ip_address(value)
    ip = getattr(ip, "ipv4_mapped", None) or ip
    return ip.is_global and not ip.is_multicast and not ip.is_reserved


def check_url(url):
    parts = urlsplit(url)
    if (parts.scheme not in ("http", "https") or not parts.hostname or parts.username is not None
            or "\\" in url or any(c.isspace() for c in url)):
        raise ValueError("Link video không hợp lệ.")
    addresses = socket.getaddrinfo(parts.hostname, parts.port or 443, type=socket.SOCK_STREAM)
    if not addresses or not all(public_ip(row[4][0]) for row in addresses):
        raise ValueError("Không thể tải từ địa chỉ nội bộ.")


def guard_connection(event, args):
    if event == "socket.connect":
        address = args[1]
        if not isinstance(address, tuple) or not public_ip(address[0]):
            raise PermissionError("Không thể tải từ địa chỉ nội bộ.")


class CurlAddress(ctypes.Structure):
    """libcurl's curl_sockaddr. The IP starts at byte 4 (IPv4) or 8 (IPv6) of `addr`."""
    _fields_ = [("family", ctypes.c_int), ("socktype", ctypes.c_int), ("protocol", ctypes.c_int),
                ("addrlen", ctypes.c_uint), ("addr", ctypes.c_ubyte * 28)]


CURL_SOCKET = ctypes.c_size_t if os.name == "nt" else ctypes.c_int
CURL_SOCKET_BAD = CURL_SOCKET(-1).value


@ctypes.CFUNCTYPE(CURL_SOCKET, ctypes.c_void_p, ctypes.c_int, ctypes.POINTER(CurlAddress))
def open_public_socket(_data, _purpose, pointer):
    try:
        row = pointer.contents
        start, size = {socket.AF_INET: (4, 4), socket.AF_INET6: (8, 16)}[row.family]
        if public_ip(socket.inet_ntop(row.family, bytes(row.addr[start:start + size]))):
            return socket.socket(row.family, row.socktype, row.protocol).detach()
    except Exception:
        pass  # An exception cannot cross into libcurl: refuse the connection.
    return CURL_SOCKET_BAD


def guard_curl():
    """Apply the same rule to curl_cffi, whose native sockets raise no Python audit events."""
    try:
        import curl_cffi
    except ImportError:
        return
    callback = curl_cffi.ffi.cast("void *", ctypes.cast(open_public_socket, ctypes.c_void_p).value)
    perform = curl_cffi.Curl.perform

    def guarded(self, *args, **kwargs):
        # Set for every request: curl_cffi resets its handles between them.
        if self._curl is not None and curl_cffi.lib._curl_easy_setopt(
                self._curl, curl_cffi.CurlOpt.OPENSOCKETFUNCTION, callback):
            raise PermissionError("Không thể kiểm tra địa chỉ tải.")
        return perform(self, *args, **kwargs)

    curl_cffi.Curl.perform = guarded
