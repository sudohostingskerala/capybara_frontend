import { useState } from "react";
import styles from "./ReturnExchange.module.css";

// Your WhatsApp Business number: country code + number, digits only (no + or spaces).
const WHATSAPP_NUMBER = "919526591498";

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isMobile = (v) => v.replace(/\D/g, "").length >= 10 && /^[\d\s+\-()]+$/.test(v);

export default function ReturnExchange() {
  const [orderNumber, setOrderNumber] = useState("");
  const [contact, setContact] = useState("");
  const [reason, setReason] = useState("");

  const contactValue = contact.trim();
  const contactOk = isEmail(contactValue) || isMobile(contactValue);
  const canSend = orderNumber.trim() && contactOk && reason.trim();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSend) return;

    const lines = [
      "Hello Capybara Baby Care, I would like to request a return.",
      "",
      `Order number: ${orderNumber.trim()}`,
      `Email / Mobile: ${contactValue}`,
      `Reason: ${reason.trim()}`,
      "",
      "I will attach photos of the item here.",
    ].filter((line) => line !== null);

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <span className={styles.eyebrow}>WE'RE HERE TO HELP</span>
        <h1>Return Request</h1>
        <p>
          Need to return an item? Send your request straight to us on WhatsApp in a few simple
          steps.
        </p>
        <span className={styles.heroDecoration} aria-hidden="true">♡</span>
      </section>

      <div className={styles.layout}>
        {/* Form */}
        <form className={styles.formCard} onSubmit={handleSubmit} noValidate>
          <h2>Start your return</h2>
          <p className={styles.formHint}>
            Enter your Order Number and the Email Address or Mobile Number used for your purchase.
          </p>

          <label className={styles.field}>
            <span>Order Number</span>
            <input
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="e.g. CB-1042"
              autoComplete="off"
            />
          </label>

          <label className={styles.field}>
            <span>Email / Mobile Number</span>
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="you@example.com or mobile number"
              autoComplete="email"
              aria-invalid={contactValue !== "" && !contactOk}
            />
            {contactValue !== "" && !contactOk && (
              <small className={styles.error}>Enter a valid email address or mobile number.</small>
            )}
          </label>

          <label className={styles.field}>
            <span>Reason for return</span>
            <textarea
              rows={4}
              maxLength={500}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Please tell us why you want to return the item, and which item it is"
            />
          </label>

          <button type="submit" className={styles.submit} disabled={!canSend}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
              <path d="M12 2a10 10 0 0 0-8.6 15l-1.4 5 5.1-1.3A10 10 0 1 0 12 2Zm5.2 14c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9 0-1.4.7-2.1 1-2.4.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6c-.1.2-.3.3-.1.6.2.3.8 1.3 1.8 2.1 1.2 1 2.2 1.4 2.5 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.2.1.8-.1 1.4Z" />
            </svg>
            Send Return Request on WhatsApp
          </button>
          <p className={styles.after}>
            WhatsApp will open with your details filled in. Just press send and attach photos of the item.
          </p>
        </form>

        {/* Information */}
        <aside className={styles.info}>
          <article className={styles.note}>
            <div className={styles.noteIcon} aria-hidden="true">📝</div>
            <div>
              <h3>Order Modification Policy</h3>
              <p>
                Once an order has been successfully confirmed, we are unable to accommodate
                changes or modifications. Please double-check your selected items, sizes,
                colours and delivery details before completing your purchase.
              </p>
            </div>
          </article>

          <p className={styles.thanks}>
            Thank you for shopping with Capybara Baby Care. We truly appreciate your trust and
            support! ❤️
          </p>
        </aside>
      </div>
    </main>
  );
}
