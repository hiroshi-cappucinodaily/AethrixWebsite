"use client";

import { useActionState, type ComponentProps, type ReactNode } from "react";
import {
  changePhone,
  createRequest,
  resendCode,
  signIn,
  signUp,
  verifyCode,
  type FormState,
} from "@/app/actions";
import { services } from "@/data/site";
import type { Country } from "@/lib/contact-details";

const start: FormState = {};

function Field({ label, name, state, hint, ...input }: { label: string; name: string; state: FormState; hint?: string } & ComponentProps<"input">) {
  const error = state.fields?.[name];
  const note = error ?? hint;
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        defaultValue={state.values?.[name]}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${name}-note` : undefined}
        {...input}
      />
      {note && (
        <p id={`${name}-note`} className={error ? "error" : "hint"}>
          {note}
        </p>
      )}
    </div>
  );
}

function PhoneField({ state, countries }: { state: FormState; countries: Country[] }) {
  const country = state.values?.country ?? "US";
  return (
    <div className="phone-row">
      <div className="field">
        <label htmlFor="country">Country</label>
        {/* The key makes the choice survive the form reset that follows an action. */}
        <select id="country" name="country" key={country} defaultValue={country} autoComplete="country">
          {countries.map((c) => (
            <option key={c.code} value={c.code}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <Field label="Mobile number" name="phone" type="tel" autoComplete="tel-national" required maxLength={30} state={state} />
    </div>
  );
}

function Submit({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button type="submit" className="button" disabled={pending}>
      {pending ? "One moment…" : children}
    </button>
  );
}

const Problem = ({ state }: { state: FormState }) => (
  <div role="status">
    {state.error && <p className="error">{state.error}</p>}
    {state.done && <p className="hint">{state.done}</p>}
  </div>
);

export function SignUpForm({ countries }: { countries: Country[] }) {
  const [state, action, pending] = useActionState(signUp, start);
  return (
    <form action={action} className="account-form">
      <Field label="Your name" name="name" autoComplete="name" required maxLength={100} state={state} />
      <Field label="Company" name="company" autoComplete="organization" required maxLength={120} state={state} />
      <Field
        label="Work email"
        name="email"
        type="email"
        autoComplete="email"
        required
        maxLength={200}
        state={state}
        hint="Use your company address. Gmail, Yahoo and other personal addresses aren't accepted."
      />
      <PhoneField state={state} countries={countries} />
      <p className="hint">We&apos;ll text one code to confirm this number. Message and data rates may apply.</p>
      <Problem state={state} />
      <Submit pending={pending}>Continue</Submit>
    </form>
  );
}

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, start);
  return (
    <form action={action} className="account-form">
      <Field label="Work email" name="email" type="email" autoComplete="email" required maxLength={200} state={state} />
      <Problem state={state} />
      <Submit pending={pending}>Email me a code</Submit>
    </form>
  );
}

export function CodeForm() {
  const [state, action, pending] = useActionState(verifyCode, start);
  const [resent, resendAction, resending] = useActionState(resendCode, start);
  return (
    <>
      <form action={action} className="account-form">
        <Field
          label="6-digit code"
          name="code"
          className="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          maxLength={7}
          state={state}
        />
        <Submit pending={pending}>Confirm</Submit>
      </form>
      <form action={resendAction} className="resend">
        <button type="submit" className="plain" disabled={resending}>
          Send a new code
        </button>
        <Problem state={resent} />
      </form>
    </>
  );
}

export function OtherPhoneForm({ countries }: { countries: Country[] }) {
  const [state, action, pending] = useActionState(changePhone, start);
  return (
    <form action={action} className="account-form">
      <PhoneField state={state} countries={countries} />
      <Problem state={state} />
      <Submit pending={pending}>Text this number</Submit>
    </form>
  );
}

export function RequestForm() {
  const [state, action, pending] = useActionState(createRequest, start);
  const chosen = state.values?.service;
  return (
    <form action={action} className="account-form request-form">
      <fieldset key={chosen ?? "none"}>
        <legend>Which service do you need?</legend>
        <div className="choices">
          {services.map((s) => (
            <label key={s.title}>
              <input type="radio" name="service" value={s.title} required defaultChecked={chosen === s.title} />
              <span>
                <strong>{s.title}</strong>
                {s.items.slice(0, 3).join(", ")}
              </span>
            </label>
          ))}
        </div>
        {state.fields?.service && <p className="error">{state.fields.service}</p>}
      </fieldset>
      <Field label="Project name" name="title" required maxLength={120} state={state} />
      <div className="field">
        <label htmlFor="details">What should it do, and who will use it?</label>
        <textarea
          id="details"
          name="details"
          rows={6}
          required
          maxLength={3000}
          defaultValue={state.values?.details}
          aria-describedby={state.fields?.details ? "details-note" : undefined}
        />
        {state.fields?.details && (
          <p id="details-note" className="error">
            {state.fields.details}
          </p>
        )}
      </div>
      <Problem state={state} />
      <Submit pending={pending}>Send request</Submit>
    </form>
  );
}
