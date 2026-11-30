"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, CalendarDays, Copy, X } from "lucide-react";
import { bookingLines, bookingMessage, todayWita, validateBooking, whatsappLink, type BookingFields } from "@/lib/booking";
import { studioPhone, type Locale } from "@/lib/catalogue";
import { content } from "@/lib/content";
import { useBooking } from "./booking-state";
import { Dialog } from "./dialog";

const initialFields: BookingFields = { name: "", date: "", time: "", notes: "" };

export function Booking({ locale }: { locale: Locale }) {
  const t = content[locale];
  const b = t.booking;
  const { selection, remove, changeQuantity } = useBooking();
  const lines = bookingLines(selection);
  const [fields, setFields] = useState(initialFields);
  const [errors, setErrors] = useState<string[]>([]);
  const [minDate, setMinDate] = useState("");
  const [message, setMessage] = useState("");
  const [copyStatus, setCopyStatus] = useState("");

  useEffect(() => {
    setMinDate(todayWita());
  }, []);

  function update(field: keyof BookingFields, value: string) {
    setFields(current => ({ ...current, [field]: value }));
    setErrors(current => current.filter(error => error !== field));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lines.length) return;
    const form = event.currentTarget;
    const validated = validateBooking(fields);
    if (!validated.success) {
      const invalid = validated.error.issues.map(issue => String(issue.path[0]));
      setErrors(invalid);
      const first = form.elements.namedItem(invalid[0]);
      if (first instanceof HTMLElement) first.focus();
      return;
    }
    setErrors([]);
    setCopyStatus("");
    setMessage(bookingMessage(locale, validated.data, lines));
  }

  function fieldProps(name: keyof BookingFields, hintId?: string) {
    const invalid = errors.includes(name);
    return {
      name,
      id: "booking-" + name,
      value: fields[name],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => update(name, event.target.value),
      "aria-invalid": invalid || undefined,
      "aria-describedby": [hintId, invalid ? "error-" + name : undefined].filter(Boolean).join(" ") || undefined,
    };
  }

  function errorText(name: keyof BookingFields) {
    return errors.includes(name) && <small className="field-error" id={"error-" + name}>{b.invalid[name]}</small>;
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopyStatus(b.copied);
    } catch {
      setCopyStatus(b.copyFailed);
    }
  }

  return <section id="booking" className="section-space booking-section">
    <div className="container">
      <div className="section-heading" data-reveal>
        <p className="eyebrow"><CalendarDays size={16} />{b.kicker}</p>
        <h2>{b.title}</h2>
        <p>{b.intro}</p>
      </div>
      <div className="booking-grid">
        <div className="selection-panel">
          <h3>{b.selection}<span className="selection-count" aria-live="polite">{lines.length}</span></h3>
          {lines.length === 0 ? <div className="selection-empty">
            <p>{b.empty}</p>
            <a className="text-link" href="#prices">{b.browse}<ArrowUpRight size={15} /></a>
          </div> : <>
            <ul className="booking-lines">
              {lines.map(({ service, quantity }) => <li key={service.id}>
                <div className="selection-line-text">
                  <strong>{service.name}</strong>
                  {service.unit === "finger" && <label className="qty-field">
                    <span>{t.quantity}</span>
                    <select aria-label={`${t.quantity}: ${service.name}`} value={quantity}
                      onChange={event => changeQuantity(service.id, Number(event.target.value))}>
                      {Array.from({ length: 10 }, (_, index) => <option key={index + 1}>{index + 1}</option>)}
                    </select>
                  </label>}
                </div>
                <button type="button" className="icon-button" aria-label={`${b.remove}: ${service.name}`}
                  onClick={() => remove(service.id)}><X size={18} /></button>
              </li>)}
            </ul>
            <p className="subtle selection-note">{b.studioPrice}</p>
          </>}
        </div>
        <form className="booking-form" onSubmit={submit} noValidate autoComplete="off">
          <div className="form-fields">
            <label htmlFor="booking-name" className="name-field">{b.name}<input {...fieldProps("name")} type="text" placeholder={b.nameHint} maxLength={80} required />{errorText("name")}</label>
            <div className="form-field">
              <label htmlFor="booking-date">{b.date}</label>
              <input {...fieldProps("date", "booking-date-hint")} type="date" min={minDate || undefined}
                onFocus={() => setMinDate(todayWita())} required />
              <small className="field-hint" id="booking-date-hint">{b.dateHint}</small>
              {errorText("date")}
            </div>
            <div className="form-field">
              <label htmlFor="booking-time">{b.time}</label>
              <input {...fieldProps("time", "booking-time-hint")} type="time" required />
              <small className="field-hint" id="booking-time-hint">{b.timeHint}</small>
              {errorText("time")}
            </div>
            <label htmlFor="booking-notes" className="notes-field">{b.notes}<textarea {...fieldProps("notes")} placeholder={b.notesHint} maxLength={500} rows={3} />{errorText("notes")}</label>
          </div>
          <p className="subtle booking-disclaimer">{b.disclaimer}</p>
          <button type="submit" className="button button-dark" disabled={lines.length === 0}>{b.preview}<ArrowUpRight size={17} /></button>
        </form>
      </div>
    </div>
    {message && <Dialog label={b.preview} closeLabel={t.close} onClose={() => setMessage("")}>
      <p className="subtle">{b.disclaimer}</p>
      <pre className="message-preview">{message}</pre>
      <p className="subtle"><a className="studio-phone-link" href={`tel:+${studioPhone}`}>{t.phone} · +{studioPhone}</a></p>
      <div className="dialog-actions">
        <a className="button button-dark" href={whatsappLink(message)} target="_blank" rel="noopener noreferrer">{b.send}<ArrowUpRight size={17} /></a>
        <button type="button" className="button button-outline" onClick={copy}>{b.copy}<Copy size={16} /></button>
      </div>
      <span role="status" className="subtle">{copyStatus}</span>
    </Dialog>}
  </section>;
}
