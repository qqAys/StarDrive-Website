---
source: docs/OPERATIONS.md
description: "Configure the trusted proxy before first installation over HTTPS. Keep the application port private."
---

# Reverse proxy

Configure the trusted proxy before first installation over HTTPS. Keep the application port private.

## Identify the immediate peer

Set `FORWARDED_ALLOW_IPS` to the address the application sees, such as `172.30.0.5` for a proxy with that fixed address. Separate multiple IPs with commas. A Docker bridge can change the apparent source. Avoid wildcards, domain names and end-user IPs. Prevent direct clients from reaching the app through the trusted peer.

## Nginx on the host

Publish `127.0.0.1:8080:8080` and restrict public hostnames at the TLS endpoint. Place this block inside the HTTPS site.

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

For a proxy on the same container network, remove host publishing and proxy to `stardrive:8080`. Recreate the service with the original Compose file. Reload the external setup page. Check the Secure cookie, sign-in, WebSocket connection and uploads.

## Relay and public links

Set body limits and timeouts for the largest individual file. Pass `PUT /api/upload`, `POST /api/upload/check` and `X-Upload-*` headers. Keep credentials out of URLs and logs. Set **Service URL** to the public address in the console. Visitor uploads always use the relay.
