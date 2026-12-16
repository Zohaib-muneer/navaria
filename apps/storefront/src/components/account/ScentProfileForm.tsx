"use client";

import { useState, type FormEvent } from "react";
import {
  CONCENTRATIONS,
  SCENT_FAMILIES,
  type Concentration,
  type PublicUser,
  type ScentFamily,
} from "@/lib/user-schemas";
import { useAuthStore } from "@/store/useAuthStore";
import styles from "./ScentProfileForm.module.css";

export function ScentProfileForm({ initialUser }: { initialUser: PublicUser }) {
  const setUser = useAuthStore((s) => s.setUser);

  const [name, setName] = useState(initialUser.name);
  const [phone, setPhone] = useState(initialUser.phone ?? "");
  const [preferredFamilies, setPreferredFamilies] = useState<ScentFamily[]>(
    initialUser.preferredFamilies
  );
  const [concentrationPreference, setConcentrationPreference] = useState<
    Concentration | ""
  >(initialUser.concentrationPreference ?? "");
  const [signatureNotes, setSignatureNotes] = useState(
    initialUser.signatureNotes ?? ""
  );

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function toggleFamily(family: ScentFamily) {
    setPreferredFamilies((prev) =>
      prev.includes(family)
        ? prev.filter((item) => item !== family)
        : [...prev, family]
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone: phone || undefined,
          preferredFamilies,
          concentrationPreference: concentrationPreference || undefined,
          signatureNotes: signatureNotes || undefined,
        }),
      });

      const data = (await res.json()) as {
        user?: PublicUser;
        error?: string;
      };

      if (!res.ok || !data.user) {
        setMessage({
          type: "error",
          text: data.error ?? "Could not save changes.",
        });
        setSaving(false);
        return;
      }

      setUser(data.user);
      setMessage({
        type: "success",
        text: "Your profile and scent preferences have been updated.",
      });
    } catch {
      setMessage({
        type: "error",
        text: "Network error while saving your profile.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {message && (
        <div
          className={
            message.type === "success"
              ? styles.statusSuccess
              : styles.statusError
          }
        >
          {message.text}
        </div>
      )}

      <section className={styles.section} aria-labelledby="profile-details-heading">
        <div className={styles.sectionHeading}>
          <h2 id="profile-details-heading">Account Details</h2>
          <p>Keep your contact information up to date.</p>
        </div>
        <div className={styles.grid}>
          <div className={styles.field}>
            <label htmlFor="profile-name" className={styles.label}>
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              className={styles.input}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="profile-phone" className={styles.label}>
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              className={styles.input}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+92 300 0000000"
            />
          </div>

          <div className={styles.field}>
            <span className={styles.label}>Email Address</span>
            <div className={styles.readOnly}>{initialUser.email}</div>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="profile-preferences-heading">
        <div className={styles.sectionHeading}>
          <h2 id="profile-preferences-heading">Scent Preferences</h2>
          <p>Personalize recommendations from the Scent Sommelier.</p>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Preferred Olfactory Families</span>
          <div className={styles.chips}>
            {SCENT_FAMILIES.map((family) => {
              const active = preferredFamilies.includes(family);
              return (
                <button
                  key={family}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleFamily(family)}
                  className={`${styles.chip} ${
                    active ? styles.chipSelected : ""
                  }`}
                >
                  {family}
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="profile-conc" className={styles.label}>
            Preferred Concentration
          </label>
          <select
            id="profile-conc"
            className={styles.select}
            value={concentrationPreference}
            onChange={(e) =>
              setConcentrationPreference(e.target.value as Concentration | "")
            }
          >
            <option value="">No preference</option>
            {CONCENTRATIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <div className={styles.textareaHeader}>
            <label htmlFor="profile-notes" className={styles.label}>
              Scent Sommelier Notes
            </label>
            <span className={styles.characterCount}>{signatureNotes.length}/180</span>
          </div>
          <textarea
            id="profile-notes"
            className={styles.textarea}
            maxLength={180}
            value={signatureNotes}
            onChange={(e) => setSignatureNotes(e.target.value)}
            placeholder="Describe notes, occasions, or layering rituals you love..."
          />
        </div>
      </section>

      <div className={styles.actions}>
        <button type="submit" disabled={saving} className={styles.saveBtn}>
          {saving ? "Saving..." : "Save Scent Profile"}
        </button>
      </div>
    </form>
  );
}