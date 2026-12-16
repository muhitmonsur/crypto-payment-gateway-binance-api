# Changelog

## 1.0.10

### Documentation

- Import examples now use the published package name, `@muhitmonsur/crypto-payment-gateway-binance-api`. The unscoped name in earlier examples does not exist on npm.
- The Express example file imported a package name that does not exist; it now uses the published name.
- The Express and Next.js webhook examples now handle a verified cancellation (`result.cancelled`) instead of answering it with HTTP 400.
- The description and feature list no longer mention WooCommerce or plugin-only features, and the keywords say Node.js instead of Laravel.

## 1.0.9

### Security

- `verifyWebhook()` now checks the HMAC signature before it handles any status code. Before this release, a request with `status_code` 20000 was reported as `Order Cancelled` after only the public key was checked, so anyone who knew the public key could forge a cancellation. A cancellation is now returned only when its signature is valid, as `{ ok: false, status: 20000, cancelled: true, payload }`.
- `verifyWebhook()` refuses every callback while either API key is empty, instead of verifying against an empty HMAC key. The constructor now also rejects keys that contain only whitespace.
- The public key in the `Authorization` value is compared in constant time, and an empty public key or signature is rejected.
- The README and the Express example now tell integrators to act only on orders placed with PayerURL, to check the received amount, and to treat a cancellation as verified only when `result.cancelled` is `true`.

Thanks to Naoki Kawahigashi for reporting the empty-credential callback forgery in the PayerURL WooCommerce plugin (reported through WPScan), which led to this review of the Node.js SDK.
