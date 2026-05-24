"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { 
  Activity, 
  Stethoscope, 
  Beaker, 
  Users, 
  Heart, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles,
  Smartphone,
  SmartphoneNfc
} from "lucide-react";
import { mockAuth } from "@/utils/supabase/mock";

export default function Home() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    // Get session
    const user = mockAuth.getCurrentUser();
    const userRole = mockAuth.getCurrentRole();
    setCurrentUser(user);
    setRole(userRole);

    const handleAuthChange = () => {
      setCurrentUser(mockAuth.getCurrentUser());
      setRole(mockAuth.getCurrentRole());
    };
    window.addEventListener("epicare_auth_change", handleAuthChange);
    return () => window.removeEventListener("epicare_auth_change", handleAuthChange);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-teal-500 selection:text-white">
      {/* Premium Header */}
      <header className="sticky top-0 z-50 glass border-b border-slate-200/80 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center shadow-md shadow-teal-600/20">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Epi<span className="text-teal-600">Care</span>
            </span>
            <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-100">
              PWA Medical
            </span>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <a href="#concept" className="hover:text-teal-600 transition-colors">Concept B2B2B</a>
          <a href="#specialties" className="hover:text-teal-600 transition-colors">Spécialités</a>
          <a href="#features" className="hover:text-teal-600 transition-colors">Fonctionnalités</a>
        </nav>

        <div className="flex items-center gap-3">
          {currentUser ? (
            <>
              <span className="text-xs text-slate-500 hidden sm:inline-block">
                Connecté en tant que <strong className="text-slate-800">{currentUser.email}</strong>
              </span>
              <Link
                href={role === "doctor" ? "/dashboard" : "/lab/dashboard"}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700 transition-all flex items-center gap-1.5 shadow-sm hover:shadow shadow-teal-600/10"
              >
                Accéder au Portail <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={() => {
                  mockAuth.signOut();
                }}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-all border border-slate-200"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-all"
              >
                Connexion
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-teal-600 text-white hover:bg-teal-700 transition-all shadow-sm hover:shadow shadow-teal-600/10"
              >
                Créer un compte
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative pt-20 pb-24 px-6 max-w-7xl mx-auto overflow-hidden">
          {/* Background decorations */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-teal-400/10 rounded-full blur-3xl -z-10 pointer-events-none" />
          <div className="absolute top-1/3 right-10 w-[300px] h-[300px] bg-sky-400/10 rounded-full blur-3xl -z-10 pointer-events-none" />

          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left Column */}
            <div className="lg:col-span-7 flex flex-col gap-6 text-left animate-slide-up">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-100 text-xs font-semibold self-start">
                <Sparkles className="w-3 h-3 text-teal-600" />
                Plateforme Clinique Haut de Gamme
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
                La prescription médicale <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-sky-600">
                  interactive & personnalisée
                </span>
              </h1>
              
              <p className="text-lg text-slate-600 leading-relaxed max-w-2xl">
                EpiCare est la PWA médicale et dermo-cosmétique B2B2B qui connecte les Laboratoires de pointe, les Médecins spécialistes et leurs Patients. Créez des routines intelligentes adaptées à la dermatologie et à l'oncologie en quelques clics.
              </p>

              <div className="flex flex-wrap gap-4 mt-2">
                <Link
                  href="/login"
                  className="px-6 py-3 rounded-xl bg-teal-600 text-white font-semibold hover:bg-teal-700 transition-all flex items-center gap-2 shadow-lg shadow-teal-600/20 hover:scale-[1.02]"
                >
                  Démarrer maintenant <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#concept"
                  className="px-6 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition-all hover:scale-[1.02]"
                >
                  Découvrir le concept B2B2B
                </a>
              </div>

              {/* Trust Indicators */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-200 mt-4">
                <div>
                  <h4 className="text-2xl font-bold text-slate-800">100%</h4>
                  <p className="text-xs text-slate-500">PWA Sans Friction (Pas d'app à installer)</p>
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-slate-800">JSONB</h4>
                  <p className="text-xs text-slate-500">Architecture Polymorphique Flexible</p>
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-slate-800">1-Clic</h4>
                  <p className="text-xs text-slate-500">Import de Protocoles Laboratoire</p>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Demo/Showcase */}
            <div className="lg:col-span-5 relative animate-fade-in">
              <div className="bg-white rounded-3xl p-6 shadow-premium border border-slate-100 relative">
                {/* Visual medical badge */}
                <div className="absolute -top-4 -right-4 w-12 h-12 bg-sky-500 rounded-2xl flex items-center justify-center text-white shadow-lg rotate-12">
                  <Heart className="w-6 h-6 fill-white" />
                </div>
                
                {/* Floating clinical routine card preview */}
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                    <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center">
                      <Stethoscope className="w-4 h-4 text-teal-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm text-slate-900">Dr. Amel Ben Ali</h3>
                      <p className="text-xxs text-slate-400">Dermatologue • Tunis</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Routine du Matin</div>
                    
                    {/* Routine block preview */}
                    <div className="p-3 bg-teal-50/50 border border-teal-100/50 rounded-xl flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center text-xxs font-bold mt-0.5">1</span>
                      <div className="flex-1">
                        <div className="text-xs font-bold text-slate-800">Cicaplast Baume B5+</div>
                        <div className="text-xxs text-slate-500 mt-0.5">Appliquer une fine couche après nettoyage.</div>
                        <div className="mt-1.5 inline-flex items-center gap-1 text-xxs px-2 py-0.5 bg-white text-teal-700 font-medium rounded-full border border-teal-100">
                          Sponsorisé par La Roche-Posay
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-sky-50/50 border border-sky-100/50 rounded-xl flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-sky-600 text-white flex items-center justify-center text-xxs font-bold mt-0.5">2</span>
                      <div className="flex-1">
                        <div className="text-xs font-bold text-slate-800">Anthelios UVMune 400</div>
                        <div className="text-xxs text-slate-500 mt-0.5">Soin photoprotecteur SPF50+. Appliquer le matin.</div>
                      </div>
                    </div>
                  </div>

                  {/* Oncology Alert Block Preview */}
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
                    <div className="flex items-center gap-1.5 text-amber-800 text-xs font-bold mb-1">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      Consignes Médicales & Toxicité
                    </div>
                    <p className="text-xxs text-amber-700">En cas de rougeur intense ou fissure de la peau, suspendez et contactez le cabinet médical.</p>
                  </div>

                  <div className="pt-2 text-center">
                    <span className="text-xxs font-medium text-slate-400 flex items-center justify-center gap-1.5">
                      <SmartphoneNfc className="w-3.5 h-3.5 text-teal-600" />
                      Optimisé pour smartphone patient (Zéro frottement)
                    </span>
                  </div>
                </div>
              </div>

              {/* Behind card decorative floating pill */}
              <div className="absolute -bottom-6 -left-6 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-bold max-w-xs animate-bounce">
                <CheckCircle2 className="w-4 h-4 text-teal-400" />
                <span>Observance Patient Suivie en Temps Réel !</span>
              </div>
            </div>
          </div>
        </section>

        {/* Concept Section */}
        <section id="concept" className="bg-white py-20 px-6 border-y border-slate-200">
          <div className="max-w-7xl mx-auto text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              L'Architecture B2B2B Révolutionnaire d'EpiCare
            </h2>
            <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
              Une chaîne de valeur fluide et sécurisée où chaque acteur dispose d'un espace sur mesure.
            </p>

            <div className="grid md:grid-cols-3 gap-8 mt-12">
              {/* Lab Card */}
              <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center text-center shadow-sm">
                <div className="w-14 h-14 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-600 mb-6">
                  <Beaker className="w-7 h-7" />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-600 mb-2">Acteur 1 • Laboratoire B2B</span>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Sponsors Marketing</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Gèrent leur catalogue de produits HD, conçoivent des modèles de protocoles innovants et activent leur réseau de médecins partenaires avec des statistiques de prescription anonymes.
                </p>
              </div>

              {/* Doctor Card */}
              <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center text-center shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-teal-600/5 rounded-bl-full pointer-events-none" />
                <div className="w-14 h-14 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-600 mb-6">
                  <Stethoscope className="w-7 h-7" />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-sky-600 mb-2">Acteur 2 • Médecin B2B</span>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Praticiens Cliniciens</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Conçoivent des prescriptions visuelles et polymorphiques de haute qualité en glissant-déposant des blocs d'application et d'alerte, ou en important en 1 clic les modèles laboratoires.
                </p>
              </div>

              {/* Patient Card */}
              <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center text-center shadow-sm">
                <div className="w-14 h-14 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-600 mb-6">
                  <Users className="w-7 h-7" />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-rose-600 mb-2">Acteur 3 • Patient B2C</span>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Bénéficiaire Final</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Accède instantanément à sa routine interactive par SMS/WhatsApp via un lien sécurisé unique sans création de compte. Valide l'application de ses soins au quotidien.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Demo Account Box */}
        <section className="py-16 px-6 max-w-5xl mx-auto">
          <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-premium-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl" />

            <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-400 bg-teal-900/50 px-3 py-1 rounded-full border border-teal-800">
                  Mode Démo / Évaluation Immédiate
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold mt-4 leading-tight">
                  Prêt pour l'évaluation !
                </h3>
                <p className="text-slate-400 text-sm mt-3 leading-relaxed">
                  La base de données et l'authentification s'adaptent de façon intelligente. Si Supabase n'est pas configuré, le système bascule automatiquement sur notre simulateur persistent localStorage.
                </p>

                <div className="mt-6 flex flex-col gap-3 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-teal-400" />
                    <span>Redirection automatique selon le rôle de l'utilisateur</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-teal-400" />
                    <span>Compte Médecin & Administrateur Lab pré-configurés</span>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col gap-4">
                <div className="text-sm font-semibold border-b border-white/10 pb-2">Comptes de Test (Mot de passe : <code className="text-teal-300">password123</code>)</div>
                
                <div className="space-y-3">
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5 hover:border-teal-500/30 transition-all flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-teal-300">Médecin (Dermatologue)</div>
                      <div className="text-xxs text-slate-400 mt-0.5">doctor@epicare.tn</div>
                    </div>
                    <Link
                      href="/login?email=doctor@epicare.tn"
                      className="px-2.5 py-1 bg-teal-600 text-white rounded text-xxs font-bold hover:bg-teal-700 transition-colors"
                    >
                      Simuler
                    </Link>
                  </div>

                  <div className="p-3 bg-white/5 rounded-xl border border-white/5 hover:border-sky-500/30 transition-all flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-sky-300">Admin Laboratoire (La Roche)</div>
                      <div className="text-xxs text-slate-400 mt-0.5">admin@laroche.tn</div>
                    </div>
                    <Link
                      href="/login?email=admin@laroche.tn"
                      className="px-2.5 py-1 bg-sky-600 text-white rounded text-xxs font-bold hover:bg-sky-700 transition-colors"
                    >
                      Simuler
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              Epi<span className="text-teal-400">Care</span>
            </span>
          </div>

          <p className="text-xs text-slate-500">
            &copy; 2026 EpiCare. Tous droits réservés. Conçu pour le marché B2B2B médical dermo-cosmétique.
          </p>
        </div>
      </footer>
    </div>
  );
}
