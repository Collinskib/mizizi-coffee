'use client';

import { FormEvent, useId, useState } from 'react';

type EnquiryFormProps = {
  variant?: 'dark' | 'light';
  wholesale?: boolean;
};

type Errors = Record<string, string>;

export default function EnquiryForm({ wholesale = false }: EnquiryFormProps) {
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const id = useId();

  const fieldId = (name: string) => `${id}-${name}`;

  function validate(form: HTMLFormElement) {
    const data = new FormData(form);
    const next: Errors = {};
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();
    const company = String(data.get('company') || '').trim();

    if (name.length < 2) next.name = 'Please enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = 'Please enter a valid email address.';
    if (wholesale && company.length < 2) next.company = 'Please enter your business or organisation name.';
    if (message.length < 12) next.message = 'Please tell us a little more about your enquiry.';
    return next;
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const next = validate(form);
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setSending(true);
    window.setTimeout(() => {
      setSending(false);
      setSubmitted(true);
      form.reset();
    }, 650);
  }

  return (
    <form className="enquiry-form" noValidate onSubmit={onSubmit} aria-label={wholesale ? 'Wholesale enquiry form' : 'Contact enquiry form'}>
      <div className="form-row">
        <div className="field">
          <label htmlFor={fieldId('name')}>Name</label>
          <input id={fieldId('name')} name="name" type="text" autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? fieldId('name-error') : undefined} />
          <span className="field-error" id={fieldId('name-error')}>{errors.name}</span>
        </div>
        <div className="field">
          <label htmlFor={fieldId('email')}>Email</label>
          <input id={fieldId('email')} name="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? fieldId('email-error') : undefined} />
          <span className="field-error" id={fieldId('email-error')}>{errors.email}</span>
        </div>
      </div>
      {wholesale ? (
        <div className="form-row">
          <div className="field">
            <label htmlFor={fieldId('company')}>Business</label>
            <input id={fieldId('company')} name="company" type="text" autoComplete="organization" aria-invalid={Boolean(errors.company)} aria-describedby={errors.company ? fieldId('company-error') : undefined} />
            <span className="field-error" id={fieldId('company-error')}>{errors.company}</span>
          </div>
          <div className="field">
            <label htmlFor={fieldId('type')}>Enquiry type</label>
            <select id={fieldId('type')} name="type" defaultValue="Cafe or restaurant">
              <option>Cafe or restaurant</option>
              <option>Hotel or hospitality</option>
              <option>Retail partnership</option>
              <option>Office coffee</option>
              <option>Other wholesale enquiry</option>
            </select>
            <span className="field-error" />
          </div>
        </div>
      ) : null}
      <div className="field">
        <label htmlFor={fieldId('message')}>Message</label>
        <textarea id={fieldId('message')} name="message" aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? fieldId('message-error') : undefined} />
        <span className="field-error" id={fieldId('message-error')}>{errors.message}</span>
      </div>
      <button className="submit-button" type="submit" disabled={sending}>
        {sending ? 'Sending…' : wholesale ? 'Send wholesale enquiry' : 'Send enquiry'}
      </button>
      <p className="form-note">
        Concept demonstration form. Validation and feedback are functional; no message is transmitted to a real business.
      </p>
      {submitted ? (
        <div className="form-success" role="status">
          Thank you. Your enquiry has been validated and recorded for this concept demonstration.
        </div>
      ) : null}
    </form>
  );
}
