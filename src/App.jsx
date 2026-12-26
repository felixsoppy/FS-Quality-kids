import emailjs from '@emailjs/browser'
import { useState } from 'react'
import protectorHero from './images/HP3.webp'
import protectorPink from './images/HP1.jfif'
import protectorGray from './images/HP2.jfif'
import socksImage from './images/AS1.jfif'
import guaranteeBadge from './assets/guarantee.webp'
import paymentOnDeliveryImage from './assets/payment-on-delivery.jpg'
import './App.css'

const UNIT_PRICE = 28500
const WHATSAPP_NUMBER = '2348131018731'
const INITIAL_FORM = {
  name: '',
  phone: '',
  alternatePhone: '',
  email: '',
  state: '',
  address: '',
  quantity: 1,
  availableNextDays: '',
  note: '',
  consent: false,
}
const naira = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
})

const features = [
  {
    icon: 'shield',
    title: 'Soft padded protection',
    text: 'Gentle cushioning adds a soft layer around the areas shown in the product design.',
  },
  {
    icon: 'feather',
    title: 'Lightweight to wear',
    text: 'A light design made for comfortable everyday wear while little ones explore.',
  },
  {
    icon: 'wind',
    title: 'Breathable feel',
    text: 'Breathable construction is designed to allow airflow and support wearing comfort.',
  },
  {
    icon: 'adjust',
    title: 'Adjustable fit',
    text: 'Adjustable straps help the protector sit comfortably around your baby’s head.',
  },
  {
    icon: 'sun',
    title: 'Everyday friendly',
    text: 'Suitable for everyday use indoors and outdoors, in different weather conditions.',
  },
  {
    icon: 'heart',
    title: 'Soft, comfy design',
    text: 'Soft materials and a gentle fit are designed with delicate baby skin in mind.',
  },
  {
    icon: 'head',
    title: 'Padded head coverage',
    text: 'Padded coverage around the back and sides of the head, as shown in the product photos.',
  },
]

function FeatureIcon({ name }) {
  const paths = {
    shield: <><path d="M12 3 19 6v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3Z" /><path d="m9 12 2 2 4-4" /></>,
    feather: <><path d="M20 4c-7 0-13 3-13 9a5 5 0 0 0 5 5c6 0 9-6 8-14Z" /><path d="M4 20c3-5 7-8 12-11" /></>,
    wind: <><path d="M3 8h12a3 3 0 1 0-3-3" /><path d="M2 12h17a2.5 2.5 0 1 1-2.5 2.5" /><path d="M4 16h7a2 2 0 1 1-2 2" /></>,
    adjust: <><path d="M4 7h10M18 7h2M4 17h2m4 0h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    heart: <><path d="M20.8 8.6c0 5.2-8.8 10.1-8.8 10.1S3.2 13.8 3.2 8.6a4.5 4.5 0 0 1 8.8-1.3 4.5 4.5 0 0 1 8.8 1.3Z" /></>,
    head: <><path d="M19 11a7 7 0 1 0-14 0v5a2 2 0 0 0 2 2h2v-5H5" /><path d="M19 11v5a2 2 0 0 1-2 2h-2v-5h4" /><path d="M9 21h6" /></>,
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  )
}

function App() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionStatus, setSubmissionStatus] = useState(null)

  const total = UNIT_PRICE * Number(form.quantity || 0)

  function updateField(event) {
    const { name, type, value, checked } = event.target
    const fieldValue = type === 'checkbox' ? checked : value
    setForm((current) => ({ ...current, [name]: fieldValue }))
    setSubmissionStatus(null)
  }

  function isNigerianNumber(value) {
    let digits = value.replace(/\D/g, '')
    if (digits.startsWith('234')) digits = digits.slice(3)
    if (digits.startsWith('0')) digits = digits.slice(1)
    return /^[789]\d{9}$/.test(digits)
  }

  function formatNigerianNumber(value) {
    let digits = value.replace(/\D/g, '')
    if (digits.startsWith('234')) digits = digits.slice(3)
    if (digits.startsWith('0')) digits = digits.slice(1)
    return `+234${digits}`
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmissionStatus(null)

    if (!isNigerianNumber(form.phone)) {
      setSubmissionStatus({ type: 'error', message: 'Enter a valid Nigerian phone number, such as 08012345678 or +2348012345678.' })
      return
    }

    if (form.alternatePhone && !isNigerianNumber(form.alternatePhone)) {
      setSubmissionStatus({ type: 'error', message: 'Enter a valid Nigerian alternative phone number, or leave it blank.' })
      return
    }

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY
    const recipientEmail = import.meta.env.VITE_ORDER_EMAIL
    if (!serviceId || !templateId || !publicKey || !recipientEmail) {
      setSubmissionStatus({
        type: 'error',
        message: 'Order email is not configured. Set the EmailJS service, template, public key and recipient email, then restart the app.',
      })
      return
    }

    const quantity = Number(form.quantity)
    const customerName = form.name.trim()
    const alternatePhone = form.alternatePhone ? formatNigerianNumber(form.alternatePhone) : 'Not provided'
    const customerEmail = form.email.trim() || 'Not provided'
    const deliveryAddress = form.address.trim()
    const deliveryState = form.state.trim()
    const note = form.note.trim() || 'None'
    const orderDate = new Date().toLocaleString()
    const message = [
      'New FS QUALITY baby head protector order',
      '',
      'Product: Baby Head Protector with one pair of anti-slip socks',
      `Quantity: ${quantity}`,
      `Unit price: ${naira.format(UNIT_PRICE)}`,
      `Total: ${naira.format(total)}`,
      `Included with the order: ${quantity} pair${quantity === 1 ? '' : 's'} of anti-slip baby socks`,
      '',
      `Name: ${customerName}`,
      `Phone: ${formatNigerianNumber(form.phone)}`,
      `Alternative phone: ${alternatePhone}`,
      `Email: ${customerEmail}`,
      `Delivery address: ${deliveryAddress}`,
      `Delivery state: ${deliveryState}`,
      `Available in the next 1–3 days: ${form.availableNextDays}`,
      `Note: ${note}`,
      'Payment method: Payment on Delivery',
      `Order date: ${orderDate}`,
    ].join('\n')

    setIsSubmitting(true)
    try {
      await emailjs.send(serviceId, templateId, {
        to_email: recipientEmail,
        name: customerName,
        email: form.email.trim() || recipientEmail,
        reply_to: form.email.trim() || recipientEmail,
        message,
        customer_name: customerName,
        phone_number: formatNigerianNumber(form.phone),
        alternative_phone_number: alternatePhone,
        customer_email: customerEmail,
        delivery_address: deliveryAddress,
        delivery_state: deliveryState,
        available_next_1_3_days: form.availableNextDays,
        selected_colour: 'Not specified',
        quantity,
        note,
        additional_requirements: note,
        payment_method: 'Payment on Delivery',
        order_date: orderDate,
      }, { publicKey })

      setSubmissionStatus({
        type: 'success',
        message: 'Your order has been emailed to FS Quality. Our team will contact you to confirm the details.',
      })
      setForm({ ...INITIAL_FORM })
    } catch (error) {
      const details = error && typeof error === 'object'
        ? error.text || error.message
        : ''
      const statusCode = error && typeof error === 'object' ? error.status : null
      console.error('EmailJS order submission failed', error)
      setSubmissionStatus({
        type: 'error',
        message: `Order email failed${statusCode ? ` (${statusCode})` : ''}: ${details || 'Check the EmailJS service and template settings, then try again.'}`,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="FS Quality home">
          <span className="brand-mark">FS</span>
          <span className="brand-name">FS QUALITY</span>
        </a>
        <a className="header-order" href="#order">Order now <span aria-hidden="true">↗</span></a>
      </header>

      <main>
        <section className="hero-section" id="top">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> LITTLE ONE COLLECTION</p>
            <h1>Protect Their Little Heads, <em>One Step at a Time!</em></h1>
            <p className="hero-description">
              A soft, padded head protector made for your baby’s first crawls, wobbly steps and curious adventures.
            </p>
            <div className="hero-offer">
              <span className="gift-spark" aria-hidden="true">✦</span>
              <p><strong>BUY 1 BABY HEAD PROTECTOR</strong><br />IT COMES WITH <strong>ONE PAIR OF ANTI-SLIP SOCKS!</strong></p>
            </div>
            <div className="hero-actions">
              <a className="button button-primary" href="#order">ORDER NOW <span aria-hidden="true">→</span></a>
              <span className="price-chip">{naira.format(UNIT_PRICE)} <small>each</small></span>
            </div>
            <div className="trust-row" aria-label="Order benefits">
              <span className="trust-promise">
                <img className="trust-payment-image" src={paymentOnDeliveryImage} alt="" />
                <strong>PAYMENT ON DELIVERY</strong>
              </span>
              <span className="trust-promise trust-promise-delivery">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 6h11v11H3z" />
                  <path d="M14 10h4l3 3v4h-7z" />
                  <circle cx="7.5" cy="18" r="1.5" />
                  <circle cx="17.5" cy="18" r="1.5" />
                </svg>
                <strong>FREE DELIVERY</strong>
              </span>
              <span className="trust-promise">
                <img className="trust-guarantee-image" src={guaranteeBadge} alt="" />
                <strong>30-DAY MONEY-BACK GUARANTEE</strong>
              </span>
            </div>
            <p className="trust-note">Delivery and order details are confirmed by our team.</p>
          </div>
          <div className="hero-visual">
            <div className="hero-image-frame">
              <img src={protectorHero} alt="Soft padded baby head protector in a grey patterned design" fetchPriority="high" />
            </div>
            <div className="hero-sticker"><span>SOFT</span><span>PADDED</span><span>COMFORT</span></div>
            <div className="hero-gift-card">
              <img src={socksImage} alt="Anti-slip baby socks included with the head protector" />
              <span><small>INCLUDED</small><strong>One pair of anti-slip socks</strong><em>with every protector</em></span>
            </div>
          </div>
        </section>

        <section className="photo-strip" aria-label="Baby head protector photos">
          <figure><img src={protectorPink} alt="Baby wearing a pink patterned head protector with other product colour options" loading="lazy" /></figure>
          <figure><img src={protectorGray} alt="Blue patterned baby head protector worn by a child" loading="lazy" /></figure>
          <figure><img src={socksImage} alt="Anti-slip baby socks included with the head protector" loading="lazy" /></figure>
          <div className="photo-strip-copy">
            <span className="eyebrow">MADE FOR LITTLE MOVERS</span>
            <p>Soft details for little explorers, with anti-slip socks included.</p>
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="section-heading">
            <p className="eyebrow">THOUGHTFUL EVERYDAY COMFORT</p>
            <h2>Comfort that keeps up with <em>curious little ones.</em></h2>
            <p>Designed for a gentle, comfortable fit while your baby learns to move around.</p>
          </div>
          <div className="feature-grid">
            {features.map((feature) => (
              <article className="feature-card" key={feature.title}>
                <span className="feature-icon"><FeatureIcon name={feature.icon} /></span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="order-section" id="order">
          <div className="section-heading order-heading">
            <p className="eyebrow">DIRECT ORDER</p>
            <h2>Place Your Order with <em>FS Quality</em></h2>
            <p>Complete the form below and our team will contact you to confirm your order and delivery details.</p>
          </div>

          <div className="order-layout">
            <form className="order-form" onSubmit={handleSubmit}>
              <div className="form-grid">
                <label className="field">
                  <span>Full Name <b>*</b></span>
                  <input name="name" autoComplete="name" placeholder="Your full name" value={form.name} onChange={updateField} required />
                </label>
                <label className="field">
                  <span>Phone Number <b>*</b></span>
                  <input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+234..." value={form.phone} onChange={updateField} required />
                </label>
                <label className="field">
                  <span>Alternative Phone Number <small>(optional)</small></span>
                  <input name="alternatePhone" type="tel" inputMode="tel" placeholder="Optional second contact number" value={form.alternatePhone} onChange={updateField} />
                </label>
                <label className="field">
                  <span>Email Address <small>(optional)</small></span>
                  <input name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={updateField} />
                </label>
                <label className="field field-wide">
                  <span>Delivery Address <b>*</b></span>
                  <textarea name="address" autoComplete="street-address" rows="3" placeholder="Full address, city and nearest landmark" value={form.address} onChange={updateField} required />
                </label>
                <label className="field">
                  <span>Delivery State <b>*</b></span>
                  <input name="state" autoComplete="address-level1" placeholder="State" value={form.state} onChange={updateField} required />
                </label>
                <label className="field">
                  <span>Quantity <b>*</b></span>
                  <input name="quantity" type="number" min="1" step="1" value={form.quantity} onChange={updateField} required />
                </label>
                <fieldset className="availability-field field-wide">
                  <legend>Will you be available in the next 1–3 days? <b>*</b></legend>
                  <div className="radio-options">
                    <label><input name="availableNextDays" type="radio" value="Yes" checked={form.availableNextDays === 'Yes'} onChange={updateField} required /> Yes</label>
                    <label><input name="availableNextDays" type="radio" value="No" checked={form.availableNextDays === 'No'} onChange={updateField} required /> No</label>
                  </div>
                </fieldset>
                <label className="field field-wide">
                  <span>Note</span>
                  <textarea name="note" rows="2" placeholder="Have any question?" value={form.note} onChange={updateField} />
                </label>
                <div className="payment-field field-wide">
                  <span>Payment Method</span>
                  <div className="payment-option">
                    <img src={paymentOnDeliveryImage} alt="Pay on delivery" loading="lazy" />
                    <strong>Payment on Delivery</strong>
                  </div>
                </div>
                <div className="guarantee-option field-wide">
                  <img src={guaranteeBadge} alt="30-day money-back guarantee" loading="lazy" />
                  <span><strong>30-Day Money-Back Guarantee</strong><small>Shop with added peace of mind.</small></span>
                </div>
                <label className="consent-field field-wide">
                  <input name="consent" type="checkbox" checked={form.consent} onChange={updateField} required />
                  <span>I confirm that the order and delivery details above are correct.</span>
                </label>
              </div>

              {submissionStatus && (
                <p className={`form-message form-${submissionStatus.type}`} role={submissionStatus.type === 'error' ? 'alert' : 'status'}>
                  {submissionStatus.message}
                </p>
              )}
              <button className="button button-primary submit-button" type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
                {isSubmitting ? 'SENDING ORDER...' : 'SUBMIT MY ORDER'} <span aria-hidden="true">→</span>
              </button>
              <p className="form-footnote">Order requests are sent to FS Quality by email. Use the floating WhatsApp button to chat with us.</p>
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#top"><span className="brand-mark">FS</span><span className="brand-name">FS QUALITY</span></a>
        <p>Thoughtful finds for your family. <span>© {new Date().getFullYear()} FS Quality</span></p>
        <a href="https://wa.me/2348131018731" target="_blank" rel="noreferrer">Chat with us on WhatsApp ↗</a>
      </footer>

      <a
        className="floating-whatsapp"
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hello FS Quality, I have a question about the Baby Head Protector.')}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with FS Quality on WhatsApp"
      >
        <svg aria-hidden="true" viewBox="0 0 32 32" fill="none">
          <path d="M16 3.5a12 12 0 0 0-10.2 18.3L4.4 27.5l5.9-1.5A12 12 0 1 0 16 3.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M12.1 10.2c-.3-.7-.6-.7-.9-.7h-.8c-.3 0-.8.1-1.1.5-.4.4-1.4 1.4-1.4 3.4s1.5 3.9 1.7 4.2c.2.3 2.9 4.6 7.1 6.2 3.5 1.4 4.2 1.1 5 .9.8-.1 2.5-1 2.8-2 .4-1 .4-1.8.2-2-.1-.2-.4-.3-.8-.5l-2.7-1.3c-.4-.1-.6-.2-.9.2-.3.4-1 1.3-1.2 1.5-.2.3-.4.3-.8.1-.4-.2-1.7-.6-3.3-2-1.2-1.1-2-2.4-2.2-2.8-.2-.4 0-.6.2-.8.2-.2.4-.5.6-.7.2-.2.3-.4.4-.7.1-.3 0-.5 0-.7l-1.2-2.8Z" fill="currentColor" />
        </svg>
        <span>Chat with us</span>
      </a>
    </div>
  )
}

export default App
