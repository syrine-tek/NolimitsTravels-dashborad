import { useState } from "react";
import "../style/Clients.css";

const emptyClient = () => ({
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  amount: "",
  paymentStatus: "unpaid",
  serviceType: "thailand-visa",
  otherService: "",
  thailandStatus: "pending",
  thailandEntryType: "single",
  schengenStatus: "pending",
  schengenAppointmentDate: "",
  schengenCenter: "",
  schengenOldVisaNumber: "",
  schengenOldVisaDate: "",
  schengenPassword: "",
});

const serviceTypeOptions = [
  "thailand-visa",
  "schengen-visa",
  "hotel-reservation",
  "ticket-reservation",
  "other",
];

const serviceLabelKeys = {
  "thailand-visa": "thailand",
  "schengen-visa": "schengen",
  "hotel-reservation": "hotelReservation",
  "ticket-reservation": "ticketReservation",
};

const normalizeCenter = (center) => {
  const normalizedCenter = String(center || "").trim().toLocaleLowerCase();
  return ["sfax", "tunis"].includes(normalizedCenter) ? normalizedCenter : "";
};

const text = {
  fr: {
    title: "Gestion des clients",
    newClient: "Ajouter un client",
    editClient: "Modifier le client",
    search: "Rechercher par nom, e-mail, téléphone ou prestation...",
    firstName: "Prénom",
    lastName: "Nom",
    email: "E-mail",
    phone: "Téléphone",
    address: "Adresse",
    amount: "Montant (DT)",
    payment: "Frais",
    paid: "Payée",
    unpaid: "Non payée",
    service: "Type de prestation",
    thailand: "Visa Thaïlande",
    schengen: "Visa Schengen",
    hotelReservation: "Réservation d'hôtel",
    ticketReservation: "Réservation de billet",
    other: "Autre",
    otherPlaceholder: "Précisez la prestation",
    thailandStatus: "Statut du visa",
    schengenStatus: "Statut du visa Schengen",
    approved: "Approuvé",
    pending: "En attente",
    refused: "Refusé",
    entryType: "Type d'entrée",
    single: "Simple",
    multiple: "Multiple",
    appointmentDate: "Date de rendez-vous",
    center: "Centre",
    selectCenter: "Sélectionnez un centre",
    oldVisaNumber: "Numéro de l'ancien visa",
    oldVisaDate: "Date de l'ancien visa",
    password: "Mot de passe",
    passwordSaved: "Un mot de passe est déjà enregistré et chiffré. Il reste masqué. Laissez le champ vide pour le conserver.",
    optional: "facultatif",
    showPassword: "Afficher",
    hidePassword: "Masquer",
    passwordNotice: "Les nouvelles valeurs sont chiffrées avant stockage. Laissez vide pour conserver la valeur précédente.",
    save: "Enregistrer",
    cancel: "Annuler",
    edit: "Modifier",
    remove: "Supprimer",
    name: "Client",
    actions: "Actions",
    noResults: "Aucun client trouvé.",
    noClients: "Aucun client enregistré. Ajoutez votre premier client.",
    deleteConfirm: "Supprimer définitivement ce client ?",
    storageError: "Impossible de sauvegarder les clients dans le navigateur.",
  },
  en: {
    title: "Client management",
    newClient: "Add a client",
    editClient: "Edit client",
    search: "Search name, email, phone, or service...",
    firstName: "First name",
    lastName: "Last name",
    email: "Email",
    phone: "Phone",
    address: "Address",
    amount: "Amount (TND)",
    payment: "Fees",
    paid: "Paid",
    unpaid: "Unpaid",
    service: "Service type",
    thailand: "Thailand visa",
    schengen: "Schengen visa",
    hotelReservation: "Hotel reservation",
    ticketReservation: "Flight ticket reservation",
    other: "Other",
    otherPlaceholder: "Specify the service",
    thailandStatus: "Visa status",
    schengenStatus: "Schengen visa status",
    approved: "Approved",
    pending: "Pending",
    refused: "Refused",
    entryType: "Entry type",
    single: "Single",
    multiple: "Multiple",
    appointmentDate: "Appointment date",
    center: "Center",
    selectCenter: "Select a center",
    oldVisaNumber: "Previous visa number",
    oldVisaDate: "Previous visa date",
    password: "Password",
    passwordSaved: "A password is already saved and encrypted. It remains hidden. Leave the field blank to keep it.",
    optional: "optional",
    showPassword: "Show",
    hidePassword: "Hide",
    passwordNotice: "New values are encrypted before storage. Leave blank to keep the previous value.",
    save: "Save",
    cancel: "Cancel",
    edit: "Edit",
    remove: "Delete",
    name: "Client",
    actions: "Actions",
    noResults: "No clients found.",
    noClients: "No clients saved. Add your first client.",
    deleteConfirm: "Permanently delete this client?",
    storageError: "Unable to save clients in the browser.",
  },
  ar: {
    title: "إدارة الحرفاء",
    newClient: "إضافة حريف",
    editClient: "تعديل الحريف",
    search: "ابحث بالاسم أو البريد أو الهاتف أو الخدمة...",
    firstName: "الاسم",
    lastName: "اللقب",
    email: "البريد الإلكتروني",
    phone: "الهاتف",
    address: "العنوان",
    amount: "المبلغ (د.ت)",
    payment: "المصاريف",
    paid: "مدفوعة",
    unpaid: "غير مدفوعة",
    service: "نوع الخدمة",
    thailand: "تأشيرة تايلاند",
    schengen: "تأشيرة شنغن",
    hotelReservation: "حجز فندق",
    ticketReservation: "حجز تذكرة طيران",
    other: "أخرى",
    otherPlaceholder: "حدد الخدمة",
    thailandStatus: "حالة التأشيرة",
    schengenStatus: "حالة تأشيرة شنغن",
    approved: "مقبولة",
    pending: "قيد الانتظار",
    refused: "مرفوضة",
    entryType: "نوع الدخول",
    single: "مرة واحدة",
    multiple: "متعدد",
    appointmentDate: "تاريخ الموعد",
    center: "المركز",
    selectCenter: "اختر مركزاً",
    oldVisaNumber: "رقم التأشيرة السابقة",
    oldVisaDate: "تاريخ التأشيرة السابقة",
    password: "كلمة المرور",
    passwordSaved: "كلمة المرور محفوظة ومشفرة وتبقى مخفية. اترك الحقل فارغاً للاحتفاظ بها.",
    optional: "اختياري",
    showPassword: "إظهار",
    hidePassword: "إخفاء",
    passwordNotice: "يتم تشفير القيم الجديدة قبل تخزينها. اترك الحقل فارغاً للاحتفاظ بالقيمة السابقة.",
    save: "حفظ",
    cancel: "إلغاء",
    edit: "تعديل",
    remove: "حذف",
    name: "الحريف",
    actions: "الإجراءات",
    noResults: "لم يتم العثور على حرفاء.",
    noClients: "لا يوجد حرفاء مسجلون. أضف أول حريف.",
    deleteConfirm: "هل تريد حذف هذا الحريف نهائياً؟",
    storageError: "تعذر حفظ الحرفاء في المتصفح.",
  },
};

const clientName = (client) =>
  [client.firstName, client.lastName].filter(Boolean).join(" ");

const serviceLabel = (client, translations) => {
  if (client.serviceType === "other") return client.otherService || translations.other;
  const labelKey = serviceLabelKeys[client.serviceType];
  return labelKey ? translations[labelKey] : client.serviceType;
};

const formatAmount = (amount, language) => {
  if (
    amount === "" ||
    amount === null ||
    amount === undefined ||
    !Number.isFinite(Number(amount))
  ) return "—";
  const locale = language === "ar" ? "ar-TN" : language === "en" ? "en-GB" : "fr-TN";
  const currency = language === "en" ? "TND" : language === "ar" ? "د.ت" : "DT";
  return `${Number(amount).toLocaleString(locale, {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  })} ${currency}`;
};

function Clients({ language = "fr", clients = [], onSave, onDelete }) {
  const t = text[language] || text.fr;
  const [form, setForm] = useState(emptyClient);
  const [editingId, setEditingId] = useState("");
  const [search, setSearch] = useState("");
  const [showSchengenPassword, setShowSchengenPassword] = useState(false);

  const filteredClients = clients.filter((client) =>
    [
      client.firstName,
      client.lastName,
      client.email,
      client.phone,
      serviceLabel(client, t),
    ]
      .join(" ")
      .toLocaleLowerCase()
      .includes(search.trim().toLocaleLowerCase())
  );

  const update = (field, value) =>
    setForm((previous) => ({ ...previous, [field]: value }));

  const resetForm = () => {
    setForm(emptyClient());
    setEditingId("");
    setShowSchengenPassword(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (await onSave(form, editingId)) resetForm();
  };

  const editClient = (client) => {
    const knownServiceType = serviceTypeOptions.includes(client.serviceType);
    setShowSchengenPassword(false);
    setForm({
      ...emptyClient(),
      ...client,
      serviceType: knownServiceType ? client.serviceType : "other",
      otherService: knownServiceType
        ? client.otherService
        : client.otherService || client.serviceType,
      schengenCenter: normalizeCenter(client.schengenCenter),
    });
    setEditingId(client.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteClient = async (id) => {
    if (!window.confirm(t.deleteConfirm)) return;
    if (await onDelete(id) && editingId === id) resetForm();
  };

  return (
    <section className={`clients-module ${language === "ar" ? "clients-rtl" : ""}`}>
      <form className="client-form" onSubmit={handleSubmit}>
        <h3>{editingId ? t.editClient : t.newClient}</h3>
        <div className="client-form-grid">
          <label>{t.firstName}<input required value={form.firstName} onChange={(event) => update("firstName", event.target.value)} /></label>
          <label>{t.lastName}<input required value={form.lastName} onChange={(event) => update("lastName", event.target.value)} /></label>
          <label>{t.email}<input type="email" value={form.email} onChange={(event) => update("email", event.target.value)} /></label>
          <label>{t.phone}<input type="tel" value={form.phone} onChange={(event) => update("phone", event.target.value)} /></label>
          <label className="client-wide-field">{t.address}<input value={form.address} onChange={(event) => update("address", event.target.value)} /></label>
          <label>{t.amount}<input type="number" min="0" step="0.001" value={form.amount} onChange={(event) => update("amount", event.target.value)} /></label>
          <label>{t.payment}
            <select value={form.paymentStatus} onChange={(event) => update("paymentStatus", event.target.value)}>
              <option value="paid">{t.paid}</option>
              <option value="unpaid">{t.unpaid}</option>
            </select>
          </label>
          <label>{t.service}
            <select value={form.serviceType} onChange={(event) => {
              setShowSchengenPassword(false);
              update("serviceType", event.target.value);
            }}>
              <option value="thailand-visa">{t.thailand}</option>
              <option value="schengen-visa">{t.schengen}</option>
              <option value="hotel-reservation">{t.hotelReservation}</option>
              <option value="ticket-reservation">{t.ticketReservation}</option>
              <option value="other">{t.other}</option>
            </select>
          </label>

          {form.serviceType === "other" && (
            <label className="client-wide-field">{t.other}<input value={form.otherService} onChange={(event) => update("otherService", event.target.value)} placeholder={t.otherPlaceholder} /></label>
          )}

          {form.serviceType === "thailand-visa" && (
            <>
              <label>{t.thailandStatus}
                <select value={form.thailandStatus} onChange={(event) => update("thailandStatus", event.target.value)}>
                  <option value="approved">{t.approved}</option>
                  <option value="pending">{t.pending}</option>
                  <option value="refused">{t.refused}</option>
                </select>
              </label>
              <label>{t.entryType}
                <select value={form.thailandEntryType} onChange={(event) => update("thailandEntryType", event.target.value)}>
                  <option value="single">{t.single}</option>
                  <option value="multiple">{t.multiple}</option>
                </select>
              </label>
            </>
          )}

          {form.serviceType === "schengen-visa" && (
            <>
              <label>{t.schengenStatus}
                <select value={form.schengenStatus} onChange={(event) => update("schengenStatus", event.target.value)}>
                  <option value="approved">{t.approved}</option>
                  <option value="pending">{t.pending}</option>
                  <option value="refused">{t.refused}</option>
                </select>
              </label>
              <label>{t.appointmentDate} ({t.optional})<input type="date" value={form.schengenAppointmentDate} onChange={(event) => update("schengenAppointmentDate", event.target.value)} /></label>
              <label>{t.center} ({t.optional})
                <select value={form.schengenCenter} onChange={(event) => update("schengenCenter", event.target.value)}>
                  <option value="">{t.selectCenter}</option>
                  <option value="sfax">Sfax</option>
                  <option value="tunis">Tunis</option>
                </select>
              </label>
              <label>{t.oldVisaNumber} ({t.optional})<input value={form.schengenOldVisaNumber} onChange={(event) => update("schengenOldVisaNumber", event.target.value)} /></label>
              <label>{t.oldVisaDate} ({t.optional})<input type="date" value={form.schengenOldVisaDate} onChange={(event) => update("schengenOldVisaDate", event.target.value)} /></label>
              <label className="client-wide-field">{t.password} ({t.optional})
                <span className="client-password-input">
                  <input type={showSchengenPassword ? "text" : "password"} autoComplete="new-password" maxLength="1024" value={form.schengenPassword} onChange={(event) => update("schengenPassword", event.target.value)} />
                  <button type="button" onClick={() => setShowSchengenPassword((visible) => !visible)} aria-pressed={showSchengenPassword}>
                    {showSchengenPassword ? t.hidePassword : t.showPassword}
                  </button>
                </span>
              </label>
              {editingId && form.hasSchengenPassword && (
                <p className="client-password-saved-note client-wide-field">{t.passwordSaved}</p>
              )}
              <p className="client-password-note client-wide-field">{t.passwordNotice}</p>
            </>
          )}
        </div>
        <div className="client-form-actions">
          <button type="submit" className="client-primary-button">{t.save}</button>
          {editingId && <button type="button" className="client-secondary-button" onClick={resetForm}>{t.cancel}</button>}
        </div>
      </form>

      <div className="clients-list-header">
        <h3>{t.title} <span>({clients.length})</span></h3>
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.search} aria-label={t.search} />
      </div>

      {filteredClients.length ? (
        <div className="clients-table-wrapper">
          <table className="clients-table">
            <thead>
              <tr><th>{t.name}</th><th>{t.email}</th><th>{t.phone}</th><th>{t.service}</th><th>{t.amount}</th><th>{t.payment}</th><th>{t.actions}</th></tr>
            </thead>
            <tbody>
              {filteredClients.map((client) => (
                <tr key={client.id}>
                  <td>{clientName(client)}</td>
                  <td>{client.email || "—"}</td>
                  <td>{client.phone || "—"}</td>
                  <td>{serviceLabel(client, t)}</td>
                  <td>{formatAmount(client.amount, language)}</td>
                  <td><span className={`client-payment-status ${client.paymentStatus}`}>{t[client.paymentStatus] || t.unpaid}</span></td>
                  <td className="client-actions">
                    <button type="button" onClick={() => editClient(client)}>{t.edit}</button>
                    <button type="button" className="client-delete-button" onClick={() => deleteClient(client.id)}>{t.remove}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="clients-empty">{clients.length ? t.noResults : t.noClients}</p>
      )}
    </section>
  );
}

export default Clients;