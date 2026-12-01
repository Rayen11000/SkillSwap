import { useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import Avatar from "../components/Avatar.jsx";
import ForgotPasswordForm from "../components/ForgotPasswordForm.jsx";
import PhotoField from "../components/PhotoField.jsx";
import { validateLogin, validateSignup } from "../utils/userUtils.js";

const EMPTY_FORM = { name: "", email: "", password: "" };

// Shown when nobody is logged in: log in, create an account, or (in development) quick access
// to the demo account and the demo admin. The handlers return promises; a rejected one shows its message on the form.
function AuthPage({ quickLogin, quickAdmin, onLogIn, onSignUp, onQuickLogIn, onForgot }) {
  const [mode, setMode] = useState("login"); // "login" | "signup" | "forgot"
  const [form, setForm] = useState(EMPTY_FORM);
  const [photoFile, setPhotoFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isSignup = mode === "signup";
  const isForgot = mode === "forgot";
  const quickAccounts = [];
  if (quickLogin) quickAccounts.push({ ...quickLogin, as: "user", label: "Quick access" });
  if (quickAdmin) quickAccounts.push({ ...quickAdmin, as: "admin", label: "Quick access, admin" });

  function switchMode(nextMode) {
    setMode(nextMode);
    setErrors({});
    setFormError("");
    setForm({ ...form, password: "" });
  }

  function update(field, value) {
    setForm({ ...form, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  }

  // Runs a server action; on failure shows the message and re-enables the form.
  // On success App swaps this page out, so there's nothing to reset.
  async function run(action) {
    setSubmitting(true);
    setFormError("");
    try {
      await action();
    } catch (error) {
      setFormError(error.message);
      setSubmitting(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const found = isSignup ? validateSignup(form) : validateLogin(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const email = form.email.trim();
    run(() =>
      isSignup
        ? onSignUp({ name: form.name.trim(), email, password: form.password, photoFile })
        : onLogIn({ email, password: form.password })
    );
  }

  return (
    <div className="auth">
      <header className="nav">
        <div className="wrap nav__inner">
          <span className="nav__brand">
            <img className="nav__mark" src="/favicon.svg" alt="" />
            <span className="nav__brand-name">SkillSwap</span>
          </span>
        </div>
      </header>

      <main className="wrap auth__main">
        <section className="auth__intro" aria-labelledby="auth-pitch">
          <h1 id="auth-pitch" className="auth__title">Trade skills, not money.</h1>
          <p className="auth__lead">
            List what you can teach and what you want to learn. We'll find people whose skills fit yours, so you both teach and
            you both learn.
          </p>
          <ol className="auth__steps">
            <li><strong>Add your skills.</strong> What you teach, what you want to learn.</li>
            <li><strong>Pick a match.</strong> Only people where the swap works both ways.</li>
            <li><strong>Meet and review.</strong> Schedule a session, then rate each other.</li>
          </ol>
        </section>

        <section className="card auth__card" aria-labelledby="auth-title">
          <div className="auth__head">
            <h2 id="auth-title" className="auth__card-title">{isForgot ? "Reset your password" : isSignup ? "Create your account" : "Log in"}</h2>
            <p className="field__hint">
              {isForgot ? "We'll send you a link." : isSignup ? "Free, and takes a minute." : "Welcome back. Pick up where you left off."}
            </p>
          </div>

          {isForgot && (
            <ForgotPasswordForm startEmail={form.email} onForgot={onForgot} onBack={() => switchMode("login")} />
          )}

          {quickAccounts.length > 0 && mode === "login" && (
            <>
              {quickAccounts.map((account) => (
                <button
                  key={account.as}
                  type="button"
                  className="auth__quick"
                  onClick={() => run(() => onQuickLogIn(account.as))}
                  disabled={submitting}
                >
                  <Avatar src={account.photo} name={account.name} size="md" />
                  <span className="auth__quick-text">
                    <span className="label">{account.label}</span>
                    <strong>Continue as {account.name}</strong>
                  </span>
                  <ArrowRight aria-hidden="true" />
                </button>
              ))}
              <p className="auth__divider"><span>or log in with email</span></p>
            </>
          )}

          {!isForgot && (
          <>
          <form className="auth__form" onSubmit={handleSubmit} noValidate>
            {isSignup && <PhotoField file={photoFile} name={form.name} onFileChange={setPhotoFile} />}

            {isSignup && (
              <div className="field">
                <label className="field__label" htmlFor="auth-name">Name</label>
                <input
                  id="auth-name"
                  className="input"
                  autoComplete="name"
                  value={form.name}
                  aria-invalid={errors.name ? "true" : undefined}
                  onChange={(e) => update("name", e.target.value)}
                />
                {errors.name && <p className="field__error">{errors.name}</p>}
              </div>
            )}

            <div className="field">
              <label className="field__label" htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                className="input"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={form.email}
                aria-invalid={errors.email ? "true" : undefined}
                onChange={(e) => update("email", e.target.value)}
              />
              {errors.email && <p className="field__error">{errors.email}</p>}
            </div>

            <div className="field">
              <label className="field__label" htmlFor="auth-password">Password</label>
              <div className="auth__password">
                <input
                  id="auth-password"
                  className="input"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  value={form.password}
                  aria-invalid={errors.password ? "true" : undefined}
                  onChange={(e) => update("password", e.target.value)}
                />
                <button
                  type="button"
                  className="auth__reveal"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </button>
              </div>
              {errors.password ? (
                <p className="field__error">{errors.password}</p>
              ) : (
                isSignup && <span className="field__hint">At least 8 characters.</span>
              )}
              {!isSignup && (
                <button type="button" className="auth__link auth__forgot" onClick={() => switchMode("forgot")}>
                  Forgot your password?
                </button>
              )}
            </div>

            {formError && <p className="auth__error" role="alert">{formError}</p>}

            <button type="submit" className="btn btn--primary btn--lg" disabled={submitting}>
              {submitting ? "Please wait…" : isSignup ? "Create account" : "Log in"}
            </button>
          </form>

          <p className="auth__switch">
            {isSignup ? "Already have an account?" : "New to SkillSwap?"}{" "}
            <button type="button" className="auth__link" onClick={() => switchMode(isSignup ? "login" : "signup")}>
              {isSignup ? "Log in" : "Create an account"}
            </button>
          </p>
          </>
          )}
        </section>
      </main>
    </div>
  );
}

export default AuthPage;
