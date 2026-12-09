import { useState } from "react";
import "../style/Settings.css";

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
    if (reset) setDraft(defaultSettings);
    setSaved(false);
  };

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