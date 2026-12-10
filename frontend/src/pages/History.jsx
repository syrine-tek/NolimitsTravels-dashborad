import { useState } from "react";
import "../style/History.css";

const normalize = (value) =>
  value
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const parseDate = (date) => new Date(`${date.slice(0, 10)}T00:00:00`).getTime();

const formatDate = (date) => {
  const parsed = new Date(`${date.slice(0, 10)}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? date : parsed.toLocaleDateString();
};

function History({ documents, documentTypes, translations, onOpen, onDelete }) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deletingId, setDeletingId] = useState("");
  const t = translations;
  const statuses = ["paid", "pending", "generated"];

  const filteredDocuments = documents
    .filter((document) => {
      const searchableText = normalize([
        document.number || document.id,
        document.client,
        document.amount,
        t[document.type],
        t[document.status],
      ].join(" "));

      return (
        (!search || searchableText.includes(normalize(search.trim()))) &&
        (typeFilter === "all" || document.type === typeFilter) &&
        (statusFilter === "all" || document.status === statusFilter)
      );
    })
    .sort((first, second) => parseDate(second.date) - parseDate(first.date));

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setStatusFilter("all");
  };

  const deleteDocument = async (document) => {
    if (!window.confirm(`${t.deleteDocumentConfirm} ${document.number || document.id}?`)) {
      return;
    }
    setDeletingId(document.id);
    try {
      await onDelete(document.id);
    } finally {
      setDeletingId("");
    }
  };

  return (
    <section className="history-page">
      <div className="history-controls">
        <label className="history-search">
          <span>{t.searchHistory}</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t.searchHistory}
          />
        </label>

        <label>
          <span>{t.filterType}</span>
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
            <option value="all">{t.allTypes}</option>
            {documentTypes.map((type) => (
              <option value={type.id} key={type.id}>{type.label}</option>
            ))}
          </select>
        </label>

        <label>
          <span>{t.filterStatus}</span>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">{t.allStatuses}</option>
            {statuses.map((status) => (
              <option value={status} key={status}>{t[status]}</option>
            ))}
          </select>
        </label>

        <button
          className="history-clear"
          type="button"
          onClick={clearFilters}
          disabled={!search && typeFilter === "all" && statusFilter === "all"}
        >
          {t.clearHistoryFilters}
        </button>
      </div>

      <p className="history-count" aria-live="polite">
        {filteredDocuments.length} {t.historyResults}
      </p>

      <div className="table-wrapper history-table-wrapper">
        <table className="history-table">
          <thead>
            <tr>
              <th>{t.number}</th>
              <th>{t.type}</th>
              <th>{t.customer}</th>
              <th>{t.date}</th>
              <th>{t.amount}</th>
              <th>{t.status}</th>
              <th>{t.actions}</th>
            </tr>
          </thead>
          <tbody>
            {filteredDocuments.length ? (
              filteredDocuments.map((document) => (
                <tr key={document.id}>
                  <td className="reference-cell">{document.number || document.id}</td>
                  <td>{t[document.type]}</td>
                  <td>{document.client}</td>
                  <td>{formatDate(document.date)}</td>
                  <td>{document.amount == null ? "—" : `${Number(document.amount).toLocaleString()} DT`}</td>
                  <td>
                    <span className={`status ${document.status}`}>
                      {t[document.status]}
                    </span>
                  </td>
                  <td>
                    <div className="history-row-actions">
                      <button
                        className="history-open"
                        type="button"
                        onClick={() => onOpen(document)}
                        aria-label={`${t.editDocument} ${document.number || document.id}`}
                      >
                        {t.editDocument}
                      </button>
                      <button
                        className="history-delete"
                        type="button"
                        onClick={() => deleteDocument(document)}
                        disabled={deletingId === document.id}
                        aria-label={`${t.deleteDocument} ${document.number || document.id}`}
                      >
                        {t.deleteDocument}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="history-empty" colSpan="7">{t.noHistoryResults}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default History;