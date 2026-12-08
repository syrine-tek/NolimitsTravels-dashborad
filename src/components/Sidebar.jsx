import logo from "../assets/logo.png";

const menuItems = [
	{ id: "dashboard", icon: "▦" },
	{ id: "documents", icon: "▤", expandable: true },
	{ id: "clients", icon: "♙" },
	{ id: "reservations", icon: "▣" },
	{ id: "cashbook", icon: "wallet" },
	{ id: "history", icon: "◷" },
];

function Sidebar({
	translations,
	activePage,
	onNavigate,
	documentsOpen,
	onToggleDocuments,
	documentTypes,
}) {
	return (
		<aside className="sidebar">
			<div className="sidebar-brand">
				<img src={logo} alt="No Limits Travels By Eya" />
				<div>
					<strong>NO LIMITS DOCS</strong>
					<span>TRAVEL MANAGEMENT</span>
				</div>
			</div>

			<div className="sidebar-divider" />

			<p className="menu-heading">{translations.menu}</p>

			<nav className="sidebar-nav">
				{menuItems.map((item) => (
					<div key={item.id}>
						<button
							type="button"
							className={`nav-item ${activePage === item.id ? "active" : ""}`}
							aria-expanded={item.expandable ? documentsOpen : undefined}
							onClick={() => {
								if (item.expandable) {
									onToggleDocuments();
									onNavigate(item.id);
								} else {
									onNavigate(item.id);
								}
							}}
						>
							<span className={`nav-icon ${item.icon === "wallet" ? "nav-icon-wallet" : ""}`}>
								{item.icon === "wallet" ? (
									<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
										<rect x="3" y="6" width="18" height="12" rx="2" />
										<path d="M7 6c0 1.7-1.3 3-3 3m13-3c0 1.7 1.3 3 3 3M7 18c0-1.7-1.3-3-3-3m13 3c0-1.7 1.3-3 3-3" />
										<circle cx="12" cy="12" r="2" />
									</svg>
								) : item.icon}
							</span>
							<span>{translations[item.id]}</span>
							{item.expandable && (
								<span className="nav-arrow">{documentsOpen ? "⌄" : "›"}</span>
							)}
						</button>

						{item.expandable && documentsOpen && (
							<div className="submenu">
								{documentTypes.map((document) => (
									<button
										type="button"
										key={document.id}
										className={`submenu-item ${activePage === document.id ? "active" : ""}`}
										aria-current={activePage === document.id ? "page" : undefined}
										onClick={() => onNavigate(document.id)}
									>
										{document.icon} {document.label}
									</button>
								))}
							</div>
						)}
					</div>
				))}
			</nav>

			<div className="sidebar-bottom">
				<p className="menu-heading">{translations.workspace}</p>
				<button
					type="button"
					className={`nav-item ${activePage === "settings" ? "active" : ""}`}
					onClick={() => onNavigate("settings")}
				>
					<span className="nav-icon">⚙</span>
					{translations.settings}
				</button>

				<div className="sidebar-branding">
					<span>✈</span>
					<p>Your Journey.<br />Our Priority.</p>
				</div>
			</div>
		</aside>
	);
}

export default Sidebar;
