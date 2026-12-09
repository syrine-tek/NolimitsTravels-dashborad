import { useState } from "react";
import "../style/Cashbook.css";

const today = () => {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};

const emptyEntry = () => ({
  date: today(),
  type: "income",
  category: "",
  description: "",
  person: "",
  paymentMethod: "",
  amount: "",
});

const translations = {
  fr: {
    title: "Caisse de l'agence",
    subtitle: "Suivez les recettes et les dépenses de l'agence, jour par jour.",
    date: "Date",
    add: "Ajouter une opération",
    edit: "Modifier l'opération",
    type: "Type d'opération",
    income: "Entrée / recette",
    expense: "Sortie / dépense",
    category: "Catégorie",
    categoryPlaceholder: "Ex. paiement client, hôtel, transport...",
    description: "Motif / description",
    descriptionPlaceholder: "Détail de l'opération",
    person: "Client / bénéficiaire",
    paymentMethod: "Mode de paiement",
    paymentPlaceholder: "Espèces, carte, virement...",
    amount: "Montant (DT)",
    save: "Enregistrer",
    cancel: "Annuler",
    incomeTotal: "Total des entrées",
    expenseTotal: "Total des sorties",
    balance: "Solde du jour",
    transactions: "Opérations du jour",
    noTransactions: "Aucune opération enregistrée pour cette date.",
    actions: "Actions",
    editAction: "Modifier",
    delete: "Supprimer",
    deleteConfirm: "Supprimer cette opération de caisse ?",
    storageError: "Impossible de sauvegarder les opérations de caisse dans le navigateur.",
  },
  en: {
    title: "Agency cashbook",
    subtitle: "Track agency income and expenses, one day at a time.",
    date: "Date",
    add: "Add transaction",
    edit: "Edit transaction",
    type: "Transaction type",
    income: "Income",
    expense: "Expense",
    category: "Category",
    categoryPlaceholder: "e.g. client payment, hotel, transport...",
    description: "Reason / description",
    descriptionPlaceholder: "Transaction details",
    person: "Client / recipient",
    paymentMethod: "Payment method",
    paymentPlaceholder: "Cash, card, bank transfer...",
    amount: "Amount (TND)",
    save: "Save",
    cancel: "Cancel",
    incomeTotal: "Total income",
    expenseTotal: "Total expenses",
    balance: "Daily balance",
    transactions: "Transactions for the day",
    noTransactions: "No transactions recorded for this date.",
    actions: "Actions",
    editAction: "Edit",
    delete: "Delete",
    deleteConfirm: "Delete this cash transaction?",
    storageError: "Unable to save cash transactions in the browser.",
  },
  ar: {
    title: "صندوق الوكالة",
    subtitle: "تابع مداخيل ومصاريف الوكالة يوماً بيوم.",
    date: "التاريخ",
    add: "إضافة عملية",
    edit: "تعديل العملية",
    type: "نوع العملية",
    income: "مداخيل",
    expense: "مصاريف",
    category: "الفئة",
    categoryPlaceholder: "مثال: دفع حريف، فندق، نقل...",
    description: "السبب / الوصف",
    descriptionPlaceholder: "تفاصيل العملية",
    person: "الحريف / المستفيد",
    paymentMethod: "طريقة الدفع",
    paymentPlaceholder: "نقداً، بطاقة، تحويل...",
    amount: "المبلغ (د.ت)",
    save: "حفظ",
    cancel: "إلغاء",
    incomeTotal: "إجمالي المداخيل",
    expenseTotal: "إجمالي المصاريف",
    balance: "رصيد اليوم",
    transactions: "عمليات اليوم",
    noTransactions: "لا توجد عمليات مسجلة لهذا التاريخ.",
    actions: "الإجراءات",
    editAction: "تعديل",
    delete: "حذف",
    deleteConfirm: "هل تريد حذف هذه العملية؟",
    storageError: "تعذر حفظ عمليات الصندوق في المتصفح.",
  },
};

const formatMoney = (value, language, locale) => {
  const currency = language === "en" ? "TND" : language === "ar" ? "د.ت" : "DT";
  return `${Number(value).toLocaleString(locale, {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  })} ${currency}`;
};

const formatDate = (value, locale) =>
  value ? new Date(`${value}T00:00:00`).toLocaleDateString(locale) : "—";

function Cashbook({
  language = "fr",
  entries = [],
  onSave,
  onDelete,
}) {
  const t = translations[language] || translations.fr;
  const locale =
    language === "ar" ? "ar-TN" : language === "en" ? "en-GB" : "fr-TN";
  const [selectedDate, setSelectedDate] = useState(today);
  const [form, setForm] = useState(emptyEntry);
  const [editingId, setEditingId] = useState("");

  const dailyEntries = entries
    .filter((entry) => entry.date === selectedDate)
    .sort((first, second) => (second.createdAt || "").localeCompare(first.createdAt || ""));
  const incomeTotal = dailyEntries
    .filter((entry) => entry.type === "income")
    .reduce((total, entry) => total + (Number(entry.amount) || 0), 0);
  const expenseTotal = dailyEntries
    .filter((entry) => entry.type === "expense")
    .reduce((total, entry) => total + (Number(entry.amount) || 0), 0);

  const update = (field, value) =>
    setForm((previous) => ({ ...previous, [field]: value }));

  const resetForm = () => {
    setForm(emptyEntry());
    setEditingId("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const entry = {
      ...form,
      amount: Number(form.amount),
    };
    if (await onSave(entry, editingId)) resetForm();
  };

  const editEntry = (entry) => {
    setForm({ ...emptyEntry(), ...entry, amount: String(entry.amount) });
    setEditingId(entry.id);
  };

  const deleteEntry = async (id) => {
    if (!window.confirm(t.deleteConfirm)) return;
    if (await onDelete(id) && editingId === id) resetForm();
  };

  return (
    <section className={`cashbook-module ${language === "ar" ? "cashbook-rtl" : ""}`}>
      <header className="cashbook-heading">
        <label className="cashbook-date">
          {t.date}
          <input
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
          />
        </label>
      </header>

      <section className="cashbook-totals" aria-label={t.transactions}>
        <article className="cashbook-total-card income-total">
          <span>{t.incomeTotal}</span>
          <strong>{formatMoney(incomeTotal, language, locale)}</strong>
        </article>
        <article className="cashbook-total-card expense-total">
          <span>{t.expenseTotal}</span>
          <strong>{formatMoney(expenseTotal, language, locale)}</strong>
        </article>
        <article className={`cashbook-total-card balance-total ${incomeTotal - expenseTotal < 0 ? "negative" : ""}`}>
          <span>{t.balance}</span>
          <strong>{formatMoney(incomeTotal - expenseTotal, language, locale)}</strong>
        </article>
      </section>

      <form className="cashbook-form" onSubmit={handleSubmit}>
        <h3>{editingId ? t.edit : t.add}</h3>
        <div className="cashbook-form-grid">
          <label>{t.date}
            <input required type="date" value={form.date} onChange={(event) => update("date", event.target.value)} />
          </label>
          <label>{t.type}
            <select value={form.type} onChange={(event) => update("type", event.target.value)}>
              <option value="income">{t.income}</option>
              <option value="expense">{t.expense}</option>
            </select>
          </label>
          <label>{t.category}
            <input required value={form.category} onChange={(event) => update("category", event.target.value)} placeholder={t.categoryPlaceholder} />
          </label>
          <label>{t.description}
            <input value={form.description} onChange={(event) => update("description", event.target.value)} placeholder={t.descriptionPlaceholder} />
          </label>
          <label>{t.person}
            <input value={form.person} onChange={(event) => update("person", event.target.value)} />
          </label>
          <label>{t.paymentMethod}
            <input value={form.paymentMethod} onChange={(event) => update("paymentMethod", event.target.value)} placeholder={t.paymentPlaceholder} />
          </label>
          <label>{t.amount}
            <input required type="number" min="0.001" step="0.001" value={form.amount} onChange={(event) => update("amount", event.target.value)} />
          </label>
        </div>
        <div className="cashbook-form-actions">
          <button type="submit" className="cashbook-primary-button">{t.save}</button>
          {editingId && <button type="button" className="cashbook-secondary-button" onClick={resetForm}>{t.cancel}</button>}
        </div>
      </form>

      <div className="cashbook-table-heading">
        <h3>{t.transactions} — {formatDate(selectedDate, locale)}</h3>
      </div>
      <div className="cashbook-table-wrapper">
        <table className="cashbook-table">
          <thead>
            <tr>
              <th>{t.type}</th>
              <th>{t.category}</th>
              <th>{t.description}</th>
              <th>{t.person}</th>
              <th>{t.paymentMethod}</th>
              <th>{t.amount}</th>
              <th>{t.actions}</th>
            </tr>
          </thead>
          <tbody>
            {dailyEntries.length ? dailyEntries.map((entry) => (
              <tr key={entry.id}>
                <td><span className={`cashbook-type ${entry.type}`}>{t[entry.type]}</span></td>
                <td>{entry.category}</td>
                <td>{entry.description || "—"}</td>
                <td>{entry.person || "—"}</td>
                <td>{entry.paymentMethod || "—"}</td>
                <td className={`cashbook-amount ${entry.type}`}>
                  {entry.type === "expense" ? "−" : "+"}{formatMoney(Number(entry.amount) || 0, language, locale)}
                </td>
                <td className="cashbook-actions">
                  <button type="button" onClick={() => editEntry(entry)}>{t.editAction}</button>
                  <button type="button" className="cashbook-delete-button" onClick={() => deleteEntry(entry.id)}>{t.delete}</button>
                </td>
              </tr>
            )) : (
              <tr><td className="cashbook-empty" colSpan="7">{t.noTransactions}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default Cashbook;
