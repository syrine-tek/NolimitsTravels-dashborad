import { useRef, useState } from "react";
import "../style/Settings.css";
import defaultLogo from "../assets/logo.png";

function Settings({
  translations,
  settings,
  defaultSettings,
  language,
  onLanguageChange,
  onSave,
  onReset,
}) {
  const [draft, setDraft] = useState(settings);
  const [saved, setSaved] = useState(false);
  const [logoError, setLogoError] = useState("");
  const [stampErrors, setStampErrors] = useState({});
  const logoInputRef = useRef(null);
  const stampInputRefs = useRef({});
  const t = translations;

  const updateField = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setSaved(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaved(await onSave(draft));
  };

  const handleReset = async () => {
    const reset = await onReset();
    if (reset) {
      setDraft(defaultSettings);
      setLogoError("");
      setStampErrors({});
      if (logoInputRef.current) logoInputRef.current.value = "";
      Object.values(stampInputRefs.current).forEach((input) => {
        if (input) input.value = "";
      });
    }
    setSaved(false);
  };

  const handleLogoChange = (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setLogoError(t.documentLogoTypeError);
      return;
    }
    if (file.size > 500 * 1024) {
      setLogoError(t.documentLogoSizeError);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setLogoError(t.documentLogoReadError);
        return;
      }
      updateField("documentLogo", reader.result);
      setLogoError("");
    };
    reader.onerror = () => setLogoError(t.documentLogoReadError);
    reader.readAsDataURL(file);
  };

  const removeLogo = () => {
    updateField("documentLogo", "");
    setLogoError("");
    if (logoInputRef.current) logoInputRef.current.value = "";
  };

  const handleStampChange = (field, event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setStampErrors((current) => ({ ...current, [field]: t.documentLogoTypeError }));
      return;
    }
    if (file.size > 500 * 1024) {
      setStampErrors((current) => ({ ...current, [field]: t.documentLogoSizeError }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setStampErrors((current) => ({ ...current, [field]: t.documentLogoReadError }));
        return;
      }
      updateField(field, reader.result);
      setStampErrors((current) => ({ ...current, [field]: "" }));
    };
    reader.onerror = () =>
      setStampErrors((current) => ({ ...current, [field]: t.documentLogoReadError }));
    reader.readAsDataURL(file);
  };

  const stampFields = [
    ["invoiceStamp", t.invoiceStamp],
    ["quoteStamp", t.quoteStamp],
    ["voucherStamp", t.voucherStamp],
    ["contractStamp", t.contractStamp],
  ];

  return (
    <section className="settings-page">
      <div className="settings-section">
        <h2>{t.agencyProfile}</h2>
        <p>{t.settingsSubtitle}</p>

        <form className="settings-form" onSubmit={handleSubmit}>
          <div className="settings-fields">
            <label className="settings-field full-width">
              <span>{t.companyName}</span>
              <input
                value={draft.companyName}
                onChange={(event) => updateField("companyName", event.target.value)}
                required
              />
            </label>
            <label className="settings-field full-width">
              <span>{t.address}</span>
              <input
                value={draft.address}
                onChange={(event) => updateField("address", event.target.value)}
                required
              />
            </label>
            <label className="settings-field">
              <span>{t.phone}</span>
              <input
                type="tel"
                value={draft.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                required
              />
            </label>
            <label className="settings-field">
              <span>{t.email}</span>
              <input
                type="email"
                value={draft.email}
                onChange={(event) => updateField("email", event.target.value)}
                required
              />
            </label>
            <label className="settings-field full-width">
              <span>{t.website}</span>
              <input
                type="text"
                value={draft.website}
                onChange={(event) => updateField("website", event.target.value)}
              />
            </label>
            <div className="settings-field full-width">
              <span>{t.documentLogo}</span>
              <div className="settings-logo-preview">
                <img
                  src={draft.documentLogo || defaultLogo}
                  alt={t.documentLogo}
                />
              </div>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogoChange}
                aria-label={t.documentLogo}
              />
              <small>{t.documentLogoHelp}</small>
              {draft.documentLogo && (
                <button
                  className="settings-reset settings-logo-remove"
                  type="button"
                  onClick={removeLogo}
                >
                  {t.removeDocumentLogo}
                </button>
              )}
              {logoError && <span className="settings-upload-error" role="alert">{logoError}</span>}
            </div>
            {stampFields.map(([field, label]) => (
              <div className="settings-field full-width" key={field}>
                <span>{label}</span>
                {draft[field] ? (
                  <div className="settings-logo-preview settings-stamp-preview">
                    <img src={draft[field]} alt={label} />
                  </div>
                ) : (
                  <p className="settings-stamp-empty">{t.noStampConfigured}</p>
                )}
                <input
                  ref={(input) => { stampInputRefs.current[field] = input; }}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(event) => handleStampChange(field, event)}
                  aria-label={label}
                />
                <small>{t.documentStampHelp}</small>
                {draft[field] && (
                  <button
                    className="settings-reset settings-logo-remove"
                    type="button"
                    onClick={() => {
                      updateField(field, "");
                      setStampErrors((current) => ({ ...current, [field]: "" }));
                    }}
                  >
                    {t.removeDocumentStamp}
                  </button>
                )}
                {stampErrors[field] && <span className="settings-upload-error" role="alert">{stampErrors[field]}</span>}
              </div>
            ))}
          </div>

          <div className="settings-language">
            <label className="settings-field" htmlFor="interface-language">
              <span>{t.interfaceLanguage}</span>
              <select
                id="interface-language"
                value={language}
                onChange={(event) => onLanguageChange(event.target.value)}
              >
                <option value="fr">Français</option>
                <option value="en">English</option>
                <option value="ar">العربية</option>
              </select>
            </label>
          </div>

          <div className="settings-actions">
            <button type="submit" className="settings-save">
              {t.saveSettings}
            </button>
            <button type="button" className="settings-reset" onClick={handleReset}>
              {t.resetSettings}
            </button>
            {saved && <span className="settings-saved" role="status">{t.settingsSaved}</span>}
          </div>
        </form>
      </div>
    </section>
  );
}

export default Settings;