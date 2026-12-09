import { useState } from "react";
import logo from "../assets/logo.png";
import "../style/AdminLogin.css";

const DEFAULT_ADMIN_EMAIL = "nolimits.teboulba@gmail.com";

const copy = {
  fr: {
    title: "Connexion administrateur",
    subtitle: "Connectez-vous pour accéder au tableau de bord.",
    email: "Adresse e-mail",
    password: "Mot de passe",
    submit: "Se connecter",
    submitting: "Connexion…",
    language: "Langue",
  },
  en: {
    title: "Administrator sign in",
    subtitle: "Sign in to access the dashboard.",
    email: "Email address",
    password: "Password",
    submit: "Sign in",
    submitting: "Signing in…",
    language: "Language",
  },
  ar: {
    title: "دخول المسؤول",
    subtitle: "سجّل الدخول للوصول إلى لوحة التحكم.",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    submit: "تسجيل الدخول",
    submitting: "جارٍ تسجيل الدخول…",
    language: "اللغة",
  },
};

function AdminLogin({ language, onLanguageChange, onSubmit, error }) {
  const [email, setEmail] = useState(DEFAULT_ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const labels = copy[language] || copy.fr;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const succeeded = await onSubmit(email.trim(), password);
      if (succeeded) setPassword("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="admin-login-screen" dir={language === "ar" ? "rtl" : "ltr"}>
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <img className="admin-login-logo" src={logo} alt="NO LIMITS DOCS" />
        <h1>{labels.title}</h1>
        <p>{labels.subtitle}</p>

        <label>
          {labels.email}
          <input
            type="email"
            autoComplete="username"
            required
            maxLength="254"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        <label>
          {labels.password}
          <input
            type="password"
            autoComplete="current-password"
            required
            minLength="8"
            maxLength="1024"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>

        {error && <p className="admin-login-error" role="alert">{error}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? labels.submitting : labels.submit}
        </button>

        <label className="admin-login-language">
          {labels.language}
          <select
            value={language}
            onChange={(event) => onLanguageChange(event.target.value)}
          >
            <option value="fr">Français</option>
            <option value="en">English</option>
            <option value="ar">العربية</option>
          </select>
        </label>
      </form>
    </main>
  );
}

export default AdminLogin;
