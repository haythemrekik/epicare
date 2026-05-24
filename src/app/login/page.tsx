"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Activity, Stethoscope, Beaker, ShieldAlert, ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { mockAuth } from "@/utils/supabase/mock";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("password123");
  const [role, setRole] = useState<"doctor" | "lab_admin">("doctor");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Pre-fill email from query parameters if provided
  useEffect(() => {
    const emailParam = searchParams.get("email");
    if (emailParam) {
      setEmail(emailParam);
      if (emailParam.includes("admin") || emailParam.includes("laroche")) {
        setRole("lab_admin");
      } else {
        setRole("doctor");
      }
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Authenticate with mockAuth (which works client-side immediately)
      const session = await mockAuth.signIn(email, password);
      
      setSuccess(true);
      
      // Short delay for high-end UI feel
      setTimeout(() => {
        if (session.role === "doctor") {
          router.push("/dashboard");
        } else {
          router.push("/lab/dashboard");
        }
      }, 600);

    } catch (err: any) {
      setError(err.message || "Une erreur est survenue lors de la connexion.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-6 lg:px-8 relative overflow-hidden selection:bg-teal-500 selection:text-white">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-teal-400/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-sky-400/5 rounded-full blur-3xl pointer-events-none" />

      {/* Back button */}
      <div className="absolute top-6 left-6">
        <Link 
          href="/" 
          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-teal-600 transition-colors font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Retour à l'accueil
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center animate-slide-up">
        <div className="w-12 h-12 rounded-2xl bg-teal-600 flex items-center justify-center shadow-lg shadow-teal-600/10 mx-auto">
          <Activity className="w-6 h-6 text-white" />
        </div>
        <h2 className="mt-6 text-3xl font-extrabold text-slate-900 tracking-tight">
          Connexion à EpiCare
        </h2>
        <p className="mt-2 text-xs text-slate-500 max-w">
          Entrez vos identifiants pour accéder à votre espace sécurisé
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md animate-slide-up [animation-delay:100ms]">
        <div className="bg-white py-8 px-6 shadow-premium rounded-3xl border border-slate-100 sm:px-10">
          
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
              <ShieldAlert className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold block mb-0.5">Erreur de connexion</strong>
                {error}
              </div>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-teal-600 animate-spin" />
              <span>Connexion réussie ! Redirection en cours...</span>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Adresse e-mail
              </label>
              <div className="mt-1.5 relative">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ex: doctor@epicare.tn"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring focus:ring-teal-500/10 transition-all text-sm outline-none placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Mot de passe
                </label>
                <span className="text-xxs text-slate-400">Par défaut: password123</span>
              </div>
              <div className="mt-1.5">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring focus:ring-teal-500/10 transition-all text-sm outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className="w-full flex justify-center py-3 px-4 rounded-xl text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white transition-all shadow-md shadow-teal-600/10 items-center gap-2 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Validation des identifiants...
                </>
              ) : (
                <>
                  Se connecter <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Separation */}
          <div className="mt-6 border-t border-slate-100 pt-6">
            <div className="text-center text-xs text-slate-500">
              Nouveau sur EpiCare ?{" "}
              <Link href="/register" className="font-semibold text-teal-600 hover:text-teal-700">
                Créer un compte partenaire
              </Link>
            </div>
          </div>
        </div>

        {/* Demo Fast Login Box */}
        <div className="mt-6 bg-slate-950 text-white p-4 rounded-2xl border border-slate-800 text-xxs flex flex-col gap-2">
          <div className="font-semibold text-slate-300">💡 Accès rapide de démonstration :</div>
          <div className="flex items-center justify-between bg-white/5 p-2 rounded-lg border border-white/5">
            <div className="flex items-center gap-1.5">
              <Stethoscope className="w-3.5 h-3.5 text-teal-400" />
              <div>
                <span className="font-bold block text-teal-300">Médecin (Dr. Ben Ali)</span>
                <span className="text-slate-400">doctor@epicare.tn</span>
              </div>
            </div>
            <button
              onClick={() => {
                setEmail("doctor@epicare.tn");
                setPassword("password123");
                setRole("doctor");
              }}
              className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded font-bold transition-all text-white"
            >
              Pré-remplir
            </button>
          </div>

          <div className="flex items-center justify-between bg-white/5 p-2 rounded-lg border border-white/5">
            <div className="flex items-center gap-1.5">
              <Stethoscope className="w-3.5 h-3.5 text-rose-400" />
              <div>
                <span className="font-bold block text-rose-300">Médecin Inactif (Dr. Inactif)</span>
                <span className="text-slate-400">inactive@epicare.tn</span>
              </div>
            </div>
            <button
              onClick={() => {
                setEmail("inactive@epicare.tn");
                setPassword("password123");
                setRole("doctor");
              }}
              className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded font-bold transition-all text-white"
            >
              Pré-remplir
            </button>
          </div>

          <div className="flex items-center justify-between bg-white/5 p-2 rounded-lg border border-white/5">
            <div className="flex items-center gap-1.5">
              <Beaker className="w-3.5 h-3.5 text-sky-400" />
              <div>
                <span className="font-bold block text-sky-300">Admin Lab (La Roche-Posay)</span>
                <span className="text-slate-400">admin@laroche.tn</span>
              </div>
            </div>
            <button
              onClick={() => {
                setEmail("admin@laroche.tn");
                setPassword("password123");
                setRole("lab_admin");
              }}
              className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded font-bold transition-all text-white"
            >
              Pré-remplir
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}
