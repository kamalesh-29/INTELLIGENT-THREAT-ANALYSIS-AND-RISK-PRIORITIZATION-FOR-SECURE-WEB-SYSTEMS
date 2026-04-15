import { useState } from "react";
import { inspectText } from "../utils/securityMonitor";
import { Link, useNavigate } from "react-router-dom";

function Register() {
	const [form, setForm] = useState({ name: "", email: "", password: "" });
	const [error, setError] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const navigate = useNavigate();

	const handleChange = (evt) => {
		const { name, value } = evt.target;
		setForm((prev) => ({ ...prev, [name]: value }));
		inspectText(value, { field: name, vector: "register.input" });
		setError("");
	};

	const handleSubmit = async (evt) => {
		evt.preventDefault();

		inspectText(`${form.name} ${form.email}`, { vector: "register.submit", maxLength: 240 });
		if (!form.name || !form.email || !form.password) {
			setError("All fields are required");
			return;
		}

		if (form.password.length < 6) {
			setError("Password must be at least 6 characters");
			return;
		}

		if (!/^\S+@\S+\.\S+$/.test(form.email)) {
			setError("Please enter a valid email address");
			return;
		}

		setIsLoading(true);

		// Simulate API delay
		await new Promise(resolve => setTimeout(resolve, 800));

		const users = JSON.parse(localStorage.getItem("users")) || [];
		const exists = users.some(
			(u) => (u.email || "").toLowerCase() === form.email.toLowerCase()
		);

		if (exists) {
			setError("Email already registered");
			setIsLoading(false);
			return;
		}

		users.push({
			id: Date.now(),
			name: form.name,
			email: form.email,
			password: form.password,
			createdAt: new Date().toISOString(),
		});
		localStorage.setItem("users", JSON.stringify(users));

		setIsLoading(false);
		navigate("/");
	};

	return (
		<div style={styles.container}>
			{/* Background Decoration */}
			<div style={styles.bgDecoration}>
				<div style={styles.bgCircle1}></div>
				<div style={styles.bgCircle2}></div>
				<div style={styles.bgCircle3}></div>
			</div>

			{/* Main Card */}
			<div style={styles.card}>
				<div style={styles.cardContent}>
					{/* Header */}
					<div style={styles.header}>
						<div style={styles.logo}>
							<span style={styles.logoIcon}>🛍️</span>
							<span style={styles.logoText}>Store<span style={styles.logoAccent}>Hub</span></span>
						</div>
						<h2 style={styles.title}>Create Account</h2>
						<p style={styles.subtitle}>Join our community and start shopping</p>
					</div>

					{/* Form */}
					<form style={styles.form} onSubmit={handleSubmit}>
						<div style={styles.inputGroup}>
							<label style={styles.label}>
								<span style={styles.labelIcon}>👤</span>
								Full Name
							</label>
							<div style={styles.inputWrapper}>
								<input
									name="name"
									type="text"
									value={form.name}
									onChange={handleChange}
									placeholder="Enter your full name"
									style={styles.input}
									disabled={isLoading}
								/>
								{form.name && <span style={styles.inputCheck}>✓</span>}
							</div>
						</div>

						<div style={styles.inputGroup}>
							<label style={styles.label}>
								<span style={styles.labelIcon}>📧</span>
								Email Address
							</label>
							<div style={styles.inputWrapper}>
								<input
									name="email"
									type="email"
									value={form.email}
									onChange={handleChange}
									placeholder="you@example.com"
									style={styles.input}
									disabled={isLoading}
								/>
								{form.email && /^\S+@\S+\.\S+$/.test(form.email) && (
									<span style={styles.inputCheck}>✓</span>
								)}
							</div>
						</div>

						<div style={styles.inputGroup}>
							<label style={styles.label}>
								<span style={styles.labelIcon}>🔒</span>
								Password
							</label>
							<div style={styles.inputWrapper}>
								<input
									name="password"
									type={showPassword ? "text" : "password"}
									value={form.password}
									onChange={handleChange}
									placeholder="Create a strong password"
									style={styles.input}
									disabled={isLoading}
								/>
								<button
									type="button"
									style={styles.passwordToggle}
									onClick={() => setShowPassword(!showPassword)}
								>
									{showPassword ? "🙈" : "👁️"}
								</button>
							</div>
							{form.password && form.password.length > 0 && (
								<div style={styles.passwordStrength}>
									<div style={{
										...styles.strengthBar,
										width: `${Math.min((form.password.length / 8) * 100, 100)}%`,
										backgroundColor: 
											form.password.length < 6 ? "#ff4d4d" :
											form.password.length < 8 ? "#ffa500" : "#4caf50"
									}} />
									<span style={styles.strengthText}>
										{form.password.length < 6 ? "Weak" : 
										 form.password.length < 8 ? "Medium" : "Strong"}
									</span>
								</div>
							)}
						</div>

						{error && (
							<div style={styles.errorContainer}>
								<span style={styles.errorIcon}>⚠️</span>
								<p style={styles.errorMessage}>{error}</p>
							</div>
						)}

						<button 
							type="submit" 
							style={{...styles.submitButton, ...(isLoading ? styles.submitButtonLoading : {})}}
							disabled={isLoading}
						>
							{isLoading ? (
								<span style={styles.loaderSpinner}>
									<span style={styles.spinner}></span>
									Creating Account...
								</span>
							) : (
								<span>
									Create Account
									<span style={styles.buttonArrow}>→</span>
								</span>
							)}
						</button>
					</form>

					{/* Divider */}
					<div style={styles.divider}>
						<span style={styles.dividerLine}></span>
						<span style={styles.dividerText}>or</span>
						<span style={styles.dividerLine}></span>
					</div>

					

					{/* Footer Link */}
					<div style={styles.footer}>
						<p style={styles.footerText}>
							Already have an account?{" "}
							<Link to="/login" style={styles.link}>
								Sign in here
							</Link>
						</p>
						<Link to="/" style={styles.link}>
										Back to Home
									  </Link>
						<p style={styles.termsText}>
							By signing up, you agree to our{" "}
							<Link to="/terms" style={styles.termsLink}>Terms of Service</Link>{" "}
							and{" "}
							<Link to="/privacy" style={styles.termsLink}>Privacy Policy</Link>
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}

const styles = {
	container: {
		minHeight: '100vh',
		backgroundColor: '#f5f5f5',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		padding: '2rem',
		position: 'relative',
		overflow: 'hidden',
		fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
	},
	bgDecoration: {
		position: 'absolute',
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		overflow: 'hidden',
		zIndex: 0,
	},
	bgCircle1: {
		position: 'absolute',
		top: '-20%',
		right: '-10%',
		width: '500px',
		height: '500px',
		borderRadius: '50%',
		background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.1) 0%, rgba(249, 115, 22, 0.05) 100%)',
		animation: 'float 20s infinite ease-in-out',
	},
	bgCircle2: {
		position: 'absolute',
		bottom: '-20%',
		left: '-10%',
		width: '400px',
		height: '400px',
		borderRadius: '50%',
		background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.05) 0%, rgba(0, 0, 0, 0.02) 100%)',
		animation: 'float 15s infinite ease-in-out reverse',
	},
	bgCircle3: {
		position: 'absolute',
		top: '40%',
		left: '30%',
		width: '200px',
		height: '200px',
		borderRadius: '50%',
		background: 'rgba(249, 115, 22, 0.03)',
		animation: 'pulse 10s infinite ease-in-out',
	},
	card: {
		position: 'relative',
		zIndex: 1,
		width: '100%',
		maxWidth: '480px',
		backgroundColor: 'white',
		borderRadius: '32px',
		boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
		overflow: 'hidden',
		transform: 'translateY(0)',
		transition: 'transform 0.3s ease, box-shadow 0.3s ease',
		animation: 'slideUp 0.6s ease-out',
	},
	cardContent: {
		padding: '2.5rem',
	},
	header: {
		textAlign: 'center',
		marginBottom: '2rem',
	},
	logo: {
		display: 'inline-flex',
		alignItems: 'center',
		gap: '8px',
		marginBottom: '1.5rem',
		fontSize: '1.25rem',
		fontWeight: 'bold',
	},
	logoIcon: {
		fontSize: '1.5rem',
	},
	logoText: {
		color: '#1a1a1a',
	},
	logoAccent: {
		color: '#f97316',
	},
	title: {
		fontSize: '1.875rem',
		fontWeight: '700',
		color: '#1a1a1a',
		marginBottom: '0.5rem',
	},
	subtitle: {
		fontSize: '0.875rem',
		color: '#666666',
	},
	form: {
		display: 'flex',
		flexDirection: 'column',
		gap: '1.25rem',
	},
	inputGroup: {
		display: 'flex',
		flexDirection: 'column',
		gap: '0.5rem',
	},
	label: {
		fontSize: '0.875rem',
		fontWeight: '500',
		color: '#374151',
		display: 'flex',
		alignItems: 'center',
		gap: '6px',
	},
	labelIcon: {
		fontSize: '1rem',
	},
	inputWrapper: {
		position: 'relative',
		width: '100%',
	},
	input: {
		width: '100%',
		padding: '0.875rem 1rem',
		fontSize: '0.95rem',
		border: '1.5px solid #e5e7eb',
		borderRadius: '12px',
		backgroundColor: 'white',
		color: '#1a1a1a',
		transition: 'all 0.2s ease',
		outline: 'none',
		fontFamily: 'inherit',
		boxSizing: 'border-box',
	},
	inputCheck: {
		position: 'absolute',
		right: '12px',
		top: '50%',
		transform: 'translateY(-50%)',
		color: '#10b981',
		fontSize: '1rem',
		fontWeight: 'bold',
	},
	passwordToggle: {
		position: 'absolute',
		right: '12px',
		top: '50%',
		transform: 'translateY(-50%)',
		background: 'none',
		border: 'none',
		cursor: 'pointer',
		fontSize: '1.1rem',
		padding: 0,
		opacity: 0.6,
		transition: 'opacity 0.2s ease',
	},
	passwordStrength: {
		marginTop: '0.5rem',
		display: 'flex',
		alignItems: 'center',
		gap: '0.5rem',
	},
	strengthBar: {
		height: '4px',
		borderRadius: '2px',
		transition: 'width 0.3s ease, background-color 0.3s ease',
		maxWidth: '100px',
	},
	strengthText: {
		fontSize: '0.7rem',
		color: '#666666',
	},
	errorContainer: {
		display: 'flex',
		alignItems: 'center',
		gap: '0.5rem',
		padding: '0.75rem',
		backgroundColor: '#fef2f2',
		borderRadius: '12px',
		border: '1px solid #fee2e2',
	},
	errorIcon: {
		fontSize: '1rem',
	},
	errorMessage: {
		fontSize: '0.875rem',
		color: '#dc2626',
		margin: 0,
		flex: 1,
	},
	submitButton: {
		backgroundColor: '#f97316',
		color: 'white',
		border: 'none',
		padding: '1rem',
		borderRadius: '12px',
		fontSize: '1rem',
		fontWeight: '600',
		cursor: 'pointer',
		transition: 'all 0.2s ease',
		marginTop: '0.5rem',
		fontFamily: 'inherit',
		position: 'relative',
		overflow: 'hidden',
	},
	submitButtonLoading: {
		opacity: 0.7,
		cursor: 'not-allowed',
	},
	buttonArrow: {
		marginLeft: '8px',
		transition: 'transform 0.2s ease',
		display: 'inline-block',
	},
	loaderSpinner: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		gap: '8px',
	},
	spinner: {
		width: '18px',
		height: '18px',
		border: '2px solid rgba(255, 255, 255, 0.3)',
		borderTopColor: 'white',
		borderRadius: '50%',
		animation: 'spin 0.6s linear infinite',
		display: 'inline-block',
	},
	divider: {
		display: 'flex',
		alignItems: 'center',
		gap: '1rem',
		margin: '1.5rem 0',
	},
	dividerLine: {
		flex: 1,
		height: '1px',
		backgroundColor: '#e5e7eb',
	},
	dividerText: {
		fontSize: '0.75rem',
		color: '#9ca3af',
		textTransform: 'uppercase',
	},
	socialButtons: {
		display: 'grid',
		gridTemplateColumns: 'repeat(3, 1fr)',
		gap: '0.75rem',
		marginBottom: '1.5rem',
	},
	socialButton: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		gap: '8px',
		padding: '0.75rem',
		backgroundColor: '#f9fafb',
		border: '1px solid #e5e7eb',
		borderRadius: '10px',
		fontSize: '0.875rem',
		fontWeight: '500',
		color: '#374151',
		cursor: 'pointer',
		transition: 'all 0.2s ease',
		fontFamily: 'inherit',
	},
	footer: {
		textAlign: 'center',
	},
	footerText: {
		fontSize: '0.875rem',
		color: '#6b7280',
		marginBottom: '1rem',
	},
	link: {
		color: '#f97316',
		textDecoration: 'none',
		fontWeight: '500',
		transition: 'color 0.2s ease',
	},
	termsText: {
		fontSize: '0.75rem',
		color: '#9ca3af',
		margin: 0,
		lineHeight: '1.5',
	},
	termsLink: {
		color: '#9ca3af',
		textDecoration: 'underline',
		transition: 'color 0.2s ease',
	},
};

// Add CSS animations
const styleSheet = document.createElement("style");
styleSheet.textContent = `
	@keyframes slideUp {
		from {
			opacity: 0;
			transform: translateY(30px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	
	@keyframes float {
		0%, 100% {
			transform: translate(0, 0) rotate(0deg);
		}
		50% {
			transform: translate(20px, -20px) rotate(5deg);
		}
	}
	
	@keyframes pulse {
		0%, 100% {
			transform: scale(1);
			opacity: 0.5;
		}
		50% {
			transform: scale(1.1);
			opacity: 0.8;
		}
	}
	
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
	
	input:focus {
		border-color: #f97316 !important;
		box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1) !important;
	}
	
	button:hover:not(:disabled) {
		transform: translateY(-2px);
	}
	
	button:active:not(:disabled) {
		transform: translateY(0);
	}
	
	.social-button:hover {
		background-color: #f3f4f6;
		border-color: #f97316;
	}
	
	.link:hover {
		color: #fb923c;
		text-decoration: underline;
	}
	
	.terms-link:hover {
		color: #f97316;
	}
	
	@media (max-width: 640px) {
		.card-content {
			padding: 1.5rem !important;
		}
		
		.social-buttons {
			grid-template-columns: 1fr !important;
		}
	}
`;

document.head.appendChild(styleSheet);

export default Register;