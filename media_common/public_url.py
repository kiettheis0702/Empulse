"""Validate the requested host and every resolved address, including redirects."""
from ipaddress import ip_address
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
