import { useEffect, useState, type FormEvent } from "react";
import { withTimeout } from "../lib/advertisersService";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { CloseIcon } from "./Icons";

interface Props {
  initialError?: string;
  onSuccess: () => void;
  onClose: () => void;
}

export function LoginScreen({ initialError = "", onSuccess, onClose }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    setError(initialError);
  }, [initialError]);

  // Garante que a tela de login não seja indexada por mecanismos de busca
  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const created = !meta;
    const prevContent = meta?.content ?? "";
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "robots";
      document.head.appendChild(meta);
    }
    meta.content = "noindex, nofollow";
    return () => {
      if (created) {
        meta?.remove();
      } else if (meta) {
        meta.content = prevContent;
      }
    };
  }, []);

  useEffect(() => {
    if (!cooldownUntil) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
      setCooldownSeconds(remaining);
      if (remaining === 0) setCooldownUntil(0);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownUntil]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || busy || cooldownSeconds > 0) return;

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError("Informe seu e-mail e senha cadastrados.");
      return;
    }

    setError("");
    setBusy(true);
    try {
      const { data, error: signInError } = await withTimeout(
        supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        }),
        12_000,
        "A conexão demorou mais que o esperado. Tente novamente."
      );

      if (signInError || !data.user) {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        if (nextAttempts >= 5) {
          setCooldownUntil(Date.now() + 30_000);
          setFailedAttempts(0);
          setError("Muitas tentativas seguidas. Aguarde 30 segundos para tentar novamente.");
        } else {
          setError("E-mail ou senha inválidos.");
        }
        return;
      }

      setFailedAttempts(0);
      setPassword("");
      onSuccess();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível autenticar agora. Tente novamente."
      );
    } finally {
      setBusy(false);
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="bg-beige-down fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto p-5">
        <div className="w-full max-w-md rounded-[32px] border border-sand-200 bg-white p-8 shadow-[0_24px_60px_-24px_rgba(120,60,30,0.35)]">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="Guiar Lazer e Negócios"
                className="size-12 rounded-full object-contain"
              />
              <div>
                <h1 className="font-display text-xl font-semibold text-ink">Acesso restrito</h1>
                <p className="text-xs text-ink-soft">Autenticação em nuvem</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Voltar para a página inicial"
              className="grid size-9 cursor-pointer place-items-center rounded-full text-ink-soft transition-colors hover:bg-sand-100 hover:text-ink"
            >
              <CloseIcon className="size-4" />
            </button>
          </div>

          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
            <p className="font-semibold">Conexão com o Supabase pendente</p>
            <p className="mt-1.5 text-xs leading-relaxed text-amber-900">
              Para habilitar o login com usuários cadastrados e salvar dados exclusivamente na
              nuvem, configure as variáveis de ambiente na hospedagem (Vercel ou{" "}
              <code className="font-mono">.env</code>):
            </p>
            <ul className="mt-2.5 list-inside list-disc space-y-1 font-mono text-xs text-amber-950">
              <li>VITE_SUPABASE_URL</li>
              <li>VITE_SUPABASE_ANON_KEY</li>
            </ul>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="bg-terra mt-6 w-full cursor-pointer rounded-full py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(166,74,40,0.7)]"
          >
            Voltar para o início
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-beige-down fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto p-5">
      <div className="w-full max-w-md rounded-[32px] border border-sand-200 bg-white p-8 shadow-[0_24px_60px_-24px_rgba(120,60,30,0.35)]">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Guiar Lazer e Negócios"
              className="size-12 rounded-full object-contain"
            />
            <div>
              <h1 className="font-display text-xl font-semibold text-ink">Acesso restrito</h1>
              <p className="text-xs text-ink-soft">Guiar Lazer e Negócios</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Voltar para a página inicial"
            className="grid size-9 cursor-pointer place-items-center rounded-full text-ink-soft transition-colors hover:bg-sand-100 hover:text-ink"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-ink-soft">
          Área exclusiva para usuários cadastrados gerenciarem anunciantes, imagens e vídeos.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block font-label text-xs font-semibold text-ink"
            >
              E-mail
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              maxLength={120}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu-email@dominio.com"
              className="w-full rounded-2xl border border-sand-200 bg-sand-50/60 px-4 py-3 text-sm text-ink outline-none focus:border-terra-500"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block font-label text-xs font-semibold text-ink"
            >
              Senha
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border border-sand-200 bg-sand-50/60 py-3 pr-20 pl-4 text-sm text-ink outline-none focus:border-terra-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-full px-2.5 py-1 font-label text-[0.7rem] font-semibold text-ink-soft hover:bg-sand-100 hover:text-ink"
              >
                {showPassword ? "Ocultar" : "Mostrar"}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy || cooldownSeconds > 0}
            className="bg-terra w-full cursor-pointer rounded-full py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-12px_rgba(166,74,40,0.7)] disabled:opacity-60"
          >
            {cooldownSeconds > 0
              ? `Aguarde ${cooldownSeconds}s`
              : busy
                ? "Verificando acesso..."
                : "Entrar no painel"}
          </button>
        </form>
      </div>
    </div>
  );
}
