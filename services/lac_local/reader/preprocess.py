"""Tiền xử lý P1: sửa hướng EXIF, thu nhỏ, tìm khung trang, nắn phối cảnh, chỉnh nghiêng.

Chọn từ benchmark 120 ảnh tổng hợp (thanh-code): P1 cho SenOCR-Vi 94,2% ảnh đúng mọi số, hơn P0 (75%),
P2 khử bóng (91,7%) và P3 làm nét (83,3%). Khử bóng và làm nét làm mô hình đọc sai nhiều hơn nên không dùng.
"""
from __future__ import annotations

import io

import cv2
import numpy as np
from PIL import Image, ImageOps

MAX_SIDE = 2400          # ảnh điện thoại 4000 px: nắn ở cỡ này đủ nét, mô hình chỉ nhận ~1 MP
MAX_PIXELS = 40_000_000  # chặn ảnh "bom giải nén"


class BadImage(ValueError):
    pass


def decode(data: bytes) -> np.ndarray:
    """Byte JPEG/PNG/WebP → ảnh BGR đã xoay theo EXIF. Metadata bị bỏ vì chỉ giữ điểm ảnh."""
    Image.MAX_IMAGE_PIXELS = MAX_PIXELS
    try:
        with Image.open(io.BytesIO(data)) as im:
            if im.format not in ("JPEG", "PNG", "WEBP"):
                raise BadImage("format")
            im = ImageOps.exif_transpose(im).convert("RGB")
    except (OSError, Image.DecompressionBombError, ValueError) as e:
        raise BadImage("decode") from e
    if min(im.size) < 64:
        raise BadImage("small")
    scale = MAX_SIDE / max(im.size)
    if scale < 1:
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.Resampling.LANCZOS)
    return cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2BGR)


def _order(pts: np.ndarray) -> np.ndarray:
    s, d = pts.sum(1), np.diff(pts, axis=1).ravel()
    return np.float32([pts[np.argmin(s)], pts[np.argmin(d)], pts[np.argmax(s)], pts[np.argmax(d)]])


def find_page_quad(img: np.ndarray) -> np.ndarray | None:
    """Tứ giác trang giấy (sáng hơn nền), theo toạ độ ảnh vào; None nếu không thấy rõ."""
    h, w = img.shape[:2]
    sc = 900 / max(h, w)
    small = cv2.resize(img, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA)
    L = cv2.GaussianBlur(cv2.cvtColor(small, cv2.COLOR_BGR2LAB)[..., 0], (7, 7), 0)
    _, th = cv2.threshold(L, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    th = cv2.morphologyEx(th, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    cnts, _ = cv2.findContours(th, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not cnts:
        return None
    c = max(cnts, key=cv2.contourArea)
    area = cv2.contourArea(c) / (small.shape[0] * small.shape[1])
    if area < 0.25 or area > 0.97:  # quá nhỏ: không chắc là trang; gần kín ảnh: đã chụp sát, khỏi nắn
        return None
    hull = cv2.convexHull(c)
    for eps in (0.02, 0.03, 0.05):
        approx = cv2.approxPolyDP(hull, eps * cv2.arcLength(hull, True), True)
        if len(approx) == 4:
            return _order(approx.reshape(4, 2).astype(np.float32) / sc)
    return _order(cv2.boxPoints(cv2.minAreaRect(hull)).astype(np.float32) / sc)


def warp(img: np.ndarray, quad: np.ndarray) -> np.ndarray:
    tl, tr, br, bl = quad
    W = int(max(np.linalg.norm(tr - tl), np.linalg.norm(br - bl)))
    H = int(max(np.linalg.norm(bl - tl), np.linalg.norm(br - tr)))
    dst = np.float32([[0, 0], [W, 0], [W, H], [0, H]])
    out = cv2.warpPerspective(img, cv2.getPerspectiveTransform(quad, dst), (W, H), flags=cv2.INTER_CUBIC)
    pad = int(0.02 * max(W, H))
    return cv2.copyMakeBorder(out, pad, pad, pad, pad, cv2.BORDER_REPLICATE)


def deskew(img: np.ndarray, max_deg: float = 15) -> tuple[np.ndarray, float]:
    """Xoay theo góc trung vị của các dòng chữ (Hough). Dưới 0,5° thì giữ nguyên."""
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    _, bw = cv2.threshold(g, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    bw = cv2.dilate(bw, cv2.getStructuringElement(cv2.MORPH_RECT, (25, 3)))
    lines = cv2.HoughLinesP(bw, 1, np.pi / 720, threshold=200, minLineLength=img.shape[1] // 4, maxLineGap=20)
    if lines is None:
        return img, 0.0
    angs = [a for a in (np.degrees(np.arctan2(y2 - y1, x2 - x1)) for x1, y1, x2, y2 in lines.reshape(-1, 4))
            if abs(a) <= max_deg]
    if not angs:
        return img, 0.0
    a = float(np.median(angs))
    if abs(a) < 0.5:
        return img, a
    h, w = img.shape[:2]
    M = cv2.getRotationMatrix2D((w / 2, h / 2), a, 1.0)
    cos, sin = abs(M[0, 0]), abs(M[0, 1])
    nw, nh = int(h * sin + w * cos), int(h * cos + w * sin)
    M[0, 2] += nw / 2 - w / 2
    M[1, 2] += nh / 2 - h / 2
    return cv2.warpAffine(img, M, (nw, nh), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), a


def p1(img: np.ndarray) -> tuple[np.ndarray, dict]:
    quad = find_page_quad(img)
    if quad is not None:
        img = warp(img, quad)
    img, ang = deskew(img)
    return img, {"page_found": quad is not None, "deskew_deg": round(ang, 2)}
