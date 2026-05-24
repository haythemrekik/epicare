"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Activity, Stethoscope, Beaker, ShieldAlert, ArrowLeft, ArrowRight, Loader2, Check } from "lucide-react";
import { mockAuth } from "@/utils/supabase/mock";

export default function RegisterPage() {
  const router = useRouter();
  
  const [role, setRole] = useState<"doctor" | "lab_admin">("doctor");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("password123"); // default for demo
  
  // Doctor fields
  const [doctorName, setDoctorName] = useState("");
  const [specialty, setSpecialty] = useState("Dermatologie");

  // Lab fields
  const [companyName, setCompanyName] = useState("");
  const [brandName, setBrandName] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      if (role === "doctor") {
        if (!doctorName) throw new Error("Veuillez saisir votre nom complet.");
        const session = await mockAuth.signUpDoctor(email, doctorName, specialty);
        setSuccess(true);
        setTimeout(() => {
          router.push("/dashboard");
        }, 800);
      } else {
        if (!companyName || !brandName) throw new Error("Veuillez remplir toutes les informations du laboratoire.");
        const session = await mockAuth.signUpLabAdmin(email, companyName, brandName);
        setSuccess(true);
        setTimeout(() => {
          router.push("/lab/dashboard");
        }, 800);
      }
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue lors de l'inscription.");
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
          Devenir partenaire EpiCare
        </h2>
        <p className="mt-2 text-xs text-slate-500">
          Rejoignez le réseau B2B2B médical et dermo-cosmétique numéro 1
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md animate-slide-up [animation-delay:100ms]">
        <div className="bg-white py-8 px-6 shadow-premium rounded-3xl border border-slate-100 sm:px-10">
          
          {/* Role selector buttons */}
          <div className="mb-6 p-1 bg-slate-100 rounded-2xl grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => setRole("doctor")}
              className={`py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                role === "doctor"
                  ? "bg-white text-teal-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Stethoscope className="w-4 h-4" /> Espace Médecin
            </button>
            <button
              type="button"
              onClick={() => setRole("lab_admin")}
              className={`py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                role === "lab_admin"
                  ? "bg-white text-sky-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Beaker className="w-4 h-4" /> Partenaire Labo
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
              <ShieldAlert className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold block mb-0.5">Erreur d'inscription</strong>
                {error}
              </div>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 text-teal-600" />
              <span>Compte créé avec succès ! Initialisation de votre espace...</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            {role === "doctor" ? (
              <>
                {/* Doctor Name */}
                <div>
                  <label htmlFor="doctorName" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Nom complet (ex: Dr. Ben Ali)
                  </label>
                  <div className="mt-1.5">
                    <input
                      id="doctorName"
                      name="doctorName"
                      type="text"
                      required
                      value={doctorName}
                      onChange={(e) => setDoctorName(e.target.value)}
                      placeholder="Dr. Prénom Nom"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring focus:ring-teal-500/10 transition-all text-sm outline-none placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* Specialty Selector */}
                <div>
                  <label htmlFor="specialty" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Spécialité Médicale
                  </label>
                  <div className="mt-1.5">
                    <select
                      id="specialty"
                      name="specialty"
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring focus:ring-teal-500/10 transition-all text-sm outline-none bg-white text-slate-800"
                    >
                      <option value="Dermatologie">Dermatologie & Dermo-Cosmétique</option>
                      <option value="Oncologie">Oncologie & Soins de Support</option>
                      <option value="Pédiatrie">Pédiatrie & Peau de l'enfant</option>
                      <option value="Médecine Esthétique">Médecine Esthétique</option>
                      <option value="Médecine Générale">Médecine Générale</option>
                    </select>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Lab Company Name */}
                <div>
                  <label htmlFor="companyName" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Nom du Groupe (ex: L'Oréal Cosmétique Active)
                  </label>
                  <div className="mt-1.5">
                    <input
                      id="companyName"
                      name="companyName"
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Nom de l'entreprise"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-sky-500 focus:ring focus:ring-sky-500/10 transition-all text-sm outline-none placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* Lab Brand Name */}
                <div>
                  <label htmlFor="brandName" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Nom de la Marque (ex: La Roche-Posay)
                  </label>
                  <div className="mt-1.5">
                    <input
                      id="brandName"
                      name="brandName"
                      type="text"
                      required
                      value={brandName}
                      placeholder="Marque principale représentée"
                      onChange={(e) => setBrandName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-sky-500 focus:ring focus:ring-sky-500/10 transition-all text-sm outline-none placeholder:text-slate-400"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Email Address */}
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Adresse e-mail professionnelle
              </label>
              <div className="mt-1.5">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="votre.nom@adresse.com"
                  className={`w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring transition-all text-sm outline-none placeholder:text-slate-400 ${
                    role === "doctor" 
                      ? "focus:border-teal-500 focus:ring-teal-500/10" 
                      : "focus:border-sky-500 focus:ring-sky-500/10"
                  }`}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Mot de passe
              </label>
              <div className="mt-1.5">
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring transition-all text-sm outline-none ${
                    role === "doctor" 
                      ? "focus:border-teal-500 focus:ring-teal-500/10" 
                      : "focus:border-sky-500 focus:ring-sky-500/10"
                  }`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className={`w-full flex justify-center py-3 px-4 rounded-xl text-sm font-semibold text-white transition-all shadow-md items-center gap-2 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 ${
                role === "doctor"
                  ? "bg-teal-600 hover:bg-teal-700 shadow-teal-600/10"
                  : "bg-sky-600 hover:bg-sky-700 shadow-sky-600/10"
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Création du compte partenaire...
                </>
              ) : (
                <>
                  Créer mon compte <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Separation */}
          <div className="mt-6 border-t border-slate-100 pt-6">
            <div className="text-center text-xs text-slate-500">
              Vous avez déjà un compte ?{" "}
              <Link href="/login" className="font-semibold text-teal-600 hover:text-teal-700">
                Se connecter
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
