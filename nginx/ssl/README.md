# SSL Certificates

Place your SSL certificates here for production HTTPS:

- `cert.pem` - SSL certificate
- `key.pem` - SSL private key

## Generate self-signed for development:

```bash
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout nginx/ssl/key.pem \
  -out nginx/ssl/cert.pem \
  -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"
```

## For production:
Use Let's Encrypt or your certificate provider.