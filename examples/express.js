/**
 * Express example — create payment + webhook notify
 *
 * npm i express @muhitmonsur/crypto-payment-gateway-binance-api
 * OR: npm i express && npm link from this package folder
 */

import express from 'express';
import { Payerurl } from '@muhitmonsur/crypto-payment-gateway-binance-api';

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const { PAYERURL_PUBLIC_KEY, PAYERURL_SECRET_KEY } = process.env;

if (!PAYERURL_PUBLIC_KEY || !PAYERURL_SECRET_KEY) {
  throw new Error('Missing PayerURL API credentials');
}

const payerurl = new Payerurl({
  publicKey: PAYERURL_PUBLIC_KEY,
  secretKey: PAYERURL_SECRET_KEY,
});

app.post('/api/pay', async (req, res) => {
  const result = await payerurl.payment({
    invoiceId: `ORD-${Date.now()}`,
    amount: Number(req.body.amount) || 1000,
    currency: 'usd',
    data: {
      first_name: req.body.first_name || 'Alice',
      last_name: req.body.last_name || 'Smith',
      email: req.body.email || 'alice@example.com',
      redirect_url: 'https://yourdomain.com/payment-success',
      cancel_url: 'https://yourdomain.com/checkout',
      notify_url: 'https://yourdomain.com/api/payerurl/notify',
    },
    orderItems: [
      {
        name: 'Order_item_name',
        qty: 1,
        price: '10.00',
      },
    ],
  });

  if (result.status) {
    return res.json({ redirectUrl: result.redirectUrl });
  }

  return res.status(400).json({ error: result.message });
});

app.post('/api/payerurl/notify', (req, res) => {
  const result = payerurl.verifyWebhook({
    authorization: req.headers.authorization,
    authStr: req.body?.authStr,
    body: req.body,
  });

  if (result.cancelled) {
    // Signature verified: cancel result.payload.order_id, but only if it is
    // an unpaid order that was placed with PayerURL.
    return res.json({ status: 20000, message: 'Order Cancelled' });
  }

  if (!result.ok) {
    return res.status(400).json({ status: result.status, message: result.message });
  }

  // Update your order: result.payload.order_id. Only change unpaid orders
  // placed with PayerURL, and check confirm_rcv_amnt against the order total.
  console.log('Payment success', result.payload);

  return res.json({ status: result.status, message: result.payload });
});

app.listen(3000, () => {
  console.log('Listening on http://localhost:3000');
});
