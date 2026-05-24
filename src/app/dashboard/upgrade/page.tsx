"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  ShieldAlert, 
  Check, 
  Sparkles, 
  CreditCard, 
  Clock, 
  ArrowLeft,
  Building,
  Loader2,
  Lock
} from "lucide-react";
import { mockAuth, mockDB, Doctor } from "@/utils/supabase/mock";
import Link from "next/link";

export default function UpgradePage() {
  const router = useRouter();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const user = mockAuth.getCurrentUser();
    const role = mockAuth.getCurrentRole();

    if (!user || role !== "doctor") {
      router.push("/login");
      return;
    }

    const docProfile = mockDB.getDoctorById(user.id);
    if (docProfile) {
      setDoctor(docProfile);
      
      // If already active, no need to be here
      if (mockDB.isDoctorActive(user.id)) {
        router.push("/dashboard");
      }
    }
  }, [router]);

  const handleSimulateSubscription = async () => {
    if (!doctor) return;
    setLoading(true);

    // Simulate payment gateway delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Update doctor's direct subscription in the mock DB for 30 days
    mockDB.updateDoctorSubscription(doctor.id, true, 30);
    
    // Refresh auth session data if needed
    const session = localStorage.getItem("epicare_session");
    if (session) {
      const parsed = JSON.parse(session);
      if (parsed.user && parsed.user.profile) {
        parsed.user.profile.has_direct_subscription = true;
        parsed.user.profile.subscription_expires_at = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
        localStorage.setItem("epicare_session", JSON.stringify(parsed));
      }
    }

    setLoading(false);
    router.push("/dashboard");
  };

  const handleSimulateSponsorship = async () => {
    if (!doctor) return;
    setLoading(true);

    // Simulate laboratory sponsoring the doctor
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Associate a sponsored lab: Roche or Avene
    mockDB.updateDoctorActivatedLabs(doctor.id, ["lab-la-roche"]);

    // Refresh auth session
    const session = localStorage.getItem("epicare_session");
    if (session) {
      const parsed = JSON.parse(session);
      if (parsed.user && parsed.user.profile) {
        parsed.user.profile.activated_labs = ["lab-la-roche"];
        localStorage.setItem("epicare_session", JSON.stringify(parsed));
      }
    }

    setLoading(false);
    router.push("/dashboard");
  };

  if (!doctor) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col justify-center py-12 px-6 lg:px-8 relative overflow-hidden selection:bg-teal-500 selection:text-white">
      {/* Background blur effects */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-rose-400/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-teal-400/5 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mx-auto shadow-sm">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="mt-6 text-2xl font-black text-slate-900 tracking-tight">
          Accès Restreint
        </h2>
        <p className="mt-2 text-xs text-slate-500 max-w-sm mx-auto">
          Bonjour <strong className="text-slate-800">{doctor.name}</strong>. Votre compte praticien n'est actuellement lié à aucun parrainage de laboratoire ni abonnement premium actif.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl animate-slide-up">
        <div className="bg-white py-8 px-6 shadow-premium rounded-3xl border border-slate-100 sm:px-10 flex flex-col gap-8">
          
          {/* Hybrid Status Banner */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-150 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-slate-800">Comment activer mon cabinet ?</h4>
              <p className="text-[10px] text-slate-500 leading-relaxed mt-1">
                EpiCare fonctionne sur un modèle hybride : soit vous êtes parrainé directement par l'un de nos laboratoires partenaires dermo-cosmétiques (gratuit), soit vous souscrivez à un accès professionnel autonome.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Option 1: Sponsor option */}
            <div className="p-5 rounded-2xl border border-slate-200 bg-white flex flex-col gap-4">
              <div>
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">Option 1</span>
                <h3 className="text-sm font-black text-slate-800 mt-1 flex items-center gap-1.5">
                  <Building className="w-4 h-4 text-teal-600" /> Parrainage Labo
                </h3>
                <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
                  Liez votre cabinet à une marque partenaire pour prescrire leur catalogue et utiliser l'outil gratuitement.
                </p>
              </div>

              <div className="mt-auto pt-4">
                <button
                  onClick={handleSimulateSponsorship}
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl border border-teal-200 text-teal-700 bg-teal-50 hover:bg-teal-100 transition-all font-bold text-xxs flex items-center justify-center gap-1.5"
                >
                  {loading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    "Simuler Parrainage (La Roche)"
                  )}
                </button>
              </div>
            </div>

            {/* Option 2: Subscription option */}
            <div className="p-5 rounded-2xl border border-teal-200 bg-teal-50/10 flex flex-col gap-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-teal-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-bl-lg">
                Premium
              </div>
              
              <div>
                <span className="text-[9px] font-bold uppercase tracking-wider text-teal-600 block">Option 2</span>
                <h3 className="text-sm font-black text-slate-800 mt-1 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-teal-600" /> Abonnement Praticien
                </h3>
                <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
                  Accès complet et illimité à tous les calculateurs, sans aucun parrainage obligatoire.
                </p>
              </div>

              <div className="mt-auto pt-4">
                <button
                  onClick={handleSimulateSubscription}
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white transition-all font-bold text-xxs flex items-center justify-center gap-1.5 shadow-md shadow-teal-600/10"
                >
                  {loading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    "Simuler l'Abonnement Premium"
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6 flex justify-between items-center text-xxs text-slate-400">
            <button
              onClick={() => {
                mockAuth.signOut();
                router.push("/");
              }}
              className="flex items-center gap-1 hover:text-slate-700 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Se déconnecter
            </button>
            <span>Besoin d'aide ? support@epicare.tn</span>
          </div>

        </div>
      </div>
    </div>
  );
}
