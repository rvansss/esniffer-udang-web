"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { CSSProperties, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { EyeIcon, EyeOffIcon } from "../../../components/ui/icons";
import { useAuth } from "../client/AuthProvider";
import { loginErrorMessage, safeRedirectPath } from "../model/login";
import styles from "./login-motion.module.css";

const CARD_CLASS =
  "w-full max-w-[440px] rounded-2xl border border-slate-300 bg-slate-50 p-5 shadow-xl shadow-slate-900/10 sm:p-8";
const LABEL_CLASS = "block text-sm font-semibold text-slate-700";
// text-base (16px): di bawah itu Safari iOS memperbesar halaman saat fokus.
const INPUT_CLASS =
  "mt-2 h-11 w-full rounded-[10px] border border-slate-500 bg-white px-3.5 text-base text-slate-900 transition-colors motion-reduce:transition-none placeholder:text-slate-600 focus:border-teal-600 focus:outline-hidden focus:ring-2 focus:ring-teal-600/40 read-only:opacity-60 aria-[invalid=true]:border-rose-600";
const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";

/** Urutan masuk bertahap. */
const step = (n: number) => ({ "--step": n }) as CSSProperties;

/**
 * Dibaca dari window, bukan useSearchParams: hook itu membuat seluruh form
 * hanya dirender di browser sehingga kartu berkedip saat halaman dimuat.
 */
function redirectTarget(): string {
  return safeRedirectPath(
    new URLSearchParams(window.location.search).get("redirect"),
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className={`mt-1.5 text-sm text-rose-700 ${styles.reveal}`}>
      {message}
    </p>
  );
}

export function LoginForm() {
  const router = useRouter();
  const { user, login, isLoading: isAuthLoading } = useAuth();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showResetHelp, setShowResetHelp] = useState(false);
  const [missing, setMissing] = useState({ email: false, password: false });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthLoading && user) router.replace(redirectTarget());
  }, [user, isAuthLoading, router]);

  // Fokus otomatis hanya di desktop: di ponsel keyboard langsung menutupi form.
  useEffect(() => {
    if (window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches) {
      emailRef.current?.focus({ preventScroll: true });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);

    const nextMissing = { email: !email.trim(), password: !password };
    // Error harus sudah tertulis sebelum fokus pindah, agar pembaca layar
    // langsung membacakannya bersama nama field.
    flushSync(() => setMissing(nextMissing));
    if (nextMissing.email) return emailRef.current?.focus();
    if (nextMissing.password) return passwordRef.current?.focus();

    setIsSubmitting(true);
    try {
      await login(email, password, remember);
      // Tetap "Memverifikasi..." sampai dashboard terbuka: klik kedua tidak
      // membuat sesi baru.
      router.replace(redirectTarget());
    } catch (err: unknown) {
      setError(loginErrorMessage(err));
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`${CARD_CLASS} ${styles.enter}`}>
      <Image
        src="/logo-esniffer.png"
        alt="E-Sniffer"
        width={480}
        height={160}
        loading="eager"
        unoptimized
        style={step(1)}
        className={`mx-auto h-auto w-[137px] ${styles.enter}`}
      />
      <h1
        style={step(2)}
        className={`mt-4 text-center text-[28px] font-bold leading-9 ${styles.enter}`}
      >
        Masuk
      </h1>

      {error && (
        <div
          role="alert"
          className={`mt-5 rounded-[10px] border border-rose-300 bg-rose-50 p-3 text-sm text-rose-800 ${styles.reveal}`}
        >
          <p className="font-semibold">Autentikasi Gagal</p>
          <p className="mt-0.5">{error}</p>
        </div>
      )}

      {/* method="post": sandi tidak pernah masuk URL bila form terkirim
          sebelum JavaScript siap. */}
      <form className="mt-7" method="post" onSubmit={handleSubmit} noValidate>
        <div style={step(3)} className={styles.enter}>
          <label htmlFor="email" className={LABEL_CLASS}>
            Email
          </label>
          <input
            ref={emailRef}
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            readOnly={isSubmitting}
            placeholder="Masukkan email"
            aria-invalid={missing.email && !email.trim()}
            aria-describedby={
              missing.email && !email.trim() ? "email-error" : undefined
            }
            className={INPUT_CLASS}
          />
          <FieldError
            id="email-error"
            message={
              missing.email && !email.trim() ? "Email wajib diisi." : undefined
            }
          />
        </div>

        <div style={step(4)} className={`mt-4 ${styles.enter}`}>
          <label htmlFor="password" className={LABEL_CLASS}>
            Kata sandi
          </label>
          <div className="relative">
            <input
              ref={passwordRef}
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              readOnly={isSubmitting}
              placeholder="Masukkan kata sandi"
              aria-invalid={missing.password && !password}
              aria-describedby={
                missing.password && !password ? "password-error" : undefined
              }
              className={`${INPUT_CLASS} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((shown) => !shown)}
              aria-label={
                showPassword
                  ? "Sembunyikan kata sandi"
                  : "Tampilkan kata sandi"
              }
              aria-pressed={showPassword}
              className={`absolute bottom-0 right-0 flex size-11 items-center justify-center rounded-[10px] text-slate-600 transition-colors motion-reduce:transition-none hover:text-slate-900 ${FOCUS_RING}`}
            >
              {showPassword ? (
                <EyeOffIcon className="size-5" />
              ) : (
                <EyeIcon className="size-5" />
              )}
            </button>
          </div>
          <FieldError
            id="password-error"
            message={
              missing.password && !password
                ? "Kata sandi wajib diisi."
                : undefined
            }
          />
        </div>

        <div
          style={step(5)}
          className={`mt-4 flex flex-wrap items-center justify-between gap-x-4 ${styles.enter}`}
        >
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              name="remember"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              disabled={isSubmitting}
              className={`ui-checkbox ${FOCUS_RING}`}
            />
            Ingat saya
          </label>
          <button
            type="button"
            onClick={() => setShowResetHelp((shown) => !shown)}
            aria-expanded={showResetHelp}
            aria-controls="reset-help"
            className={`min-h-11 cursor-pointer rounded text-sm font-semibold text-teal-700 hover:underline ${FOCUS_RING}`}
          >
            Lupa kata sandi?
          </button>
        </div>
        <p
          id="reset-help"
          hidden={!showResetHelp}
          className={`mb-1 rounded-[10px] bg-teal-50 p-3 text-sm text-teal-900 ${styles.reveal}`}
        >
          Hubungi admin E-Sniffer untuk mengatur ulang kata sandi.
        </p>

        <div style={step(6)} className={`mt-4 ${styles.enter}`}>
          <button
            type="submit"
            aria-disabled={isSubmitting}
            className={`flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-teal-700 text-sm font-bold text-white shadow-lg shadow-teal-900/20 transition-[background-color,transform] duration-150 hover:bg-teal-800 aria-disabled:cursor-wait aria-disabled:opacity-70 motion-reduce:transition-none motion-safe:active:translate-y-px ${FOCUS_RING}`}
          >
            {isSubmitting && (
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none"
              />
            )}
            {isSubmitting ? "Memverifikasi..." : "Masuk"}
          </button>
        </div>
      </form>
    </div>
  );
}
