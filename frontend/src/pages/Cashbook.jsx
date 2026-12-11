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
    subtitle: "Suivez les opérations par jour, par mois ou par année et contrôlez les totaux de chaque agent.",
    date: "Date",
    period: "Afficher par",
    allTime: "Depuis le début",
    today: "Aujourd'hui",
    week: "Cette semaine",
    month: "Mois",
    monthLabel: "Mois",
    year: "Année",
    yearLabel: "Année",
    custom: "Période personnalisée",
    dateFrom: "Du",
    dateTo: "Au",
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
    cashBalance: "Solde CASH",
    cashPaymentsReceived: "Paiements reçus en espèces",
    cashEntries: "Total des entrées CASH",
    cashExits: "Total des sorties CASH",
    bankBalance: "Solde BANK",
    bankTransferPayments: "Paiements par virement",
    bankCardPayments: "Paiements par carte bancaire",
    bankCheckPayments: "Paiements par chèque",
    bankOtherPayments: "Autres paiements non cash",
    bankEntries: "Total des entrées BANK",
    bankExits: "Total des sorties BANK",
    totalBalance: "Total général",
    operationFilter: "Filtrer les opérations",
    allOperations: "Toutes les opérations",
    cashOnly: "CASH uniquement",
    bankOnly: "BANK uniquement",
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
    allTime: "All time",
    today: "Today",
    week: "This week",
    month: "Month",
    monthLabel: "Month",
    year: "Year",
    yearLabel: "Year",
    custom: "Custom period",
    dateFrom: "From",
    dateTo: "To",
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
    cashBalance: "CASH balance",
    cashPaymentsReceived: "Cash payments received",
    cashEntries: "Total CASH income",
    cashExits: "Total CASH expenses",
    bankBalance: "BANK balance",
    bankTransferPayments: "Bank transfer payments",
    bankCardPayments: "Bank card payments",
    bankCheckPayments: "Cheque payments",
    bankOtherPayments: "Other non-cash payments",
    bankEntries: "Total BANK income",
    bankExits: "Total BANK expenses",
    totalBalance: "Grand total",
    operationFilter: "Filter transactions",
    allOperations: "All transactions",
    cashOnly: "CASH only",
    bankOnly: "BANK only",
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
    allTime: "منذ البداية",
    today: "اليوم",
    week: "هذا الأسبوع",
    month: "الشهر",
    monthLabel: "الشهر",
    year: "السنة",
    yearLabel: "السنة",
    custom: "فترة مخصصة",
    dateFrom: "من",
    dateTo: "إلى",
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
    cashBalance: "رصيد CASH",
    cashPaymentsReceived: "المدفوعات المستلمة نقداً",
    cashEntries: "إجمالي مداخيل CASH",
    cashExits: "إجمالي مصاريف CASH",
    bankBalance: "رصيد BANK",
    bankTransferPayments: "مدفوعات التحويل البنكي",
    bankCardPayments: "مدفوعات البطاقة البنكية",
    bankCheckPayments: "مدفوعات الشيك",
    bankOtherPayments: "مدفوعات أخرى غير نقدية",
    bankEntries: "إجمالي مداخيل BANK",
    bankExits: "إجمالي مصاريف BANK",
    totalBalance: "الإجمالي العام",
    operationFilter: "تصفية العمليات",
    allOperations: "كل العمليات",
    cashOnly: "CASH فقط",
    bankOnly: "BANK فقط",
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

const toDateKey = (date) => [
  date.getFullYear(),
  String(date.getMonth() + 1).padStart(2, "0"),
  String(date.getDate()).padStart(2, "0"),
].join("-");

const normalizePaymentMethod = (value) =>
  String(value || "")
    .trim()
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const isCashPayment = (paymentMethod) => {
  const method = normalizePaymentMethod(paymentMethod);
  if (/^non[\s_-]*cash/.test(method)) return false;
  return method.includes("espece") ||
    method.includes("نقد") ||
    /(^|[\s(/_-])cash($|[\s)/_-])/.test(method);
};

const bankPaymentType = (paymentMethod) => {
  const method = normalizePaymentMethod(paymentMethod);
  if (method.includes("virement") || method.includes("transfer")) return "transfer";
  if (method.includes("carte") || method.includes("card") || method.includes("tpe")) return "card";
  if (method.includes("cheque") || method.includes("check")) return "check";
  return "other";
};

const sumAmounts = (items) =>
  Math.round((items.reduce((total, item) => total + (Number(item.amount) || 0), 0) + Number.EPSILON) * 1000) / 1000;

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
  const [selectedMonth, setSelectedMonth] = useState(() => today().slice(0, 7));
  const [selectedYear, setSelectedYear] = useState(() => today().slice(0, 4));
  const [customStartDate, setCustomStartDate] = useState(today);
  const [customEndDate, setCustomEndDate] = useState(today);
  const [periodMode, setPeriodMode] = useState("today");
  const [operationFilter, setOperationFilter] = useState("all");
  const [form, setForm] = useState(emptyEntry);
  const [editingId, setEditingId] = useState("");
  const [selectedClientId, setSelectedClientId] = useState("");
  const clientNameKeys = new Set(
    clients.map((client) => getClientFullName(client).trim().toLocaleLowerCase())
  );

  const currentDate = new Date(`${today()}T12:00:00`);
  const weekStart = new Date(currentDate);
  weekStart.setDate(currentDate.getDate() - ((currentDate.getDay() + 6) % 7));
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  const periodStart = periodMode === "today"
    ? today()
    : periodMode === "week"
      ? toDateKey(weekStart)
      : periodMode === "month"
        ? selectedMonth ? `${selectedMonth}-01` : ""
        : periodMode === "year"
          ? selectedYear ? `${selectedYear}-01-01` : ""
          : periodMode === "custom" ? customStartDate : "";
  const periodEnd = periodMode === "today"
    ? today()
    : periodMode === "week"
      ? toDateKey(weekEnd)
      : periodMode === "month"
        ? selectedMonth
          ? toDateKey(new Date(Number(selectedMonth.slice(0, 4)), Number(selectedMonth.slice(5, 7)), 0, 12))
          : ""
        : periodMode === "year"
          ? selectedYear ? `${selectedYear}-12-31` : ""
          : periodMode === "custom" ? customEndDate : "";

  const periodEntries = entries
    .filter((entry) => {
      if (periodMode === "all") return true;
      return Boolean(periodStart && periodEnd) &&
        entry.date >= periodStart && entry.date <= periodEnd;
    })
    .sort((first, second) =>
      periodMode === "today"
        ? (second.createdAt || "").localeCompare(first.createdAt || "")
        : (second.date || "").localeCompare(first.date || "") ||
          (second.createdAt || "").localeCompare(first.createdAt || "")
    );
  const cashEntries = periodEntries.filter((entry) => isCashPayment(entry.paymentMethod));
  const bankEntries = periodEntries.filter((entry) => !isCashPayment(entry.paymentMethod));
  const cashIncome = cashEntries.filter((entry) => entry.type === "income");
  const cashExpenses = cashEntries.filter((entry) => entry.type === "expense");
  const bankIncome = bankEntries.filter((entry) => entry.type === "income");
  const bankExpenses = bankEntries.filter((entry) => entry.type === "expense");
  const cashCustomerPayments = cashIncome.filter((entry) =>
    clientNameKeys.has((entry.person || "").trim().toLocaleLowerCase())
  );
  const cashIncomeTotal = sumAmounts(cashIncome);
  const cashCustomerPaymentTotal = sumAmounts(cashCustomerPayments);
  const cashExpenseTotal = sumAmounts(cashExpenses);
  const bankIncomeTotal = sumAmounts(bankIncome);
  const bankExpenseTotal = sumAmounts(bankExpenses);
  const cashBalance = cashIncomeTotal - cashExpenseTotal;
  const bankBalance = bankIncomeTotal - bankExpenseTotal;
  const bankPaymentTotals = {
    transfer: sumAmounts(bankIncome.filter((entry) => bankPaymentType(entry.paymentMethod) === "transfer")),
    card: sumAmounts(bankIncome.filter((entry) => bankPaymentType(entry.paymentMethod) === "card")),
    check: sumAmounts(bankIncome.filter((entry) => bankPaymentType(entry.paymentMethod) === "check")),
    other: sumAmounts(bankIncome.filter((entry) => bankPaymentType(entry.paymentMethod) === "other")),
  };
  const totalBalance = cashBalance + bankBalance;
  const visibleEntries = periodEntries.filter((entry) =>
    operationFilter === "all" ||
    (operationFilter === "cash" ? isCashPayment(entry.paymentMethod) : !isCashPayment(entry.paymentMethod))
  );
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
  const periodLabel = periodMode === "all"
    ? t.allTime
    : periodMode === "today"
      ? formatDate(today(), locale)
      : periodMode === "week"
        ? `${formatDate(periodStart, locale)} – ${formatDate(periodEnd, locale)}`
        : periodMode === "month"
      ? selectedMonth
        ? new Date(`${selectedMonth}-01T00:00:00`).toLocaleDateString(locale, {
          month: "long",
          year: "numeric",
        })
        : "—"
      : periodMode === "year"
        ? selectedYear || "—"
        : `${formatDate(customStartDate, locale)} – ${formatDate(customEndDate, locale)}`;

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
            <option value="all">{t.allTime}</option>
            <option value="today">{t.today}</option>
            <option value="week">{t.week}</option>
            <option value="month">{t.month}</option>
            <option value="year">{t.year}</option>
            <option value="custom">{t.custom}</option>
          </select>
        </label>
        {periodMode === "month" && (
          <label className="cashbook-date">
            {t.monthLabel}
            <input type="month" value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)} />
          </label>
        )}
        {periodMode === "year" && (
          <label className="cashbook-date">
            {t.yearLabel}
            <input type="number" min="1900" max="2100" value={selectedYear} onChange={(event) => setSelectedYear(event.target.value)} />
          </label>
        )}
        {periodMode === "custom" && (
          <div className="cashbook-custom-period">
            <label className="cashbook-date">
              {t.dateFrom}
              <input type="date" value={customStartDate} onChange={(event) => setCustomStartDate(event.target.value)} />
            </label>
            <label className="cashbook-date">
              {t.dateTo}
              <input type="date" value={customEndDate} onChange={(event) => setCustomEndDate(event.target.value)} />
            </label>
          </div>
        )}
      </header>

      <section className="cashbook-account-cards" aria-label={t.balance}>
        <article className="cashbook-account-card cash-account">
          <h3>{t.cashBalance}</h3>
          <div className="cashbook-account-metrics">
            <div><span>{t.cashPaymentsReceived}</span><strong>{formatMoney(cashCustomerPaymentTotal, language, locale)}</strong></div>
            <div><span>{t.cashEntries}</span><strong>{formatMoney(cashIncomeTotal, language, locale)}</strong></div>
            <div><span>{t.cashExits}</span><strong>{formatMoney(cashExpenseTotal, language, locale)}</strong></div>
          </div>
          <div className={`cashbook-account-balance ${cashBalance < 0 ? "negative" : ""}`}>
            <span>{t.cashBalance}</span>
            <strong>{formatMoney(cashBalance, language, locale)}</strong>
          </div>
        </article>
        <article className="cashbook-account-card bank-account">
          <h3>{t.bankBalance}</h3>
          <div className="cashbook-account-metrics">
            <div><span>{t.bankTransferPayments}</span><strong>{formatMoney(bankPaymentTotals.transfer, language, locale)}</strong></div>
            <div><span>{t.bankCardPayments}</span><strong>{formatMoney(bankPaymentTotals.card, language, locale)}</strong></div>
            <div><span>{t.bankCheckPayments}</span><strong>{formatMoney(bankPaymentTotals.check, language, locale)}</strong></div>
            <div><span>{t.bankOtherPayments}</span><strong>{formatMoney(bankPaymentTotals.other, language, locale)}</strong></div>
            <div><span>{t.bankEntries}</span><strong>{formatMoney(bankIncomeTotal, language, locale)}</strong></div>
            <div><span>{t.bankExits}</span><strong>{formatMoney(bankExpenseTotal, language, locale)}</strong></div>
          </div>
          <div className={`cashbook-account-balance ${bankBalance < 0 ? "negative" : ""}`}>
            <span>{t.bankBalance}</span>
            <strong>{formatMoney(bankBalance, language, locale)}</strong>
          </div>
        </article>
      </section>
      <p className="cashbook-grand-total"><span>{t.totalBalance} — {periodLabel}</span><strong>{formatMoney(totalBalance, language, locale)}</strong></p>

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
        <label className="cashbook-operation-filter">
          {t.operationFilter}
          <select value={operationFilter} onChange={(event) => setOperationFilter(event.target.value)}>
            <option value="all">{t.allOperations}</option>
            <option value="cash">{t.cashOnly}</option>
            <option value="bank">{t.bankOnly}</option>
          </select>
        </label>
      </div>
      <div className="cashbook-table-wrapper">
        <table className="cashbook-table">
          <thead>
            <tr>
              <th>{t.date}</th>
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
            {visibleEntries.length ? visibleEntries.map((entry) => (
              <tr key={entry.id}>
                <td>{formatDate(entry.date, locale)}</td>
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
              <tr><td className="cashbook-empty" colSpan="9">{t.noTransactions}</td></tr>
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
    </section>
  );
}

export default Cashbook;
