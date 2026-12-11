import { useEffect, useState } from "react";
import { api } from "../api";
import "../style/Reservations.css";

const emptyReservation = () => ({
  type: "hotel",
  clientId: "",
  clientName: "",
  confirmationNumber: "",
  provider: "",
  origin: "",
  destination: "",
  startDate: "",
  endDate: "",
  travelers: "1",
  amount: "",
  paymentStatus: "unpaid",
  status: "pending",
  confirmationDate: "",
  cancellationDate: "",
  notes: "",
});

const translations = {
  fr: {
    title: "Gestion des réservations",
    subtitle: "Suivez les réservations d'hôtel et de billet de vos clients.",
    add: "Ajouter une réservation",
    edit: "Modifier la réservation",
    search: "Rechercher par client, référence, hôtel ou trajet...",
    type: "Type de réservation",
    hotel: "Réservation hôtel",
    booking: "Réservation Booking",
    flight: "Billet d'avion",
    client: "Client",
    chooseClient: "Sélectionner un client",
    addClient: "Ajouter un client",
    noClients: "Ajoutez d'abord un client pour créer une réservation.",
    reference: "Référence de réservation",
    provider: "Hôtel / prestataire",
    bookingProvider: "Plateforme / prestataire",
    airline: "Compagnie aérienne",
    hotelCity: "Ville / région",
    locationPlaceholder: "Saisissez une ville, une région ou un pays...",
    locationError: "Impossible de charger les suggestions.",
    locationEmpty: "Aucune suggestion trouvée.",
    origin: "Départ",
    destination: "Destination",
    checkIn: "Date d'arrivée",
    checkOut: "Date de départ",
    departureDate: "Date de départ",
    returnDate: "Date de retour",
    travelers: "Voyageurs / chambres",
    amount: "Montant (DT)",
    payment: "Paiement",
    paid: "Payé",
    unpaid: "Non payé",
    status: "Statut de la réservation",
    pending: "En attente",
    confirmed: "Confirmée",
    cancelled: "Annulée",
    confirmationDate: "Date de confirmation",
    cancellationDate: "Date d'annulation",
    statusDate: "Date de confirmation / annulation",
    notes: "Notes",
    notesPlaceholder: "Informations complémentaires...",
    save: "Enregistrer",
    cancelEdit: "Annuler",
    editAction: "Modifier",
    delete: "Supprimer",
    deleteConfirm: "Supprimer cette réservation ?",
    listTitle: "Réservations",
    listDate: "Dates",
    actions: "Actions",
    noResults: "Aucune réservation ne correspond à la recherche.",
    empty: "Aucune réservation enregistrée.",
  },
  en: {
    title: "Reservation management",
    subtitle: "Track your clients' hotel and flight bookings.",
    add: "Add a reservation",
    edit: "Edit reservation",
    search: "Search client, reference, hotel, or route...",
    type: "Reservation type",
    hotel: "Hotel reservation",
    booking: "Booking.com reservation",
    flight: "Flight ticket",
    client: "Client",
    chooseClient: "Select a client",
    addClient: "Add a client",
    noClients: "Add a client first to create a reservation.",
    reference: "Booking reference",
    provider: "Hotel / provider",
    bookingProvider: "Platform / provider",
    airline: "Airline",
    hotelCity: "City / area",
    locationPlaceholder: "Enter a city, region, or country...",
    locationLoading: "Searching cities and regions...",
    locationError: "Unable to load suggestions.",
    locationEmpty: "No suggestions found.",
    origin: "From",
    destination: "Destination",
    checkIn: "Check-in date",
    checkOut: "Check-out date",
    departureDate: "Departure date",
    returnDate: "Return date",
    travelers: "Travelers / rooms",
    amount: "Amount (TND)",
    payment: "Payment",
    paid: "Paid",
    unpaid: "Unpaid",
    status: "Reservation status",
    pending: "Pending",
    confirmed: "Confirmed",
    cancelled: "Cancelled",
    confirmationDate: "Confirmation date",
    cancellationDate: "Cancellation date",
    statusDate: "Confirmation / cancellation date",
    notes: "Notes",
    notesPlaceholder: "Additional information...",
    save: "Save",
    cancelEdit: "Cancel",
    editAction: "Edit",
    delete: "Delete",
    deleteConfirm: "Delete this reservation?",
    listTitle: "Reservations",
    listDate: "Dates",
    actions: "Actions",
    noResults: "No reservations match your search.",
    empty: "No reservations saved.",
    storageError: "Unable to save reservations in the browser.",
  },
  ar: {
    title: "إدارة الحجوزات",
    subtitle: "تابع حجوزات الفنادق وتذاكر السفر الخاصة بالحرفاء.",
    add: "إضافة حجز",
    edit: "تعديل الحجز",
    search: "ابحث بالحريف أو المرجع أو الفندق أو المسار...",
    type: "نوع الحجز",
    hotel: "حجز فندق",
    booking: "حجز عبر Booking",
    flight: "تذكرة طيران",
    client: "الحريف",
    chooseClient: "اختر حريفاً",
    addClient: "إضافة حريف",
    noClients: "أضف حريفاً أولاً لإنشاء حجز.",
    reference: "مرجع الحجز",
    provider: "الفندق / مزود الخدمة",
    bookingProvider: "المنصة / مزود الخدمة",
    airline: "شركة الطيران",
    hotelCity: "المدينة / المنطقة",
    locationPlaceholder: "أدخل مدينة أو منطقة أو دولة...",
    locationLoading: "جارٍ البحث عن المدن والمناطق...",
    locationError: "تعذر تحميل الاقتراحات.",
    locationEmpty: "لم يتم العثور على اقتراحات.",
    origin: "الانطلاق",
    destination: "الوجهة",
    checkIn: "تاريخ الوصول",
    checkOut: "تاريخ المغادرة",
    departureDate: "تاريخ الذهاب",
    returnDate: "تاريخ العودة",
    travelers: "المسافرون / الغرف",
    amount: "المبلغ (د.ت)",
    payment: "الدفع",
    paid: "مدفوع",
    unpaid: "غير مدفوع",
    status: "حالة الحجز",
    pending: "قيد الانتظار",
    confirmed: "مؤكد",
    cancelled: "ملغى",
    confirmationDate: "تاريخ التأكيد",
    cancellationDate: "تاريخ الإلغاء",
    statusDate: "تاريخ التأكيد / الإلغاء",
    notes: "ملاحظات",
    notesPlaceholder: "معلومات إضافية...",
    save: "حفظ",
    cancelEdit: "إلغاء",
    editAction: "تعديل",
    delete: "حذف",
    deleteConfirm: "هل تريد حذف هذا الحجز؟",
    listTitle: "الحجوزات",
    listDate: "التواريخ",
    actions: "الإجراءات",
    noResults: "لا توجد حجوزات تطابق البحث.",
    empty: "لا توجد حجوزات مسجلة.",
    storageError: "تعذر حفظ الحجوزات في المتصفح.",
  },
};

const fullName = (client) =>
  [client.firstName, client.lastName].filter(Boolean).join(" ");

const formatDate = (value, locale) =>
  value ? new Date(`${value}T00:00:00`).toLocaleDateString(locale) : "—";

const getReferenceNumber = (value = "") =>
  value.trim().replace(/^ref(?:\s*:\s*|\s+)/i, "");

const formatReservationReference = (value) => {
  const referenceNumber = getReferenceNumber(value || "");
  return referenceNumber ? `Ref ${referenceNumber}` : "—";
};

const isHotelReservation = (type) =>
  type === "hotel" || type === "booking" || type.startsWith("hotel-");

const reservationTypeLabel = (type, t) => {
  if (type === "hotel" || type.startsWith("hotel-")) return t.hotel;
  if (type === "booking") return t.booking;
  return t.flight;
};

const formatAmount = (value, language, locale) => {
  if (value === "" || value === null || value === undefined || !Number.isFinite(Number(value))) {
    return "—";
  }
  const currency = language === "en" ? "TND" : language === "ar" ? "د.ت" : "DT";
  return `${Number(value).toLocaleString(locale, {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  })} ${currency}`;
};

function Reservations({
  language = "fr",
  clients = [],
  reservations = [],
  onSave,
  onDelete,
  onNavigate,
}) {
  const t = translations[language] || translations.fr;
  const locale = language === "ar" ? "ar-TN" : language === "en" ? "en-GB" : "fr-TN";
  const [form, setForm] = useState(emptyReservation);
  const [editingId, setEditingId] = useState("");
  const [search, setSearch] = useState("");
  const [locationOptions, setLocationOptions] = useState([]);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [locationSearchComplete, setLocationSearchComplete] = useState(false);

  useEffect(() => {
    let active = true;
    const query = form.destination.trim();

    if (!isHotelReservation(form.type) || query.length < 2) {
      return () => { active = false; };
    }

    const timeout = window.setTimeout(async () => {
      setLocationLoading(true);
      setLocationError("");
      try {
        const options = await api.get(`/locations?search=${encodeURIComponent(query)}`);
        if (active) {
          setLocationOptions(options);
          setLocationSearchComplete(true);
        }
      } catch (error) {
        if (active) {
          setLocationError(error.message || t.locationError);
          setLocationSearchComplete(true);
        }
      } finally {
        if (active) setLocationLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [form.destination, form.type, t.locationError]);

  const filteredReservations = reservations.filter((reservation) =>
    [
      reservation.clientName,
      reservation.confirmationNumber,
      reservation.provider,
      reservation.origin,
      reservation.destination,
    ]
      .join(" ")
      .toLocaleLowerCase()
      .includes(search.trim().toLocaleLowerCase())
  );

  const update = (field, value) =>
    setForm((previous) => ({ ...previous, [field]: value }));

  const updateDestination = (value) => {
    update("destination", value);
    setLocationOptions([]);
    setLocationLoading(false);
    setLocationError("");
    setLocationSearchComplete(false);
  };

  const resetForm = () => {
    setForm(emptyReservation());
    setEditingId("");
    setLocationOptions([]);
    setLocationLoading(false);
    setLocationError("");
    setLocationSearchComplete(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const selectedClient = clients.find((client) => client.id === form.clientId);
    if (!selectedClient) return;

    const updatedReservation = {
      ...form,
      clientName: fullName(selectedClient),
    };
    if (await onSave(updatedReservation, editingId)) resetForm();
  };

  const editReservation = (reservation) => {
    setForm({
      ...emptyReservation(),
      ...reservation,
      confirmationNumber: getReferenceNumber(reservation.confirmationNumber || ""),
      type: reservation.type.startsWith("hotel-") ? "hotel" : reservation.type,
    });
    setEditingId(reservation.id);
    setLocationOptions([]);
    setLocationLoading(false);
    setLocationError("");
    setLocationSearchComplete(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteReservation = async (id) => {
    if (!window.confirm(t.deleteConfirm)) return;
    if (await onDelete(id) && editingId === id) resetForm();
  };

  return (
    <section className={`reservations-module ${language === "ar" ? "reservations-rtl" : ""}`}>
      {clients.length ? (
        <form className="reservation-form" onSubmit={handleSubmit}>
          <h2>{editingId ? t.edit : t.add}</h2>
          <div className="reservation-form-grid">
            <label>{t.type}
              <select value={form.type} onChange={(event) => update("type", event.target.value)}>
                <option value="hotel">{t.hotel}</option>
                <option value="booking">{t.booking}</option>
                <option value="flight">{t.flight}</option>
              </select>
            </label>
            <label>{t.client}
              <select required value={form.clientId} onChange={(event) => update("clientId", event.target.value)}>
                <option value="">{t.chooseClient}</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>{fullName(client)}</option>
                ))}
              </select>
            </label>
            <label>{t.reference}
              <span className="reservation-reference-input">
                <span aria-hidden="true">Ref</span>
                <input
                  value={form.confirmationNumber}
                  onChange={(event) => update("confirmationNumber", event.target.value)}
                  placeholder="528072"
                />
              </span>
            </label>
            <label>{form.type === "hotel" ? t.provider : form.type === "booking" ? t.bookingProvider : t.airline}
              <input value={form.provider} onChange={(event) => update("provider", event.target.value)} />
            </label>
            {isHotelReservation(form.type) ? (
              <label className="reservation-location-field">{t.hotelCity}
                <input
                  list="reservation-location-options"
                  value={form.destination}
                  onChange={(event) => updateDestination(event.target.value)}
                  placeholder={t.locationPlaceholder}
                  autoComplete="off"
                />
                <datalist id="reservation-location-options">
                  {locationOptions.map((option) => (
                    <option key={option.value} value={option.value} label={option.label} />
                  ))}
                </datalist>
                {locationLoading && <span className="reservation-location-feedback" role="status">{t.locationLoading}</span>}
                {locationError && <span className="reservation-location-error" role="alert">{t.locationError} {locationError}</span>}
                {locationSearchComplete && !locationLoading && !locationError && !locationOptions.length && (
                  <span className="reservation-location-feedback" role="status">{t.locationEmpty}</span>
                )}
              </label>
            ) : (
              <>
                <label>{t.origin}<input value={form.origin} onChange={(event) => update("origin", event.target.value)} /></label>
                <label>{t.destination}<input value={form.destination} onChange={(event) => update("destination", event.target.value)} /></label>
              </>
            )}
            <label>{isHotelReservation(form.type) ? t.checkIn : t.departureDate}
              <input type="date" value={form.startDate} onChange={(event) => update("startDate", event.target.value)} />
            </label>
            <label>{isHotelReservation(form.type) ? t.checkOut : t.returnDate}
              <input type="date" value={form.endDate} onChange={(event) => update("endDate", event.target.value)} />
            </label>
            <label>{t.travelers}
              <input value={form.travelers} onChange={(event) => update("travelers", event.target.value)} />
            </label>
            <label>{t.amount}
              <input type="number" min="0" step="0.001" value={form.amount} onChange={(event) => update("amount", event.target.value)} />
            </label>
            <label>{t.payment}
              <select value={form.paymentStatus} onChange={(event) => update("paymentStatus", event.target.value)}>
                <option value="unpaid">{t.unpaid}</option>
                <option value="paid">{t.paid}</option>
              </select>
            </label>
            <label>{t.status}
              <select value={form.status} onChange={(event) => update("status", event.target.value)}>
                <option value="pending">{t.pending}</option>
                <option value="confirmed">{t.confirmed}</option>
                <option value="cancelled">{t.cancelled}</option>
              </select>
            </label>
            {form.type === "booking" && form.status === "confirmed" && (
              <label>{t.confirmationDate}
                <input type="date" value={form.confirmationDate} onChange={(event) => update("confirmationDate", event.target.value)} />
              </label>
            )}
            {form.type === "booking" && form.status === "cancelled" && (
              <label>{t.cancellationDate}
                <input type="date" value={form.cancellationDate} onChange={(event) => update("cancellationDate", event.target.value)} />
              </label>
            )}
            <label className="reservation-wide-field">{t.notes}
              <textarea rows="3" value={form.notes} onChange={(event) => update("notes", event.target.value)} placeholder={t.notesPlaceholder} />
            </label>
          </div>
          <div className="reservation-form-actions">
            <button type="submit" className="reservation-primary-button">{t.save}</button>
            {editingId && <button type="button" className="reservation-secondary-button" onClick={resetForm}>{t.cancelEdit}</button>}
          </div>
        </form>
      ) : (
        <div className="reservation-empty">
          <p>{t.noClients}</p>
          <button type="button" className="reservation-primary-button" onClick={() => onNavigate("clients")}>{t.addClient}</button>
        </div>
      )}

      <div className="reservations-list-header">
        <h2>{t.listTitle} <span>({reservations.length})</span></h2>
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.search} aria-label={t.search} />
      </div>

      {filteredReservations.length ? (
        <div className="reservations-table-wrapper">
          <table className="reservations-table">
            <thead>
              <tr>
                <th>{t.reference}</th>
                <th>{t.client}</th>
                <th>{t.type}</th>
                <th>{t.destination}</th>
                <th>{t.listDate}</th>
                <th>{t.amount}</th>
                <th>{t.payment}</th>
                <th>{t.status}</th>
                <th>{t.statusDate}</th>
                <th>{t.actions}</th>
              </tr>
            </thead>
            <tbody>
              {filteredReservations.map((reservation) => (
                <tr key={reservation.id}>
                  <td>{formatReservationReference(reservation.confirmationNumber)}</td>
                  <td>{reservation.clientName || "—"}</td>
                  <td>{reservationTypeLabel(reservation.type, t)}</td>
                  <td>{isHotelReservation(reservation.type) ? [reservation.provider, reservation.destination].filter(Boolean).join(" · ") || "—" : `${reservation.origin || "—"} → ${reservation.destination || "—"}`}</td>
                  <td>{formatDate(reservation.startDate, locale)}{reservation.endDate ? ` → ${formatDate(reservation.endDate, locale)}` : ""}</td>
                  <td>{formatAmount(reservation.amount, language, locale)}</td>
                  <td><span className={`reservation-payment-status ${reservation.paymentStatus}`}>{t[reservation.paymentStatus] || t.unpaid}</span></td>
                  <td><span className={`reservation-status ${reservation.status}`}>{t[reservation.status] || t.pending}</span></td>
                  <td>{reservation.status === "confirmed" ? formatDate(reservation.confirmationDate, locale) : reservation.status === "cancelled" ? formatDate(reservation.cancellationDate, locale) : "—"}</td>
                  <td className="reservation-actions">
                    <button type="button" onClick={() => editReservation(reservation)}>{t.editAction}</button>
                    <button type="button" className="reservation-delete-button" onClick={() => deleteReservation(reservation.id)}>{t.delete}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="reservation-empty">
          {reservations.length ? t.noResults : t.empty}
        </p>
      )}
    </section>
  );
}

export default Reservations;
