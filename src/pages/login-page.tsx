import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveAuthSession } from "@/lib/auth";
import { login } from "@/services/auth-service";
import { useAppStore } from "@/store/app-store";

export function LoginPage() {
  const navigate = useNavigate();
  const authReady = useAppStore((state) => state.authReady);
  const setCurrentUser = useAppStore((state) => state.setCurrentUser);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const session = await login({ email, password });
      saveAuthSession(session.user, session.token);
      setCurrentUser(session.user);
      navigate("/dashboard", { replace: true });
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Invalid credentials");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!authReady) {
    return <main className="min-h-screen bg-background" />;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-3xl border border-border bg-card p-8 shadow-soft sm:p-10">
        <p className="text-center text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">CoreChange CRM</p>
        <h1 className="mt-4 text-center text-3xl font-semibold tracking-tight text-foreground">Login</h1>
        <p className="mt-3 text-center text-sm leading-6 text-muted-foreground">
          Sign in to access the CRM dashboard and continue working with customer data.
        </p>

        <div className="mt-8 space-y-5">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground">Email</label>
            <Input value={email} onChange={(event) => setEmail(event.target.value)} type="email" disabled={isSubmitting} />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground">Password</label>
            <Input value={password} onChange={(event) => setPassword(event.target.value)} type="password" disabled={isSubmitting} />
          </div>

          {error ? <p className="text-sm text-rose-400">{error}</p> : null}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Login"}
          </Button>
        </div>
      </form>
    </main>
  );
}
