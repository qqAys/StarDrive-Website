---
description: "配置可信代理来源、Nginx 转发头、WebSocket 和上传限制。"
source: docs/OPERATIONS.md
---

# 反向代理

## 可信反向代理

直接访问时保留默认值。经反代远程访问时，在 `.env` 设置应用实际看到的**直连代理来源 IP**。例如代理容器有固定地址 `172.30.0.5` 时，填写 `FORWARDED_ALLOW_IPS=172.30.0.5`。多个来源用逗号分隔。仅在整个网段都由可信代理独占时使用 CIDR。不要填写 `*`、浏览器地址或站点域名。宿主机反代经 Docker 转发后来源可能是网桥地址，需先确认来源，并确保没有其他客户端能从同一地址绕过反代直连应用。

宿主机反代可把默认 Compose 的端口映射改为 `127.0.0.1:8080:8080`。同网络容器反代可移除宿主机端口映射，直连 `stardrive:8080`。在公网入口限制允许的域名，由终止 HTTPS 的代理覆盖转发头。以下是宿主机 Nginx 单层 HTTPS 反代的示例，放在对应站点内。

```nginx
location / {
    proxy_pass http://127.0.0.1:8080;
    proxy_http_version 1.1;
    proxy_set_header Host $http_host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_read_timeout 3600s;
    proxy_request_buffering off;
}
```

修改后用原 Compose 文件重新创建服务（例如 `docker compose up -d --force-recreate stardrive`）。用外部 HTTPS 地址重新打开安装页，确认安装 Cookie 带有 `Secure`，提交后返回登录页。登录后检查 WebSocket 连接及上传。访问日志使用 Uvicorn 按可信来源解析的客户端地址。详见 [Uvicorn 配置](https://uvicorn.dev/settings/#http)。

## 上传和分享

按单个文件大小设置请求体和代理超时限制。中转上传使用同源 `PUT /api/upload`，普通中转队列中 1 MiB 及以上的文件会先用 `POST /api/upload/check` 检查冲突和配额。允许这些方法和 `X-Upload-*` 请求头，按需关闭上传请求缓冲以保持流式传输。安装凭据通过表单输入，避免把凭据放入 URL 或日志。

在 **控制台 → Overview** 配置收件人可访问的完整 Service URL，再创建对外分享或上传链接。访客上传经服务器中转，请检查反向代理的请求体上限、超时和访问日志脱敏。新建上传链接默认开启匿名上传，持有链接的人可免登录上传，请合理设置账号配额并关注磁盘余量。站内单文件、目录和多选下载使用同源地址，对 Service URL 无依赖。密码重置优先使用显式配置的外部地址。
