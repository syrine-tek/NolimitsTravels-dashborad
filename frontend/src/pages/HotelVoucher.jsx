import { useState } from "react";
import "../style/HotelVoucher.css";
import logo from "../assets/logo.png";
import ClientSelector from "../components/ClientSelector";
import { getClientFullName } from "../components/clientUtils";

const newVoucherNumber = () =>
	`VOU-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;

function HotelVoucher({ language = "fr", agency, clients = [], document, onSave, onViewArchive, archiveLabel }) {
	const translations = {
		fr: {
			title: "VOUCHER HÔTEL",
			subtitle: "BON DE RÉSERVATION",
			reservation: "Réservation",
			confirmation: "N° de confirmation",
			issueDate: "Date d'émission",
			guest: "Nom du client",
			accommodation: "Hébergement",
			accommodationPlaceholder: "1 chambre simple",
			arrival: "Date d'arrivée",
			departure: "Date de départ",
			travelers: "Voyageurs",
			travelersPlaceholder: "1 adulte",
			duration: "Durée",
			night: "nuit",
			nights: "nuits",
			hotel: "Établissement",
			hotelName: "Nom de l'établissement",
			address: "Adresse",
			phone: "Téléphone",
			email: "Email",
			photo: "Photo de l'établissement",
			photoHelp: "Facultatif, remplace la photo par défaut.",
			photoPlaceholder: "PHOTO DE L'ÉTABLISSEMENT",
			showAt: "À présenter",
			arrivalAtHotel: "À l'arrivée à l'établissement",
			conditions: "Conditions de réservation",
			signature: "CACHET ET SIGNATURE",
			downloadPdf: "Télécharger en PDF",
			save: "Enregistrer le voucher",
			saved: "Voucher enregistré.",
			defaultHotel: "Nom de l'hôtel",
			defaultName: "NOM PRÉNOM",
			conditionsList: [
				"La réservation est confirmée pour les dates indiquées. Toute modification dépend de la disponibilité de l'établissement.",
				"Le client doit présenter une pièce d'identité ou un passeport valide à l'enregistrement.",
				"Les demandes spéciales (type de lit, étage, arrivée anticipée, départ tardif) ne sont pas garanties.",
				"Le check-in commence généralement à 15 h et le check-out se fait avant 11 h, selon la politique de l'hôtel.",
				"En cas d'arrivée tardive ou de non-présentation, informez l'établissement pour éviter une annulation automatique.",
				"Les taxes locales, si applicables, peuvent être demandées par l'établissement à l'enregistrement ou au départ.",
				"Les services de l'hôtel peuvent être modifiés sans préavis pour des raisons opérationnelles ou de sécurité.",
				"Les frais personnels (appels, boissons, repas supplémentaires, blanchisserie) restent à la charge du client.",
				"Ce document confirme la réservation et doit être conservé jusqu'à la fin du séjour.",
				"Pour toute assistance, contactez {companyName} au {phone}.",
			],
		},
		en: {
			title: "HOTEL VOUCHER",
			subtitle: "BOOKING CONFIRMATION",
			reservation: "Reservation",
			confirmation: "Confirmation no.",
			issueDate: "Issue date",
			guest: "Guest name",
			accommodation: "Accommodation",
			accommodationPlaceholder: "1 single room",
			arrival: "Arrival date",
			departure: "Departure date",
			travelers: "Travelers",
			travelersPlaceholder: "1 adult",
			duration: "Duration",
			night: "night",
			nights: "nights",
			hotel: "Property",
			hotelName: "Property name",
			address: "Address",
			phone: "Phone",
			email: "Email",
			photo: "Property photo",
			photoHelp: "Optional, replaces the default image.",
			photoPlaceholder: "PROPERTY PHOTO",
			showAt: "Present at",
			arrivalAtHotel: "On arrival at the property",
			conditions: "Booking conditions",
			signature: "STAMP AND SIGNATURE",
			downloadPdf: "Download PDF",
			save: "Save voucher",
			saved: "Voucher saved.",
			defaultHotel: "Hotel name",
			defaultName: "FULL NAME",
			conditionsList: [
				"The reservation is confirmed for the dates shown. Changes are subject to property availability.",
				"Guests must present valid photo identification or a passport at check-in.",
				"Special requests (bed type, floor, early arrival, late departure) are not guaranteed.",
				"Check-in is generally from 3:00 PM and check-out before 11:00 AM, subject to hotel policy.",
				"For late arrival or a no-show, notify the property to avoid automatic cancellation.",
				"Applicable local taxes may be payable at check-in or check-out.",
				"Hotel services may change without notice for operational or safety reasons.",
				"Personal expenses (calls, drinks, extra meals, laundry) are the guest's responsibility.",
				"Keep this document as confirmation of the reservation for the duration of the stay.",
				"For assistance, contact {companyName} at {phone}.",
			],
		},
		ar: {
			title: "قسيمة فندقية",
			subtitle: "تأكيد الحجز",
			reservation: "الحجز",
			confirmation: "رقم التأكيد",
			issueDate: "تاريخ الإصدار",
			guest: "اسم الحريف",
			accommodation: "الإقامة",
			accommodationPlaceholder: "غرفة مفردة واحدة",
			arrival: "تاريخ الوصول",
			departure: "تاريخ المغادرة",
			travelers: "المسافرون",
			travelersPlaceholder: "شخص بالغ واحد",
			duration: "المدة",
			night: "ليلة",
			nights: "ليالٍ",
			hotel: "المؤسسة الفندقية",
			hotelName: "اسم المؤسسة",
			address: "العنوان",
			phone: "الهاتف",
			email: "البريد الإلكتروني",
			photo: "صورة المؤسسة",
			photoHelp: "اختياري، تستبدل الصورة الافتراضية.",
			photoPlaceholder: "صورة المؤسسة الفندقية",
			showAt: "يُقدّم لدى",
			arrivalAtHotel: "عند الوصول إلى المؤسسة",
			conditions: "شروط الحجز",
			signature: "الختم والإمضاء",
			downloadPdf: "تحميل PDF",
			save: "حفظ القسيمة",
			saved: "تم حفظ القسيمة.",
			defaultHotel: "اسم الفندق",
			defaultName: "الاسم واللقب",
			conditionsList: [
				"يؤكد الحجز للتواريخ المذكورة. تخضع أي تعديلات لتوفر المؤسسة.",
				"يجب تقديم بطاقة هوية أو جواز سفر ساري المفعول عند تسجيل الوصول.",
				"الطلبات الخاصة غير مضمونة، مثل نوع السرير أو الطابق أو الوصول المبكر أو المغادرة المتأخرة.",
				"يبدأ تسجيل الوصول عادةً من الساعة 15:00 والمغادرة قبل الساعة 11:00 وفق سياسة الفندق.",
				"عند التأخر أو عدم الحضور، يرجى إعلام المؤسسة لتجنب الإلغاء التلقائي.",
				"قد تُدفع الضرائب المحلية المطبقة عند الوصول أو المغادرة.",
				"قد تتغير خدمات الفندق دون إشعار لأسباب تشغيلية أو أمنية.",
				"النفقات الشخصية مثل المكالمات والمشروبات والوجبات الإضافية والغسيل على عاتق الحريف.",
				"يجب الاحتفاظ بهذه الوثيقة كتأكيد للحجز طوال مدة الإقامة.",
				"للمساعدة، يرجى الاتصال بـ {companyName} على {phone}.",
			],
		},
	};

	const t = translations[language] || translations.fr;
	const locale = language === "ar" ? "ar-TN" : language === "en" ? "en-GB" : "fr-FR";
	const initialData = document?.payload || {};
	const [savedDocumentId, setSavedDocumentId] = useState(document?.id || "");
	const [reservationNumber, setReservationNumber] = useState(document?.number || newVoucherNumber);
	const [saveNotice, setSaveNotice] = useState("");
	const [issueDate, setIssueDate] = useState(document?.date || (() => {
		const now = new Date();
		return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
			.toISOString()
			.slice(0, 10);
	})());
	const [guestName, setGuestName] = useState(document?.client || "");
	const [selectedClientId, setSelectedClientId] = useState(document?.clientId || "");
	const [accommodation, setAccommodation] = useState(initialData.accommodation || "1 chambre simple");
	const [arrivalDate, setArrivalDate] = useState(initialData.arrivalDate || "");
	const [departureDate, setDepartureDate] = useState(initialData.departureDate || "");
	const [travelers, setTravelers] = useState(initialData.travelers || "1 adulte");
	const [hotelName, setHotelName] = useState(initialData.hotelName || "");
	const [hotelAddress, setHotelAddress] = useState(initialData.hotelAddress || "");
	const [hotelPhone, setHotelPhone] = useState(initialData.hotelPhone || "");
	const [hotelEmail, setHotelEmail] = useState(initialData.hotelEmail || "");
	const [hotelPhoto, setHotelPhoto] = useState(initialData.hotelPhoto || "");

	const formatDate = (value) =>
		value
			? new Date(`${value}T00:00:00`).toLocaleDateString(locale)
			: "—";

	const nightCount =
		arrivalDate && departureDate
			? Math.round(
					(Date.parse(`${departureDate}T00:00:00Z`) -
						Date.parse(`${arrivalDate}T00:00:00Z`)) /
						86400000
				)
			: 0;
	const duration =
		nightCount > 0
			? `${nightCount} ${nightCount === 1 ? t.night : t.nights}`
			: "—";

	const updatePhoto = (event) => {
		const file = event.target.files?.[0];
		if (!file) return;

		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === "string") setHotelPhoto(reader.result);
		};
		reader.readAsDataURL(file);
	};

	const selectClient = (event) => {
		const selectedClient = clients.find(
			(savedClient) => savedClient.id === event.target.value
		);
		setSelectedClientId(selectedClient?.id || "");
		if (selectedClient) setGuestName(getClientFullName(selectedClient));
	};

	const conditions = t.conditionsList.map((condition) =>
		condition
			.replaceAll("{companyName}", agency.companyName)
			.replaceAll("{phone}", agency.phone)
	);

	const saveVoucher = async () => {
		const documentNumber = reservationNumber.trim() || newVoucherNumber();
		setReservationNumber(documentNumber);
		const saved = await onSave({
			type: "voucher",
			number: documentNumber,
			clientId: selectedClientId,
			client: guestName,
			date: issueDate,
			amount: null,
			status: document?.status || "generated",
			payload: {
				reservationNumber: documentNumber,
				accommodation,
				arrivalDate,
				departureDate,
				travelers,
				hotelName,
				hotelAddress,
				hotelPhone,
				hotelEmail,
				hotelPhoto,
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
		<div className={`voucher-module ${language === "ar" ? "is-rtl" : ""}`}>
			<div className="voucher-toolbar no-print">
				<button className="voucher-print" onClick={() => window.print()}>
					↓ {t.downloadPdf}
				</button>
				<button className="voucher-print" type="button" onClick={saveVoucher}>
					{t.save}
				</button>
				{saveNotice && <span role="status">{saveNotice}</span>}
				{saveNotice && (
					<button className="history-open" type="button" onClick={onViewArchive}>
						{archiveLabel}
					</button>
				)}
			</div>

			<section className="voucher-editor no-print">
				<div className="voucher-form-section">
					<h2>{t.reservation}</h2>
					<div className="voucher-fields">
						<label className="voucher-field full-width">
							<span>{t.confirmation}</span>
							<input
								value={reservationNumber}
								onChange={(event) => setReservationNumber(event.target.value)}
							/>
						</label>
						<label className="voucher-field full-width">
							<span>{t.issueDate}</span>
							<input
								type="date"
								value={issueDate}
								onChange={(event) => setIssueDate(event.target.value)}
							/>
						</label>
						<label className="voucher-field full-width">
							<span>{t.guest}</span>
							<input
								placeholder={t.defaultName}
								value={guestName}
								onChange={(event) => {
									setSelectedClientId("");
									setGuestName(event.target.value);
								}}
							/>
						</label>
						<div className="voucher-field full-width">
							<ClientSelector
								clients={clients}
								language={language}
								value={selectedClientId}
								onChange={selectClient}
							/>
						</div>
						<label className="voucher-field full-width">
							<span>{t.accommodation}</span>
							<input
								placeholder={t.accommodationPlaceholder}
								value={accommodation}
								onChange={(event) => setAccommodation(event.target.value)}
							/>
						</label>
						<label className="voucher-field">
							<span>{t.arrival}</span>
							<input
								type="date"
								value={arrivalDate}
								onChange={(event) => setArrivalDate(event.target.value)}
							/>
						</label>
						<label className="voucher-field">
							<span>{t.departure}</span>
							<input
								type="date"
								value={departureDate}
								onChange={(event) => setDepartureDate(event.target.value)}
							/>
						</label>
						<label className="voucher-field full-width">
							<span>{t.travelers}</span>
							<input
								placeholder={t.travelersPlaceholder}
								value={travelers}
								onChange={(event) => setTravelers(event.target.value)}
							/>
						</label>
					</div>
				</div>

				<div className="voucher-form-section">
					<h2>{t.hotel}</h2>
					<div className="voucher-fields">
						<label className="voucher-field full-width">
							<span>{t.hotelName}</span>
							<input
								placeholder={t.defaultHotel}
								value={hotelName}
								onChange={(event) => setHotelName(event.target.value)}
							/>
						</label>
						<label className="voucher-field full-width">
							<span>{t.address}</span>
							<input
								placeholder={t.address}
								value={hotelAddress}
								onChange={(event) => setHotelAddress(event.target.value)}
							/>
						</label>
						<label className="voucher-field">
							<span>{t.phone}</span>
							<input
								type="tel"
								placeholder="+00 000 000 000"
								value={hotelPhone}
								onChange={(event) => setHotelPhone(event.target.value)}
							/>
						</label>
						<label className="voucher-field">
							<span>{t.email}</span>
							<input
								type="email"
								placeholder="email@hotel.com"
								value={hotelEmail}
								onChange={(event) => setHotelEmail(event.target.value)}
							/>
						</label>
						<label className="voucher-field full-width">
							<span>{t.photo}</span>
							<input
								type="file"
								accept="image/png,image/jpeg"
								onChange={updatePhoto}
							/>
							<small>{t.photoHelp}</small>
						</label>
					</div>
				</div>

			</section>

			<div className="voucher-preview">
				<article className="voucher-paper">
					<header className="voucher-header">
						<img className="voucher-logo" src={agency.documentLogo || logo} alt="No Limits Travels" />
						<div className="voucher-heading">
							<h1>{t.title}</h1>
							<span>{t.subtitle}</span>
						</div>
					</header>

					<div className="voucher-accent"><span /></div>

					<div className="voucher-meta">
						<div>
							<small>{t.confirmation}</small>
							<strong>{reservationNumber || "—"}</strong>
						</div>
						<div>
							<small>{t.issueDate}</small>
							<strong>{formatDate(issueDate)}</strong>
						</div>
						<div>
							<small>{t.showAt}</small>
							<strong>{t.arrivalAtHotel}</strong>
						</div>
					</div>

					<div className="voucher-panels">
						<section className="voucher-card reservation-card">
							<h2>{t.reservation}</h2>
							<div className="voucher-card-content">
								<div className="voucher-detail full-width">
									<small>{t.guest}</small>
									<strong>{guestName || "—"}</strong>
								</div>
								<div className="voucher-detail full-width">
									<small>{t.accommodation}</small>
									<strong>{accommodation || "—"}</strong>
								</div>
								<div className="voucher-detail">
									<small>{t.arrival}</small>
									<strong>{formatDate(arrivalDate)}</strong>
								</div>
								<div className="voucher-detail">
									<small>{t.departure}</small>
									<strong>{formatDate(departureDate)}</strong>
								</div>
								<div className="voucher-detail">
									<small>{t.travelers}</small>
									<strong>{travelers || "—"}</strong>
								</div>
								<div className="voucher-detail">
									<small>{t.duration}</small>
									<strong>{duration}</strong>
								</div>
							</div>
						</section>

						<section className="voucher-card property-card">
							<h2>{t.hotel}</h2>
							<div className="voucher-hotel-image">
								{hotelPhoto ? (
									<img src={hotelPhoto} alt={hotelName || t.hotelName} />
								) : (
									<div className="voucher-photo-placeholder">{t.photoPlaceholder}</div>
								)}
							</div>
							<div className="voucher-card-content">
								<div className="voucher-detail full-width">
									<small>{t.hotelName}</small>
									<strong>{hotelName || "—"}</strong>
								</div>
								<div className="voucher-detail full-width">
									<small>{t.address}</small>
									<strong>{hotelAddress || "—"}</strong>
								</div>
								<div className="voucher-detail full-width">
									<small>{t.phone}</small>
									<strong>{hotelPhone || "—"}</strong>
								</div>
								<div className="voucher-detail full-width">
									<small>{t.email}</small>
									<strong>{hotelEmail || "—"}</strong>
								</div>
							</div>
						</section>
					</div>

					<section className="voucher-conditions">
						<h2>{t.conditions}</h2>
						<ol>
							{conditions.map((condition, index) => (
								<li key={`${index}-${condition}`}>{condition}</li>
							))}
						</ol>
					</section>

					<section className="voucher-signature">
						<small>{t.signature}</small>
						{agency.voucherStamp && <img className="document-stamp" src={agency.voucherStamp} alt={t.signature} />}
					</section>

					<footer className="voucher-footer">
						<span>Tel. {agency.phone}</span>
						<span>Email {agency.email}</span>
						<span>Web {agency.website}</span>
					</footer>
				</article>
			</div>
		</div>
	);
}

export default HotelVoucher;
