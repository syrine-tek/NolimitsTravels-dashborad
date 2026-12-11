
import { useEffect, useState } from "react";
import "./index.css";
import Clients from "./pages/Clients";
import Reservations from "./pages/Reservations";
import Cashbook from "./pages/Cashbook";
import Invoices from "./pages/Invoices";
import Quotes from "./pages/Quotes";
import HotelVoucher from "./pages/HotelVoucher";
import Contracts from "./pages/Contracts";
import History from "./pages/History";
import Settings from "./pages/Settings";
import { api } from "./api";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import AdminLogin from "./pages/AdminLogin";
import fr from "./i18n/fr.json";
import en from "./i18n/en.json";
import ar from "./i18n/ar.json";
const translations = { fr, en, ar };

const emptyAgencySettings = {
  companyName: "",
  address: "",
  phone: "",
  email: "",
  website: "",
  documentLogo: "",
  invoiceStamp: "",
  quoteStamp: "",
  voucherStamp: "",
  contractStamp: "",
};

const loadLanguage = () => {
  try {
    const savedLanguage = window.localStorage.getItem("no-limits-language");
    return translations[savedLanguage] ? savedLanguage : "fr";
  } catch {
    return "fr";
  }
};

const readLegacyValue = (key, fallback) => {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
};

const clientKey = (client) =>
  [
    client.firstName || "",
    client.lastName || "",
    (client.email || "").toLocaleLowerCase(),
    client.phone || "",
  ].join("|").toLocaleLowerCase();

const clientNameKey = (client) =>
  `${client.firstName || ""} ${client.lastName || ""}`.trim().toLocaleLowerCase();

const reservationKey = (reservation) =>
  JSON.stringify([
    reservation.confirmationNumber || "",
    reservation.clientId || "",
    reservation.type || "",
    reservation.startDate || "",
    reservation.endDate || "",
  ]);

const cashbookKey = (entry) =>
  JSON.stringify([
    entry.date,
    entry.type,
    entry.category,
    entry.description || "",
    entry.person || "",
    entry.paymentMethod || "",
    Number(entry.amount),
  ]);

const displayDate = (value, language) => {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(language === "ar" ? "ar-TN" : language === "en" ? "en-GB" : "fr-FR");
};

const displayAmount = (value, language) => {
  if (value === "" || value === null || value === undefined || !Number.isFinite(Number(value))) return "—";
  const currency = language === "en" ? "TND" : language === "ar" ? "د.ت" : "DT";
  return `${Number(value).toLocaleString(language === "ar" ? "ar-TN" : language === "en" ? "en-GB" : "fr-TN", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  })} ${currency}`;
};

function App() {
  const [language, setLanguage] = useState(loadLanguage);
  const [activePage, setActivePage] = useState("dashboard");
  const [documentsOpen, setDocumentsOpen] = useState(true);
  const [agencySettings, setAgencySettings] = useState(emptyAgencySettings);
  const [clients, setClients] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [cashbookEntries, setCashbookEntries] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [authenticated, setAuthenticated] = useState(api.hasSession);
  const [loading, setLoading] = useState(api.hasSession);
  const [apiError, setApiError] = useState("");
  const [loginError, setLoginError] = useState("");

  useEffect(() => {
    const handleAuthExpired = () => {
      setAuthenticated(false);
      setLoading(false);
      setClients([]);
      setReservations([]);
      setCashbookEntries([]);
      setDocuments([]);
      setAgencySettings(emptyAgencySettings);
      setSelectedDocument(null);
      setApiError("");
    };

    window.addEventListener("no-limits-auth-expired", handleAuthExpired);
    return () => window.removeEventListener("no-limits-auth-expired", handleAuthExpired);
  }, []);

  useEffect(() => {
    if (!authenticated) return undefined;

    let active = true;

    const loadData = async () => {
      try {
        let [savedClients, savedReservations, savedCashbook, savedDocuments, savedSettings] =
          await Promise.all([
            api.get("/clients"),
            api.get("/reservations"),
            api.get("/cashbook"),
            api.get("/documents"),
            api.get("/settings"),
          ]);

        const legacyClients = readLegacyValue("no-limits-clients", []);
        const legacyReservations = readLegacyValue("no-limits-reservations", []);
        const legacyCashbook = readLegacyValue("no-limits-cashbook", []);
        const legacySettings = readLegacyValue("no-limits-agency-settings", null);
        const clientIdMap = new Map();
        const legacyDataComplete = { clients: true, reservations: true, cashbook: true };

        for (const client of Array.isArray(legacyClients) ? legacyClients : []) {
          let current = savedClients.find((item) => clientKey(item) === clientKey(client));
          if (!current) {
            current = await api.post("/clients", client);
            savedClients = [...savedClients, current];
          }
          if (client.id) clientIdMap.set(client.id, current.id);
        }

        const currentClientsByName = new Map(savedClients.map((client) => [clientNameKey(client), client.id]));
        const existingReservationKeys = new Set(savedReservations.map(reservationKey));
        for (const reservation of Array.isArray(legacyReservations) ? legacyReservations : []) {
          const mappedClientId = clientIdMap.get(reservation.clientId) ||
            (savedClients.some((client) => client.id === reservation.clientId)
              ? reservation.clientId
              : currentClientsByName.get((reservation.clientName || "").trim().toLocaleLowerCase()));
          if (!mappedClientId) {
            legacyDataComplete.reservations = false;
            continue;
          }
          const normalizedReservation = {
            ...reservation,
            clientId: mappedClientId,
            type: reservation.type && reservation.type.startsWith("hotel-")
              ? "hotel"
              : reservation.type,
          };
          if (!existingReservationKeys.has(reservationKey(normalizedReservation))) {
            const created = await api.post("/reservations", normalizedReservation);
            savedReservations = [created, ...savedReservations];
            existingReservationKeys.add(reservationKey(normalizedReservation));
          }
        }

        const existingCashbookKeys = new Set(savedCashbook.map(cashbookKey));
        for (const entry of Array.isArray(legacyCashbook) ? legacyCashbook : []) {
          if (!existingCashbookKeys.has(cashbookKey(entry))) {
            const created = await api.post("/cashbook", entry);
            savedCashbook = [created, ...savedCashbook];
            existingCashbookKeys.add(cashbookKey(entry));
          }
        }

        if (!savedSettings && legacySettings && typeof legacySettings === "object") {
          savedSettings = await api.put("/settings", legacySettings);
        }

        try {
          if (legacyDataComplete.clients) window.localStorage.removeItem("no-limits-clients");
          if (legacyDataComplete.reservations) window.localStorage.removeItem("no-limits-reservations");
          if (legacyDataComplete.cashbook) window.localStorage.removeItem("no-limits-cashbook");
          window.localStorage.removeItem("no-limits-agency-settings");
        } catch {
          // Successfully migrated data remains available in the backend.
        }

        if (!active) return;
        setClients(savedClients);
        setReservations(savedReservations);
        setCashbookEntries(savedCashbook);
        setDocuments(savedDocuments);
        setAgencySettings({ ...emptyAgencySettings, ...(savedSettings || {}) });
        setApiError("");
      } catch (error) {
        if (active && error.status === 401) setAuthenticated(false);
        else if (active) setApiError(error.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();
    return () => {
      active = false;
    };
  }, [authenticated]);

  useEffect(() => {
    if (!authenticated || loading || (activePage !== "history" && activePage !== "documents")) return undefined;
    let active = true;
    api.get("/documents")
      .then((savedDocuments) => {
        if (active) setDocuments(savedDocuments);
      })
      .catch((error) => {
        if (active) setApiError(error.message);
      });
    return () => {
      active = false;
    };
  }, [activePage, authenticated, loading]);

  const t = translations[language];
  const isArabic = language === "ar";
  const handleLanguageChange = (nextLanguage) => {
    setLanguage(nextLanguage);
    try {
      window.localStorage.setItem("no-limits-language", nextLanguage);
    } catch {
      // The language still changes for this session if storage is unavailable.
    }
  };
  const logoutLabel = {
    fr: "Se déconnecter",
    en: "Sign out",
    ar: "تسجيل الخروج",
  }[language];

  const handleLogin = async (email, password) => {
    setLoginError("");
    try {
      await api.login(email, password);
      setAuthenticated(true);
      setLoading(true);
      return true;
    } catch (error) {
      setLoginError(error.message);
      return false;
    }
  };

  const handleLogout = () => {
    api.logout();
    setAuthenticated(false);
    setLoading(false);
    setClients([]);
    setReservations([]);
    setCashbookEntries([]);
    setDocuments([]);
    setAgencySettings(emptyAgencySettings);
    setSelectedDocument(null);
    setLoginError("");
    setApiError("");
    setActivePage("dashboard");
  };

  if (!authenticated) {
    return (
      <AdminLogin
        language={language}
        onLanguageChange={handleLanguageChange}
        onSubmit={handleLogin}
        error={loginError}
      />
    );
  }

  const navigateToPage = (page) => {
    setSelectedDocument(null);
    setActivePage(page);
  };

  const openSavedDocument = async (document) => {
    try {
      if (document.hasAttachment || document.attachment?.dataUrl) {
        const attachment = await api.get(`/documents/${document.id}/file`);
        const link = window.document.createElement("a");
        link.href = attachment.dataUrl;
        link.download = attachment.name;
        link.rel = "noopener";
        link.click();
        setApiError("");
        return;
      }
      const fullDocument = await api.get(`/documents/${document.id}`);
      setSelectedDocument(fullDocument);
      setActivePage(fullDocument.type);
      setApiError("");
    } catch (error) {
      setApiError(error.message);
    }
  };

  const previewSavedDocument = (document) =>
    api.get(`/documents/${document.id}/file`);

  const saveAgencySettings = async (nextSettings) => {
    try {
      const saved = await api.put("/settings", nextSettings);
      setAgencySettings({ ...emptyAgencySettings, ...saved });
      setApiError("");
      return true;
    } catch (error) {
      setApiError(error.message);
      return false;
    }
  };

  const resetAgencySettings = async () => {
    const saved = await saveAgencySettings(emptyAgencySettings);
    if (saved) setAgencySettings({ ...emptyAgencySettings });
    return saved;
  };

  const saveClient = async (client, id) => {
    try {
      const saved = id
        ? await api.put(`/clients/${id}`, client)
        : await api.post("/clients", client);
      setClients((current) =>
        id ? current.map((item) => item.id === id ? saved : item) : [saved, ...current]
      );
      setApiError("");
      return true;
    } catch (error) {
      setApiError(error.message);
      return false;
    }
  };

  const deleteClient = async (id) => {
    try {
      await api.delete(`/clients/${id}`);
      setClients((current) => current.filter((item) => item.id !== id));
      setApiError("");
      return true;
    } catch (error) {
      setApiError(error.message);
      return false;
    }
  };

  const saveReservation = async (reservation, id) => {
    try {
      const saved = id
        ? await api.put(`/reservations/${id}`, reservation)
        : await api.post("/reservations", reservation);
      setReservations((current) =>
        id ? current.map((item) => item.id === id ? saved : item) : [saved, ...current]
      );
      setApiError("");
      return true;
    } catch (error) {
      setApiError(error.message);
      return false;
    }
  };

  const deleteReservation = async (id) => {
    try {
      await api.delete(`/reservations/${id}`);
      setReservations((current) => current.filter((item) => item.id !== id));
      setApiError("");
      return true;
    } catch (error) {
      setApiError(error.message);
      return false;
    }
  };

  const saveCashbookEntry = async (entry, id) => {
    try {
      const saved = id
        ? await api.put(`/cashbook/${id}`, entry)
        : await api.post("/cashbook", entry);
      setCashbookEntries((current) =>
        id ? current.map((item) => item.id === id ? saved : item) : [saved, ...current]
      );
      setApiError("");
      return true;
    } catch (error) {
      setApiError(error.message);
      return false;
    }
  };

  const deleteCashbookEntry = async (id) => {
    try {
      await api.delete(`/cashbook/${id}`);
      setCashbookEntries((current) => current.filter((item) => item.id !== id));
      setApiError("");
      return true;
    } catch (error) {
      setApiError(error.message);
      return false;
    }
  };

  const saveDocument = async (document, id = "") => {
    try {
      const saved = id
        ? await api.put(`/documents/${id}`, document)
        : await api.post("/documents", document);
      const listRecord = saved.attachment?.dataUrl
        ? {
            ...saved,
            hasAttachment: true,
            attachment: {
              name: saved.attachment.name,
              mimeType: saved.attachment.mimeType,
            },
          }
        : saved;
      setDocuments((current) =>
        id
          ? current.map((item) => item.id === id ? listRecord : item)
          : [listRecord, ...current]
      );
      setApiError("");
      return saved;
    } catch (error) {
      setApiError(error.message);
      return null;
    }
  };

  const deleteDocument = async (id) => {
    try {
      await api.delete(`/documents/${id}`);
      setDocuments((current) => current.filter((item) => item.id !== id));
      if (selectedDocument?.id === id) {
        setSelectedDocument(null);
        setActivePage("history");
      }
      setApiError("");
      return true;
    } catch (error) {
      setApiError(error.message);
      return false;
    }
  };

  const documentTypes = [
    { id: "invoice", icon: "▧", label: t.invoice },
    { id: "quote", icon: "▤", label: t.quote },
    { id: "voucher", icon: "⌂", label: t.voucher },
    { id: "contract", icon: "▣", label: t.contract }
  ];
  const archiveDocumentTypes = [
    ...documentTypes,
    { id: "other", label: t.other }
  ];

  const stats = [
    { label: t.total, value: String(documents.length), icon: "▤" },
    { label: t.customers, value: String(clients.length), icon: "♙" },
    { label: t.invoices, value: String(documents.filter((item) => item.type === "invoice").length), icon: "▧" },
    { label: t.quotes, value: String(documents.filter((item) => item.type === "quote").length), icon: "▤" }
  ];

  const pageTitles = {
    dashboard: t.dashboard,
    documents: t.documents,
    clients: t.clients,
    reservations: t.reservations,
    cashbook: t.cashbook,
    history: t.history,
    settings: t.settings,
    invoice: t.invoice,
    quote: t.quote,
    voucher: t.voucher,
    contract: t.contract
  };

  const selectedTitle = pageTitles[activePage] || t.dashboard;

  return (
    <div className="app-layout" dir={isArabic ? "rtl" : "ltr"}>
      <Sidebar
        translations={t}
        activePage={activePage}
        onNavigate={navigateToPage}
        documentsOpen={documentsOpen}
        onToggleDocuments={() => setDocumentsOpen((isOpen) => !isOpen)}
        documentTypes={documentTypes}
      />

      <div className="main-content">
        <Navbar
          title={selectedTitle}
          language={language}
          onLanguageChange={handleLanguageChange}
          translations={t}
        />

        <main className="dashboard-content">
          <div className="page-heading">
            <div>
              <span className="eyebrow">{agencySettings.companyName.toUpperCase()}</span>
              <h1>{selectedTitle}</h1>
              <p>{t.subtitle}</p>
            </div>
            <div className="page-heading-actions">
              <span className="today-date">
                {new Date().toLocaleDateString(
                  language === "ar" ? "ar-TN" : language === "en" ? "en-GB" : "fr-FR",
                  { day: "numeric", month: "long", year: "numeric" }
                )}
              </span>
              <button type="button" className="logout-button" onClick={handleLogout}>
                {logoutLabel}
              </button>
            </div>
          </div>

          {loading ? (
            <p role="status">Loading data…</p>
          ) : (
            <>
          {apiError && <p className="clients-storage-error" role="alert">{apiError}</p>}

          {activePage === "clients" ? (
            <Clients
              language={language}
              clients={clients}
              onSave={saveClient}
              onDelete={deleteClient}
            />
          ) : activePage === "reservations" ? (
            <Reservations
              language={language}
              clients={clients}
              reservations={reservations}
              onSave={saveReservation}
              onDelete={deleteReservation}
              onNavigate={navigateToPage}
            />
          ) : activePage === "cashbook" ? (
            <Cashbook
              language={language}
              entries={cashbookEntries}
              clients={clients}
              onSave={saveCashbookEntry}
              onDelete={deleteCashbookEntry}
            />
          ) : activePage === "invoice" ? (
            <Invoices language={language} agency={agencySettings} clients={clients} document={selectedDocument} onSave={saveDocument} onViewArchive={() => navigateToPage("history")} archiveLabel={t.viewArchive} />
          ) : activePage === "quote" ? (
            <Quotes language={language} agency={agencySettings} clients={clients} document={selectedDocument} onSave={saveDocument} onViewArchive={() => navigateToPage("history")} archiveLabel={t.viewArchive} />
          ) : activePage === "voucher" ? (
            <HotelVoucher language={language} agency={agencySettings} clients={clients} document={selectedDocument} onSave={saveDocument} onViewArchive={() => navigateToPage("history")} archiveLabel={t.viewArchive} />
          ) : activePage === "contract" ? (
            <Contracts language={language} agency={agencySettings} clients={clients} document={selectedDocument} onSave={saveDocument} onViewArchive={() => navigateToPage("history")} archiveLabel={t.viewArchive} />
          ) : activePage === "history" || activePage === "documents" ? (
            <History
              documents={documents}
              documentTypes={archiveDocumentTypes}
              translations={t}
              onOpen={openSavedDocument}
              onImport={async (document) => {
                const saved = await saveDocument(document);
                return Boolean(saved);
              }}
              onPreview={previewSavedDocument}
              onDelete={deleteDocument}
            />
          ) : activePage === "settings" ? (
            <Settings
              translations={t}
              settings={agencySettings}
              defaultSettings={emptyAgencySettings}
              language={language}
              onLanguageChange={handleLanguageChange}
              onSave={saveAgencySettings}
              onReset={resetAgencySettings}
            />
          ) : activePage === "dashboard" ? (
            <>
              <section className="stats-grid">
                {stats.map(stat => (
                  <article className="stat-card" key={stat.label}>
                    <div className="stat-icon">{stat.icon}</div>
                    <div>
                      <p>{stat.label}</p>
                      <h2>{stat.value}</h2>
                    </div>
                  </article>
                ))}
              </section>

              <section className="section-block">
                <div className="section-heading">
                  <h2>{t.create}</h2>
                </div>
                <div className="quick-grid">
                  {documentTypes.map(doc => (
                    <button
                      className="quick-card"
                      key={doc.id}
                      onClick={() => navigateToPage(doc.id)}
                    >
                      <span className="quick-icon">{doc.icon}</span>
                      <strong>{doc.label}</strong>
                      <span className="quick-link">+ {t.create}</span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="section-block">
                <div className="section-heading">
                  <h2>{t.recent}</h2>
                  <button className="view-all" onClick={() => navigateToPage("history")}>
                    {t.seeAll} →
                  </button>
                </div>

                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>{t.number}</th>
                        <th>{t.type}</th>
                        <th>{t.customer}</th>
                        <th>{t.date}</th>
                        <th>{t.amount}</th>
                        <th>{t.status}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {documents.slice(0, 5).map(doc => (
                        <tr key={doc.id}>
                          <td className="reference-cell">{doc.number}</td>
                          <td>{t[doc.type]}</td>
                          <td>{doc.client}</td>
                          <td>{displayDate(doc.date, language)}</td>
                          <td>{displayAmount(doc.amount, language)}</td>
                          <td>
                            <span className={`status ${doc.status}`}>
                              {t[doc.status]}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {!documents.length && (
                        <tr><td colSpan="6">{t.noHistoryResults}</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : null}
            </>
          )}

          <footer className="dashboard-footer">
            © 2026 {agencySettings.companyName} · Your Journey. Our Priority.
          </footer>
        </main>
      </div>
    </div>
  );
}

export default App;
