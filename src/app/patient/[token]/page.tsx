"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  Phone, 
  Calendar, 
  Clock, 
  Heart, 
  Sparkles, 
  Check, 
  ChevronRight,
  ShieldCheck,
  Award,
  BookOpen,
  Calculator,
  ClipboardList
} from "lucide-react";
import { mockDB, Prescription } from "@/utils/supabase/mock";
import { PrescriptionBlock, CosmeticStepBlock, MedicationBlock, MedicalAlertBlock, UtilityCalculatorBlock, UtilityScoreBlock } from "@/types/prescription";

interface PatientTimelineProps {
  params: Promise<{
    token: string;
  }>;
}

export default function PatientTimeline({ params }: PatientTimelineProps) {
  const { token } = use(params);
  const [prescription, setPrescription] = useState<Prescription | null>(null);
  const [blocks, setBlocks] = useState<PrescriptionBlock[]>([]);
  const [doctorName, setDoctorName] = useState("Dr. Votre Cabinet");
  
  // Tab state: 'routine' | 'alerts'
  const [activeTab, setActiveTab] = useState<'routine' | 'alerts'>('routine');
  
  // Local check states (preserves compliance score)
  const [checkedSteps, setCheckedSteps] = useState<{ [id: string]: boolean }>({});
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const presc = mockDB.getPrescriptionByToken(token);
    if (presc) {
      setPrescription(presc);
      setBlocks(presc.blocks);
      
      // Look up doctor name
      const doc = mockDB.getDoctorById(presc.doctor_id);
      if (doc) {
        setDoctorName(doc.name);
      }

      // Pre-fill checkboxes based on saved checked states inside blocks
      const checks: { [id: string]: boolean } = {};
      presc.blocks.forEach((b: any) => {
        if (b.checked) {
          checks[b.id] = true;
        }
      });
      setCheckedSteps(checks);
    }
  }, [token]);

  // Recalculate progress whenever checkedSteps or blocks change
  useEffect(() => {
    const checkableBlocks = blocks.filter(b => b.type === "cosmetic_step" || b.type === "medication_block");
    if (checkableBlocks.length === 0) {
      setProgress(100);
      return;
    }
    const checkedCount = checkableBlocks.filter(b => checkedSteps[b.id]).length;
    setProgress(Math.round((checkedCount / checkableBlocks.length) * 100));
  }, [checkedSteps, blocks]);

  const handleToggleCheck = (blockId: string) => {
    const newChecks = {
      ...checkedSteps,
      [blockId]: !checkedSteps[blockId]
    };
    setCheckedSteps(newChecks);

    // Save checked state back into database so that it persists
    if (prescription) {
      const updatedBlocks = blocks.map((b: any) => {
        if (b.id === blockId) {
          return {
            ...b,
            checked: !b.checked,
            checkedAt: !b.checked ? new Date().toISOString() : undefined
          };
        }
        return b;
      });
      
      setBlocks(updatedBlocks);
      mockDB.updatePrescriptionBlocks(prescription.id, updatedBlocks);
    }
  };

  if (!prescription) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <Activity className="w-8 h-8 text-teal-600 animate-spin mb-4" />
        <h2 className="text-sm font-bold text-slate-800">Recherche de votre plan de soins...</h2>
        <p className="text-xxs text-slate-400 mt-1 max-w-xs">
          Veuillez patienter pendant que nous récupérons les données sécurisées de votre prescription.
        </p>
      </div>
    );
  }

  // Filter blocks into moments
  const cosmeticAndMeds = blocks.filter(b => b.type === "cosmetic_step" || b.type === "medication_block");
  const alertBlocks = blocks.filter(b => b.type === "medical_alert") as MedicalAlertBlock[];
  const utilityBlocks = blocks.filter(b => b.type === "utility_calculator" || b.type === "utility_score");

  const morningBlocks = cosmeticAndMeds.filter(b => {
    if (b.type === "cosmetic_step") {
      return b.moment === "morning" || b.moment === "both";
    }
    return true; // render meds on morning by default or general list
  });

  const middayBlocks = cosmeticAndMeds.filter(b => {
    return b.type === "cosmetic_step" && b.moment === "midday";
  });

  const eveningBlocks = cosmeticAndMeds.filter(b => {
    return b.type === "cosmetic_step" && (b.moment === "evening" || b.moment === "both");
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center selection:bg-teal-500 selection:text-white pb-12 w-full max-w-md mx-auto shadow-xl border-x border-slate-200">
      
      {/* Mobile Sticky Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-100 px-5 py-4 w-full flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center shadow-md shadow-teal-600/10">
            <Activity className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="text-sm font-black text-slate-900">
              Epi<span className="text-teal-600">Care</span>
            </span>
            <span className="text-[9px] font-bold text-slate-400 block -mt-1 uppercase tracking-wider">Plan de soins</span>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xxs font-bold text-slate-800 block">{doctorName}</span>
          <span className="text-[9px] text-teal-600 font-semibold flex items-center justify-end gap-0.5">
            <ShieldCheck className="w-2.5 h-2.5" /> Espace Sécurisé
          </span>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full px-5 py-6 flex flex-col gap-6 animate-fade-in">
        
        {/* Compliance Progress card */}
        <div className="bg-gradient-to-br from-slate-900 to-teal-950 text-white p-5 rounded-2xl shadow-premium relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-28 h-28 bg-teal-500/15 rounded-full blur-2xl" />
          
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] font-bold text-teal-400 uppercase tracking-widest">Votre Observance du Jour</span>
              <h2 className="text-lg font-bold">Plan de Soins Interactif</h2>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Cochez chaque soin pour suivre votre routine quotidienne.
              </p>
            </div>
            
            <div className="w-12 h-12 rounded-full border-2 border-teal-500/30 flex items-center justify-center shrink-0 text-xs font-black text-teal-300 relative bg-teal-950/40">
              {progress}%
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-teal-400 h-1.5 rounded-full transition-all duration-500" 
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Dynamic tabs: Routine vs Medical alerts */}
        <div className="bg-slate-100 p-1 rounded-xl grid grid-cols-2 gap-1 w-full">
          <button
            onClick={() => setActiveTab('routine')}
            className={`py-2 rounded-lg text-xxs font-bold flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'routine'
                ? "bg-white text-teal-700 shadow-sm"
                : "text-slate-500"
            }`}
          >
            <Clock className="w-3.5 h-3.5" /> Ma Routine du Jour
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`py-2 rounded-lg text-xxs font-bold flex items-center justify-center gap-1.5 transition-all relative ${
              activeTab === 'alerts'
                ? "bg-white text-rose-700 shadow-sm"
                : "text-slate-500"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" /> Consignes & Alertes
            {alertBlocks.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            )}
          </button>
        </div>

        {/* TAB 1: ROUTINE TIMELINE */}
        {activeTab === 'routine' && (
          <div className="flex flex-col gap-6">
            
            {/* 1. Morning Section */}
            {morningBlocks.length > 0 && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  ☀️ LE MATIN
                </div>
                <div className="flex flex-col gap-3">
                  {morningBlocks.map(block => (
                    <TimelineCard 
                      key={block.id} 
                      block={block} 
                      isChecked={!!checkedSteps[block.id]}
                      onToggle={() => handleToggleCheck(block.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 2. Midday Section */}
            {middayBlocks.length > 0 && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-400" />
                  🕛 LE MIDI
                </div>
                <div className="flex flex-col gap-3">
                  {middayBlocks.map(block => (
                    <TimelineCard 
                      key={block.id} 
                      block={block} 
                      isChecked={!!checkedSteps[block.id]}
                      onToggle={() => handleToggleCheck(block.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 3. Evening Section */}
            {eveningBlocks.length > 0 && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                  🌙 LE SOIR
                </div>
                <div className="flex flex-col gap-3">
                  {eveningBlocks.map(block => (
                    <TimelineCard 
                      key={block.id} 
                      block={block} 
                      isChecked={!!checkedSteps[block.id]}
                      onToggle={() => handleToggleCheck(block.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {cosmeticAndMeds.length === 0 && (
              <div className="py-12 text-center bg-white border border-slate-100 rounded-2xl text-xxs text-slate-400">
                Aucun soin dans la routine aujourd'hui.
              </div>
            )}

            {/* Utility Blocks (BSA, PASI) */}
            {utilityBlocks.length > 0 && (
              <div className="flex flex-col gap-3 mt-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-violet-500" />
                  🩺 INFORMATIONS PERSONNALISÉES
                </div>
                {utilityBlocks.map(block => {
                  if (block.type === "utility_calculator") {
                    const calc = (block as UtilityCalculatorBlock).content;
                    return (
                      <div key={block.id} className="p-5 bg-white rounded-2xl border border-violet-100 shadow-premium">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                            <Calculator className="w-5 h-5 text-violet-600" />
                          </div>
                          <div>
                            <span className="text-[9px] font-bold uppercase text-violet-600 tracking-wider block">Traitement Personnalisé</span>
                            <h4 className="text-xs font-bold text-slate-800">Dosage sur Mesure</h4>
                          </div>
                        </div>
                        <div className="p-4 bg-violet-50/50 rounded-xl border border-violet-100">
                          <p className="text-[11px] text-slate-700 leading-relaxed">
                            Votre médecin a configuré votre traitement personnalisé selon vos mesures corporelles exactes
                            (Surface calculée : <strong className="text-violet-900">{calc.result_bsa} m²</strong>).
                            Vos doses ont été ajustées pour une efficacité et une sécurité optimales.
                          </p>
                          {calc.final_dose_mg !== undefined && calc.final_dose_mg > 0 && (
                            <div className="mt-3 pt-3 border-t border-violet-200 flex items-center gap-2">
                              <span className="text-[10px] font-bold text-violet-600">Dose prescrite :</span>
                              <span className="text-sm font-black text-violet-900">{calc.final_dose_mg} mg</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }
                  if (block.type === "utility_score") {
                    const score = (block as UtilityScoreBlock).content;
                    return (
                      <div key={block.id} className="p-5 bg-white rounded-2xl border border-amber-100 shadow-premium">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                            <ClipboardList className="w-5 h-5 text-amber-600" />
                          </div>
                          <div>
                            <span className="text-[9px] font-bold uppercase text-amber-600 tracking-wider block">Évaluation Clinique</span>
                            <h4 className="text-xs font-bold text-slate-800">Score {score.score_name}</h4>
                          </div>
                        </div>
                        <div className={`p-4 rounded-xl border ${
                          score.severity === "Sévère" ? "bg-rose-50/50 border-rose-100" :
                          score.severity === "Modéré" ? "bg-amber-50/50 border-amber-100" :
                          "bg-teal-50/50 border-teal-100"
                        }`}>
                          <p className="text-[11px] text-slate-700 leading-relaxed">
                            Votre médecin a évalué la sévérité de votre condition.
                            Score total : <strong>{score.total_score}</strong> —
                            Sévérité : <strong className={`${
                              score.severity === "Sévère" ? "text-rose-700" :
                              score.severity === "Modéré" ? "text-amber-700" :
                              "text-teal-700"
                            }`}>{score.severity}</strong>.
                          </p>
                        </div>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ALERTS & EMERGENCY DIRECTIVES */}
        {activeTab === 'alerts' && (
          <div className="flex flex-col gap-4">
            
            {alertBlocks.length === 0 ? (
              <div className="py-12 text-center bg-white border border-slate-100 rounded-2xl flex flex-col items-center gap-2">
                <ShieldCheck className="w-8 h-8 text-teal-500" />
                <div className="text-xs font-bold text-slate-800">Aucune alerte configurée</div>
                <p className="text-[10px] text-slate-400 max-w-xs px-6">
                  Votre médecin n'a pas inclus de consignes de toxicité cutanée spécifiques pour cette routine. Continuez vos soins normalement.
                </p>
              </div>
            ) : (
              <>
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex gap-3 items-start">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-amber-900">Consignes de Vigilance</h4>
                    <p className="text-[10px] text-amber-800 leading-relaxed mt-1">
                      Ces consignes ont été personnalisées par votre praticien. En cas de survenue de ces symptômes au-delà du seuil, agissez immédiatement comme décrit.
                    </p>
                  </div>
                </div>

                {alertBlocks.map(block => (
                  <div 
                    key={block.id}
                    className="bg-white border border-rose-100 p-5 rounded-2xl shadow-sm flex flex-col gap-4 relative overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-rose-500" />
                    
                    <div>
                      <span className="text-[9px] font-bold uppercase text-rose-600 px-2 py-0.5 bg-rose-50 rounded">
                        Alerte Clinique
                      </span>
                      <h3 className="text-xs font-bold text-slate-800 mt-2">{block.title || "Surveillance spécifique"}</h3>
                    </div>

                    <div className="grid gap-2.5 text-xxs">
                      <div>
                        <span className="font-bold text-slate-400 block">Symptôme à surveiller</span>
                        <p className="text-slate-700 font-medium mt-0.5">{block.symptom}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-50">
                        <span className="font-bold text-rose-500 block">Seuil d'alerte critique</span>
                        <p className="text-rose-900 font-bold mt-0.5">{block.danger_threshold}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-50">
                        <span className="font-bold text-slate-400 block">Action immédiate</span>
                        <p className="text-slate-700 font-medium mt-0.5">{block.action_immediate}</p>
                      </div>
                    </div>

                    {block.phone_to_call && (
                      <a
                        href={`tel:${block.phone_to_call}`}
                        className="w-full mt-2 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-rose-600/10 transition-all hover:scale-[1.01]"
                      >
                        <Phone className="w-4 h-4 fill-white" />
                        Appeler le médecin référent
                      </a>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </main>

      {/* Mobile Footer branding */}
      <footer className="w-full text-center py-6 border-t border-slate-100 bg-white flex flex-col items-center gap-1 shrink-0 mt-auto">
        <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
          <Heart className="w-3 h-3 text-rose-500 fill-rose-500" /> Propulsé par EpiCare PWA Médicale
        </span>
        <span className="text-[9px] text-slate-300">
          Ce plan de soins interactif respecte le secret médical.
        </span>
      </footer>
    </div>
  );
}

// Subcomponent: Timeline entry card
interface TimelineCardProps {
  block: PrescriptionBlock;
  isChecked: boolean;
  onToggle: () => void;
}

function TimelineCard({ block, isChecked, onToggle }: TimelineCardProps) {
  if (block.type === "cosmetic_step") {
    return (
      <div 
        className={`p-4 bg-white rounded-2xl border transition-all flex items-start gap-3 shadow-premium ${
          isChecked 
            ? "border-teal-500 bg-teal-50/10" 
            : "border-slate-150 hover:border-teal-200"
        }`}
      >
        {/* Compliance check button */}
        <button
          type="button"
          onClick={onToggle}
          className={`w-7 h-7 rounded-xl border flex items-center justify-center transition-all shrink-0 mt-0.5 shadow-sm ${
            isChecked 
              ? "bg-teal-600 border-teal-600 text-white" 
              : "bg-white border-slate-200 text-transparent hover:border-teal-400"
          }`}
        >
          <Check className="w-4.5 h-4.5 stroke-[3]" />
        </button>

        {/* Care details */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start gap-1">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
              {block.title || "Routine"}
            </span>
            <span className="text-[9px] font-bold text-teal-700 px-1.5 py-0.2 bg-teal-50 border border-teal-100 rounded">
              Sponsorisé
            </span>
          </div>
          
          <h4 className="text-xs font-black text-slate-800 mt-1 leading-tight">{block.product_name}</h4>
          <p className="text-[10px] text-slate-500 leading-relaxed mt-1.5">{block.instruction}</p>
        </div>
      </div>
    );
  }

  if (block.type === "medication_block") {
    return (
      <div 
        className={`p-4 bg-white rounded-2xl border transition-all flex items-start gap-3 shadow-premium ${
          isChecked 
            ? "border-sky-500 bg-sky-50/10" 
            : "border-slate-150 hover:border-sky-200"
        }`}
      >
        <button
          type="button"
          onClick={onToggle}
          className={`w-7 h-7 rounded-xl border flex items-center justify-center transition-all shrink-0 mt-0.5 shadow-sm ${
            isChecked 
              ? "bg-sky-600 border-sky-600 text-white" 
              : "bg-white border-slate-200 text-transparent hover:border-sky-400"
          }`}
        >
          <Check className="w-4.5 h-4.5 stroke-[3]" />
        </button>

        <div className="flex-1 min-w-0">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
            {block.title || "Soin Clinique"}
          </span>
          <h4 className="text-xs font-black text-slate-800 mt-1 leading-tight">{block.drug_name}</h4>
          
          <div className="flex gap-2 mt-2">
            <div className="text-[9px] font-bold text-sky-800 px-2 py-0.5 rounded bg-sky-50 border border-sky-100">
              ⏱️ {block.dosage}
            </div>
            <div className="text-[9px] font-bold text-slate-600 px-2 py-0.5 rounded bg-slate-50 border border-slate-100">
              📅 {block.duration}
            </div>
          </div>
          
          {block.instruction && (
            <p className="text-[10px] text-slate-500 leading-relaxed mt-2">{block.instruction}</p>
          )}
        </div>
      </div>
    );
  }

  return null;
}
