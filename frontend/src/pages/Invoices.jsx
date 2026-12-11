
import { useEffect, useState } from "react";
import "../style/Invoices.css";
import logo from "../assets/invoice-logo.png";
import ClientSelector from "../components/ClientSelector";
import { getClientFullName } from "../components/clientUtils";
import { api } from "../api";

const emptyInvoiceClient = {
  name: "",
  address: "",
  phone: "",
  email: "",
  code: "",
  taxId: "",
};

const createEmptyInvoiceItem = () => ({
  reference: "",
  description: "",
  quantity: 1,
  unit: "",
  price: 0,
});

function Invoices({ language = "fr", agency, clients = [], document, onSave, onViewArchive, archiveLabel }) {
  const initialData = document?.payload || {};
  const [savedDocumentId, setSavedDocumentId] = useState(document?.id || "");
  const [invoiceNumber, setInvoiceNumber] = useState(document?.number || "");
  const [numberError, setNumberError] = useState("");
  const [saveNotice, setSaveNotice] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(document?.date || new Date().toISOString().split("T")[0]);

  const [client, setClient] = useState({
    ...emptyInvoiceClient,
    ...(initialData.client || {}),
  });
  const [selectedClientId, setSelectedClientId] = useState(document?.clientId || "");

  const selectClient = (event) => {
    const selectedClient = clients.find(
      (savedClient) => savedClient.id === event.target.value
    );
    setSelectedClientId(selectedClient?.id || "");
    if (selectedClient) {
      setClient({
        ...emptyInvoiceClient,
        name: getClientFullName(selectedClient),
        address: selectedClient.address || "",
        phone: selectedClient.phone || "",
        email: selectedClient.email || "",
      });
    }
  };

  const [items, setItems] = useState(
    (initialData.items || [createEmptyInvoiceItem()]).map((item) => ({
      ...createEmptyInvoiceItem(),
      ...item,
    }))
  );

  const [dueDate, setDueDate] = useState(initialData.dueDate || "");
  const [currency, setCurrency] = useState(initialData.currency || "DT");
  const [discount, setDiscount] = useState(initialData.discount || 0);
  const [taxRate, setTaxRate] = useState(initialData.taxRate || 0);
  const [issuerTaxId, setIssuerTaxId] = useState(initialData.issuerTaxId || "");
  const [issuerIban, setIssuerIban] = useState(initialData.issuerIban || "");
  const [fiscalStamp, setFiscalStamp] = useState(initialData.fiscalStamp || 0);
  const [amountInWords, setAmountInWords] = useState(initialData.amountInWords || "");
  const [paymentMethod, setPaymentMethod] = useState(initialData.paymentMethod || "");
  const [mentions, setMentions] = useState(initialData.mentions || "");

  useEffect(() => {
    if (document?.number) return undefined;
    let active = true;
    api.get("/documents/next-number?type=invoice")
      .then(({ number }) => {
        if (active) {
          setInvoiceNumber(number);
          setNumberError("");
        }
      })
      .catch((error) => {
        if (active) setNumberError(error.message);
      });
    return () => {
      active = false;
    };
  }, [document?.id, document?.number]);

  const labels = {
    fr: {
      title: "FACTURE",
      subtitle: "DOCUMENT COMPTABLE",
      invoiceDetails: "Facture",
      invoiceOptions: "Totaux et mentions",
      number: "N° DE FACTURE",
      date: "DATE",
      due: "ÉCHÉANCE",
      dueDateLabel: "Échéance de paiement",
      currency: "Devise",
      issuer: "ÉMETTEUR",
      agency: "AGENCE",
      taxId: "MATRICULE FISCAL",
      taxIdValue: "1890410/Z",
      address: "ADRESSE",
      phone: "TÉLÉPHONE",
      email: "EMAIL",
      customer: "CLIENT",
      name: "NOM",
      issuerDetails: "Informations de l’émetteur",
      issuerTaxId: "Matricule fiscal de l’agence",
      issuerIban: "IBAN",
      clientCode: "Code client",
      clientTaxId: "Matricule fiscal du client",
      reference: "Réf.",
      description: "DESCRIPTION",
      quantity: "QTÉ",
      unit: "UNITÉ",
      price: "P.U.",
      total: "TOTAL",
      items: "Prestations",
      subtotal: "Sous-total",
      discount: "Remise",
      tax: "TVA",
      taxRate: "TVA (%)",
      fiscalStamp: "Timbre fiscal",
      amountInWords: "Montant en lettres",
      payable: "Total à payer",
      paymentMethod: "Mode de règlement",
      paymentPlaceholder: "Ex. Virement bancaire",
      mentions: "Mentions",
      mentionsPlaceholder: "Ex. coordonnées bancaires, pénalités de retard...",
      signature: "CACHET ET SIGNATURE",
      add: "Ajouter une prestation",
      print: "Imprimer / PDF",
      save: "Enregistrer la facture",
      saved: "Facture enregistrée",
      nextNumber: "Prochain numéro",
      placeholder: "Nom Prénom",
    },
    en: {
      title: "INVOICE",
      subtitle: "ACCOUNTING DOCUMENT",
      invoiceDetails: "Invoice details",
      invoiceOptions: "Totals and notes",
      number: "INVOICE NO.",
      date: "DATE",
      due: "DUE DATE",
      dueDateLabel: "Payment due date",
      currency: "Currency",
      issuer: "ISSUER",
      agency: "AGENCY",
      taxId: "TAX IDENTIFICATION NUMBER",
      taxIdValue: "1890410/Z",
      address: "ADDRESS",
      phone: "PHONE",
      email: "EMAIL",
      customer: "CUSTOMER",
      name: "NAME",
      issuerDetails: "Issuer details",
      issuerTaxId: "Agency tax ID",
      issuerIban: "IBAN",
      clientCode: "Customer code",
      clientTaxId: "Customer tax ID",
      reference: "Ref.",
      description: "DESCRIPTION",
      quantity: "QTY",
      unit: "UNIT",
      price: "UNIT PRICE",
      total: "TOTAL",
      items: "Services",
      subtotal: "Subtotal",
      discount: "Discount",
      tax: "VAT",
      taxRate: "VAT (%)",
      fiscalStamp: "Fiscal stamp",
      amountInWords: "Amount in words",
      payable: "Total to pay",
      paymentMethod: "Payment method",
      paymentPlaceholder: "e.g. Bank transfer",
      mentions: "Notes",
      mentionsPlaceholder: "e.g. Bank details, late payment terms...",
      signature: "STAMP AND SIGNATURE",
      add: "Add a service",
      print: "Print / PDF",
      save: "Save invoice",
      saved: "Invoice saved",
      nextNumber: "Next number",
      placeholder: "Full name",
    },
    ar: {
      title: "فاتورة",
      subtitle: "وثيقة محاسبية",
      invoiceDetails: "تفاصيل الفاتورة",
      invoiceOptions: "الإجمالي والملاحظات",
      number: "رقم الفاتورة",
      date: "التاريخ",
      due: "تاريخ الاستحقاق",
      dueDateLabel: "تاريخ استحقاق الدفع",
      currency: "العملة",
      issuer: "المُصدر",
      agency: "الوكالة",
      taxId: "المعرف الجبائي",
      taxIdValue: "1890410/Z",
      address: "العنوان",
      phone: "الهاتف",
      email: "البريد الإلكتروني",
      customer: "الحريف",
      name: "الاسم",
      issuerDetails: "بيانات الجهة المصدرة",
      issuerTaxId: "المعرف الجبائي للوكالة",
      issuerIban: "رقم الحساب الدولي IBAN",
      clientCode: "رمز الحريف",
      clientTaxId: "المعرف الجبائي للحريف",
      reference: "المرجع",
      description: "الوصف",
      quantity: "الكمية",
      unit: "الوحدة",
      price: "السعر",
      total: "المجموع",
      items: "الخدمات",
      subtotal: "المجموع الفرعي",
      discount: "التخفيض",
      tax: "الأداء على القيمة المضافة",
      taxRate: "نسبة الأداء (%)",
      fiscalStamp: "الطابع الجبائي",
      amountInWords: "المبلغ بالحروف",
      payable: "المبلغ الجملي",
      paymentMethod: "طريقة الدفع",
      paymentPlaceholder: "مثال: تحويل بنكي",
      mentions: "ملاحظات",
      mentionsPlaceholder: "مثال: بيانات البنك، شروط التأخير...",
      signature: "الختم والإمضاء",
      add: "إضافة خدمة",
      print: "طباعة / PDF",
      save: "حفظ الفاتورة",
      saved: "تم حفظ الفاتورة",
      nextNumber: "الرقم التالي",
      placeholder: "الاسم واللقب",
    },
  };

  const t = labels[language] || labels.fr;

  const subtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );

  const discountAmount = Math.min(subtotal, Math.max(0, Number(discount) || 0));
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = taxableAmount * (Math.max(0, Number(taxRate) || 0) / 100);
  const total = taxableAmount + taxAmount;

  const updateItem = (index, field, value) => {
    setItems((previous) =>
      previous.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  const addItem = () => {
    setItems((previous) => [
      ...previous,
      createEmptyInvoiceItem(),
    ]);
  };

  const removeItem = (index) => {
    setItems((previous) => previous.filter((_, i) => i !== index));
  };

  const money = (value) =>
    `${Number(value).toLocaleString("fr-TN", {
      minimumFractionDigits: currency === "DT" ? 3 : 2,
      maximumFractionDigits: currency === "DT" ? 3 : 2,
    })} ${currency}`;

  const saveInvoice = async () => {
    const isNewInvoice = !savedDocumentId;
    const saved = await onSave({
      type: "invoice",
      number: invoiceNumber.trim(),
      clientId: selectedClientId,
      client: client.name,
      date: invoiceDate,
      amount: Number(total.toFixed(3)),
      status: document?.status || "pending",
      payload: {
        dueDate,
        currency,
        client,
        items,
        discount,
        taxRate,
        issuerTaxId,
        issuerIban,
        fiscalStamp,
        amountInWords,
        paymentMethod,
        mentions,
      },
    }, savedDocumentId);
    if (saved) {
      if (isNewInvoice) {
        setInvoiceNumber(saved.nextNumber || "");
        setSavedDocumentId("");
        setInvoiceDate(new Date().toISOString().split("T")[0]);
        setClient({ ...emptyInvoiceClient });
        setSelectedClientId("");
        setItems([createEmptyInvoiceItem()]);
        setDueDate("");
        setCurrency("DT");
        setDiscount(0);
        setTaxRate(0);
        setIssuerTaxId("");
        setIssuerIban("");
        setFiscalStamp(0);
        setAmountInWords("");
        setPaymentMethod("");
        setMentions("");
        setSaveNotice(`${t.saved} ${saved.number}. ${t.nextNumber}: ${saved.nextNumber}`);
      } else {
        setSavedDocumentId(saved.id);
        setSaveNotice(`${t.saved} ${saved.number}.`);
      }
    } else {
      setSaveNotice("");
    }
  };

  return (
    <div className={`invoice-module ${language === "ar" ? "rtl" : ""}`}>

      <div className="invoice-toolbar no-print">
        <button className="invoice-print" onClick={() => window.print()}>
          ↓ {t.print}
        </button>
        <button className="invoice-print" type="button" onClick={saveInvoice} disabled={!invoiceNumber}>
          {t.save}
        </button>
        {saveNotice && <span role="status">{saveNotice}</span>}
        {saveNotice && (
          <button className="history-open" type="button" onClick={onViewArchive}>
            {archiveLabel}
          </button>
        )}
        {numberError && <p role="alert">{numberError}</p>}
      </div>

      <div className="invoice-editor no-print">
        <h3>{t.invoiceDetails}</h3>

        <div className="editor-grid invoice-details-grid">
          <label>
            {t.number}
            <input
              value={invoiceNumber}
              readOnly
            />
          </label>

          <label>
            {t.date}
            <input
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
            />
          </label>

          <label>
            {t.dueDateLabel}
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </label>

          <label>
            {t.currency}
            <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
              <option value="DT">DT (TND)</option>
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
            </select>
          </label>
        </div>

        <h3>{t.issuerDetails}</h3>

        <div className="editor-grid invoice-issuer-grid">
          <label>
            {t.issuerTaxId}
            <input
              value={issuerTaxId}
              onChange={(event) => setIssuerTaxId(event.target.value)}
            />
          </label>

          <label>
            {t.issuerIban}
            <input
              value={issuerIban}
              onChange={(event) => setIssuerIban(event.target.value)}
            />
          </label>
        </div>

        <h3>{t.customer}</h3>

        <div className="editor-grid invoice-client-grid">
          <ClientSelector
            clients={clients}
            language={language}
            value={selectedClientId}
            onChange={selectClient}
          />
          <label className="wide-field">
            {t.name}
            <input
              placeholder={t.placeholder}
              value={client.name}
              onChange={(e) => {
                setSelectedClientId("");
                setClient({ ...client, name: e.target.value });
              }}
            />
          </label>

          <label className="wide-field">
            {t.address}
            <input
              placeholder={t.address}
              value={client.address}
              onChange={(e) => {
                setSelectedClientId("");
                setClient({ ...client, address: e.target.value });
              }}
            />
          </label>

          <label>
            {t.clientCode}
            <input
              value={client.code}
              onChange={(event) => {
                setSelectedClientId("");
                setClient({ ...client, code: event.target.value });
              }}
            />
          </label>

          <label>
            {t.clientTaxId}
            <input
              value={client.taxId}
              onChange={(event) => {
                setSelectedClientId("");
                setClient({ ...client, taxId: event.target.value });
              }}
            />
          </label>

          <label>
            {t.phone}
            <input
              type="tel"
              placeholder="+216 ..."
              value={client.phone}
              onChange={(e) => {
                setSelectedClientId("");
                setClient({ ...client, phone: e.target.value });
              }}
            />
          </label>

          <label>
            {t.email}
            <input
              placeholder="client@email.com"
              type="email"
              value={client.email}
              onChange={(e) => {
                setSelectedClientId("");
                setClient({ ...client, email: e.target.value });
              }}
            />
          </label>
        </div>

        <h3>{t.items}</h3>

        {items.map((item, index) => (
          <div className="service-editor" key={index}>
            <label>
              {t.reference}
              <input
                value={item.reference}
                onChange={(event) =>
                  updateItem(index, "reference", event.target.value)
                }
              />
            </label>

            <label className="service-description">
              {t.description}
              <input
                value={item.description}
                onChange={(event) =>
                  updateItem(index, "description", event.target.value)
                }
              />
            </label>

            <label>
              {t.quantity}
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(event) =>
                  updateItem(index, "quantity", Math.max(1, Number(event.target.value)))
                }
              />
            </label>

            <label>
              {t.unit}
              <input
                value={item.unit}
                onChange={(event) => updateItem(index, "unit", event.target.value)}
              />
            </label>

            <label>
              {t.price}
              <input
                type="number"
                min="0"
                step="0.001"
                value={item.price}
                onChange={(event) =>
                  updateItem(index, "price", Math.max(0, Number(event.target.value)))
                }
              />
            </label>

            <button
              className="remove-service"
              type="button"
              onClick={() => removeItem(index)}
              aria-label="Supprimer la prestation"
            >
              ×
            </button>
          </div>
        ))}

        <button className="add-service" onClick={addItem}>
          + {t.add}
        </button>

        <h3>{t.invoiceOptions}</h3>

        <div className="editor-grid invoice-extra-grid">
          <label className="discount-field">
            {t.discount} ({currency})
            <input
              type="number"
              min="0"
              max={subtotal}
              value={discount}
              onChange={(e) =>
                setDiscount(Math.max(0, Math.min(subtotal, Number(e.target.value))))
              }
            />
          </label>

          <label>
            {t.taxRate}
            <input
              type="number"
              min="0"
              step="0.1"
              value={taxRate}
              onChange={(e) => setTaxRate(Math.max(0, Number(e.target.value)))}
            />
          </label>

          <label>
            {t.fiscalStamp} ({currency})
            <input
              type="number"
              min="0"
              step="0.001"
              value={fiscalStamp}
              onChange={(event) =>
                setFiscalStamp(Math.max(0, Number(event.target.value)))
              }
            />
          </label>

          <label className="full-width">
            {t.amountInWords}
            <input
              value={amountInWords}
              onChange={(event) => setAmountInWords(event.target.value)}
            />
          </label>

          <label className="full-width">
            {t.paymentMethod}
            <input
              placeholder={t.paymentPlaceholder}
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
          </label>

          <label className="full-width">
            {t.mentions}
            <textarea
              rows="3"
              placeholder={t.mentionsPlaceholder}
              value={mentions}
              onChange={(e) => setMentions(e.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="invoice-paper">

        <header className="invoice-header">
          <div className="invoice-logo">
            <img src={agency.documentLogo || logo} alt="No Limits Travels By Eya" />
          </div>

          <div className="invoice-title">
            <h1>{t.title}</h1>
            <span>{t.subtitle}</span>
          </div>
        </header>

        <div className="invoice-accent">
          <span></span>
        </div>

        <div className="invoice-meta">
          <div>
            <small>{t.number}</small>
            <strong>{invoiceNumber}</strong>
          </div>

          <div>
            <small>{t.date}</small>
            <strong>{invoiceDate.split("-").reverse().join("/")}</strong>
          </div>

          <div>
            <small>{t.due}</small>
            <strong>
              {dueDate ? dueDate.split("-").reverse().join("/") : "—"}
            </strong>
          </div>
        </div>

        <div className="invoice-parties">

          <section className="party-card">
            <h3>{t.issuer}</h3>
            <div className="party-content">
              <small>{t.agency}</small>
              <strong>{agency.companyName}</strong>

              <small>{t.taxId}</small>
              <strong>{t.taxIdValue}</strong>

              <small>{t.address}</small>
              <strong>{agency.address}</strong>

              <small>{t.phone}</small>
              <strong>{agency.phone}</strong>

              <small>{t.email}</small>
              <strong>{agency.email}</strong>
            </div>
          </section>

          <section className="party-card client-card">
            <h3>{t.customer}</h3>
            <div className="party-content">
              <small>{t.name}</small>
              <strong>{client.name || "—"}</strong>

              <small>{t.address}</small>
              <strong>{client.address || "—"}</strong>

              <small>{t.phone}</small>
              <strong>{client.phone || "—"}</strong>

              <small>{t.email}</small>
              <strong>{client.email || "—"}</strong>
            </div>
          </section>

        </div>

        <table className="invoice-table">
          <thead>
            <tr>
              <th>{t.description}</th>
              <th>{t.quantity}</th>
              <th>{t.price}</th>
              <th>{t.total}</th>
            </tr>
          </thead>

          <tbody>
            {items.map((item, index) => (
              <tr key={index}>
                <td>{item.description || "—"}</td>
                <td>{item.quantity}</td>
                <td>{money(item.price)}</td>
                <td>{money(item.quantity * item.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="invoice-totals">
          <div>
            <span>{t.subtotal}</span>
            <strong>{money(subtotal)}</strong>
          </div>

          {discountAmount > 0 && (
            <div>
              <span>{t.discount}</span>
              <strong>- {money(discountAmount)}</strong>
            </div>
          )}

          <div>
            <span>{t.tax} ({Number(taxRate) || 0}%)</span>
            <strong>{money(taxAmount)}</strong>
          </div>

          <div className="grand-total">
            <strong>{t.payable}</strong>
            <strong>{money(total)}</strong>
          </div>
        </div>

        <section className="invoice-extra-info">
          <div>
            <small>{t.paymentMethod}</small>
            <strong>{paymentMethod || "—"}</strong>
          </div>
          <div>
            <small>{t.mentions}</small>
            <p>{mentions || "—"}</p>
          </div>
        </section>

        <div className="invoice-bottom">
          <div className="invoice-signature">
            <small>{t.signature}</small>
            {agency.invoiceStamp && <img className="document-stamp" src={agency.invoiceStamp} alt={t.signature} />}
          </div>

          <footer className="invoice-footer">
            <span>Tél. {agency.phone}</span>
            <span>{agency.email}</span>
            <span>{agency.website}</span>
          </footer>
        </div>

      </div>
    </div>
  );
}

export default Invoices;
