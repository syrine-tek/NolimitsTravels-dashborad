import { getClientFullName } from "./clientUtils";

const labels = {
  fr: { select: "Sélectionner un client enregistré", placeholder: "Saisie manuelle / aucun client" },
  en: { select: "Select a saved client", placeholder: "Manual entry / no client" },
  ar: { select: "اختيار حريف مسجل", placeholder: "إدخال يدوي / دون اختيار" },
};

function ClientSelector({ clients = [], language = "fr", value = "", onChange }) {
  const t = labels[language] || labels.fr;

  return (
    <label className="saved-client-selector">
      {t.select}
      <select value={value} onChange={onChange}>
        <option value="">{t.placeholder}</option>
        {clients.map((client) => (
          <option key={client.id} value={client.id}>
            {getClientFullName(client)}
          </option>
        ))}
      </select>
    </label>
  );
}

export default ClientSelector;
