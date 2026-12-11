import { useEffect, useState } from "react";
import "../style/Cashbook.css";
import { getClientFullName } from "../components/clientUtils";
import { api } from "../api";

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
    subtitle: "Suivez les opérations par jour, par mois ou par année et contrôlez les totaux de chaque agent.",
    date: "Date",
    period: "Afficher par",
    day: "Jour",
    month: "Mois",
    monthLabel: "Mois",
    year: "Année",
    yearLabel: "Année",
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
      sponsoring: "Sponsoring",
      rent: "Loyer",
      salary: "Salaire",
      invoice: "Facture",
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
    yearlyAgentSummary: "Récapitulatif annuel par agent",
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
    subtitle: "Review transactions by day, month or year and track totals for each agent.",
    date: "Date",
    period: "View by",
    day: "Day",
    month: "Month",
    monthLabel: "Month",
    year: "Year",
    yearLabel: "Year",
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
      sponsoring: "Sponsoring",
      rent: "Rent",
      salary: "Salary",
      invoice: "Invoice",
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
    yearlyAgentSummary: "Yearly summary by agent",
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
    subtitle: "تابع العمليات حسب اليوم أو الشهر أو السنة وراقب إجمالي كل وكيل.",
    date: "التاريخ",
    period: "عرض حسب",
    day: "اليوم",
    month: "الشهر",
    monthLabel: "الشهر",
    year: "السنة",
    yearLabel: "السنة",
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
      sponsoring: "الرعاية",
      rent: "الإيجار",
      salary: "الراتب",
      invoice: "فاتورة",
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
    yearlyAgentSummary: "ملخص سنوي حسب الوكيل",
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
  onTransferCreated,
}) {
  const t = translations[language] || translations.fr;
  const categoryOptions = Object.entries(t.categories);
  const locale =
    language === "ar" ? "ar-TN" : language === "en" ? "en-GB" : "fr-TN";
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedMonth, setSelectedMonth] = useState(() => today().slice(0, 7));
  const [selectedYear, setSelectedYear] = useState(() => today().slice(0, 4));
  const [periodMode, setPeriodMode] = useState("day");
  const [form, setForm] = useState(emptyEntry);
  const [editingId, setEditingId] = useState("");
  const [selectedClientId, setSelectedClientId] = useState("");
  const [subsection, setSubsection] = useState("cash");
  const [bankAccounts, setBankAccounts] = useState([]);
  const [bankTransactions, setBankTransactions] = useState([]);
  const [bankReconciliations, setBankReconciliations] = useState([]);
  const [internalTransfers, setInternalTransfers] = useState([]);
  const [accountForm, setAccountForm] = useState({
    name: "",
    bankName: "",
    accountNumber: "",
    iban: "",
    openingBalance: "",
  });
  const [bankForm, setBankForm] = useState({
    date: today(),
    reference: "",
    description: "",
    type: "income",
    category: "client-transfer",
    amount: "",
    accountId: "",
    person: "",
    agent: "",
    transactionNumber: "",
    supportingDocument: "",
    status: "confirmed",
    reconciled: false,
    observations: "",
  });
  const [transferForm, setTransferForm] = useState({
    date: today(),
    direction: "cash-to-bank",
    amount: "",
    accountId: "",
    agent: "",
    description: "",
    reference: "",
  });
  const [reconciliationForm, setReconciliationForm] = useState({
    accountId: "",
    periodMode: "month",
    period: today().slice(0, 7),
    statementOpeningBalance: "",
    statementClosingBalance: "",
  });
  const [reconciliationResult, setReconciliationResult] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/bank-accounts"),
      api.get("/bank-transactions"),
      api.get("/bank-reconciliations"),
      api.get("/internal-transfers"),
    ]).then(([accounts, transactions, reconciliations, transfers]) => {
      if (!active) return;
      setBankAccounts(accounts);
      setBankTransactions(transactions);
      setBankReconciliations(reconciliations);
      setInternalTransfers(transfers);
      if (accounts[0]) {
        setBankForm((previous) => ({ ...previous, accountId: accounts[0].id }));
        setTransferForm((previous) => ({ ...previous, accountId: accounts[0].id }));
        setReconciliationForm((previous) => ({ ...previous, accountId: accounts[0].id }));
      }
    }).catch(() => {
      // The existing cashbook remains usable if bank data cannot be loaded.
    });
    return () => { active = false; };
  }, []);

  const periodEntries = entries
    .filter((entry) => {
      if (periodMode === "day") return entry.date === selectedDate;
      if (periodMode === "month") {
        return Boolean(selectedMonth) && entry.date?.startsWith(selectedMonth);
      }
      return Boolean(selectedYear) && entry.date?.startsWith(selectedYear);
    })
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
    : periodMode === "month"
      ? selectedMonth
        ? new Date(`${selectedMonth}-01T00:00:00`).toLocaleDateString(locale, {
          month: "long",
          year: "numeric",
        })
        : "—"
      : selectedYear || "—";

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

  const saveBankAccount = async (event) => {
    event.preventDefault();
    try {
      const saved = await api.post("/bank-accounts", {
        ...accountForm,
        openingBalance: Number(accountForm.openingBalance || 0),
      });
      setBankAccounts((current) => [saved, ...current]);
      setAccountForm({ name: "", bankName: "", accountNumber: "", iban: "", openingBalance: "" });
      setBankForm((previous) => ({ ...previous, accountId: previous.accountId || saved.id }));
      setTransferForm((previous) => ({ ...previous, accountId: previous.accountId || saved.id }));
      setReconciliationForm((previous) => ({ ...previous, accountId: previous.accountId || saved.id }));
    } catch (error) {
      window.alert(error.message);
    }
  };

  const saveBankTransaction = async (event) => {
    event.preventDefault();
    if (!bankForm.accountId) {
      window.alert("Sélectionnez un compte bancaire.");
      return;
    }
    try {
      const saved = await api.post("/bank-transactions", {
        ...bankForm,
        amount: Number(bankForm.amount),
        supportingDocument: bankForm.supportingDocument || "",
      });
      setBankTransactions((current) => [saved, ...current]);
      setBankForm((previous) => ({
        date: today(),
        reference: "",
        description: "",
        type: "income",
        category: "client-transfer",
        amount: "",
        accountId: previous.accountId,
        person: "",
        agent: "",
        transactionNumber: "",
        supportingDocument: "",
        status: "confirmed",
        reconciled: false,
        observations: "",
      }));
    } catch (error) {
      window.alert(error.message);
    }
  };

  const saveInternalTransfer = async (event) => {
    event.preventDefault();
    if (!transferForm.accountId) {
      window.alert("Sélectionnez un compte bancaire.");
      return;
    }
    try {
      const saved = await api.post("/internal-transfers", {
        ...transferForm,
        amount: Number(transferForm.amount),
      });
      setInternalTransfers((current) => [saved.transfer, ...current]);
      onTransferCreated?.(saved.cashTransaction);
      setBankTransactions((current) => [saved.bankTransaction, ...current]);
      setTransferForm((previous) => ({
        ...previous,
        date: today(),
        amount: "",
        description: "",
        reference: "",
      }));
    } catch (error) {
      window.alert(error.message);
    }
  };

  const calculateReconciliation = async (event) => {
    event.preventDefault();
    if (!reconciliationForm.accountId) {
      window.alert("Sélectionnez un compte bancaire.");
      return;
    }
    try {
      const period = reconciliationForm.periodMode === "month"
        ? reconciliationForm.period
        : reconciliationForm.period.slice(0, 4);
      const result = await api.post("/bank-reconciliation/calculate", {
        ...reconciliationForm,
        period,
        statementOpeningBalance: Number(reconciliationForm.statementOpeningBalance),
        statementClosingBalance: Number(reconciliationForm.statementClosingBalance),
      });
      setReconciliationResult(result);
      setBankReconciliations((current) => [
        result.reconciliation,
        ...current.filter((item) =>
          !(item.accountId === result.reconciliation.accountId &&
            item.periodMode === result.reconciliation.periodMode &&
            item.period === result.reconciliation.period)
        ),
      ]);
    } catch (error) {
      window.alert(error.message);
    }
  };

  const toggleBankReconciliation = async (transaction) => {
    try {
      const saved = await api.put(`/bank-transactions/${transaction.id}`, {
        ...transaction,
        reconciled: !transaction.reconciled,
      });
      setBankTransactions((current) =>
        current.map((item) => item.id === saved.id ? saved : item)
      );
    } catch (error) {
      window.alert(error.message);
    }
  };

  const deleteEntry = async (id) => {
    if (!window.confirm(t.deleteConfirm)) return;
    if (await onDelete(id) && editingId === id) resetForm();
  };

  return (
    <section className={`cashbook-module ${language === "ar" ? "cashbook-rtl" : ""}`}>
      <nav className="cashbook-subnav" aria-label="Espaces de caisse">
        <button type="button" className={subsection === "cash" ? "active" : ""} onClick={() => setSubsection("cash")}>
          CASH – Caisse agence
        </button>
        <button type="button" className={subsection === "bank" ? "active" : ""} onClick={() => setSubsection("bank")}>
          BANK – Banque
        </button>
        <button type="button" className={subsection === "reconciliation" ? "active" : ""} onClick={() => setSubsection("reconciliation")}>
          RAPPROCHEMENT
        </button>
      </nav>

      {subsection === "cash" && (
        <>
      <header className="cashbook-heading">
        <label className="cashbook-period">
          {t.period}
          <select value={periodMode} onChange={(event) => setPeriodMode(event.target.value)}>
            <option value="day">{t.day}</option>
            <option value="month">{t.month}</option>
            <option value="year">{t.year}</option>
          </select>
        </label>
        <label className="cashbook-date">
          {periodMode === "day" ? t.date : periodMode === "month" ? t.monthLabel : t.yearLabel}
          <input
            type={periodMode === "day" ? "date" : periodMode === "month" ? "month" : "number"}
            value={periodMode === "day" ? selectedDate : periodMode === "month" ? selectedMonth : selectedYear}
            min={periodMode === "year" ? "2000" : undefined}
            max={periodMode === "year" ? "2100" : undefined}
            onChange={(event) =>
              periodMode === "day"
                ? setSelectedDate(event.target.value)
                : periodMode === "month"
                  ? setSelectedMonth(event.target.value)
                  : setSelectedYear(event.target.value)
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

      {(periodMode === "month" || periodMode === "year") && (
        <section className="cashbook-agent-summary">
          <h3>{periodMode === "month" ? t.monthlyAgentSummary : t.yearlyAgentSummary}</h3>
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
        </>
      )}

      {subsection === "bank" && (
        <div className="bank-module">
          <section className="cashbook-totals" aria-label="Solde bancaire">
            {bankAccounts.map((account) => {
              const accountTransactions = bankTransactions.filter((transaction) =>
                transaction.accountId === account.id &&
                transaction.status !== "cancelled"
              );
              const accountIncome = accountTransactions
                .filter((transaction) => transaction.type === "income")
                .reduce((total, transaction) => total + (Number(transaction.amount) || 0), 0);
              const accountExpense = accountTransactions
                .filter((transaction) => transaction.type === "expense")
                .reduce((total, transaction) => total + (Number(transaction.amount) || 0), 0);
              return (
                <article className="cashbook-total-card balance-total" key={account.id}>
                  <span>{account.name}</span>
                  <strong>{formatMoney(Number(account.openingBalance) + accountIncome - accountExpense, language, locale)}</strong>
                </article>
              );
            })}
          </section>

          <section className="cashbook-form">
            <h3>Ajouter un compte bancaire</h3>
            <form onSubmit={saveBankAccount}>
              <div className="cashbook-form-grid">
                <label>Nom du compte
                  <input required value={accountForm.name} onChange={(event) => setAccountForm((previous) => ({ ...previous, name: event.target.value }))} />
                </label>
                <label>Banque
                  <input value={accountForm.bankName} onChange={(event) => setAccountForm((previous) => ({ ...previous, bankName: event.target.value }))} />
                </label>
                <label>Numéro de compte
                  <input value={accountForm.accountNumber} onChange={(event) => setAccountForm((previous) => ({ ...previous, accountNumber: event.target.value }))} />
                </label>
                <label>IBAN
                  <input value={accountForm.iban} onChange={(event) => setAccountForm((previous) => ({ ...previous, iban: event.target.value }))} />
                </label>
                <label>Solde d'ouverture (DT)
                  <input type="number" step="0.001" value={accountForm.openingBalance} onChange={(event) => setAccountForm((previous) => ({ ...previous, openingBalance: event.target.value }))} />
                </label>
              </div>
              <div className="cashbook-form-actions">
                <button type="submit" className="cashbook-primary-button">Ajouter le compte</button>
              </div>
            </form>
          </section>

          <section className="cashbook-form">
            <h3>Nouvelle opération bancaire</h3>
            <form onSubmit={saveBankTransaction}>
              <div className="cashbook-form-grid">
                <label>Date
                  <input required type="date" value={bankForm.date} onChange={(event) => setBankForm((previous) => ({ ...previous, date: event.target.value }))} />
                </label>
                <label>Compte bancaire
                  <select required value={bankForm.accountId} onChange={(event) => setBankForm((previous) => ({ ...previous, accountId: event.target.value }))}>
                    <option value="" disabled>Sélectionner un compte</option>
                    {bankAccounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
                  </select>
                </label>
                <label>Type
                  <select value={bankForm.type} onChange={(event) => setBankForm((previous) => ({ ...previous, type: event.target.value }))}>
                    <option value="income">Entrée bancaire</option>
                    <option value="expense">Sortie bancaire</option>
                  </select>
                </label>
                <label>Catégorie
                  <select value={bankForm.category} onChange={(event) => setBankForm((previous) => ({ ...previous, category: event.target.value }))}>
                    {bankForm.type === "income" ? (
                      <>
                        <option value="client-transfer">Virement reçu d'un client</option>
                        <option value="bank-deposit">Versement d'espèces à la banque</option>
                        <option value="transfer-received">Transfert reçu</option>
                        <option value="deposit">Dépôt bancaire</option>
                        <option value="other-income">Autre entrée</option>
                      </>
                    ) : (
                      <>
                        <option value="supplier-transfer">Virement à un fournisseur</option>
                        <option value="hotel-transfer">Virement à un hôtel</option>
                        <option value="card-payment">Paiement par carte bancaire</option>
                        <option value="cash-withdrawal">Retrait bancaire</option>
                        <option value="bank-fees">Frais bancaires</option>
                        <option value="cash-transfer">Transfert vers la caisse</option>
                        <option value="other-expense">Autre sortie</option>
                      </>
                    )}
                  </select>
                </label>
                <label>Référence bancaire
                  <input required value={bankForm.reference} onChange={(event) => setBankForm((previous) => ({ ...previous, reference: event.target.value }))} />
                </label>
                <label>Montant (DT)
                  <input required type="number" min="0.001" step="0.001" value={bankForm.amount} onChange={(event) => setBankForm((previous) => ({ ...previous, amount: event.target.value }))} />
                </label>
                <label>Description
                  <input value={bankForm.description} onChange={(event) => setBankForm((previous) => ({ ...previous, description: event.target.value }))} />
                </label>
                <label>Client / fournisseur
                  <input value={bankForm.person} onChange={(event) => setBankForm((previous) => ({ ...previous, person: event.target.value }))} />
                </label>
                <label>Agent responsable
                  <select required value={bankForm.agent} onChange={(event) => setBankForm((previous) => ({ ...previous, agent: event.target.value }))}>
                    <option value="" disabled>Choisir un agent</option>
                    {agentOptions.map((agent) => <option key={agent} value={agent}>{agent}</option>)}
                  </select>
                </label>
                <label>Numéro de transaction
                  <input value={bankForm.transactionNumber} onChange={(event) => setBankForm((previous) => ({ ...previous, transactionNumber: event.target.value }))} />
                </label>
                <label>Pièce justificative (URL / référence)
                  <input value={bankForm.supportingDocument} onChange={(event) => setBankForm((previous) => ({ ...previous, supportingDocument: event.target.value }))} />
                </label>
                <label>Statut
                  <select value={bankForm.status} onChange={(event) => setBankForm((previous) => ({ ...previous, status: event.target.value }))}>
                    <option value="pending">En attente</option>
                    <option value="confirmed">Confirmé</option>
                    <option value="cancelled">Annulé</option>
                  </select>
                </label>
                <label>Observations
                  <input value={bankForm.observations} onChange={(event) => setBankForm((previous) => ({ ...previous, observations: event.target.value }))} />
                </label>
              </div>
              <div className="cashbook-form-actions">
                <button type="submit" className="cashbook-primary-button">Enregistrer l'opération</button>
              </div>
            </form>
          </section>

          <section className="cashbook-form">
            <h3>Transfert CASH / BANK</h3>
            <form onSubmit={saveInternalTransfer}>
              <div className="cashbook-form-grid">
                <label>Date
                  <input required type="date" value={transferForm.date} onChange={(event) => setTransferForm((previous) => ({ ...previous, date: event.target.value }))} />
                </label>
                <label>Type de transfert
                  <select value={transferForm.direction} onChange={(event) => setTransferForm((previous) => ({ ...previous, direction: event.target.value }))}>
                    <option value="cash-to-bank">Caisse vers la banque</option>
                    <option value="bank-to-cash">Banque vers la caisse</option>
                  </select>
                </label>
                <label>Compte bancaire
                  <select required value={transferForm.accountId} onChange={(event) => setTransferForm((previous) => ({ ...previous, accountId: event.target.value }))}>
                    <option value="" disabled>Sélectionner un compte</option>
                    {bankAccounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
                  </select>
                </label>
                <label>Montant (DT)
                  <input required type="number" min="0.001" step="0.001" value={transferForm.amount} onChange={(event) => setTransferForm((previous) => ({ ...previous, amount: event.target.value }))} />
                </label>
                <label>Agent responsable
                  <select required value={transferForm.agent} onChange={(event) => setTransferForm((previous) => ({ ...previous, agent: event.target.value }))}>
                    <option value="" disabled>Choisir un agent</option>
                    {agentOptions.map((agent) => <option key={agent} value={agent}>{agent}</option>)}
                  </select>
                </label>
                <label>Référence
                  <input value={transferForm.reference} onChange={(event) => setTransferForm((previous) => ({ ...previous, reference: event.target.value }))} placeholder="Générée automatiquement" />
                </label>
              </div>
              <div className="cashbook-form-actions">
                <button type="submit" className="cashbook-primary-button">Effectuer le transfert</button>
              </div>
            </form>
          </section>

          <div className="cashbook-table-heading"><h3>Opérations bancaires</h3></div>
          <div className="cashbook-table-wrapper">
            <table className="cashbook-table">
              <thead>
                <tr>
                  <th>Date</th><th>Référence</th><th>Type</th><th>Catégorie</th><th>Compte</th><th>Montant</th><th>Statut</th><th>Rapproché</th>
                </tr>
              </thead>
              <tbody>
                {bankTransactions.length ? bankTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{formatDate(transaction.date, locale)}</td>
                    <td>{transaction.reference}</td>
                    <td>{transaction.type === "income" ? "Entrée" : "Sortie"}</td>
                    <td>{transaction.category}</td>
                    <td>{bankAccounts.find((account) => account.id === transaction.accountId)?.name || "—"}</td>
                    <td className={`cashbook-amount ${transaction.type}`}>
                      {transaction.type === "expense" ? "−" : "+"}{formatMoney(Number(transaction.amount), language, locale)}
                    </td>
                    <td>{transaction.status}</td>
                    <td>
                      <button type="button" className="cashbook-secondary-button" onClick={() => toggleBankReconciliation(transaction)}>
                        {transaction.reconciled ? "Rapproché" : "À rapprocher"}
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr><td className="cashbook-empty" colSpan="8">Aucune opération bancaire.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subsection === "reconciliation" && (
        <div className="reconciliation-module">
          <section className="cashbook-form">
            <h3>RAPPROCHEMENT BANCAIRE</h3>
            <form onSubmit={calculateReconciliation}>
              <div className="cashbook-form-grid">
                <label>Compte bancaire
                  <select required value={reconciliationForm.accountId} onChange={(event) => setReconciliationForm((previous) => ({ ...previous, accountId: event.target.value }))}>
                    <option value="" disabled>Sélectionner un compte</option>
                    {bankAccounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
                  </select>
                </label>
                <label>Période
                  <select value={reconciliationForm.periodMode} onChange={(event) => setReconciliationForm((previous) => ({ ...previous, periodMode: event.target.value }))}>
                    <option value="month">Mensuelle</option>
                    <option value="year">Annuelle</option>
                  </select>
                </label>
                <label>{reconciliationForm.periodMode === "month" ? "Mois" : "Année"}
                  <input
                    required
                    type={reconciliationForm.periodMode === "month" ? "month" : "number"}
                    min={reconciliationForm.periodMode === "year" ? "2000" : undefined}
                    max={reconciliationForm.periodMode === "year" ? "2100" : undefined}
                    value={reconciliationForm.periodMode === "month" ? reconciliationForm.period : reconciliationForm.period.slice(0, 4)}
                    onChange={(event) => setReconciliationForm((previous) => ({
                      ...previous,
                      period: event.target.value,
                    }))}
                  />
                </label>
                <label>Solde initial du relevé (DT)
                  <input required type="number" step="0.001" value={reconciliationForm.statementOpeningBalance} onChange={(event) => setReconciliationForm((previous) => ({ ...previous, statementOpeningBalance: event.target.value }))} />
                </label>
                <label>Solde final du relevé (DT)
                  <input required type="number" step="0.001" value={reconciliationForm.statementClosingBalance} onChange={(event) => setReconciliationForm((previous) => ({ ...previous, statementClosingBalance: event.target.value }))} />
                </label>
              </div>
              <div className="cashbook-form-actions">
                <button type="submit" className="cashbook-primary-button">Calculer le rapprochement</button>
              </div>
            </form>
          </section>

          {reconciliationResult && (
            <section className={`reconciliation-status ${reconciliationResult.reconciled ? "success" : "warning"}`}>
              <strong>{reconciliationResult.reconciled
                ? "RAPPROCHEMENT RÉUSSI – LES SOLDES CORRESPONDENT"
                : "ÉCART DÉTECTÉ – VÉRIFICATION NÉCESSAIRE"}</strong>
              <span>Différence : {formatMoney(reconciliationResult.difference, language, locale)}</span>
            </section>
          )}

          {reconciliationResult && (
            <div className="cashbook-table-wrapper">
              <table className="cashbook-table reconciliation-table">
                <thead>
                  <tr><th>Informations</th><th>NO LIMITS DOCS</th><th>RELEVÉ BANCAIRE</th></tr>
                </thead>
                <tbody>
                  <tr><td>Solde initial</td><td>{formatMoney(reconciliationResult.opening, language, locale)}</td><td>{formatMoney(reconciliationResult.opening, language, locale)}</td></tr>
                  <tr><td>Total des entrées</td><td>{formatMoney(reconciliationResult.recordedIncome, language, locale)}</td><td>À saisir / relever</td></tr>
                  <tr><td>Total des sorties</td><td>{formatMoney(reconciliationResult.recordedExpense, language, locale)}</td><td>À saisir / relever</td></tr>
                  <tr><td>Solde final</td><td>{formatMoney(reconciliationResult.calculatedClosing, language, locale)}</td><td>{formatMoney(reconciliationResult.statementClosing, language, locale)}</td></tr>
                  <tr><td>Différence</td><td>{formatMoney(reconciliationResult.difference, language, locale)}</td><td>0 DT attendu</td></tr>
                </tbody>
              </table>
            </div>
          )}

          <div className="cashbook-table-heading"><h3>Historique des rapprochements</h3></div>
          <div className="cashbook-table-wrapper">
            <table className="cashbook-table">
              <thead>
                <tr><th>Période</th><th>Compte</th><th>Solde initial</th><th>Entrées</th><th>Sorties</th><th>Solde calculé</th><th>Solde relevé</th><th>Différence</th><th>Résultat</th></tr>
              </thead>
              <tbody>
                {bankReconciliations.length ? bankReconciliations.map((item) => (
                  <tr key={item.id}>
                    <td>{item.period}</td>
                    <td>{bankAccounts.find((account) => account.id === item.accountId)?.name || "—"}</td>
                    <td>{formatMoney(item.statementOpeningBalance, language, locale)}</td>
                    <td>{formatMoney(item.recordedIncome, language, locale)}</td>
                    <td>{formatMoney(item.recordedExpense, language, locale)}</td>
                    <td>{formatMoney(item.calculatedClosingBalance, language, locale)}</td>
                    <td>{formatMoney(item.statementClosingBalance, language, locale)}</td>
                    <td>{formatMoney(item.difference, language, locale)}</td>
                    <td>{item.reconciled ? "Réussi" : "Écart"}</td>
                  </tr>
                )) : (
                  <tr><td className="cashbook-empty" colSpan="9">Aucun rapprochement enregistré.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

export default Cashbook;
