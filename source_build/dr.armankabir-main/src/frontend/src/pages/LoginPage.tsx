import { useEffect, useState, type FormEvent } from "react";
import {
  ShieldCheck,
  Stethoscope,
  UserRound,
  GraduationCap,
  Building2,
  ArrowLeft,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import { authService } from "@/services/auth";
import { post } from "@/lib/apiClient";
import { getPasswordPolicyError } from "@/lib/passwordPolicy";

type Portal = "admin" | "doctor" | "staff" | "patient" | "student";
type Mode = "signin" | "signup" | "forgot";

const portals: Array<{ id: Portal; label: string; icon: typeof ShieldCheck }> = [
  { id: "patient", label: "Patient", icon: UserRound },
  { id: "doctor", label: "Doctor", icon: Stethoscope },
  { id: "staff", label: "Hospital Staff", icon: Building2 },
  { id: "student", label: "Student", icon: GraduationCap },
  { id: "admin", label: "Admin", icon: ShieldCheck },
];

const initialSignup = {
  fullName: "",
  nameBn: "",
  email: "",
  mobile: "",
  registerNumber: "",
  studentId: "",
  designation: "",
  qualifications: "",
  specialization: "",
  bmdc: "",
  hospital: "",
  department: "",
  requestedCategory: "Nurse",
  username: "",
  verificationNotes: "",
  password: "",
  confirmPassword: "",
};

export default function LoginPage() {
  const [portal, setPortal] = useState<Portal>("patient");
  const [mode, setMode] = useState<Mode>("signin");
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [signup, setSignup] = useState(initialSignup);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("portal");
    if (requested && portals.some((item) => item.id === requested)) {
      setPortal(requested as Portal);
    }
  }, []);

  function selectPortal(next: Portal) {
    setPortal(next);
    setMode("signin");
    setError("");
    setNotice("");
  }

  function updateSignup(field: keyof typeof initialSignup, value: string) {
    setSignup((current) => ({ ...current, [field]: value }));
  }

  async function submitSignIn(event: FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      if (portal === "patient") {
        await authService.patientSignIn(identity, password);
        window.location.href = "/PatientProfile";
        return;
      }
      if (portal === "student") {
        await post("/classroom/auth/login.php", { email: identity, password });
        window.location.href = "/Student";
        return;
      }
      if (portal === "admin") {
        const result = await authService.adminSignIn(identity, password);
        if (!result.is_admin) throw new Error("Invalid credentials.");
        window.location.href = "/Admin";
        return;
      }
      await authService.signIn(identity, password, portal);
      window.location.href = "/Dashboard";
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  }

  async function submitForgot(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authService.requestPasswordReset(identity);
      setNotice("If an eligible account exists, password recovery instructions will be sent.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not request password recovery.");
    } finally {
      setLoading(false);
    }
  }

  async function submitSignup(event: FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (signup.password !== signup.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    const passwordError = getPasswordPolicyError(signup.password);
    if (passwordError) {
      setError(passwordError);
      return;
    }
    setLoading(true);
    try {
      if (portal === "patient") {
        const result = await authService.patientSignUp({
          registerNumber: signup.registerNumber,
          phone: signup.mobile,
          password: signup.password,
        });
        setNotice(result.message || "Patient registration submitted. Pending approval.");
      } else if (portal === "student") {
        await post("/classroom/auth/signup.php", {
          name: signup.fullName,
          email: signup.email,
          student_id: signup.studentId,
          password: signup.password,
        });
        setNotice("Student registration submitted. An Administrator must approve your account.");
      } else if (portal === "admin") {
        await post("/admin/access_request.php", {
          username: signup.username,
          display_name: signup.fullName,
          password: signup.password,
          requested_role: signup.requestedCategory,
          verification_notes: signup.verificationNotes,
        });
        setNotice("Administrator access request submitted. It is pending Super Admin review.");
      } else {
        await authService.signUp({
          email: signup.email,
          password: signup.password,
          full_name: signup.fullName,
          name_bn: signup.nameBn,
          phone: signup.mobile,
          designation: signup.designation,
          degree: signup.qualifications,
          department: signup.department,
          specialization: signup.specialization,
          hospital_name: signup.hospital,
          bmdc_registration: signup.bmdc,
          account_type: portal,
          requested_category: portal === "doctor" ? "Doctor" : signup.requestedCategory,
        });
        setNotice(
          portal === "doctor"
            ? "Doctor registration submitted. An Administrator must verify and approve your account."
            : "Staff registration submitted. An Administrator must assign the final role and approve your account.",
        );
      }
      setSignup(initialSignup);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  const fieldClass = "mt-1 h-11 w-full rounded-md border border-slate-300 px-3";
  const identityLabel =
    portal === "patient" ? "Mobile number" :
    portal === "admin" ? "Admin username" : "Email";

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <a href="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" /> Return to homepage
        </a>
        <div className="mt-5 grid gap-6 md:grid-cols-[250px_1fr]">
          <nav className="grid gap-2" aria-label="Account types">
            {portals.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => selectPortal(id)}
                className={`flex min-h-12 items-center gap-3 rounded-lg border px-4 py-3 text-left font-medium ${
                  portal === id ? "border-blue-600 bg-blue-50 text-blue-900" : "border-slate-200 bg-white"
                }`}
              >
                <Icon className="h-5 w-5" />
                {label}
              </button>
            ))}
          </nav>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex gap-2 border-b">
              {(["signin", "signup", "forgot"] as Mode[]).map((item) => (
                (item !== "signup" || portal !== "admin" || false) &&
                <button
                  key={item}
                  type="button"
                  onClick={() => { setMode(item); setError(""); setNotice(""); }}
                  className={`px-4 py-3 text-sm font-semibold ${mode === item ? "border-b-2 border-blue-600 text-blue-700" : "text-slate-500"}`}
                >
                  {item === "signin" ? "Sign In" : item === "signup" ? (portal === "admin" ? "Request Admin Access" : "Sign Up") : "Forgot Password"}
                </button>
              ))}
            </div>

            {mode === "signin" && (
              <form onSubmit={submitSignIn} className="mt-5 space-y-4">
                <h1 className="text-xl font-bold">{portals.find((item) => item.id === portal)?.label} Sign In</h1>
                <label className="block text-sm font-medium">
                  {identityLabel}
                  <input className={fieldClass} value={identity} onChange={(event) => setIdentity(event.target.value)} autoComplete={portal === "admin" ? "username" : "email"} required />
                </label>
                <label className="block text-sm font-medium">
                  Password
                  <input className={fieldClass} type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
                </label>
                {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                {notice && <p role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-700">{notice}</p>}
                <button type="submit" disabled={loading} className="h-11 w-full rounded-md bg-blue-700 px-4 font-semibold text-white disabled:opacity-60">
                  {loading ? "Signing in..." : "Sign In"}
                </button>
              </form>
            )}

            {mode === "signup" && (
              <form onSubmit={submitSignup} className="mt-5 space-y-4">
                <h1 className="text-xl font-bold">
                  {portal === "admin" ? "Request Administrator Access" : `${portals.find((item) => item.id === portal)?.label} Registration`}
                </h1>

                {portal === "patient" && (
                  <>
                    <label className="block text-sm font-medium">Clinic Registration Number<input className={fieldClass} value={signup.registerNumber} onChange={(e) => updateSignup("registerNumber", e.target.value)} required /></label>
                    <label className="block text-sm font-medium">Mobile Number<input className={fieldClass} value={signup.mobile} onChange={(e) => updateSignup("mobile", e.target.value)} required /></label>
                  </>
                )}

                {(portal === "doctor" || portal === "staff" || portal === "student" || portal === "admin") && (
                  <>
                    <label className="block text-sm font-medium">Full Name<input className={fieldClass} value={signup.fullName} onChange={(e) => updateSignup("fullName", e.target.value)} required /></label>
                    {portal === "doctor" && <label className="block text-sm font-medium">Name in Bangla<input className={fieldClass} value={signup.nameBn} onChange={(e) => updateSignup("nameBn", e.target.value)} /></label>}
                  </>
                )}

                {(portal === "doctor" || portal === "staff" || portal === "student") && (
                  <label className="block text-sm font-medium">Email<input className={fieldClass} type="email" value={signup.email} onChange={(e) => updateSignup("email", e.target.value)} required /></label>
                )}

                {portal === "doctor" && (
                  <>
                    <label className="block text-sm font-medium">Mobile Number<input className={fieldClass} value={signup.mobile} onChange={(e) => updateSignup("mobile", e.target.value)} required /></label>
                    <label className="block text-sm font-medium">Designation<input className={fieldClass} value={signup.designation} onChange={(e) => updateSignup("designation", e.target.value)} /></label>
                    <label className="block text-sm font-medium">Qualifications<input className={fieldClass} value={signup.qualifications} onChange={(e) => updateSignup("qualifications", e.target.value)} /></label>
                    <label className="block text-sm font-medium">Specialization<input className={fieldClass} value={signup.specialization} onChange={(e) => updateSignup("specialization", e.target.value)} /></label>
                    <label className="block text-sm font-medium">BMDC Registration Number<input className={fieldClass} value={signup.bmdc} onChange={(e) => updateSignup("bmdc", e.target.value)} /></label>
                    <label className="block text-sm font-medium">Hospital / Clinic<input className={fieldClass} value={signup.hospital} onChange={(e) => updateSignup("hospital", e.target.value)} /></label>
                  </>
                )}

                {portal === "staff" && (
                  <>
                    <label className="block text-sm font-medium">Mobile Number<input className={fieldClass} value={signup.mobile} onChange={(e) => updateSignup("mobile", e.target.value)} required /></label>
                    <label className="block text-sm font-medium">Requested Staff Category
                      <select className={fieldClass} value={signup.requestedCategory} onChange={(e) => updateSignup("requestedCategory", e.target.value)}>
                        <option>Receptionist</option><option>Nurse</option><option>Medical Assistant</option><option>Other Authorized Staff</option>
                      </select>
                    </label>
                    <label className="block text-sm font-medium">Designation<input className={fieldClass} value={signup.designation} onChange={(e) => updateSignup("designation", e.target.value)} /></label>
                    <label className="block text-sm font-medium">Department<input className={fieldClass} value={signup.department} onChange={(e) => updateSignup("department", e.target.value)} /></label>
                  </>
                )}

                {portal === "student" && (
                  <label className="block text-sm font-medium">Student ID<input className={fieldClass} value={signup.studentId} onChange={(e) => updateSignup("studentId", e.target.value)} required /></label>
                )}

                {portal === "admin" && (
                  <>
                    <label className="block text-sm font-medium">Username<input className={fieldClass} value={signup.username} onChange={(e) => updateSignup("username", e.target.value)} required /></label>
                    <label className="block text-sm font-medium">Verification Notes<textarea className="mt-1 min-h-24 w-full rounded-md border border-slate-300 px-3 py-2" value={signup.verificationNotes} onChange={(e) => updateSignup("verificationNotes", e.target.value)} /></label>
                  </>
                )}

                {(portal === "patient" || portal === "doctor" || portal === "staff" || portal === "student" || portal === "admin") && (
                  <>
                    <label className="block text-sm font-medium">Password<input className={fieldClass} type="password" value={signup.password} onChange={(e) => updateSignup("password", e.target.value)} autoComplete="new-password" required /></label>
                    <label className="block text-sm font-medium">Confirm Password<input className={fieldClass} type="password" value={signup.confirmPassword} onChange={(e) => updateSignup("confirmPassword", e.target.value)} autoComplete="new-password" required /></label>
                  </>
                )}

                {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                {notice && (
                  <div role="status" className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    <div className="flex items-center gap-2 font-semibold"><Clock3 className="h-4 w-4" /> Pending Approval</div>
                    <p className="mt-1">{notice}</p>
                  </div>
                )}
                <button type="submit" disabled={loading} className="h-11 w-full rounded-md bg-blue-700 px-4 font-semibold text-white disabled:opacity-60">
                  {loading ? "Submitting..." : portal === "admin" ? "Submit Admin Access Request" : "Submit Registration"}
                </button>
              </form>
            )}

            {mode === "forgot" && (
              <form onSubmit={submitForgot} className="mt-5 space-y-4">
                <h1 className="text-xl font-bold">Forgot Password</h1>
                <label className="block text-sm font-medium">
                  {portal === "admin" ? "Registered email or username" : portal === "patient" ? "Patient email" : "Email"}
                  <input className={fieldClass} type={portal === "patient" ? "text" : "text"} value={identity} onChange={(event) => setIdentity(event.target.value)} required />
                </label>
                {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                {notice && <div role="status" className="rounded-md bg-green-50 p-3 text-sm text-green-700"><CheckCircle2 className="mr-2 inline h-4 w-4" />{notice}</div>}
                <button type="submit" disabled={loading} className="h-11 w-full rounded-md bg-blue-700 px-4 font-semibold text-white disabled:opacity-60">
                  {loading ? "Submitting..." : "Request Password Reset"}
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
