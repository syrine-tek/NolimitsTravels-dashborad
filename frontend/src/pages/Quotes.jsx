import { useEffect, useState } from "react";
import "../style/Invoices.css";
import "../style/Quotes.css";
import logo from "../assets/logo.png";
import ClientSelector from "../components/ClientSelector";
import { getClientFullName } from "../components/clientUtils";
import { api } from "../api";

const emptyQuoteClient = {
	name: "",
	address: "",
	phone: "",
	email: "",
	code: "",
	taxId: "",
};

const createEmptyQuoteItem = () => ({
	reference: "",
	description: "",
	quantity: 1,
	unit: "",
	price: 0,
});

function Quotes({ language = "fr", agency, clients = [], document, onSave, onViewArchive, archiveLabel }) {
	const initialData = document?.payload || {};
	const [savedDocumentId, setSavedDocumentId] = useState(document?.id || "");
	const [quoteNumber, setQuoteNumber] = useState(document?.number || "");
	const [numberError, setNumberError] = useState("");
	const [saveNotice, setSaveNotice] = useState("");
	const [quoteDate, setQuoteDate] = useState(document?.date || new Date().toISOString().split("T")[0]);
	const [validUntil, setValidUntil] = useState(initialData.validUntil || "");
	const [currency, setCurrency] = useState(initialData.currency || "DT");
	const [client, setClient] = useState({
		...emptyQuoteClient,
		...(initialData.client || {}),
	});
	const [selectedClientId, setSelectedClientId] = useState(document?.clientId || "");
	const [issuerTaxId, setIssuerTaxId] = useState(initialData.issuerTaxId || "");
	const [issuerIban, setIssuerIban] = useState(initialData.issuerIban || "");

	const selectClient = (event) => {
		const selectedClient = clients.find(
			(savedClient) => savedClient.id === event.target.value
		);
		setSelectedClientId(selectedClient?.id || "");
		if (selectedClient) {
			setClient({
				...emptyQuoteClient,
				name: getClientFullName(selectedClient),
				address: selectedClient.address || "",
				phone: selectedClient.phone || "",
				email: selectedClient.email || "",
			});
		}
	};
	const [items, setItems] = useState(
		(initialData.items || [createEmptyQuoteItem()]).map((item) => ({
			...createEmptyQuoteItem(),
			...item,
		}))
	);
	const [discount, setDiscount] = useState(initialData.discount || 0);
	const [taxRate, setTaxRate] = useState(initialData.taxRate || 0);
	const [conditions, setConditions] = useState(initialData.conditions ||
		"Offre soumise à disponibilité au moment de la confirmation.\nAucune réservation n'est garantie avant paiement."
	);

	useEffect(() => {
		if (document?.number) return undefined;
		let active = true;
		api.get("/documents/next-number?type=quote")
			.then(({ number }) => {
				if (active) {
					setQuoteNumber(number);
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

	const translations = {
		fr: {
			title: "DEVIS",
			subtitle: "PROPOSITION COMMERCIALE",
			quoteDetails: "Devis",
			quoteOptions: "Totaux et conditions",
			number: "N° DE DEVIS",
			date: "DATE",
			validUntil: "VALABLE JUSQU'AU",
			currency: "Devise",
			customer: "CLIENT",
			name: "NOM DU CLIENT",
			address: "ADRESSE",
			phone: "TÉLÉPHONE",
			email: "EMAIL",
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
			proposedServices: "Prestations proposées",
			add: "Ajouter une prestation",
			discount: "Remise",
			tax: "TVA",
			taxRate: "TVA (%)",
			subtotal: "Sous-total",
			estimatedTotal: "Total estimé",
			conditions: "Conditions",
			conditionsPlaceholder: "Conditions et validité de l'offre...",
			signature: "BON POUR ACCORD / SIGNATURE DU CLIENT",
			print: "Imprimer / PDF",
			placeholder: "Nom Prénom / Société",
			issuer: "ÉMETTEUR",
			agency: "AGENCE",
			currencyOptions: ["DT (TND)", "EUR", "USD"],
			save: "Enregistrer le devis",
			saved: "Devis enregistré",
			nextNumber: "Prochain numéro",
		},
		en: {
			title: "QUOTE",
			subtitle: "PRICE PROPOSAL",
			quoteDetails: "Quote details",
			quoteOptions: "Totals and terms",
			number: "QUOTE NO.",
			date: "DATE",
			validUntil: "VALID UNTIL",
			currency: "Currency",
			customer: "CLIENT",
			name: "CLIENT NAME",
			address: "ADDRESS",
			phone: "PHONE",
			email: "EMAIL",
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
			proposedServices: "Proposed services",
			add: "Add a service",
			discount: "Discount",
			tax: "VAT",
			taxRate: "VAT (%)",
			subtotal: "Subtotal",
			estimatedTotal: "Estimated total",
			conditions: "Terms and conditions",
			conditionsPlaceholder: "Offer terms and validity...",
			signature: "ACCEPTED / CLIENT SIGNATURE",
			print: "Print / PDF",
			placeholder: "Full name / Company",
			issuer: "ISSUER",
			agency: "AGENCY",
			currencyOptions: ["DT (TND)", "EUR", "USD"],
			save: "Save quote",
			saved: "Quote saved",
			nextNumber: "Next number",
		},
		ar: {
			title: "عرض سعر",
			subtitle: "عرض تجاري",
			quoteDetails: "تفاصيل عرض السعر",
			quoteOptions: "الإجمالي والشروط",
			number: "رقم عرض السعر",
			date: "التاريخ",
			validUntil: "صالح إلى غاية",
			currency: "العملة",
			customer: "الحريف",
			name: "اسم الحريف",
			address: "العنوان",
			phone: "الهاتف",
			email: "البريد الإلكتروني",
			issuerDetails: "بيانات الجهة المصدرة",
			issuerTaxId: "المعرف الجبائي للوكالة",
			issuerIban: "رقم الحساب الدولي IBAN",
			clientCode: "رمز الحريف",
			clientTaxId: "المعرف الجبائي للحريف",
			reference: "المرجع",
			description: "الوصف",
			quantity: "الكمية",
			unit: "الوحدة",
			price: "سعر الوحدة",
			total: "المجموع",
			proposedServices: "الخدمات المقترحة",
			add: "إضافة خدمة",
			discount: "التخفيض",
			tax: "الأداء على القيمة المضافة",
			taxRate: "نسبة الأداء (%)",
			subtotal: "المجموع الفرعي",
			estimatedTotal: "المجموع التقديري",
			conditions: "الشروط والأحكام",
			conditionsPlaceholder: "شروط العرض وصلاحيته...",
			signature: "موافق عليه / إمضاء الحريف",
			print: "طباعة / PDF",
			placeholder: "الاسم واللقب / الشركة",
			issuer: "المُصدر",
			agency: "الوكالة",
			currencyOptions: ["DT (TND)", "EUR", "USD"],
			save: "حفظ عرض السعر",
			saved: "تم حفظ عرض السعر",
			nextNumber: "الرقم التالي",
		},
	};

	const t = translations[language] || translations.fr;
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
			previous.map((item, itemIndex) =>
				itemIndex === index ? { ...item, [field]: value } : item
			)
		);
	};

	const addItem = () => {
		setItems((previous) => [
			...previous,
			createEmptyQuoteItem(),
		]);
	};

	const removeItem = (index) => {
		setItems((previous) => previous.filter((_, itemIndex) => itemIndex !== index));
	};

	const money = (value) =>
		`${Number(value).toLocaleString("fr-TN", {
			minimumFractionDigits: currency === "DT" ? 3 : 2,
			maximumFractionDigits: currency === "DT" ? 3 : 2,
		})} ${currency}`;

	const saveQuote = async () => {
		const isNewQuote = !savedDocumentId;
		const saved = await onSave({
			type: "quote",
			number: quoteNumber.trim(),
			clientId: selectedClientId,
			client: client.name,
			date: quoteDate,
			amount: Number(total.toFixed(3)),
			status: document?.status || "pending",
			payload: {
				validUntil,
				currency,
				client,
				items,
				discount,
				taxRate,
				issuerTaxId,
				issuerIban,
				conditions,
			},
		}, savedDocumentId);
		if (saved) {
			if (isNewQuote) {
				setQuoteNumber(saved.nextNumber || "");
				setSavedDocumentId("");
				setQuoteDate(new Date().toISOString().split("T")[0]);
				setValidUntil("");
				setCurrency("DT");
				setClient({ ...emptyQuoteClient });
				setSelectedClientId("");
				setItems([createEmptyQuoteItem()]);
				setDiscount(0);
				setTaxRate(0);
				setIssuerTaxId("");
				setIssuerIban("");
				setConditions("Offre soumise à disponibilité au moment de la confirmation.\nAucune réservation n'est garantie avant paiement.");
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
		<div className={`invoice-module quote-module ${language === "ar" ? "rtl" : ""}`}>
			<div className="invoice-toolbar no-print">
				<button className="invoice-print" onClick={() => window.print()}>
					↓ {t.print}
				</button>
				<button className="invoice-print" type="button" onClick={saveQuote} disabled={!quoteNumber}>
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
				<h3>{t.quoteDetails}</h3>
				<div className="editor-grid invoice-details-grid">
					<label>
						{t.number}
						<input
							value={quoteNumber}
							readOnly
						/>
					</label>
					<label>
						{t.date}
						<input
							type="date"
							value={quoteDate}
							onChange={(event) => setQuoteDate(event.target.value)}
						/>
					</label>
					<label>
						{t.validUntil}
						<input
							type="date"
							value={validUntil}
							onChange={(event) => setValidUntil(event.target.value)}
						/>
					</label>
					<label>
						{t.currency}
						<select value={currency} onChange={(event) => setCurrency(event.target.value)}>
							<option value="DT">{t.currencyOptions[0]}</option>
							<option value="EUR">{t.currencyOptions[1]}</option>
							<option value="USD">{t.currencyOptions[2]}</option>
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
							onChange={(event) => {
								setSelectedClientId("");
								setClient({ ...client, name: event.target.value });
							}}
						/>
					</label>
					<label className="wide-field">
						{t.address}
						<input
							placeholder={t.address}
							value={client.address}
							onChange={(event) => {
								setSelectedClientId("");
								setClient({ ...client, address: event.target.value });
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
							onChange={(event) => {
								setSelectedClientId("");
								setClient({ ...client, phone: event.target.value });
							}}
						/>
					</label>
					<label>
						{t.email}
						<input
							type="email"
							placeholder="client@email.com"
							value={client.email}
							onChange={(event) => {
								setSelectedClientId("");
								setClient({ ...client, email: event.target.value });
							}}
						/>
					</label>
				</div>

				<h3>{t.proposedServices}</h3>
				{items.map((item, index) => (
					<div className="service-editor" key={index}>
						<label>
							{t.reference}
							<input
								value={item.reference}
								onChange={(event) => updateItem(index, "reference", event.target.value)}
							/>
						</label>
						<label className="service-description">
							{t.description}
							<input
								value={item.description}
								onChange={(event) => updateItem(index, "description", event.target.value)}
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
							aria-label={language === "fr" ? "Supprimer la prestation" : "Remove service"}
						>
							×
						</button>
					</div>
				))}
				<button className="add-service" onClick={addItem}>
					+ {t.add}
				</button>

				<h3>{t.quoteOptions}</h3>
				<div className="editor-grid invoice-extra-grid">
					<label className="discount-field">
						{t.discount} ({currency})
						<input
							type="number"
							min="0"
							max={subtotal}
							value={discount}
							onChange={(event) =>
								setDiscount(Math.max(0, Math.min(subtotal, Number(event.target.value))))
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
							onChange={(event) => setTaxRate(Math.max(0, Number(event.target.value)))}
						/>
					</label>
					<label className="full-width">
						{t.conditions}
						<textarea
							rows="4"
							placeholder={t.conditionsPlaceholder}
							value={conditions}
							onChange={(event) => setConditions(event.target.value)}
						/>
					</label>
				</div>
			</div>

			<div className="invoice-paper quote-paper">
				<header className="invoice-header">
					<div className="invoice-logo">
						<img src={agency.documentLogo || logo} alt="No Limits Travels By Eya" />
					</div>
					<div className="invoice-title">
						<h1>{t.title}</h1>
						<span>{t.subtitle}</span>
					</div>
				</header>

				<div className="invoice-accent"><span /></div>

				<div className="invoice-meta">
					<div>
						<small>{t.number}</small>
						<strong>{quoteNumber}</strong>
					</div>
					<div>
						<small>{t.date}</small>
						<strong>{quoteDate.split("-").reverse().join("/")}</strong>
					</div>
					<div>
						<small>{t.validUntil}</small>
						<strong>{validUntil ? validUntil.split("-").reverse().join("/") : "—"}</strong>
					</div>
				</div>

				<div className="invoice-parties">
					<section className="party-card">
						<h3>{t.issuer}</h3>
						<div className="party-content">
							<small>{t.agency}</small>
							<strong>{agency.companyName}</strong>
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
						<strong>{t.estimatedTotal}</strong>
						<strong>{money(total)}</strong>
					</div>
				</div>

				<section className="invoice-extra-info quote-conditions">
					<div>
						<small>{t.conditions}</small>
						<p>{conditions || "—"}</p>
					</div>
				</section>

				<div className="invoice-bottom">
					<div className="invoice-signature">
						<small>{t.signature}</small>
						{agency.quoteStamp && <img className="document-stamp" src={agency.quoteStamp} alt={t.signature} />}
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

export default Quotes;
