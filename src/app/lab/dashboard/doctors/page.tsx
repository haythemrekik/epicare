"use client";

import { useState, useEffect } from "react";
import { mockDB, mockAuth, Doctor, Laboratory, LaboratoryMember } from "@/utils/supabase/mock";
import { 
  Users, 
  ToggleLeft, 
  ToggleRight, 
  Search, 
  Stethoscope, 
  Sparkles, 
  Building, 
  CreditCard, 
  AlertCircle, 
  Check, 
  Loader2, 
  X,
  TrendingUp,
  ShieldAlert,
  ArrowRight
} from "lucide-react";

export default function LabDoctors() {
  const [lab, setLab] = useState<Laboratory | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [search, setSearch] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  
  // Pack Modal states
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [sponsorshipError, setSponsorshipError] = useState<string | null>(null);
  
  // Selected subscription options for upgrade
  const [selectedPack, setSelectedPack] = useState<{name: string, limit: number, priceMonthly: number, priceYearly: number} | null>(null);
  const [billingInterval, setBillingInterval] = useState<'month' | 'year'>('month');

  const PACKS = [
    { name: "Pack Bronze (Essentiel)", limit: 2, priceMonthly: 49, priceYearly: 490 },
    { name: "Pack Silver (Standard)", limit: 5, priceMonthly: 99, priceYearly: 990 },
    { name: "Pack Gold (Professionnel)", limit: 15, priceMonthly: 249, priceYearly: 2490 },
    { name: "Pack Platinum (Premium)", limit: 50, priceMonthly: 599, priceYearly: 5990 },
  ];

  const fetchLabData = () => {
    const user = mockAuth.getCurrentUser();
    if (!user) return;
    const members = mockDB.getItems<LaboratoryMember>("epicare_lab_members");
    const member = members.find(m => m.id === user.id);
    if (!member) return;
    const userLab = mockDB.getLaboratoryById(member.laboratory_id);
    if (userLab) {
      setLab(userLab);
      setDoctors(mockDB.getItems<Doctor>("epicare_doctors"));
    }
  };

  useEffect(() => {
    fetchLabData();
  }, []);

  const isActive = (doc: Doctor) => lab ? doc.activated_labs.includes(lab.id) : false;

  const activeCount = doctors.filter(isActive).length;
  const isLimitReached = lab ? activeCount >= lab.max_sponsored_doctors : false;
  const usagePercentage = lab ? Math.min(Math.round((activeCount / lab.max_sponsored_doctors) * 100), 100) : 0;

  const handleToggle = async (doc: Doctor) => {
    if (!lab) return;
    setSponsorshipError(null);
    const active = isActive(doc);

    // If we are activating a doctor AND we have reached the limit, block and show modal!
    if (!active && isLimitReached) {
      setSponsorshipError(`Limite de parrainage atteinte (${lab.max_sponsored_doctors}/${lab.max_sponsored_doctors} médecins). Veuillez acheter un pack supérieur pour continuer.`);
      setShowUpgradeModal(true);
      return;
    }

    setTogglingId(doc.id);
    await new Promise(r => setTimeout(r, 400));

    const newLabs = active
      ? doc.activated_labs.filter(id => id !== lab.id)
      : [...doc.activated_labs, lab.id];

    mockDB.updateDoctorActivatedLabs(doc.id, newLabs);
    fetchLabData();
    setTogglingId(null);
  };

  const handleUpgradePack = async () => {
    if (!lab || !selectedPack) return;
    setModalLoading(true);
    
    // Simulate premium payment processing
    await new Promise(r => setTimeout(r, 1200));
    
    mockDB.updateLaboratoryPack(lab.id, selectedPack.name, selectedPack.limit, billingInterval);
    fetchLabData();
    
    setModalLoading(false);
    setShowUpgradeModal(false);
    setSelectedPack(null);
    setSponsorshipError(null);
  };

  const filtered = doctors.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.specialty.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 animate-fade-in pb-12">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-sky-600" /> Réseau de Médecins Partenaires
          </h1>
          <p className="text-xs text-slate-500">
            Activez ou désactivez votre partenariat avec un médecin. Sponsorisez leurs outils cliniques premium.
          </p>
        </div>

        {/* Upgrade Quick Button */}
        <button
          onClick={() => {
            setSelectedPack(PACKS.find(p => p.limit > (lab?.max_sponsored_doctors || 0)) || PACKS[PACKS.length - 1]);
            setShowUpgradeModal(true);
          }}
          className="px-4 py-2.5 bg-gradient-to-r from-sky-600 to-indigo-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-sky-600/10 hover:scale-[1.01] transition-all"
        >
          <Sparkles className="w-4 h-4 fill-white" />
          Acheter un Pack Supérieur
        </button>
      </div>

      {/* Quota Progress & Subscription Status Dashboard */}
      {lab && (
        <div className="grid md:grid-cols-3 gap-6">
          {/* Usage Chart Progress */}
          <div className="md:col-span-2 bg-white p-5 rounded-3xl border border-slate-150 shadow-premium flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4.5 h-4.5 text-sky-600" />
                <span className="text-xs font-bold text-slate-700">Utilisation des Quotas de Parrainage</span>
              </div>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                usagePercentage >= 90 ? "bg-rose-50 text-rose-700 border border-rose-100" :
                usagePercentage >= 60 ? "bg-amber-50 text-amber-700 border border-amber-100" :
                "bg-teal-50 text-teal-700 border border-teal-100"
              }`}>
                {activeCount} / {lab.max_sponsored_doctors} Médecins
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div 
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  usagePercentage >= 90 ? "bg-rose-500" :
                  usagePercentage >= 60 ? "bg-amber-500" :
                  "bg-sky-600"
                }`}
                style={{ width: `${usagePercentage}%` }}
              />
            </div>

            {/* Info label */}
            <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium">
              <span>{usagePercentage}% consommé</span>
              {isLimitReached ? (
                <span className="text-rose-600 font-bold animate-pulse">Limite atteinte !</span>
              ) : (
                <span>{lab.max_sponsored_doctors - activeCount} emplacements restants</span>
              )}
            </div>
          </div>

          {/* Current Pack Card */}
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-5 rounded-3xl shadow-premium relative overflow-hidden flex flex-col justify-between">
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-sky-500/10 rounded-full blur-xl" />
            
            <div className="relative z-10">
              <span className="text-[9px] font-black text-sky-400 uppercase tracking-widest block">Votre Pack Actif</span>
              <h3 className="text-base font-black text-white mt-1">{lab.current_pack_name}</h3>
              <div className="mt-3 flex items-center gap-1">
                <span className="text-[10px] text-slate-300">Renouvellement :</span>
                <span className="text-[10px] font-bold text-sky-300">
                  {lab.billing_interval === 'month' ? 'Mensuel' : 'Annuel'}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedPack(PACKS.find(p => p.limit > lab.max_sponsored_doctors) || PACKS[PACKS.length - 1]);
                setShowUpgradeModal(true);
              }}
              className="mt-4 relative z-10 w-full py-2 bg-white/10 hover:bg-white/15 text-white rounded-xl text-xxs font-bold transition-all flex items-center justify-center gap-1 border border-white/10"
            >
              Gérer l'abonnement
            </button>
          </div>
        </div>
      )}

      {/* Danger alert when quota is full */}
      {isLimitReached && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 animate-pulse">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-rose-900">Capacité de Parrainage Atteinte</h4>
            <p className="text-[10px] text-rose-800 leading-relaxed mt-1">
              Vous sponsorisez actuellement le nombre maximum de médecins permis par votre <strong>{lab?.current_pack_name}</strong>. 
              Pour activer de nouveaux parrainages ou tester d'autres médecins, veuillez désactiver des partenariats existants ou souscrire à un pack supérieur.
            </p>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Rechercher un médecin dans l'annuaire..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 focus:border-sky-500 focus:ring focus:ring-sky-500/10 outline-none transition-all bg-white"
        />
      </div>

      {/* Doctors Table */}
      <div className="bg-white rounded-3xl border border-slate-150 shadow-premium overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
              <th className="px-5 py-3.5">Médecin</th>
              <th className="px-5 py-3.5">Spécialité</th>
              <th className="px-5 py-3.5">Prescriptions Émises</th>
              <th className="px-5 py-3.5 text-right">Action Parrainage</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(doc => {
              const active = isActive(doc);
              const prescCount = mockDB.getDoctorPrescriptions(doc.id).length;
              return (
                <tr key={doc.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                        <Stethoscope className="w-4 h-4 text-slate-500" />
                      </div>
                      <div>
                        <span className="text-sm font-bold text-slate-800 block">{doc.name}</span>
                        <span className="text-[9px] text-slate-400 font-medium">Cabinet EpiCare Connecté</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xxs font-bold px-2 py-0.5 rounded-full ${
                      doc.specialty === "Dermatologie" ? "bg-amber-50 border border-amber-200 text-amber-800" :
                      doc.specialty === "Oncologie" ? "bg-violet-50 border border-violet-200 text-violet-800" :
                      "bg-slate-50 border border-slate-200 text-slate-600"
                    }`}>
                      {doc.specialty}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs font-black text-slate-700">{prescCount} presc.</td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => handleToggle(doc)}
                      disabled={togglingId === doc.id}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                        active
                          ? "bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100"
                          : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100"
                      } disabled:opacity-50`}
                    >
                      {togglingId === doc.id ? (
                        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      ) : active ? (
                        <ToggleRight className="w-4.5 h-4.5 text-teal-600" />
                      ) : (
                        <ToggleLeft className="w-4.5 h-4.5" />
                      )}
                      {active ? "Sponsorisé" : "Sponsoriser"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="py-12 text-center text-slate-400 text-xs font-medium">
            Aucun médecin trouvé dans l'annuaire.
          </div>
        )}
      </div>

      {/* B2B2B Upgrade Pack & Billing Interval Selection Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-150 w-full max-w-xl overflow-hidden relative animate-scale-up">
            
            {/* Modal Header */}
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-20 h-20 bg-sky-500/10 rounded-full blur-xl" />
              <div className="relative z-10 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-sky-400 fill-sky-400" />
                <div>
                  <h3 className="text-sm font-black">Plan de Croissance Partenaire B2B</h3>
                  <p className="text-[10px] text-slate-400">Acheter ou faire évoluer votre pack de parrainage</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setShowUpgradeModal(false);
                  setSelectedPack(null);
                  setSponsorshipError(null);
                }} 
                className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-white hover:bg-white/15 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 flex flex-col gap-6 max-h-[70vh] overflow-y-auto">
              
              {/* Limit Alert Message if blocked during toggle */}
              {sponsorshipError && (
                <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-2 text-xxs text-rose-800 font-medium">
                  <ShieldAlert className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-bold">Emplacement Manquant</strong>
                    <p className="mt-0.5">{sponsorshipError}</p>
                  </div>
                </div>
              )}

              {/* Billing Interval Toggle (Annuel vs Mensuel) */}
              <div className="flex justify-center">
                <div className="bg-slate-100 p-1 rounded-2xl grid grid-cols-2 gap-1 w-64">
                  <button
                    type="button"
                    onClick={() => setBillingInterval('month')}
                    className={`py-2 rounded-xl text-xxs font-bold transition-all ${
                      billingInterval === 'month'
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Paiement Mensuel
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingInterval('year')}
                    className={`py-2 rounded-xl text-xxs font-bold transition-all flex items-center justify-center gap-1 ${
                      billingInterval === 'year'
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Paiement Annuel
                    <span className="text-[8px] bg-emerald-100 text-emerald-800 px-1 py-0.2 rounded font-black">-20%</span>
                  </button>
                </div>
              </div>

              {/* Pack options grid */}
              <div className="grid grid-cols-2 gap-4">
                {PACKS.map(pack => {
                  const isCurrent = lab?.current_pack_name === pack.name;
                  const isSelected = selectedPack?.name === pack.name;
                  const price = billingInterval === 'month' ? pack.priceMonthly : Math.round(pack.priceYearly / 12);
                  return (
                    <div 
                      key={pack.name}
                      onClick={() => {
                        if (!isCurrent) setSelectedPack(pack);
                      }}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer relative flex flex-col gap-2 ${
                        isCurrent ? "bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed" :
                        isSelected ? "bg-sky-50/20 border-sky-600 shadow-lg shadow-sky-600/5" :
                        "bg-white border-slate-150 hover:border-slate-350"
                      }`}
                    >
                      {isCurrent && (
                        <span className="absolute top-2 right-2 bg-slate-200 text-slate-800 text-[8px] font-bold px-1.5 py-0.2 rounded">
                          Pack Actuel
                        </span>
                      )}
                      <h4 className="text-xxs font-bold text-slate-800">{pack.name}</h4>
                      <div>
                        <span className="text-lg font-black text-slate-900">{price}€</span>
                        <span className="text-[9px] text-slate-400">/mois</span>
                      </div>
                      <span className="text-[10px] text-sky-800 font-extrabold block">
                        Jusqu'à {pack.limit} médecins
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer actions */}
            <div className="p-6 bg-slate-50 border-t border-slate-150 flex items-center justify-between">
              <div>
                <span className="text-[9px] text-slate-400 block font-bold uppercase">Total à payer</span>
                <span className="text-sm font-black text-slate-800">
                  {selectedPack 
                    ? `${billingInterval === 'month' ? selectedPack.priceMonthly : selectedPack.priceYearly}€`
                    : "0€"
                  }
                  <span className="text-[9px] font-medium text-slate-400 ml-1">
                    {billingInterval === 'month' ? '/mois' : '/an'}
                  </span>
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowUpgradeModal(false);
                    setSelectedPack(null);
                    setSponsorshipError(null);
                  }}
                  className="px-4 py-2 text-xxs font-bold text-slate-600 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 transition-all"
                >
                  Annuler
                </button>
                <button
                  onClick={handleUpgradePack}
                  disabled={modalLoading || !selectedPack}
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xxs font-bold flex items-center gap-1.5 shadow-md shadow-sky-600/10 disabled:opacity-50 transition-all"
                >
                  {modalLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Paiement en cours...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-3.5 h-3.5" />
                      Confirmer l'Achat
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
