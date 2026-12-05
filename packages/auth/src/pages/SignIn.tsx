import * as React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Lock, Plus } from "lucide-react";
import { BrandLogo, Button, Checkbox, Input, useBranding } from "@medi-care/ui";

interface SignInProps {
  onLogin?: (user: { role: string; email: string; name: string }) => void;
  onSubmit?: (data: { email: string; password: string }) => Promise<void> | void;
  onForgot?: () => void;
}

export function SignIn({ onLogin, onSubmit, onForgot }: SignInProps) {
  const branding = useBranding();
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [remember, setRemember] = React.useState(false);
  const navigate = useNavigate();

  const handleLogin = async (data: { email: string; password: string }) => {
    setIsLoading(true);
    setError(null);

    if (onSubmit) {
      try {
        await onSubmit({ email: data.email, password: data.password });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Login failed. Please try again.");
      } finally {
        setIsLoading(false);
      }
      return;
    }

    try {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Demo credentials
      const demoUsers: Record<string, { role: string; name: string }> = {
        "admin@medicare.com": { role: "admin", name: "Admin User" },
        "reception@medicare.com": { role: "receptionist", name: "Reception User" },
        "doctor@medicare.com": { role: "doctor", name: "Dr. Sarah Chen" },
        "pharmacist@medicare.com": { role: "pharmacist", name: "Pharmacist User" },
        "lab@medicare.com": { role: "lab_technician", name: "Lab Technician" },
        "patient@medicare.com": { role: "patient", name: "Patient User" },
      };

      const user = demoUsers[data.email];

      if (!user || data.password !== "password123") {
        setError("Invalid email or password");
        setIsLoading(false);
        return;
      }

      if (onLogin) {
        onLogin({ ...user, email: data.email });
      } else {
        // Redirect based on role
        const rolePaths: Record<string, string> = {
          admin: "/admin/dashboard",
          receptionist: "/reception/dashboard",
          doctor: "/doctor/dashboard",
          pharmacist: "/pharmacy/dashboard",
          lab_technician: "/lab/dashboard",
          patient: "/patient/dashboard",
        };
        navigate(rolePaths[user.role] || "/dashboard");
      }
    } catch {
      setError("Login failed. Please try again.");
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleLogin({ email, password });
  };

  const appName = branding.appName;
  const tagline = branding.tagline ?? "Hospital Management";
  const footerText =
    branding.footerText ?? "Medicare Central / Hospital Operations";
  const asideStyle: React.CSSProperties = branding.assets.loginArtUrl
    ? {
        backgroundImage: `linear-gradient(135deg, rgba(18, 38, 63, 0.88), rgba(11, 127, 123, 0.82)), url("${branding.assets.loginArtUrl}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : {
        backgroundImage:
          "linear-gradient(135deg, #12263F 0%, #0B7F7B 100%)",
      };

  return (
    <div className="flex min-h-screen bg-white">
      <aside
        className="relative hidden w-[40%] min-w-[420px] flex-col overflow-hidden p-8 lg:flex xl:p-10"
        style={asideStyle}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-10 h-[28rem] w-[28rem] rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full border border-white/10"
        />

        <div className="relative z-10 flex items-center gap-3">
          <BrandLogo
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-inset ring-white/20"
            monogramClassName="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-base font-bold text-white shadow-sm"
            defaultMark={
              <Plus
                className="h-5 w-5 text-white"
                strokeWidth={3}
                aria-hidden="true"
              />
            }
          />
          <div>
            <p className="text-lg font-bold leading-tight text-white">{appName}</p>
            <p className="text-[10px] font-semibold uppercase leading-tight tracking-[0.2em] text-white/60">
              {tagline}
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-14 xl:mt-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80 backdrop-blur">
            <Plus className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
            Connected hospital care
          </span>
          <h1 className="mt-6 max-w-md text-4xl font-bold leading-[1.08] tracking-tight text-white xl:text-5xl">
            One hospital. One connected team.
          </h1>
          <p className="mt-5 max-w-sm text-base leading-relaxed text-white/70">
            A shared workspace for hospital teams and the people they care for.
          </p>
        </div>

        <div className="relative z-10 mt-auto pt-10">
          <div className="rounded-3xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-sm">
            <svg
              viewBox="0 0 320 120"
              className="h-28 w-full"
              role="img"
              aria-label="Connected care heartbeat"
            >
              <defs>
                <linearGradient id="signin-ecg-line" x1="0" x2="1">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.15)" />
                  <stop offset="50%" stopColor="rgba(255,255,255,0.95)" />
                  <stop offset="100%" stopColor="rgba(255,255,255,0.15)" />
                </linearGradient>
              </defs>
              <line
                x1="0"
                y1="60"
                x2="320"
                y2="60"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
                strokeDasharray="4 6"
              />
              <path
                d="M0 60 H52 L62 60 L70 34 L80 88 L90 48 L100 60 H148 L158 60 L168 24 L178 96 L188 52 L198 60 H240"
                fill="none"
                stroke="url(#signin-ecg-line)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <g transform="translate(264 38)">
                <rect
                  width="32"
                  height="32"
                  rx="10"
                  fill="rgba(255,255,255,0.12)"
                  stroke="rgba(255,255,255,0.25)"
                />
                <path
                  d="M16 9 V23 M9 16 H23"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </g>
            </svg>
          </div>
          <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">
            {footerText}
          </p>
        </div>
      </aside>

      <main className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10 lg:px-16">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <BrandLogo
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm"
              monogramClassName="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-base font-bold text-white shadow-sm"
              defaultMark={
                <Plus
                  className="h-5 w-5"
                  strokeWidth={3}
                  aria-hidden="true"
                />
              }
            />
            <div>
              <p className="text-lg font-bold leading-tight text-navy">{appName}</p>
              <p className="text-[10px] font-semibold uppercase leading-tight tracking-[0.2em] text-muted">
                {tagline}
              </p>
            </div>
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-dark">
            Secure access
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy">
            Sign in to {branding.shortName}
          </h2>
          <p className="mt-2 text-sm text-muted">
            Use your hospital or patient account to continue.
          </p>

          <form onSubmit={handleSubmit} className="mt-8">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                autoComplete="current-password"
                className="pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-[48px] inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-page hover:text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="mb-5 flex items-center justify-between gap-3">
              <Checkbox
                label="Remember me"
                className="!mb-0 shrink-0"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />
              {onForgot && (
                <a
                  href="#"
                  onClick={(event) => {
                    event.preventDefault();
                    onForgot();
                  }}
                  className="shrink-0 text-sm font-semibold text-primary-dark transition-colors hover:text-primary"
                >
                  Forgot password?
                </a>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-[10px] border border-danger/20 bg-danger-soft px-4 py-3 text-sm font-medium text-danger-text"
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={isLoading}
            >
              Sign in
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>

          <div className="mt-6 flex items-start gap-3 rounded-[10px] border border-primary/15 bg-primary-soft px-4 py-3.5 text-sm text-primary-dark">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>
              After sign-in, you&apos;ll go to the portal assigned to your account.
            </p>
          </div>

          <p className="mt-6 text-center text-sm text-muted">
            {branding.supportEmail ? (
              <>
                Need access? Contact{" "}
                <a
                  href={`mailto:${branding.supportEmail}`}
                  className="font-semibold text-primary-dark transition-colors hover:text-primary"
                >
                  {branding.supportEmail}
                </a>
                .
              </>
            ) : (
              "Need access? Contact your hospital administrator."
            )}
          </p>
        </div>
      </main>
    </div>
  );
}
