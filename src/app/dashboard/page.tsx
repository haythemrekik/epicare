"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Activity, 
  Stethoscope, 
  Plus, 
  Users, 
  FileText, 
  Calendar, 
  Share2, 
  CheckCircle2, 
  ExternalLink,
  ChevronRight,
  Sparkles,
  Search,
  Bell,
  ArrowRight,
  ShieldCheck
} from "lucide-react";
import { mockAuth, mockDB, Prescription, Doctor, Laboratory } from "@/utils/supabase/mock";

export default function DoctorDashboard() {
  const router = useRouter();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [allLabs, setAllLabs] = useState<Laboratory[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  useEffect(() => {
    const user = mockAuth.getCurrentUser();
    const role = mockAuth.getCurrentRole();

    if (!user || role !== "doctor") {
      router.push("/login");
      return;
    }

    // Access control check (hybrid model)
    if (!mockDB.isDoctorActive(user.id)) {
      router.push("/dashboard/upgrade");
      return;
    }

    const docProfile = mockDB.getDoctorById(user.id);
    if (docProfile) {
      setDoctor(docProfile);
      const prescList = mockDB.getDoctorPrescriptions(user.id);
      setPrescriptions(prescList);
    } else {
      // Fallback profile if created dynamically
      const fallbackDoc: Doctor = {
        id: user.id,
        name: user.profile?.name || "Dr. Partenaire",
        specialty: user.profile?.specialty || "Dermatologie",
        activated_labs: user.profile?.activated_labs || ["lab-la-roche", "lab-avene"],
        created_at: new Date().toISOString()
      };
      setDoctor(fallbackDoc);
      const prescList = mockDB.getDoctorPrescriptions(user.id);
      setPrescriptions(prescList);
    }

    setAllLabs(mockDB.getAllLaboratories());
  }, [router]);

  const handleCopyLink = (token: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://epicare.tn";
    const shareUrl = `${origin}/patient/${token}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  if (!doctor) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-2">
          <Activity className="w-8 h-8 text-teal-600 animate-spin" />
          <span className="text-xs font-semibold text-slate-500">Chargement de votre cabinet...</span>
        </div>
      </div>
    );
  }

  const filteredPrescriptions = prescriptions.filter(p => 
    p.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.patient_phone.includes(searchTerm)
  );

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col selection:bg-teal-500 selection:text-white">
      {/* Dashboard Header */}
      <header className="sticky top-0 z-40 glass border-b border-slate-200/80 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center shadow-md shadow-teal-600/10">
            <Activity className="w-4.5 h-4.5 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Epi<span className="text-teal-600">Care</span>
            </span>
            <span className="ml-2 text-xxs font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-100 uppercase tracking-wider">
              Médecin
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 text-right">
            <div className="text-xs font-bold text-slate-800">{doctor.name}</div>
            <div className="text-xxs px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">{doctor.specialty}</div>
          </div>
          <button 
            onClick={() => {
              mockAuth.signOut();
              router.push("/");
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-all border border-slate-200"
          >
            Déconnexion
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 flex flex-col gap-8 animate-fade-in">
        {/* Welcome Block */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-premium relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs text-teal-300 font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Espace Clinique Connecté
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Bonjour, {doctor.name}
            </h1>
            <p className="text-slate-400 text-xs md:text-sm max-w-xl">
              Gérez les routines thérapeutiques et les alertes toxicité cutanée de vos patients en toute simplicité.
            </p>
          </div>

          <Link
            href="/dashboard/new-prescription"
            className="relative z-10 px-5 py-3 rounded-xl bg-teal-600 text-white font-semibold hover:bg-teal-700 transition-all flex items-center gap-2 shadow-lg shadow-teal-600/20 shrink-0 hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" /> Nouvelle prescription
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-premium flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-medium">Prescriptions</div>
              <div className="text-xl font-black text-slate-800 mt-0.5">{prescriptions.length}</div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-premium flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center text-sky-600">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-medium">Patients Suivis</div>
              <div className="text-xl font-black text-slate-800 mt-0.5">
                {new Set(prescriptions.map(p => p.patient_name)).size}
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-premium flex items-center gap-4 col-span-2">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="text-xs text-slate-500 font-medium">Partenariats Laboratoires Activés</div>
              <div className="flex gap-1.5 mt-1.5 overflow-x-auto pb-1 max-w-full">
                {doctor.activated_labs.length === 0 ? (
                  <span className="text-xxs text-slate-400">Aucun laboratoire activé</span>
                ) : (
                  doctor.activated_labs.map(labId => {
                    const lab = allLabs.find(l => l.id === labId);
                    return (
                      <span 
                        key={labId} 
                        className="text-xxs font-bold px-2 py-0.5 rounded bg-teal-50 border border-teal-100 text-teal-700 shrink-0"
                      >
                        {lab ? lab.brand_name : "Laboratoire"}
                      </span>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Prescriptions List */}
        <div className="bg-white rounded-3xl border border-slate-150 shadow-premium p-6 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Vos Plans de Soins Récents</h2>
              <p className="text-xs text-slate-500">Recherchez et partagez les liens de routines de vos patients.</p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Rechercher un patient..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:border-teal-500 focus:ring focus:ring-teal-500/10 outline-none transition-all"
              />
            </div>
          </div>

          {filteredPrescriptions.length === 0 ? (
            <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center gap-3">
              <FileText className="w-10 h-10 text-slate-300" />
              <div className="text-sm font-semibold text-slate-600">Aucune prescription trouvée</div>
              <p className="text-xxs text-slate-400 max-w-xs">
                {searchTerm ? "Aucun patient ne correspond à cette recherche." : "Vous n'avez pas encore créé de plan de soins."}
              </p>
              {!searchTerm && (
                <Link
                  href="/dashboard/new-prescription"
                  className="px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700 transition-all mt-2"
                >
                  Créer ma première routine
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-xxs uppercase tracking-wider font-bold">
                    <th className="pb-3 pl-2">Patient</th>
                    <th className="pb-3">Téléphone</th>
                    <th className="pb-3">Blocs Prescrits</th>
                    <th className="pb-3">Créé le</th>
                    <th className="pb-3 pr-2 text-right">Lien Patient / WhatsApp</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPrescriptions.map((presc) => {
                    // Count cosmetic steps vs alerts
                    const cosmeticCount = presc.blocks.filter(b => b.type === "cosmetic_step").length;
                    const alertCount = presc.blocks.filter(b => b.type === "medical_alert").length;
                    const medCount = presc.blocks.filter(b => b.type === "medication_block").length;

                    return (
                      <tr 
                        key={presc.id} 
                        className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors group"
                      >
                        <td className="py-3.5 pl-2 font-bold text-slate-800 text-sm">{presc.patient_name}</td>
                        <td className="py-3.5 text-slate-600 text-xs font-medium">{presc.patient_phone}</td>
                        <td className="py-3.5">
                          <div className="flex gap-1 flex-wrap">
                            {cosmeticCount > 0 && (
                              <span className="text-xxs font-semibold px-2 py-0.5 bg-teal-50 border border-teal-100 text-teal-700 rounded-full">
                                {cosmeticCount} Soin{cosmeticCount > 1 && 's'}
                              </span>
                            )}
                            {medCount > 0 && (
                              <span className="text-xxs font-semibold px-2 py-0.5 bg-sky-50 border border-sky-100 text-sky-700 rounded-full">
                                {medCount} Traitement{medCount > 1 && 's'}
                              </span>
                            )}
                            {alertCount > 0 && (
                              <span className="text-xxs font-semibold px-2 py-0.5 bg-rose-50 border border-rose-100 text-rose-700 rounded-full animate-pulse">
                                {alertCount} Alerte{alertCount > 1 && 's'}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 text-slate-400 text-xxs font-medium">
                          {new Date(presc.created_at).toLocaleDateString("fr-FR", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric"
                          })}
                        </td>
                        <td className="py-3.5 pr-2 text-right">
                          <div className="flex justify-end gap-2 items-center">
                            <Link 
                              href={`/patient/${presc.token}`} 
                              target="_blank"
                              className="p-1.5 text-slate-500 hover:text-teal-600 bg-slate-100 hover:bg-teal-50 rounded-lg transition-all"
                              title="Voir en vue mobile"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                            
                            <button
                              onClick={() => handleCopyLink(presc.token)}
                              className={`px-2.5 py-1.5 text-xxs font-bold rounded-lg border transition-all flex items-center gap-1 ${
                                copiedToken === presc.token
                                  ? "bg-teal-600 text-white border-teal-600"
                                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                              }`}
                            >
                              <Share2 className="w-3 h-3" />
                              {copiedToken === presc.token ? "Copié !" : "Copier lien"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
