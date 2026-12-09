const languages = ["fr", "ar", "en"];

function LanguageSwitcher({ language, onChange }) {
	return (
		<div className="language-switch" aria-label="Language">
			{languages.map((option) => (
				<button
					key={option}
					type="button"
					className={language === option ? "active" : ""}
					aria-pressed={language === option}
					onClick={() => onChange(option)}
				>
					{option.toUpperCase()}
				</button>
			))}
		</div>
	);
}

export default LanguageSwitcher;
