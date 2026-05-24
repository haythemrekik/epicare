"use client";

import { useState, useEffect } from "react";
import { mockDB, mockAuth, Prescription, Doctor, Laboratory, LaboratoryMember } from "@/utils/supabase/mock";
import { Package, Users, FileText, TrendingUp, Activity, Sparkles, Award } from "lucide-react";

export default function LabOverview() {
  const [lab, setLab] = useState<Laboratory | null>(null);
  const [allDoctors, setAllDoctors] = useState<Doctor[]>([]);
  const [allPrescriptions, setAllPrescriptions] = useState<Prescription[]>([]);
  const [activeDoctors, setActiveDoctors] = useState<Doctor[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    const user = mockAuth.getCurrentUser();
    if (!user) return;

    const members = mockDB.getItems<LaboratoryMember>("epicare_lab_members");
    const member = members.find(m => m.id === user.id);
    if (!member) return;

    const labs = mockDB.getAllLaboratories();
    const userLab = labs.find(l => l.id === member.laboratory_id);
    if (!userLab) return;

    setLab(userLab);

    const docs = mockDB.getItems<Doctor>("epicare_doctors");
    setAllDoctors(docs);
    setActiveDoctors(docs.filter(d => d.activated_labs.includes(userLab.id)));

    const prods = mockDB.getItems<any>("epicare_products").filter(p => p.laboratory_id === userLab.id);
    setProducts(prods);

    // All prescriptions that include products from this lab
    const allPrescs = mockDB.getItems<Prescription>("epicare_prescriptions");
    const labProdIds = prods.map((p: any) => p.id);
    const labPrescs = allPrescs.filter(presc =>
      presc.blocks.some((b: any) => b.product_id && labProdIds.includes(b.product_id))
    );
    setAllPrescriptions(labPrescs);
  }, []);

  // Compute compliance rate from patient checks
  const totalCheckable = allPrescriptions.reduce((acc, p) =>
    acc + p.blocks.filter((b: any) => b.type === "cosmetic_step" || b.type === "medication_block").length, 0);
  const totalChecked = allPrescriptions.reduce((acc, p) =>
    acc + p.blocks.filter((b: any) => b.checked === true).length, 0);
  const complianceRate = totalCheckable > 0 ? Math.round((totalChecked / totalCheckable) * 100) : 0;

  const stats = [
    { label: "Médecins Partenaires Actifs", value: activeDoctors.length, icon: Users, color: "sky" },
    { label: "Produits au Catalogue", value: products.length, icon: Package, color: "teal" },
    { label: "Prescriptions avec vos Produits", value: allPrescriptions.length, icon: FileText, color: "purple" },
    { label: "Taux d'Observance Patients", value: `${complianceRate}%`, icon: TrendingUp, color: "amber" },
  ];

  // Top prescribers
  const topDoctors = allDoctors
    .map(doc => ({
      ...doc,
      prescCount: mockDB.getDoctorPrescriptions(doc.id)
        .filter(p => p.blocks.some((b: any) => b.product_id && products.map((pr: any) => pr.id).includes(b.product_id))).length
    }))
    .sort((a, b) => b.prescCount - a.prescCount)
    .slice(0, 5);

  const colorMap: Record<string, string> = {
    sky: "bg-sky-50 text-sky-600",
    teal: "bg-teal-50 text-teal-600",
    purple: "bg-purple-50 text-purple-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2 text-xs text-sky-600 font-bold">
          <Sparkles className="w-3.5 h-3.5" /> Portail Administrateur Laboratoire
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          {lab ? `Tableau de bord — ${lab.brand_name}` : "Chargement..."}
        </h1>
        <p className="text-xs text-slate-500">Analytics temps réel de votre réseau médecins & prescriptions patients.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl border border-slate-150 shadow-premium flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorMap[stat.color]}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500">{stat.label}</div>
              <div className="text-2xl font-black text-slate-800">{stat.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Prescribers */}
        <div className="bg-white p-6 rounded-2xl border border-slate-150 shadow-premium flex flex-col gap-5">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-800">Top Médecins Prescripteurs</h3>
          </div>
          {topDoctors.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">Aucune prescription tracée pour l'instant.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {topDoctors.map((doc, i) => (
                <div key={doc.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-500">
                      {i + 1}
                    </span>
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">{doc.name}</span>
                      <span className="text-[10px] text-slate-400">{doc.specialty}</span>
                    </div>
                  </div>
                  <span className="text-xs font-black text-sky-600">{doc.prescCount} presc.</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Compliance Visual */}
        <div className="bg-white p-6 rounded-2xl border border-slate-150 shadow-premium flex flex-col gap-5">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-teal-600" />
            <h3 className="text-sm font-bold text-slate-800">Observance Globale Patients</h3>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-end justify-between">
              <span className="text-4xl font-black text-slate-800">{complianceRate}<span className="text-lg text-slate-400 font-bold">%</span></span>
              <span className="text-xs text-slate-500">{totalChecked}/{totalCheckable} soins validés</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-teal-500 to-sky-500 h-3 rounded-full transition-all duration-700"
                style={{ width: `${complianceRate}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Taux calculé en temps réel à partir des coches patient sur les timelines de prescriptions incluant vos produits.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
