"use client";

import { useState, type FormEvent } from "react";
import type { Address } from "@/lib/user-schemas";
import styles from "./AddressBook.module.css";

export function AddressBook({
  initialAddresses,
}: {
  initialAddresses: Address[];
}) {
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const [label, setLabel] = useState("Home");
  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("Pakistan");
  const [isDefault, setIsDefault] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          recipientName,
          phone,
          line1,
          line2: line2 || undefined,
          city,
          postalCode,
          country,
          isDefault,
        }),
      });
      const data = (await res.json()) as {
        addresses?: Address[];
        error?: string;
      };
      if (!res.ok || !data.addresses) {
        setError(data.error ?? "Unable to save address.");
        setSubmitting(false);
        return;
      }
      setAddresses(data.addresses);
      setRecipientName("");
      setPhone("");
      setLine1("");
      setLine2("");
      setCity("");
      setPostalCode("");
      setIsDefault(false);
    } catch {
      setError("Network error while saving address.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSetDefault(addressId: string) {
    const res = await fetch("/api/account/addresses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ addressId }),
    });
    if (res.ok) {
      const data = (await res.json()) as { addresses: Address[] };
      setAddresses(data.addresses);
    }
  }

  async function handleDelete(addressId: string) {
    const res = await fetch("/api/account/addresses", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ addressId }),
    });
    if (res.ok) {
      const data = (await res.json()) as { addresses: Address[] };
      setAddresses(data.addresses);
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.grid}>
        {addresses.map((addr) => (
          <article key={addr.id} className={styles.card}>
            <div>
              <div className={styles.cardHeader}>
                <span className={styles.label}>{addr.label}</span>
                {addr.isDefault && (
                  <span className={styles.defaultBadge}>Default</span>
                )}
              </div>
              <div className={styles.lines}>
                <div>{addr.recipientName}</div>
                <div>{addr.line1}</div>
                {addr.line2 && <div>{addr.line2}</div>}
                <div>
                  {addr.city}, {addr.postalCode}
                </div>
                <div>{addr.country}</div>
                <div>{addr.phone}</div>
              </div>
            </div>
            <div className={styles.cardActions}>
              {!addr.isDefault && (
                <button
                  type="button"
                  onClick={() => handleSetDefault(addr.id)}
                  className={styles.textBtn}
                >
                  Set as Default
                </button>
              )}
              <button
                type="button"
                onClick={() => handleDelete(addr.id)}
                className={styles.deleteBtn}
              >
                Remove
              </button>
            </div>
          </article>
        ))}
      </div>

      <section className={styles.formSection}>
        <h2 className={styles.formTitle}>Add a New Address</h2>
        {error && <p className={styles.error}>{error}</p>}
        <form className={styles.formGrid} onSubmit={handleAdd}>
          <input
            type="text"
            required
            placeholder="Label (e.g. Home, Office)"
            className={styles.input}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <input
            type="text"
            required
            placeholder="Recipient Full Name"
            className={styles.input}
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
          />
          <input
            type="tel"
            required
            placeholder="Phone Number"
            className={styles.input}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <input
            type="text"
            required
            placeholder="Country"
            className={styles.input}
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          />
          <input
            type="text"
            required
            placeholder="Street Address"
            className={`${styles.input} ${styles.fullSpan}`}
            value={line1}
            onChange={(e) => setLine1(e.target.value)}
          />
          <input
            type="text"
            placeholder="Apartment, Suite, Landmark (Optional)"
            className={`${styles.input} ${styles.fullSpan}`}
            value={line2}
            onChange={(e) => setLine2(e.target.value)}
          />
          <input
            type="text"
            required
            placeholder="City"
            className={styles.input}
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <input
            type="text"
            required
            placeholder="Postal Code"
            className={styles.input}
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
          />
          <label className={`${styles.checkboxRow} ${styles.fullSpan}`}>
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
            />
            Set as default shipping address
          </label>
          <div className={styles.fullSpan}>
            <button
              type="submit"
              disabled={submitting}
              className={styles.submitBtn}
            >
              {submitting ? "Saving..." : "Save Address"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}