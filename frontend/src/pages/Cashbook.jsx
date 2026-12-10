import { useState } from "react";
import "../style/Cashbook.css";
import { getClientFullName } from "../components/clientUtils";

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
  agent: "",
  description: "",
  person: "",
  paymentMethod: "",
  amount: "",
});

const agentOptions = ["Syrine", "Eya", "Yassine"];

const translations = {
  fr: {
    title: "Caisse de l'agence",
    subtitle: "Suivez les opérations par jour ou par mois et contrôlez les totaux de chaque agent.",
    date: "Date",
    period: "Afficher par",
    day: "Jour",
    month: "Mois",
    monthLabel: "Mois",
    add: "Ajouter une opération",
    edit: "Modifier l'opération",
    type: "Type d'opération",
    income: "Entrée / recette",
    expense: "Sortie / dépense",
    category: "Catégorie",
    categoryPlaceholder: "Choisir une catégorie",
    categories: {
      "visa-thailand": "Paiement visa Thaïlande",
      "visa-vietnam": "Paiement visa Vietnam",
      "visa-spain": "Paiement visa Espagne",
      "visa-france": "Paiement visa France",
      "visa-italy": "Paiement visa Italie",
      hotel: "Paiement hôtel",
      ticket: "Paiement billet",
    },
    agent: "Agent responsable",
    agentPlaceholder: "Choisir un agent",
    description: "Motif / description",
    descriptionPlaceholder: "Détail de l'opération",
    person: "Client / bénéficiaire",
    clientPlaceholder: "Sélectionner un client enregistré",
    paymentMethod: "Mode de paiement",
    paymentPlaceholder: "Choisir un mode de paiement",
    paymentMethods: {
      cash: "Paiement en espèces (Cash)",
      "bank-transfer": "Virement bancaire",
      "bank-deposit": "Versement bancaire",
      "bank-check": "Chèque bancaire",
      "bank-card": "Carte bancaire (Visa / Mastercard)",
      tpe: "Paiement par TPE",
      d17: "Paiement par D17",
      flouci: "Paiement par Flouci",
      wallet: "Paiement par portefeuille électronique (Wallet)",
      online: "Paiement en ligne",
      "postal-order": "Paiement par mandat postal",
      installment: "Paiement par facilité",
      deposit: "Paiement par acompte",
      "multiple-installments": "Paiement en plusieurs tranches",
      credit: "Paiement à crédit",
    },
    amount: "Montant (DT)",
    save: "Enregistrer",
    cancel: "Annuler",
    incomeTotal: "Total des entrées",
    expenseTotal: "Total des sorties",
    balance: "Solde de la période",
    transactions: "Opérations",
    monthlyAgentSummary: "Récapitulatif mensuel par agent",
    operations: "Opérations",
    unassignedAgent: "Non attribué",
    noTransactions: "Aucune opération enregistrée pour cette période.",
    actions: "Actions",
    editAction: "Modifier",
    delete: "Supprimer",
    deleteConfirm: "Supprimer cette opération de caisse ?",
    storageError: "Impossible de sauvegarder les opérations de caisse dans le navigateur.",
  },
  en: {
    title: "Agency cashbook",
    subtitle: "Review transactions by day or month and track totals for each agent.",
    date: "Date",
    period: "View by",
    day: "Day",
    month: "Month",
    monthLabel: "Month",
    add: "Add transaction",
    edit: "Edit transaction",
    type: "Transaction type",
    income: "Income",
    expense: "Expense",
    category: "Category",
    categoryPlaceholder: "Choose a category",
    categories: {
      "visa-thailand": "Thailand visa payment",
      "visa-vietnam": "Vietnam visa payment",
      "visa-spain": "Spain visa payment",
      "visa-france": "France visa payment",
      "visa-italy": "Italy visa payment",
      hotel: "Hotel payment",
      ticket: "Flight ticket payment",
    },
    agent: "Responsible agent",
    agentPlaceholder: "Choose an agent",
    description: "Reason / description",
    descriptionPlaceholder: "Transaction details",
    person: "Client / recipient",
    clientPlaceholder: "Select a saved client",
    paymentMethod: "Payment method",
    paymentPlaceholder: "Choose a payment method",
    paymentMethods: {
      cash: "Cash payment",
      "bank-transfer": "Bank transfer",
      "bank-deposit": "Bank deposit",
      "bank-check": "Bank cheque",
      "bank-card": "Bank card (Visa / Mastercard)",
      tpe: "Card terminal payment",
      d17: "D17 payment",
      flouci: "Flouci payment",
      wallet: "Electronic wallet payment",
      online: "Online payment",
      "postal-order": "Postal money order",
      installment: "Payment plan",
      deposit: "Deposit payment",
      "multiple-installments": "Payment in multiple installments",
      credit: "Credit payment",
    },
    amount: "Amount (TND)",
    save: "Save",
    cancel: "Cancel",
    incomeTotal: "Total income",
    expenseTotal: "Total expenses",
    balance: "Period balance",
    transactions: "Transactions",
    monthlyAgentSummary: "Monthly summary by agent",
    operations: "Transactions",
    unassignedAgent: "Unassigned",
    noTransactions: "No transactions recorded for this period.",
    actions: "Actions",
    editAction: "Edit",
    delete: "Delete",
    deleteConfirm: "Delete this cash transaction?",
    storageError: "Unable to save cash transactions in the browser.",
  },
  ar: {
    title: "صندوق الوكالة",
    subtitle: "تابع العمليات حسب اليوم أو الشهر وراقب إجمالي كل وكيل.",
    date: "التاريخ",
    period: "عرض حسب",
    day: "اليوم",
    month: "الشهر",
    monthLabel: "الشهر",
    add: "إضافة عملية",
    edit: "تعديل العملية",
    type: "نوع العملية",
    income: "مداخيل",
    expense: "مصاريف",
    category: "الفئة",
    categoryPlaceholder: "اختر فئة",
    categories: {
      "visa-thailand": "دفع تأشيرة تايلاند",
      "visa-vietnam": "دفع تأشيرة فيتنام",
      "visa-spain": "دفع تأشيرة إسبانيا",
      "visa-france": "دفع تأشيرة فرنسا",
      "visa-italy": "دفع تأشيرة إيطاليا",
      hotel: "دفع الفندق",
      ticket: "دفع تذكرة الطيران",
    },
    agent: "الوكيل المسؤول",
    agentPlaceholder: "اختر وكيلاً",
    description: "السبب / الوصف",
    descriptionPlaceholder: "تفاصيل العملية",
    person: "الحريف / المستفيد",
    clientPlaceholder: "اختر حريفاً مسجلاً",
    paymentMethod: "طريقة الدفع",
    paymentPlaceholder: "اختر طريقة الدفع",
    paymentMethods: {
      cash: "الدفع نقداً",
      "bank-transfer": "تحويل بنكي",
      "bank-deposit": "إيداع بنكي",
      "bank-check": "شيك بنكي",
      "bank-card": "بطاقة بنكية (Visa / Mastercard)",
      tpe: "الدفع عبر جهاز نقاط البيع",
      d17: "الدفع عبر D17",
      flouci: "الدفع عبر Flouci",
      wallet: "الدفع عبر محفظة إلكترونية",
      online: "الدفع عبر الإنترنت",
      "postal-order": "حوالة بريدية",
      installment: "الدفع بالتسهيلات",
      deposit: "الدفع بتسبقة",
      "multiple-installments": "الدفع على أقساط متعددة",
      credit: "الدفع بالآجل",
    },
    amount: "المبلغ (د.ت)",
    save: "حفظ",
    cancel: "إلغاء",
    incomeTotal: "إجمالي المداخيل",
    expenseTotal: "إجمالي المصاريف",
    balance: "رصيد الفترة",
    transactions: "العمليات",
    monthlyAgentSummary: "ملخص شهري حسب الوكيل",
    operations: "العمليات",
    unassignedAgent: "غير محدد",
    noTransactions: "لا توجد عمليات مسجلة لهذه الفترة.",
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
  clients = [],
  onSave,
  onDelete,
}) {
  const t = translations[language] || translations.fr;
  const categoryOptions = Object.entries(t.categories);
  const locale =
    language === "ar" ? "ar-TN" : language === "en" ? "en-GB" : "fr-TN";
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedMonth, setSelectedMonth] = useState(() => today().slice(0, 7));
  const [periodMode, setPeriodMode] = useState("day");
  const [form, setForm] = useState(emptyEntry);
  const [editingId, setEditingId] = useState("");
  const [selectedClientId, setSelectedClientId] = useState("");

  const periodEntries = entries
    .filter((entry) =>
      periodMode === "day"
        ? entry.date === selectedDate
        : Boolean(selectedMonth) && entry.date?.startsWith(selectedMonth)
    )
    .sort((first, second) =>
      periodMode === "day"
        ? (second.createdAt || "").localeCompare(first.createdAt || "")
        : (first.date || "").localeCompare(second.date || "") ||
          (first.createdAt || "").localeCompare(second.createdAt || "")
    );
  const incomeTotal = periodEntries
    .filter((entry) => entry.type === "income")
    .reduce((total, entry) => total + (Number(entry.amount) || 0), 0);
  const expenseTotal = periodEntries
    .filter((entry) => entry.type === "expense")
    .reduce((total, entry) => total + (Number(entry.amount) || 0), 0);
  const agentTotals = periodEntries.reduce((totals, entry) => {
    const agentName = entry.agent?.trim() || "";
    const agentKey = agentName.toLocaleLowerCase();
    const current = totals.get(agentKey) || {
      agent: agentName || t.unassignedAgent,
      count: 0,
      income: 0,
      expense: 0,
    };
    current.count += 1;
    if (entry.type === "income") current.income += Number(entry.amount) || 0;
    else current.expense += Number(entry.amount) || 0;
    totals.set(agentKey, current);
    return totals;
  }, new Map());
  const sortedAgentTotals = [...agentTotals.values()].sort((first, second) =>
    first.agent.localeCompare(second.agent, locale)
  );
  const periodLabel = periodMode === "day"
    ? formatDate(selectedDate, locale)
    : selectedMonth
      ? new Date(`${selectedMonth}-01T00:00:00`).toLocaleDateString(locale, {
        month: "long",
        year: "numeric",
      })
      : "—";

  const update = (field, value) =>
    setForm((previous) => ({ ...previous, [field]: value }));

  const resetForm = () => {
    setForm(emptyEntry());
    setEditingId("");
    setSelectedClientId("");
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
    const personName = (entry.person || "").trim().toLocaleLowerCase();
    const matchingClient = clients.find(
      (client) => getClientFullName(client).trim().toLocaleLowerCase() === personName
    );
    setSelectedClientId(
      matchingClient?.id || (entry.person ? `legacy:${entry.person}` : "")
    );
  };

  const selectClient = (event) => {
    const selectedId = event.target.value;
    if (selectedId.startsWith("legacy:")) {
      setSelectedClientId(selectedId);
      update("person", selectedId.slice("legacy:".length));
      return;
    }

    const selectedClient = clients.find((client) => client.id === selectedId);
    setSelectedClientId(selectedClient?.id || "");
    update("person", selectedClient ? getClientFullName(selectedClient) : "");
  };

  const deleteEntry = async (id) => {
    if (!window.confirm(t.deleteConfirm)) return;
    if (await onDelete(id) && editingId === id) resetForm();
  };

  return (
    <section className={`cashbook-module ${language === "ar" ? "cashbook-rtl" : ""}`}>
      <header className="cashbook-heading">
        <label className="cashbook-period">
          {t.period}
          <select value={periodMode} onChange={(event) => setPeriodMode(event.target.value)}>
            <option value="day">{t.day}</option>
            <option value="month">{t.month}</option>
          </select>
        </label>
        <label className="cashbook-date">
          {periodMode === "day" ? t.date : t.monthLabel}
          <input
            type={periodMode === "day" ? "date" : "month"}
            value={periodMode === "day" ? selectedDate : selectedMonth}
            onChange={(event) =>
              periodMode === "day"
                ? setSelectedDate(event.target.value)
                : setSelectedMonth(event.target.value)
            }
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
            <select required value={form.category} onChange={(event) => update("category", event.target.value)}>
              <option value="" disabled>{t.categoryPlaceholder}</option>
              {form.category && !Object.hasOwn(t.categories, form.category) && (
                <option value={form.category}>{form.category}</option>
              )}
              {categoryOptions.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <label>{t.agent}
            <select required value={form.agent} onChange={(event) => update("agent", event.target.value)}>
              <option value="" disabled>{t.agentPlaceholder}</option>
              {form.agent && !agentOptions.includes(form.agent) && (
                <option value={form.agent}>{form.agent}</option>
              )}
              {agentOptions.map((agent) => (
                <option key={agent} value={agent}>{agent}</option>
              ))}
            </select>
          </label>
          <label>{t.description}
            <input value={form.description} onChange={(event) => update("description", event.target.value)} placeholder={t.descriptionPlaceholder} />
          </label>
          <label>{t.person}
            <select required value={selectedClientId} onChange={selectClient}>
              <option value="" disabled>{t.clientPlaceholder}</option>
              {selectedClientId.startsWith("legacy:") && (
                <option value={selectedClientId}>{form.person}</option>
              )}
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {getClientFullName(client)}
                </option>
              ))}
            </select>
          </label>
          <label>{t.paymentMethod}
            <select value={form.paymentMethod} onChange={(event) => update("paymentMethod", event.target.value)}>
              <option value="">{t.paymentPlaceholder}</option>
              {form.paymentMethod && !Object.hasOwn(t.paymentMethods, form.paymentMethod) && (
                <option value={form.paymentMethod}>{form.paymentMethod}</option>
              )}
              {Object.entries(t.paymentMethods).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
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
        <h3>{t.transactions} — {periodLabel}</h3>
      </div>
      <div className="cashbook-table-wrapper">
        <table className="cashbook-table">
          <thead>
            <tr>
              <th>{t.type}</th>
              <th>{t.category}</th>
              <th>{t.agent}</th>
              <th>{t.description}</th>
              <th>{t.person}</th>
              <th>{t.paymentMethod}</th>
              <th>{t.amount}</th>
              <th>{t.actions}</th>
            </tr>
          </thead>
          <tbody>
            {periodEntries.length ? periodEntries.map((entry) => (
              <tr key={entry.id}>
                <td><span className={`cashbook-type ${entry.type}`}>{t[entry.type]}</span></td>
                <td>{t.categories[entry.category] || entry.category}</td>
                <td>{entry.agent || t.unassignedAgent}</td>
                <td>{entry.description || "—"}</td>
                <td>{entry.person || "—"}</td>
                <td>{t.paymentMethods[entry.paymentMethod] || entry.paymentMethod || "—"}</td>
                <td className={`cashbook-amount ${entry.type}`}>
                  {entry.type === "expense" ? "−" : "+"}{formatMoney(Number(entry.amount) || 0, language, locale)}
                </td>
                <td className="cashbook-actions">
                  <button type="button" onClick={() => editEntry(entry)}>{t.editAction}</button>
                  <button type="button" className="cashbook-delete-button" onClick={() => deleteEntry(entry.id)}>{t.delete}</button>
                </td>
              </tr>
            )) : (
              <tr><td className="cashbook-empty" colSpan="8">{t.noTransactions}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {periodMode === "month" && (
        <section className="cashbook-agent-summary">
          <h3>{t.monthlyAgentSummary}</h3>
          <div className="cashbook-table-wrapper">
            <table className="cashbook-table cashbook-agent-table">
              <thead>
                <tr>
                  <th>{t.agent}</th>
                  <th>{t.operations}</th>
                  <th>{t.incomeTotal}</th>
                  <th>{t.expenseTotal}</th>
                  <th>{t.balance}</th>
                </tr>
              </thead>
              <tbody>
                {sortedAgentTotals.length ? sortedAgentTotals.map((summary) => (
                  <tr key={summary.agent}>
                    <td>{summary.agent}</td>
                    <td>{summary.count}</td>
                    <td>{formatMoney(summary.income, language, locale)}</td>
                    <td>{formatMoney(summary.expense, language, locale)}</td>
                    <td>{formatMoney(summary.income - summary.expense, language, locale)}</td>
                  </tr>
                )) : (
                  <tr><td className="cashbook-empty" colSpan="5">{t.noTransactions}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </section>
  );
}

export default Cashbook;
