import LanguageSwitcher from "./LanguageSwitcher";

function Navbar({ title, language, onLanguageChange, translations }) {
	return (
		<header className="topbar">
			<div className="breadcrumb">
				NO LIMITS DOCS <span>/</span> {title}
			</div>

			<div className="topbar-actions">
				<LanguageSwitcher language={language} onChange={onLanguageChange} />

				<div className="profile">
					<div className="avatar">A</div>
					<div>
						<strong>Admin</strong>
						<span>{translations.admin}</span>
					</div>
				</div>
			</div>
		</header>
	);
}

export default Navbar;
