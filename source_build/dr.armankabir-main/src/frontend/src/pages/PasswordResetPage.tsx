import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/apiClient";
import { getPasswordPolicyError } from "@/lib/passwordPolicy";
import { authService } from "@/services/auth";
import { ArrowLeft, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

type LoginPortal = "doctor" | "staff" | "patient" | "student" | "admin";
type PageState =
	| "checking"
	| "ready"
	| "invalid"
	| "network-error"
	| "submitting"
	| "success";

function isLoginPortal(value: string | null): value is LoginPortal {
	return value === "doctor" || value === "staff" || value === "patient" || value === "student" || value === "admin";
}

function loginUrl(portal: LoginPortal): string {
	return `/login?portal=${portal}`;
}

export default function PasswordResetPage() {
	const [token, setToken] = useState("");
	const [portal, setPortal] = useState<LoginPortal>("staff");
	const [pageState, setPageState] = useState<PageState>("checking");
	const [password, setPassword] = useState("");
	const [confirmation, setConfirmation] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		const fragment = new URLSearchParams(window.location.hash.slice(1));
		const recoveryToken = fragment.get("token") ?? "";
		const targetPortal = fragment.get("portal");
		const nextPortal = isLoginPortal(targetPortal) ? targetPortal : "staff";

		setPortal(nextPortal);
		setToken(recoveryToken);
		window.history.replaceState(
			window.history.state,
			"",
			`${window.location.pathname}${window.location.search}`,
		);

		if (!/^[a-f0-9]{64}$/i.test(recoveryToken)) {
			setPageState("invalid");
			return;
		}

		let active = true;
		authService
			.validatePasswordResetToken(recoveryToken)
			.then(() => {
				if (active) setPageState("ready");
			})
			.catch((validationError: unknown) => {
				if (!active) return;
				if (
					validationError instanceof ApiError &&
					validationError.statusCode === 400
				) {
					setPageState("invalid");
				} else {
					setError(
						validationError instanceof Error
							? validationError.message
							: "Could not verify this reset link.",
					);
					setPageState("network-error");
				}
			});

		return () => {
			active = false;
		};
	}, []);

	const submitReset = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setError("");
		const passwordError = getPasswordPolicyError(password);
		if (passwordError) {
			setError(passwordError);
			return;
		}
		if (password !== confirmation) {
			setError("Passwords do not match.");
			return;
		}

		setPageState("submitting");
		try {
			await authService.resetPassword(token, password, confirmation);
			setPassword("");
			setConfirmation("");
			setToken("");
			setPageState("success");
		} catch (resetError: unknown) {
			if (resetError instanceof ApiError && resetError.statusCode === 400) {
				setPageState("invalid");
			} else {
				setPageState("ready");
				setError(
					resetError instanceof Error
						? resetError.message
						: "Could not reset your password. Please try again.",
				);
			}
		}
	};

	return (
		<main className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
			<section className="w-full max-w-md rounded-xl border bg-background p-6 shadow-sm sm:p-8">
				<div className="mb-6 text-center">
					<ShieldCheck className="mx-auto mb-3 size-10 text-primary" />
					<h1 className="text-xl font-semibold">Password recovery</h1>
					<p className="mt-2 text-sm text-muted-foreground">
						Choose a new password for your account.
					</p>
				</div>

				{pageState === "checking" && (
					<div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
						<Loader2 className="size-4 animate-spin" />
						Verifying your reset link...
					</div>
				)}

				{pageState === "network-error" && (
					<div className="space-y-4 text-center" role="alert">
						<p className="text-sm text-destructive">
							{error ||
								"We could not verify this link. Check your connection and reload the page."}
						</p>
						<a
							className="inline-flex items-center text-sm underline"
							href={loginUrl(portal)}
						>
							<ArrowLeft className="mr-2 size-4" />
							Back to login
						</a>
					</div>
				)}

				{pageState === "invalid" && (
					<div className="space-y-4 text-center" role="alert">
						<p className="text-sm text-destructive">
							This password reset link is invalid or has expired. Request a new
							link and try again.
						</p>
						<a
							className="inline-flex items-center text-sm underline"
							href={loginUrl(portal)}
						>
							<ArrowLeft className="mr-2 size-4" />
							Back to login
						</a>
					</div>
				)}

				{(pageState === "ready" || pageState === "submitting") && (
					<form onSubmit={submitReset} className="space-y-4">
						<div className="space-y-1.5">
							<Label htmlFor="new-password">New password</Label>
							<div className="flex gap-2">
								<Input
									id="new-password"
									type={showPassword ? "text" : "password"}
									autoComplete="new-password"
									required
									value={password}
									onChange={(event) => setPassword(event.target.value)}
									disabled={pageState === "submitting"}
								/>
								<Button
									type="button"
									variant="outline"
									onClick={() => setShowPassword((visible) => !visible)}
									aria-label={
										showPassword ? "Hide passwords" : "Show passwords"
									}
									disabled={pageState === "submitting"}
								>
									{showPassword ? "Hide" : "Show"}
								</Button>
							</div>
						</div>
						<div className="space-y-1.5">
							<Label htmlFor="confirm-password">Confirm new password</Label>
							<Input
								id="confirm-password"
								type={showPassword ? "text" : "password"}
								autoComplete="new-password"
								minLength={12}
								maxLength={128}
								required
								value={confirmation}
								onChange={(event) => setConfirmation(event.target.value)}
								disabled={pageState === "submitting"}
							/>
						</div>
						<div className="rounded-md bg-muted p-3 text-xs text-muted-foreground">
							Choose any non-empty password.
						</div>
						{error && (
							<p className="text-sm text-destructive" role="alert">
								{error}
							</p>
						)}
						<Button
							type="submit"
							className="w-full"
							disabled={pageState === "submitting"}
						>
							{pageState === "submitting" && (
								<Loader2 className="mr-2 size-4 animate-spin" />
							)}
							{pageState === "submitting"
								? "Updating password..."
								: "Reset password"}
						</Button>
					</form>
				)}

				{pageState === "success" && (
					<div className="space-y-4 text-center" aria-live="polite">
						<CheckCircle2 className="mx-auto size-9 text-emerald-600" />
						<p className="text-sm">
							Your password has been changed. Please sign in with your new
							password.
						</p>
						<a
							href={loginUrl(portal)}
							className="inline-flex items-center justify-center text-sm underline"
						>
							<ArrowLeft className="mr-2 size-4" />
							Back to login
						</a>
					</div>
				)}
			</section>
		</main>
	);
}
