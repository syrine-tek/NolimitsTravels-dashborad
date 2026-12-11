import { useState } from "react";
import "../style/Contracts.css";
import logo from "../assets/logo.png";
import ClientSelector from "../components/ClientSelector";
import { getClientFullName } from "../components/clientUtils";

const today = () => {
	const date = new Date();
	return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
		.toISOString()
		.slice(0, 10);
};

const newContractNumber = () =>
	`CTR-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;

const numberToFrench = (value) => {
	const units = [
		"zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf",
		"dix", "onze", "douze", "treize", "quatorze", "quinze", "seize",
	];
	const belowHundred = (number) => {
		if (number < units.length) return units[number];
		if (number < 20) return `dix-${units[number - 10]}`;
		if (number < 70) {
			const tens = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante"];
			const ten = Math.floor(number / 10);
			const rest = number % 10;
			if (!rest) return tens[ten];
			return `${tens[ten]}${rest === 1 ? " et un" : `-${units[rest]}`}`;
		}
		if (number < 80) {
			const rest = number - 60;
			return rest === 11 ? "soixante et onze" : `soixante-${belowHundred(rest)}`;
		}
		if (number === 80) return "quatre-vingts";
		if (number < 100) return `quatre-vingt-${belowHundred(number - 80)}`;
		return "";
	};

	const belowThousand = (number) => {
		if (number < 100) return belowHundred(number);
		const hundreds = Math.floor(number / 100);
		const rest = number % 100;
		const prefix = hundreds === 1 ? "cent" : `${units[hundreds]} cent`;
		if (!rest) return hundreds === 1 ? prefix : `${prefix}s`;
		return `${prefix} ${belowHundred(rest)}`;
	};

	const integer = Math.floor(Math.max(0, value));
	if (integer < 1000) return belowThousand(integer);
	if (integer < 1000000) {
		const thousands = Math.floor(integer / 1000);
		const rest = integer % 1000;
		return `${thousands === 1 ? "mille" : `${belowThousand(thousands)} mille`}${rest ? ` ${belowThousand(rest)}` : ""}`;
	}
	const millions = Math.floor(integer / 1000000);
	const rest = integer % 1000000;
	return `${belowThousand(millions)} million${millions > 1 ? "s" : ""}${rest ? ` ${numberToFrench(rest)}` : ""}`;
};

function Contracts({ language = "fr", agency, clients = [], document, onSave, onViewArchive, archiveLabel }) {
	const initialData = document?.payload || {};
	const [savedDocumentId, setSavedDocumentId] = useState(document?.id || "");
	const [contractNumber] = useState(() => document?.number || newContractNumber());
	const [civilite, setCivilite] = useState(initialData.civilite || "Monsieur");
	const [numberOfPeople, setNumberOfPeople] = useState(initialData.numberOfPeople || 1);
	const [clientName, setClientName] = useState(document?.client || "");
	const [selectedClientId, setSelectedClientId] = useState(document?.clientId || "");
	const [participants, setParticipants] = useState(initialData.participants || [""]);
	const [destination, setDestination] = useState(initialData.destination || "");
	const [departureDate, setDepartureDate] = useState(initialData.departureDate || "");
	const [returnDate, setReturnDate] = useState(initialData.returnDate || "");
	const [departureAirport, setDepartureAirport] = useState(initialData.departureAirport || "");
	const [stays, setStays] = useState(initialData.stays || [{ description: "" }]);
	const [includedServices, setIncludedServices] = useState(initialData.includedServices || [""]);
	const [excludedServices, setExcludedServices] = useState(initialData.excludedServices || [""]);
	const [totalPrice, setTotalPrice] = useState(initialData.totalPrice || "");
	const [paymentSchedule, setPaymentSchedule] = useState(initialData.paymentSchedule || [
		{ description: "", amount: "" },
	]);
	const [cancellationTerms, setCancellationTerms] = useState(initialData.cancellationTerms ||
		"Non remboursable. Non modifiable."
	);
	const [city, setCity] = useState(initialData.city || "");
	const [contractDate, setContractDate] = useState(document?.date || today);
	const [saveNotice, setSaveNotice] = useState("");

	const strings = {
		fr: {
			title: "CONTRAT DE VOYAGE ORGANISÉ",
			contractForm: "Contrat de voyage",
			client: "Client",
			civility: "Civilité",
			personCount: "Nombre de personnes",
			name: "Nom et prénom du client",
			participants: "Participants",
			addParticipant: "Ajouter une ligne",
			trip: "Voyage",
			destination: "Destination",
			departure: "Date de départ",
			return: "Date de retour",
			departureAirport: "Aéroport de départ",
			stay: "Répartition du séjour",
			stayPlaceholder: "Ex. 3 nuits à Istanbul",
			services: "Prestations",
			included: "Prestations incluses",
			excluded: "Prestations non incluses",
			includedPlaceholder: "Ex. Vol aller-retour",
			excludedPlaceholder: "Ex. Dépenses personnelles",
			pricePayment: "Prix et paiement",
			totalPrice: "Prix total (DT)",
			priceWords: "Prix en lettres (auto)",
			amountPlaceholder: "Montant",
			schedulePlaceholder: "Ex. À la signature",
			addInstallment: "Ajouter une échéance",
			termsSignature: "Conditions et signature",
			cancellation: "Conditions d'annulation",
			madeAt: "Fait à",
			onDate: "Le",
			print: "Télécharger en PDF",
			save: "Enregistrer le contrat",
			saved: "Contrat enregistré.",
			remove: "Supprimer la ligne",
			between: "Entre les soussignés :",
			agreement: "Les parties conviennent de ce qui suit :",
			agency: "L'Agence de voyage :",
			agencyIntro: "{companyName}, représentée par son représentant légal, ci-après dénommée « l'Agence »,",
			and: "Et :",
			clientHeading: "Le Client :",
			clientIntro: "ci-après dénommé « le Client ». ",
			article: "Article",
			object: "Objet du contrat",
			dates: "Dates du voyage",
			inclusions: "Prestations incluses",
			exclusions: "Prestations non incluses",
			price: "Prix",
			payment: "Modalités de paiement",
			default: "Défaut de paiement",
			cancellationArticle: "Conditions d'annulation et de modification",
			responsibility: "Responsabilité de l'Agence",
			documents: "Documents de voyage",
			acceptance: "Acceptation",
			starts: "Départ",
			arrives: "Retour",
			from: "depuis",
			for: "pour",
			person: "personne(s)",
			totalIs: "Le prix total du voyage est fixé à :",
			paymentIntro: "Le règlement s'effectue comme suit :",
			paymentCommitment: "Le Client s'engage à respecter l'intégralité de l'échéancier de paiement convenu avec l'Agence.",
			paymentDefaultIntro: "Le non-paiement d'une seule des échéances prévues entraîne de plein droit :",
			paymentDefaultList: [
				"l'annulation du présent contrat par l'Agence ;",
				"la perte des sommes déjà versées, celles-ci demeurant acquises à l'Agence à titre de compensation des frais engagés et des engagements pris auprès des prestataires.",
			],
			tripBy: "Le voyage est vendu selon les conditions suivantes :",
			agencyResponsibility: "L'Agence s'engage à organiser le voyage conformément au programme convenu et à fournir les prestations mentionnées dans le présent contrat.",
			agencyLimits: "L'Agence ne pourra être tenue responsable des retards, annulations ou modifications résultant notamment :",
			agencyLimitsList: [
				"des compagnies aériennes ;",
				"des autorités administratives ou douanières ;",
				"des cas de force majeure ;",
				"des événements indépendants de sa volonté.",
			],
			travelDocuments: "Le Client s'engage à être en possession de tous les documents nécessaires au voyage (passeport, visas éventuels et autres formalités administratives).",
			deniedEntry: "Tout refus d'embarquement ou d'entrée sur le territoire d'un pays lié à des documents non conformes relève de la responsabilité exclusive du Client.",
			acceptanceText: "La signature du présent contrat vaut acceptation pleine et entière de l'ensemble de ses clauses.",
			originals: "En deux exemplaires originaux, un pour chaque partie.",
			agencySignature: "Pour l'Agence",
			clientSignature: "Pour le Client",
			representedBy: "Représentée par son représentant légal",
			signature: "Signature :",
			currencyWords: "dinars tunisiens",
			millimeWords: "millimes",
			civilityOptions: ["Monsieur", "Madame", "Société"],
		},
		en: {
			title: "ORGANIZED TRAVEL CONTRACT",
			contractForm: "Travel contract",
			client: "Client",
			civility: "Title",
			personCount: "Number of persons",
			name: "Client full name",
			participants: "Participants",
			addParticipant: "Add a participant",
			trip: "Trip",
			destination: "Destination",
			departure: "Departure date",
			return: "Return date",
			departureAirport: "Departure airport",
			stay: "Stay itinerary",
			stayPlaceholder: "e.g. 3 nights in Istanbul",
			services: "Services",
			included: "Included services",
			excluded: "Excluded services",
			includedPlaceholder: "e.g. Round-trip flight",
			excludedPlaceholder: "e.g. Personal expenses",
			pricePayment: "Price and payment",
			totalPrice: "Total price (TND)",
			priceWords: "Price in words (auto)",
			amountPlaceholder: "Amount",
			schedulePlaceholder: "e.g. On signing",
			addInstallment: "Add payment installment",
			termsSignature: "Terms and signature",
			cancellation: "Cancellation terms",
			madeAt: "Made in",
			onDate: "Date",
			print: "Download PDF",
			save: "Save contract",
			saved: "Contract saved.",
			remove: "Remove row",
			between: "Between the undersigned:",
			agreement: "The parties agree as follows:",
			agency: "The travel agency:",
			agencyIntro: "{companyName}, represented by its legal representative, hereinafter referred to as the “Agency”,",
			and: "And:",
			clientHeading: "The Client:",
			clientIntro: "hereinafter referred to as the “Client”.",
			article: "Article",
			object: "Purpose of the contract",
			dates: "Trip dates",
			inclusions: "Included services",
			exclusions: "Excluded services",
			price: "Price",
			payment: "Payment terms",
			default: "Failure to pay",
			cancellationArticle: "Cancellation and amendment terms",
			responsibility: "Agency responsibility",
			documents: "Travel documents",
			acceptance: "Acceptance",
			starts: "Departure",
			arrives: "Return",
			from: "from",
			for: "for",
			person: "person(s)",
			totalIs: "The total price of the trip is set at:",
			paymentIntro: "Payment is due as follows:",
			paymentCommitment: "The Client agrees to follow the full payment schedule agreed with the Agency.",
			paymentDefaultIntro: "Failure to pay any scheduled installment may result in:",
			paymentDefaultList: ["cancellation of this contract by the Agency;", "forfeiture of amounts already paid to compensate costs and supplier commitments."],
			tripBy: "The trip is sold under the following terms:",
			agencyResponsibility: "The Agency will organize the trip according to the agreed itinerary and provide the services listed in this contract.",
			agencyLimits: "The Agency is not responsible for delays, cancellations or changes resulting from:",
			agencyLimitsList: ["airlines;", "administrative or customs authorities;", "force majeure;", "events beyond its control."],
			travelDocuments: "The Client must hold all documents required for travel, including a passport, any required visas and administrative documents.",
			deniedEntry: "Denied boarding or entry due to invalid documents is the sole responsibility of the Client.",
			acceptanceText: "Signing this contract constitutes full acceptance of all its clauses.",
			originals: "Signed in two original copies, one for each party.",
			agencySignature: "For the Agency",
			clientSignature: "For the Client",
			representedBy: "Represented by its legal representative",
			signature: "Signature:",
			currencyWords: "Tunisian dinars",
			millimeWords: "millimes",
			civilityOptions: ["Mr.", "Ms.", "Company"],
		},
		ar: {
			title: "عقد رحلة منظمة",
			contractForm: "عقد السفر",
			client: "الحريف",
			civility: "اللقب",
			personCount: "عدد الأشخاص",
			name: "الاسم واللقب",
			participants: "المشاركون",
			addParticipant: "إضافة مشارك",
			trip: "الرحلة",
			destination: "الوجهة",
			departure: "تاريخ المغادرة",
			return: "تاريخ العودة",
			departureAirport: "مطار المغادرة",
			stay: "توزيع الإقامة",
			stayPlaceholder: "مثال: 3 ليالٍ في إسطنبول",
			services: "الخدمات",
			included: "الخدمات المشمولة",
			excluded: "الخدمات غير المشمولة",
			includedPlaceholder: "مثال: تذكرة ذهاب وإياب",
			excludedPlaceholder: "مثال: المصاريف الشخصية",
			pricePayment: "السعر والدفع",
			totalPrice: "السعر الإجمالي (د.ت)",
			priceWords: "السعر بالحروف (تلقائي)",
			amountPlaceholder: "المبلغ",
			schedulePlaceholder: "مثال: عند الإمضاء",
			addInstallment: "إضافة قسط",
			termsSignature: "الشروط والإمضاء",
			cancellation: "شروط الإلغاء",
			madeAt: "حرر بـ",
			onDate: "في تاريخ",
			print: "تحميل PDF",
			save: "حفظ العقد",
			saved: "تم حفظ العقد.",
			remove: "حذف السطر",
			between: "بين الموقعين أدناه:",
			agreement: "اتفق الطرفان على ما يلي:",
			agency: "وكالة الأسفار:",
			agencyIntro: "شركة {companyName}، ممثلة بممثلها القانوني، ويشار إليها فيما يلي بـ«الوكالة»،",
			and: "و:",
			clientHeading: "الحريف:",
			clientIntro: "ويشار إليه فيما يلي بـ«الحريف». كما يلي:",
			article: "الفصل",
			object: "موضوع العقد",
			dates: "تواريخ الرحلة",
			inclusions: "الخدمات المشمولة",
			exclusions: "الخدمات غير المشمولة",
			price: "السعر",
			payment: "شروط الدفع",
			default: "التأخر في الدفع",
			cancellationArticle: "شروط الإلغاء والتغيير",
			responsibility: "مسؤولية الوكالة",
			documents: "وثائق السفر",
			acceptance: "القبول",
			starts: "المغادرة",
			arrives: "العودة",
			from: "من",
			for: "لـ",
			person: "شخص/أشخاص",
			totalIs: "تم تحديد السعر الإجمالي للرحلة كما يلي:",
			paymentIntro: "يتم الدفع حسب الجدول التالي:",
			paymentCommitment: "يلتزم الحريف باحترام كامل جدول الدفعات المتفق عليه مع الوكالة.",
			paymentDefaultIntro: "يترتب عن عدم دفع أي قسط مستحق ما يلي:",
			paymentDefaultList: ["إلغاء هذا العقد من قبل الوكالة؛", "فقدان المبالغ المدفوعة تعويضاً عن المصاريف والتزامات مزودي الخدمات."],
			tripBy: "تم بيع الرحلة وفق الشروط التالية:",
			agencyResponsibility: "تلتزم الوكالة بتنظيم الرحلة وفق البرنامج المتفق عليه وتوفير الخدمات المذكورة في هذا العقد.",
			agencyLimits: "لا تتحمل الوكالة مسؤولية التأخير أو الإلغاء أو التغيير الناتج عن:",
			agencyLimitsList: ["شركات الطيران؛", "السلطات الإدارية أو الجمركية؛", "القوة القاهرة؛", "أحداث خارجة عن إرادتها."],
			travelDocuments: "يلتزم الحريف بحيازة جميع وثائق السفر اللازمة، بما فيها جواز السفر والتأشيرات والإجراءات الإدارية المطلوبة.",
			deniedEntry: "يتحمل الحريف وحده مسؤولية رفض السفر أو الدخول بسبب عدم مطابقة الوثائق.",
			acceptanceText: "يشكل إمضاء هذا العقد قبولاً كاملاً لجميع بنوده.",
			originals: "حرر في نسختين أصليتين، نسخة لكل طرف.",
			agencySignature: "عن الوكالة",
			clientSignature: "عن الحريف",
			representedBy: "يمثلها ممثلها القانوني",
			signature: "الإمضاء:",
			currencyWords: "دينار تونسي",
			millimeWords: "مليم",
			civilityOptions: ["السيد", "السيدة", "شركة"],
		},
	};

	const t = strings[language] || strings.fr;
	const agencyIntro = t.agencyIntro.replaceAll("{companyName}", agency.companyName || "__________");
	const locale = language === "ar" ? "ar-TN" : language === "en" ? "en-GB" : "fr-FR";
	const localizeDate = (date) =>
		date ? new Date(`${date}T00:00:00`).toLocaleDateString(locale) : "__________";
	const price = Math.max(0, Number(totalPrice) || 0);
	const wholeDinars = Math.floor(price);
	const millimes = Math.round((price - wholeDinars) * 1000);
	const priceInWords = `${numberToFrench(wholeDinars)} ${t.currencyWords}${millimes ? ` et ${numberToFrench(millimes)} ${t.millimeWords}` : ""}`;

	const updateRows = (setter, rows, index, value, key) => {
		setter(rows.map((row, rowIndex) =>
			rowIndex === index
				? typeof row === "string" ? value : { ...row, [key]: value }
				: row
		));
	};

	const addStringRow = (setter, rows) => setter([...rows, ""]);
	const removeRow = (setter, rows, index) => {
		setter(rows.length > 1 ? rows.filter((_, rowIndex) => rowIndex !== index) : rows);
	};
	const validParticipants = participants.map((name) => name.trim()).filter(Boolean);
	const participantNames = validParticipants.length ? validParticipants : ["__________"];
	const selectClient = (event) => {
		const selectedClient = clients.find(
			(savedClient) => savedClient.id === event.target.value
		);
		setSelectedClientId(selectedClient?.id || "");
		if (selectedClient) setClientName(getClientFullName(selectedClient));
	};

	const saveContract = async () => {
		const saved = await onSave({
			type: "contract",
			number: contractNumber,
			clientId: selectedClientId,
			client: clientName,
			date: contractDate,
			amount: price,
			status: document?.status || "generated",
			payload: {
				civilite,
				numberOfPeople,
				participants,
				destination,
				departureDate,
				returnDate,
				departureAirport,
				stays,
				includedServices,
				excludedServices,
				totalPrice,
				paymentSchedule,
				cancellationTerms,
				city,
			},
		}, savedDocumentId);
		if (saved) {
			setSavedDocumentId(saved.id);
			setSaveNotice(t.saved);
		} else {
			setSaveNotice("");
		}
	};

	return (
		<div className={`contract-module ${language === "ar" ? "is-rtl" : ""}`}>
			<div className="contract-toolbar no-print">
				<div className="contract-toolbar-actions">
					<button className="contract-print" onClick={() => window.print()}>
						↓ {t.print}
					</button>
					<button className="contract-print" type="button" onClick={saveContract}>
						{t.save}
					</button>
				</div>
				{saveNotice && (
					<>
						<span className="contract-save-notice" role="status">{saveNotice}</span>
						<button className="history-open" type="button" onClick={onViewArchive}>
							{archiveLabel}
						</button>
					</>
				)}
			</div>

			<section className="contract-editor no-print">
				<div className="contract-form-section">
					<h2>{t.client}</h2>
					<div className="contract-fields">
						<label>
							<span>{t.civility}</span>
							<select value={civilite} onChange={(event) => setCivilite(event.target.value)}>
								{t.civilityOptions.map((option) => <option key={option}>{option}</option>)}
							</select>
						</label>
						<label>
							<span>{t.personCount}</span>
							<input
								type="number"
								min="1"
								value={numberOfPeople}
								onChange={(event) => setNumberOfPeople(Math.max(1, Number(event.target.value)))}
							/>
						</label>
						<label className="full-width">
							<span>{t.name}</span>
							<input value={clientName} onChange={(event) => {
								setSelectedClientId("");
								setClientName(event.target.value);
							}} placeholder="Nom Prénom" />
						</label>
						<div className="full-width">
							<ClientSelector
								clients={clients}
								language={language}
								value={selectedClientId}
								onChange={selectClient}
							/>
						</div>
						<div className="contract-list-field full-width">
							<span>{t.participants}</span>
							{participants.map((participant, index) => (
								<div className="contract-list-row" key={`participant-${index}`}>
									<input
										value={participant}
										onChange={(event) => updateRows(setParticipants, participants, index, event.target.value)}
										placeholder="Nom Prénom"
									/>
									<button type="button" className="contract-remove" onClick={() => removeRow(setParticipants, participants, index)} aria-label={t.remove}>×</button>
								</div>
							))}
							<button type="button" className="contract-add" onClick={() => addStringRow(setParticipants, participants)}>+ {t.addParticipant}</button>
						</div>
					</div>
				</div>

				<div className="contract-form-section">
					<h2>{t.trip}</h2>
					<div className="contract-fields">
						<label className="full-width">
							<span>{t.destination}</span>
							<input value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="Ex. Istanbul" />
						</label>
						<label>
							<span>{t.departure}</span>
							<input type="date" value={departureDate} onChange={(event) => setDepartureDate(event.target.value)} />
						</label>
						<label>
							<span>{t.return}</span>
							<input type="date" value={returnDate} onChange={(event) => setReturnDate(event.target.value)} />
						</label>
						<label className="full-width">
							<span>{t.departureAirport}</span>
							<input value={departureAirport} onChange={(event) => setDepartureAirport(event.target.value)} placeholder="Ex. Tunis-Carthage" />
						</label>
						<div className="contract-list-field full-width">
							<span>{t.stay}</span>
							{stays.map((stay, index) => (
								<div className="contract-list-row" key={`stay-${index}`}>
									<input
										value={stay.description}
										onChange={(event) => updateRows(setStays, stays, index, event.target.value, "description")}
										placeholder={t.stayPlaceholder}
									/>
									<button type="button" className="contract-remove" onClick={() => removeRow(setStays, stays, index)} aria-label={t.remove}>×</button>
								</div>
							))}
							<button type="button" className="contract-add" onClick={() => setStays([...stays, { description: "" }])}>+ {t.addParticipant}</button>
						</div>
					</div>
				</div>

				<div className="contract-form-section">
					<h2>{t.services}</h2>
					{[
						{ label: t.included, values: includedServices, setter: setIncludedServices, placeholder: t.includedPlaceholder },
						{ label: t.excluded, values: excludedServices, setter: setExcludedServices, placeholder: t.excludedPlaceholder },
					].map((group) => (
						<div className="contract-list-field" key={group.label}>
							<span>{group.label}</span>
							{group.values.map((value, index) => (
								<div className="contract-list-row" key={`${group.label}-${index}`}>
									<input
										value={value}
										onChange={(event) => updateRows(group.setter, group.values, index, event.target.value)}
										placeholder={group.placeholder}
									/>
									<button type="button" className="contract-remove" onClick={() => removeRow(group.setter, group.values, index)} aria-label={t.remove}>×</button>
								</div>
							))}
							<button type="button" className="contract-add" onClick={() => addStringRow(group.setter, group.values)}>+ {t.addParticipant}</button>
						</div>
					))}
				</div>

				<div className="contract-form-section">
					<h2>{t.pricePayment}</h2>
					<div className="contract-fields">
						<label>
							<span>{t.totalPrice}</span>
							<input type="number" min="0" step="0.001" value={totalPrice} onChange={(event) => setTotalPrice(Math.max(0, Number(event.target.value)))} />
						</label>
						<label>
							<span>{t.priceWords}</span>
							<input value={price ? priceInWords : ""} readOnly placeholder="Automatique" />
						</label>
						<div className="contract-list-field full-width">
							<span>{t.payment}</span>
							{paymentSchedule.map((payment, index) => (
								<div className="contract-payment-row" key={`payment-${index}`}>
									<input
										value={payment.description}
										onChange={(event) => updateRows(setPaymentSchedule, paymentSchedule, index, event.target.value, "description")}
										placeholder={t.schedulePlaceholder}
									/>
									<input
										type="number"
										min="0"
										step="0.001"
										aria-label={`${t.amountPlaceholder} ${index + 1}`}
										value={payment.amount}
										onChange={(event) => updateRows(setPaymentSchedule, paymentSchedule, index, event.target.value, "amount")}
										placeholder={t.amountPlaceholder}
									/>
									<button type="button" className="contract-remove" onClick={() => removeRow(setPaymentSchedule, paymentSchedule, index)} aria-label={t.remove}>×</button>
								</div>
							))}
							<button type="button" className="contract-add" onClick={() => setPaymentSchedule([...paymentSchedule, { description: "", amount: "" }])}>+ {t.addInstallment}</button>
						</div>
					</div>
				</div>

				<div className="contract-form-section">
					<h2>{t.termsSignature}</h2>
					<label className="contract-field full-width">
						<span>{t.cancellation}</span>
						<textarea rows="3" value={cancellationTerms} onChange={(event) => setCancellationTerms(event.target.value)} />
					</label>
					<div className="contract-fields contract-date-fields">
						<label>
							<span>{t.madeAt}</span>
							<input value={city} onChange={(event) => setCity(event.target.value)} />
						</label>
						<label>
							<span>{t.onDate}</span>
							<input type="date" value={contractDate} onChange={(event) => setContractDate(event.target.value)} />
						</label>
					</div>
				</div>
			</section>

			<div className="contract-preview">
				<article className="contract-paper">
					<header className="contract-header">
						<img src={agency.documentLogo || logo} alt="No Limits Travels By Eya" />
						<div className="contract-title-rule" />
						<h1>{t.title}</h1>
					</header>

					<section className="contract-parties-intro">
						<p>{t.between}</p>
						<strong>{t.agency}</strong>
						<p>{agencyIntro}</p>
						<strong>{t.and}</strong>
						<strong>{t.clientHeading}</strong>
						<p>{civilite} {clientName || "__________"}, {t.clientIntro}</p>
						<p>{t.agreement}</p>
					</section>

					<ContractArticle number="1" title={t.object}>
						<p>{language === "en" ? "This contract covers an organized trip to" : language === "ar" ? "يهدف هذا العقد إلى تنظيم رحلة إلى" : "Le présent contrat a pour objet la vente d'un voyage organisé à destination de"} <strong>{destination || "__________"}</strong> {t.for} <strong>{numberOfPeople}</strong> {t.person}.</p>
						<ContractList label={t.participants} items={participantNames} />
					</ContractArticle>

					<ContractArticle number="2" title={t.dates}>
						<p>• {t.starts} : {localizeDate(departureDate)} {t.from} {departureAirport || "__________"}.</p>
						<p>• {t.arrives} : {localizeDate(returnDate)}.</p>
						<ContractList label={t.stay} items={stays.map((stay) => stay.description).filter(Boolean)} />
					</ContractArticle>

					<ContractArticle number="3" title={t.inclusions}>
						<p>{language === "en" ? "The Agency agrees to provide the following services:" : language === "ar" ? "تتعهد الوكالة بتوفير الخدمات التالية:" : "L'Agence s'engage à fournir les prestations suivantes :"}</p>
						<ContractList items={includedServices.filter(Boolean)} />
					</ContractArticle>

					<ContractArticle number="4" title={t.exclusions}>
						<p>{language === "en" ? "The following are not included in the trip price:" : language === "ar" ? "لا يشمل سعر الرحلة ما يلي:" : "Ne sont pas compris dans le prix du voyage :"}</p>
						<ContractList items={excludedServices.filter(Boolean)} />
					</ContractArticle>

					<ContractArticle number="5" title={t.price}>
						<p>{t.totalIs}</p>
						<p className="contract-price-line"><strong>{price ? price.toLocaleString(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 }) : "__________"} DT ({price ? priceInWords : "__________"}) pour {numberOfPeople} {t.person}.</strong></p>
					</ContractArticle>

					<ContractArticle number="6" title={t.payment}>
						<p>{t.paymentIntro}</p>
						{paymentSchedule.filter((payment) => payment.description || payment.amount).length ? (
							<ol className="contract-payment-list">
								{paymentSchedule.filter((payment) => payment.description || payment.amount).map((payment, index) => (
									<li key={`payment-preview-${index}`}>
										{payment.description || "__________"} : <strong>{payment.amount ? `${Number(payment.amount).toLocaleString(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 })} DT` : "__________"}</strong>
									</li>
								))}
							</ol>
						) : <p>__________</p>}
						<p>{t.paymentCommitment}</p>
					</ContractArticle>

					<ContractArticle number="7" title={t.default}>
						<p>{t.paymentDefaultIntro}</p>
						<ContractList items={t.paymentDefaultList} />
					</ContractArticle>

					<ContractArticle number="8" title={t.cancellationArticle}>
						<p>{t.tripBy}</p>
						<p className="contract-terms-copy"><strong>{cancellationTerms || "__________"}</strong></p>
						<p>{language === "en" ? "Any change after signature requires written acceptance by both parties." : language === "ar" ? "يستلزم أي تغيير بعد الإمضاء موافقة كتابية من الطرفين." : "Aucune modification de dates, de destination, de participants ou de prestations ne pourra être acceptée après la signature du présent contrat, sauf si elle est imposée par les autorités compétentes ou les transporteurs et acceptée par les parties."}</p>
					</ContractArticle>

					<ContractArticle number="9" title={t.responsibility}>
						<p>{t.agencyResponsibility}</p>
						<p>{t.agencyLimits}</p>
						<ContractList items={t.agencyLimitsList} />
					</ContractArticle>

					<ContractArticle number="10" title={t.documents}>
						<p>{t.travelDocuments}</p>
						<p>{t.deniedEntry}</p>
					</ContractArticle>

					<ContractArticle number="11" title={t.acceptance}>
						<p>{t.acceptanceText}</p>
						<p>{t.madeAt} : {city || "__________"}</p>
						<p>{t.onDate} : {localizeDate(contractDate)}</p>
						<p>{t.originals}</p>
						<div className="contract-signatures">
							<section>
								<strong>{t.agencySignature}</strong>
								<p>{agency.companyName}</p>
								<p>{t.representedBy}</p>
								<div className="contract-signature-box">
									{agency.contractStamp && <img className="document-stamp" src={agency.contractStamp} alt={t.agencySignature} />}
								</div>
							</section>
							<section>
								<strong>{t.clientSignature}</strong>
								<p>{civilite} {clientName || "__________"}</p>
								<p>{t.signature}</p>
								<div className="contract-signature-box" />
							</section>
						</div>
					</ContractArticle>

					<footer className="contract-footer">
						<span>{agency.companyName}</span>
						<span>{agency.phone}</span>
						<span>{agency.email}</span>
						<span>{agency.website}</span>
					</footer>
				</article>
			</div>
		</div>
	);
}

function ContractArticle({ number, title, children }) {
	return (
		<section className="contract-article">
			<h2>Article {number} – {title}</h2>
			{children}
		</section>
	);
}

function ContractList({ label, items }) {
	return (
		<div className="contract-preview-list">
			{label && <strong>{label} :</strong>}
			{items.length > 0 && (
				<ul>
					{items.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}
				</ul>
			)}
		</div>
	);
}

export default Contracts;
