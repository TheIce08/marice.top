#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
个人主页（marice.top）图片迁移脚本
将 4 张外链图片上传到雨云 S3 存储的 img/homepage/ 前缀。

图片清单：
- 67a94ddf68f33.png  倒数日 II（wmimg）
- 67a94e673b963.png  冰块聚能刷（wmimg）
- 67a94f726a434.png  十年之约（wmimg）
- travelling-dark.png  开往友链（travellings.cn）

用法：python upload_homepage.py
"""
import os
import sys
import hashlib
import hmac
import datetime
import subprocess
import urllib.parse

ACCESS_KEY = "FTZ3KTQ7D52ZZ6BMMN0G"
SECRET_KEY = "sMS4SDWkloRfdkMCVp018gwk1UwRCZZLMivQi8LI"
REGION = "cn-nb2"
ENDPOINT = "cn-nb2.rains3.com"
BUCKET = "masask"
CDN_BASE = "https://cdn.marice.top"

# 源图片临时目录（下载好的）
SRC_DIR = r"C:/Users/Marice/AppData/Local/Temp/wmimg_check"

# 目标：文件名 -> 本地源文件
FILES = {
    "67a94ddf68f33.png": "67a94ddf68f33.png",
    "67a94e673b963.png": "67a94e673b963.png",
    "67a94f726a434.png": "67a94f726a434.png",
    "travelling-dark.png": "travelling-dark.png",
}

TARGET_PREFIX = "img/homepage"


def sign(key, msg):
    return hmac.new(key, msg.encode("utf-8"), hashlib.sha256).digest()


def get_signing_key(secret, datestamp, region, service):
    k_date = sign(("AWS4" + secret).encode("utf-8"), datestamp)
    k_region = sign(k_date, region)
    k_service = sign(k_region, service)
    k_signing = sign(k_service, "aws4_request")
    return k_signing


def s3_put_url(bucket, key):
    host = f"{bucket}.{ENDPOINT}"
    canonical_uri = "/" + key
    amz_date = datetime.datetime.now(datetime.UTC).strftime("%Y%m%dT%H%M%SZ")
    datestamp = amz_date[:8]
    credential_scope = f"{datestamp}/{REGION}/s3/aws4_request"

    query = {
        "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
        "X-Amz-Credential": f"{ACCESS_KEY}/{credential_scope}",
        "X-Amz-Date": amz_date,
        "X-Amz-Expires": "3600",
        "X-Amz-SignedHeaders": "host",
    }
    canonical_query = urllib.parse.urlencode(sorted(query.items()))
    canonical_headers = f"host:{host}\n"
    signed_headers = "host"
    payload_hash = "UNSIGNED-PAYLOAD"

    canonical_request = "\n".join([
        "PUT", canonical_uri, canonical_query, canonical_headers, signed_headers, payload_hash,
    ])
    algorithm = "AWS4-HMAC-SHA256"
    string_to_sign = "\n".join([
        algorithm, amz_date, credential_scope,
        hashlib.sha256(canonical_request.encode("utf-8")).hexdigest(),
    ])
    signing_key = get_signing_key(SECRET_KEY, datestamp, REGION, "s3")
    signature = hmac.new(signing_key, string_to_sign.encode("utf-8"), hashlib.sha256).hexdigest()

    return f"https://{host}{canonical_uri}?{canonical_query}&X-Amz-Signature={signature}"


def upload_file(local_path, key):
    url = s3_put_url(BUCKET, key)
    cmd = [
        "curl", "-s", "-X", "PUT",
        "--data-binary", f"@{local_path}",
        "-H", "Content-Type: application/octet-stream",
        "-H", f"Referer: {CDN_BASE}/",
        "-o", "/dev/null",
        "-w", "%{http_code}",
        url,
    ]
    try:
        out = subprocess.run(cmd, capture_output=True, timeout=120)
        return out.stdout.decode("utf-8", errors="ignore").strip()
    except Exception as e:
        return f"ERR:{e}"


def main():
    results = []
    ok = 0
    fail = 0
    for fname, src in FILES.items():
        local_path = os.path.join(SRC_DIR, src)
        if not os.path.isfile(local_path):
            print(f"[MISSING] {src} 不存在，跳过")
            continue
        key = f"{TARGET_PREFIX}/{fname}"
        code = upload_file(local_path, key)
        cdn_url = f"{CDN_BASE}/{key}"
        if code == "200":
            ok += 1
            print(f"[OK]   {cdn_url}")
            results.append((fname, cdn_url, "OK"))
        else:
            fail += 1
            print(f"[FAIL {code}] {cdn_url}")
            results.append((fname, cdn_url, f"FAIL:{code}"))

    print(f"\n===== 上传完成：成功 {ok}，失败 {fail} =====")
    return results


if __name__ == "__main__":
    main()
