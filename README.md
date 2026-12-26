# FS Quality Baby Head Protector

## Run locally

Run commands from the `Baby-protector` project directory:

```bash
npm install
npm run dev
```

## Order email with EmailJS

The order form sends completed orders through EmailJS to the configured FS Quality inbox. The EmailJS template should include these variables:

- `to_email`
- `name`
- `email`
- `reply_to`
- `message`
- `customer_name`
- `phone_number`
- `alternative_phone_number`
- `customer_email`
- `delivery_address`
- `delivery_state`
- `available_next_1_3_days`
- `selected_colour`
- `quantity`
- `note`
- `additional_requirements`
- `payment_method`
- `order_date`

In the EmailJS template settings, use `{{to_email}}` for the recipient, `{{customer_name}}` in the subject, `{{reply_to}}` for Reply-To, and `{{message}}` in the email body. The message includes the product, quantity, unit price, total and included socks.

Local EmailJS settings are stored in the ignored `.env.local` file. For deployment, configure the same variables in the hosting provider's environment settings and rebuild:

- `VITE_EMAILJS_SERVICE_ID`
- `VITE_EMAILJS_TEMPLATE_ID`
- `VITE_EMAILJS_PUBLIC_KEY`
- `VITE_ORDER_EMAIL`

The floating WhatsApp button remains available for customer questions. It is separate from the email-based order submission.
