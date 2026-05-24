"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Activity, 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Sparkles, 
  Beaker, 
  AlertTriangle, 
  Clock, 
  Smartphone, 
  Save, 
  Import,
  Check,
  FileText,
  Stethoscope,
  Info,
  Search,
  ChevronDown,
  ChevronUp,
  Calculator,
  Ruler,
  ClipboardList
} from "lucide-react";
import { mockAuth, mockDB, Doctor, Product, ProtocolTemplate } from "@/utils/supabase/mock";
import { PrescriptionBlock, CosmeticStepBlock, MedicalAlertBlock, MedicationBlock, UtilityCalculatorBlock, UtilityScoreBlock } from "@/types/prescription";

export default function NewPrescription() {
  const router = useRouter();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  
  // Patient details
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("+216 ");

  // Prescription builder blocks state
  const [blocks, setBlocks] = useState<PrescriptionBlock[]>([]);

  // Products from active labs
  const [activeProducts, setActiveProducts] = useState<Product[]>([]);
  const [templates, setTemplates] = useState<ProtocolTemplate[]>([]);

  // Smart suggestion state (Brique B)
  const [priorityTemplates, setPriorityTemplates] = useState<ProtocolTemplate[]>([]);
  const [priorityProducts, setPriorityProducts] = useState<Product[]>([]);
  const [globalTemplates, setGlobalTemplates] = useState<ProtocolTemplate[]>([]);
  const [globalProducts, setGlobalProducts] = useState<Product[]>([]);

  // UI state
  const [showBlockMenu, setShowBlockMenu] = useState(false);
  const [loading, setLoading] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [templateSearch, setTemplateSearch] = useState("");
  const [showGlobalTemplates, setShowGlobalTemplates] = useState(false);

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
      // Load products for activated labs
      const prods = mockDB.getProductsByLabs(docProfile.activated_labs);
      setActiveProducts(prods);
      // Load protocol templates
      const temps = mockDB.getProtocolTemplates();
      setTemplates(temps);

      // Smart suggestion engine (Brique B)
      const suggestions = mockDB.getSmartSuggestions(user.id);
      setPriorityTemplates(suggestions.priorityTemplates);
      setPriorityProducts(suggestions.priorityProducts);
      setGlobalTemplates(suggestions.globalTemplates);
      setGlobalProducts(suggestions.globalProducts);
    }
  }, [router]);

  const handlePhoneChange = (val: string) => {
    // Keep prefix "+216 "
    if (!val.startsWith("+216 ")) {
      setPatientPhone("+216 ");
      return;
    }
    setPatientPhone(val);
    
    // Tunisian phone validation: +216 followed by exactly 8 digits
    const digitsOnly = val.slice(5).replace(/\s/g, "");
    if (digitsOnly.length > 0 && !/^\d+$/.test(digitsOnly)) {
      setPhoneError("Le numéro ne doit contenir que des chiffres.");
    } else if (digitsOnly.length > 8) {
      setPhoneError("Le numéro tunisien comporte 8 chiffres après le préfixe.");
    } else {
      setPhoneError("");
    }
  };

  // Add different types of blocks
  const addCosmeticStepBlock = () => {
    const newBlock: CosmeticStepBlock = {
      id: "block-" + Math.random().toString(36).substring(2, 9),
      type: "cosmetic_step",
      title: `Étape ${blocks.filter(b => b.type === "cosmetic_step").length + 1}`,
      moment: "morning",
      product_name: activeProducts[0]?.name || "",
      product_id: activeProducts[0]?.id || "",
      instruction: ""
    };
    setBlocks([...blocks, newBlock]);
    setShowBlockMenu(false);
  };

  const addMedicationBlock = () => {
    const newBlock: MedicationBlock = {
      id: "block-" + Math.random().toString(36).substring(2, 9),
      type: "medication_block",
      title: "Soin Médicalisé",
      drug_name: "",
      dosage: "1 application par jour",
      duration: "1 mois",
      instruction: ""
    };
    setBlocks([...blocks, newBlock]);
    setShowBlockMenu(false);
  };

  const addMedicalAlertBlock = () => {
    const newBlock: MedicalAlertBlock = {
      id: "block-" + Math.random().toString(36).substring(2, 9),
      type: "medical_alert",
      title: "Consigne de Vigilance",
      symptom: "Peau craquelée ou irritations intenses",
      danger_threshold: "Douleurs lors du contact ou saignements",
      action_immediate: "Appeler immédiatement la clinique ou le médecin référent.",
      phone_to_call: doctor?.id === "doc-mock-2" ? "+21671999888" : "+21671222333"
    };
    setBlocks([...blocks, newBlock]);
    setShowBlockMenu(false);
  };

  // Brique C: Utility calculator block (BSA for oncology)
  const addBSACalculatorBlock = () => {
    const newBlock: UtilityCalculatorBlock = {
      id: "block-" + Math.random().toString(36).substring(2, 9),
      type: "utility_calculator",
      title: "Calculateur de Dose - Surface Corporelle (BSA)",
      content: {
        calculator_name: "BSA",
        weight: 0,
        height: 0,
        result_bsa: 0,
        dose_per_m2: 0,
        final_dose_mg: 0
      }
    };
    setBlocks([...blocks, newBlock]);
    setShowBlockMenu(false);
  };

  // Brique C: Utility score block (PASI for dermatology)
  const addPASIScoreBlock = () => {
    const newBlock: UtilityScoreBlock = {
      id: "block-" + Math.random().toString(36).substring(2, 9),
      type: "utility_score",
      title: "Score de Sévérité - PASI (Psoriasis Area Severity Index)",
      content: {
        score_name: "PASI",
        zones: [
          { name: "Tête", erythema: 0, induration: 0, desquamation: 0, area: 0 },
          { name: "Tronc", erythema: 0, induration: 0, desquamation: 0, area: 0 },
          { name: "Membres supérieurs", erythema: 0, induration: 0, desquamation: 0, area: 0 },
          { name: "Membres inférieurs", erythema: 0, induration: 0, desquamation: 0, area: 0 }
        ],
        total_score: 0,
        severity: "Léger"
      }
    };
    setBlocks([...blocks, newBlock]);
    setShowBlockMenu(false);
  };

  // Helper: compute BSA via Mosteller formula
  const computeBSA = (weightKg: number, heightCm: number): number => {
    if (weightKg <= 0 || heightCm <= 0) return 0;
    return parseFloat(Math.sqrt((heightCm * weightKg) / 3600).toFixed(4));
  };

  // Helper: compute PASI total score
  const computePASI = (zones: UtilityScoreBlock["content"]["zones"]): { total: number; severity: string } => {
    const weights = [0.1, 0.3, 0.2, 0.4]; // Tête, Tronc, MS, MI
    let total = 0;
    zones.forEach((z, i) => {
      const sum = (z.erythema + z.induration + z.desquamation) * z.area * weights[i];
      total += sum;
    });
    total = parseFloat(total.toFixed(1));
    let severity = "Léger";
    if (total > 20) severity = "Sévère";
    else if (total > 10) severity = "Modéré";
    return { total, severity };
  };

  const removeBlock = (id: string) => {
    setBlocks(blocks.filter(b => b.id !== id));
  };

  // Update block fields
  const updateBlock = (id: string, updatedFields: Partial<PrescriptionBlock>) => {
    setBlocks(blocks.map(b => {
      if (b.id === id) {
        return { ...b, ...updatedFields } as PrescriptionBlock;
      }
      return b;
    }));
  };

  // 1-Click protocol template import
  const handleImportTemplate = (template: ProtocolTemplate) => {
    // Generate new unique ids for imported blocks
    const importedBlocks = template.blocks.map(b => ({
      ...b,
      id: "block-" + Math.random().toString(36).substring(2, 9)
    }));
    setBlocks([...blocks, ...importedBlocks]);
  };

  const handleSavePrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim()) {
      alert("Veuillez saisir le nom du patient.");
      return;
    }

    const digitsOnly = patientPhone.slice(5).replace(/\s/g, "");
    if (digitsOnly.length !== 8) {
      setPhoneError("Le numéro portable tunisien doit comporter exactement 8 chiffres.");
      return;
    }

    if (blocks.length === 0) {
      alert("Veuillez ajouter au moins un bloc (Routine, Traitement ou Alerte) à votre prescription.");
      return;
    }

    setLoading(true);
    
    try {
      // Create prescription using our mockDB (which works client-side and stores persistently)
      const newPresc = mockDB.createPrescription(
        doctor!.id,
        patientName,
        patientPhone,
        blocks
      );

      // Simulated saving transition for premium medical dashboard feel
      setTimeout(() => {
        setLoading(false);
        router.push(`/dashboard/prescription-success?token=${newPresc.token}`);
      }, 1000);

    } catch (err) {
      console.error(err);
      alert("Erreur lors de la sauvegarde de la prescription.");
      setLoading(false);
    }
  };

  if (!doctor) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Activity className="w-6 h-6 text-teal-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 flex flex-col selection:bg-teal-500 selection:text-white">
      {/* Top sticky navbar */}
      <header className="sticky top-0 z-40 glass border-b border-slate-200/80 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link 
            href="/dashboard" 
            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-sm font-bold text-slate-800">Éditeur de Prescription</h1>
            <p className="text-xxs text-slate-400">Nouveau plan de soins polymorphique</p>
          </div>
        </div>
      </header>

      {/* Main editor page layout */}
      <div className="max-w-6xl w-full mx-auto p-4 md:p-8 grid lg:grid-cols-12 gap-8 animate-fade-in">
        {/* Left main form: 8 cols */}
        <form onSubmit={handleSavePrescription} className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Patient Form Box */}
          <div className="bg-white p-6 rounded-3xl border border-slate-150 shadow-premium flex flex-col gap-4">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-teal-600" />
              1. Informations du Patient
            </h2>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xxs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Nom & Prénom
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Mohamed Ali"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:border-teal-500 focus:ring focus:ring-teal-500/10 outline-none transition-all placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xxs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Téléphone Portable (Tunisie)
                </label>
                <input
                  type="text"
                  required
                  placeholder="+216 98 765 432"
                  value={patientPhone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  className={`w-full px-3.5 py-2.5 text-xs rounded-xl border outline-none transition-all ${
                    phoneError 
                      ? "border-rose-400 focus:border-rose-500 focus:ring focus:ring-rose-500/10 text-rose-800" 
                      : "border-slate-200 focus:border-teal-500 focus:ring focus:ring-teal-500/10"
                  }`}
                />
                {phoneError ? (
                  <span className="text-xxs text-rose-500 font-medium mt-1 block">{phoneError}</span>
                ) : (
                  <span className="text-xxs text-slate-400 mt-1 block">Sert à l'envoi de la timeline mobile interactive.</span>
                )}
              </div>
            </div>
          </div>

          {/* Builder Blocks Box */}
          <div className="bg-white p-6 rounded-3xl border border-slate-150 shadow-premium flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-teal-600" />
                2. Builder de Routine & Blocs Cliniques
              </h2>
              <span className="text-xxs font-bold text-slate-400 px-2 py-0.5 bg-slate-100 rounded">
                {blocks.length} bloc{blocks.length > 1 && 's'}
              </span>
            </div>

            {/* List of blocks */}
            {blocks.length === 0 ? (
              <div className="py-12 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center gap-3 text-center px-4">
                <FileText className="w-10 h-10 text-slate-300" />
                <div className="text-xs font-semibold text-slate-600">Votre prescription est vide</div>
                <p className="text-xxs text-slate-400 max-w-xs leading-relaxed">
                  Ajoutez un bloc de routine dermo-cosmétique, un traitement ou une consigne d'alerte pour commencer à structurer le plan de soins.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {blocks.map((block, index) => (
                  <div 
                    key={block.id} 
                    className={`p-5 rounded-2xl border transition-all relative group ${
                      block.type === "cosmetic_step" 
                        ? "bg-teal-50/20 border-teal-100" 
                        : block.type === "medication_block"
                        ? "bg-sky-50/20 border-sky-100"
                        : block.type === "utility_calculator"
                        ? "bg-violet-50/20 border-violet-100"
                        : block.type === "utility_score"
                        ? "bg-amber-50/20 border-amber-100"
                        : "bg-rose-50/20 border-rose-100"
                    }`}
                  >
                    {/* Delete button top right */}
                    <button
                      type="button"
                      onClick={() => removeBlock(block.id)}
                      className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100/50 rounded-lg transition-all"
                      title="Supprimer ce bloc"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    {/* Block type label */}
                    <div className="flex items-center gap-2 mb-4">
                      {block.type === "cosmetic_step" ? (
                        <span className="text-xxs font-bold uppercase px-2 py-0.5 bg-teal-50 border border-teal-200 text-teal-800 rounded">
                          Routine Dermo-Cosmétique
                        </span>
                      ) : block.type === "medication_block" ? (
                        <span className="text-xxs font-bold uppercase px-2 py-0.5 bg-sky-50 border border-sky-200 text-sky-800 rounded">
                          Traitement Médical
                        </span>
                      ) : block.type === "utility_calculator" ? (
                        <span className="text-xxs font-bold uppercase px-2 py-0.5 bg-violet-50 border border-violet-200 text-violet-800 rounded">
                          Calculateur Clinique
                        </span>
                      ) : block.type === "utility_score" ? (
                        <span className="text-xxs font-bold uppercase px-2 py-0.5 bg-amber-50 border border-amber-200 text-amber-800 rounded">
                          Score de Sévérité
                        </span>
                      ) : (
                        <span className="text-xxs font-bold uppercase px-2 py-0.5 bg-rose-50 border border-rose-200 text-rose-800 rounded animate-pulse">
                          Alerte & Effets Indésirables
                        </span>
                      )}
                      <span className="text-xxs text-slate-400 font-medium">Bloc #{index + 1}</span>
                    </div>

                    {/* Dynamic Fields according to Block type */}
                    {block.type === "cosmetic_step" && (
                      <div className="grid md:grid-cols-3 gap-4">
                        {/* Title of step */}
                        <div>
                          <label className="block text-xxs text-slate-500 font-bold uppercase tracking-wider mb-1">
                            Nom de l'étape
                          </label>
                          <input
                            type="text"
                            required
                            value={block.title}
                            onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-teal-500 transition-all"
                          />
                        </div>

                        {/* Moment selection */}
                        <div>
                          <label className="block text-xxs text-slate-500 font-bold uppercase tracking-wider mb-1">
                            Moment d'application
                          </label>
                          <select
                            value={block.moment}
                            onChange={(e: any) => updateBlock(block.id, { moment: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-teal-500 transition-all text-slate-800"
                          >
                            <option value="morning">☀️ Le Matin uniquement</option>
                            <option value="midday">🕛 Le Midi uniquement</option>
                            <option value="evening">🌙 Le Soir uniquement</option>
                            <option value="both">🔄 Matin et Soir</option>
                          </select>
                        </div>

                        {/* Product from active laboratories catalogue */}
                        <div>
                          <label className="block text-xxs text-slate-500 font-bold uppercase tracking-wider mb-1">
                            Produit Sélectionné (Labo Sponsor)
                          </label>
                          <select
                            value={block.product_name}
                            onChange={(e) => {
                              const selectedProd = activeProducts.find(p => p.name === e.target.value);
                              updateBlock(block.id, { 
                                product_name: e.target.value,
                                product_id: selectedProd?.id || ""
                              });
                            }}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-teal-500 transition-all text-slate-800"
                          >
                            {activeProducts.map(p => (
                              <option key={p.id} value={p.name}>{p.name}</option>
                            ))}
                          </select>
                        </div>

                        {/* Instructions of application */}
                        <div className="md:col-span-3">
                          <label className="block text-xxs text-slate-500 font-bold uppercase tracking-wider mb-1">
                            Consigne d'application
                          </label>
                          <textarea
                            required
                            placeholder="ex: Appliquer en mouvements circulaires doux, laisser pénétrer 5 minutes."
                            value={block.instruction}
                            onChange={(e) => updateBlock(block.id, { instruction: e.target.value })}
                            rows={2}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-teal-500 transition-all"
                          />
                        </div>
                      </div>
                    )}

                    {block.type === "medication_block" && (
                      <div className="grid md:grid-cols-4 gap-4">
                        {/* Title */}
                        <div className="md:col-span-2">
                          <label className="block text-xxs text-slate-500 font-bold uppercase tracking-wider mb-1">
                            Intitulé du Soin / Traitement
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="ex: Nettoyage et hygiène cutanée"
                            value={block.title}
                            onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-sky-500 transition-all"
                          />
                        </div>

                        {/* Drug Name */}
                        <div className="md:col-span-2">
                          <label className="block text-xxs text-slate-500 font-bold uppercase tracking-wider mb-1">
                            Nom du Produit ou Médicament
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="ex: Atoderm Huile de Douche"
                            value={block.drug_name}
                            onChange={(e) => updateBlock(block.id, { drug_name: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-sky-500 transition-all"
                          />
                        </div>

                        {/* Dosage */}
                        <div>
                          <label className="block text-xxs text-slate-500 font-bold uppercase tracking-wider mb-1">
                            Posologie / Fréquence
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="ex: 1 fois par jour"
                            value={block.dosage}
                            onChange={(e) => updateBlock(block.id, { dosage: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-sky-500 transition-all"
                          />
                        </div>

                        {/* Duration */}
                        <div>
                          <label className="block text-xxs text-slate-500 font-bold uppercase tracking-wider mb-1">
                            Durée
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="ex: 3 mois"
                            value={block.duration}
                            onChange={(e) => updateBlock(block.id, { duration: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-sky-500 transition-all"
                          />
                        </div>

                        {/* Instructions */}
                        <div className="md:col-span-4">
                          <label className="block text-xxs text-slate-500 font-bold uppercase tracking-wider mb-1">
                            Consignes / Précautions
                          </label>
                          <textarea
                            required
                            placeholder="ex: Utiliser lors de la toilette quotidienne, rincer à l'eau claire."
                            value={block.instruction}
                            onChange={(e) => updateBlock(block.id, { instruction: e.target.value })}
                            rows={2}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-sky-500 transition-all"
                          />
                        </div>
                      </div>
                    )}

                    {block.type === "medical_alert" && (
                      <div className="grid md:grid-cols-2 gap-4">
                        {/* Symptom */}
                        <div>
                          <label className="block text-xxs text-slate-500 font-bold uppercase tracking-wider mb-1">
                            Symptôme à surveiller
                          </label>
                          <input
                            type="text"
                            required
                            value={block.symptom}
                            onChange={(e) => updateBlock(block.id, { symptom: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-rose-500 transition-all"
                          />
                        </div>

                        {/* Danger Threshold */}
                        <div>
                          <label className="block text-xxs text-slate-500 font-bold uppercase tracking-wider mb-1">
                            Seuil de danger critique
                          </label>
                          <input
                            type="text"
                            required
                            value={block.danger_threshold}
                            onChange={(e) => updateBlock(block.id, { danger_threshold: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-rose-500 transition-all"
                          />
                        </div>

                        {/* Urgent Phone */}
                        <div>
                          <label className="block text-xxs text-slate-500 font-bold uppercase tracking-wider mb-1">
                            Numéro d'appel immédiat
                          </label>
                          <input
                            type="text"
                            placeholder="ex: +216 71 999 888"
                            value={block.phone_to_call || ""}
                            onChange={(e) => updateBlock(block.id, { phone_to_call: e.target.value })}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-rose-500 transition-all"
                          />
                        </div>

                        {/* Immediate Action */}
                        <div className="md:col-span-2">
                          <label className="block text-xxs text-slate-500 font-bold uppercase tracking-wider mb-1">
                            Action immédiate exigée
                          </label>
                          <textarea
                            required
                            value={block.action_immediate}
                            onChange={(e) => updateBlock(block.id, { action_immediate: e.target.value })}
                            rows={2}
                            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-rose-500 transition-all"
                          />
                        </div>
                      </div>
                    )}

                    {/* BSA Calculator Block (Oncology) */}
                    {block.type === "utility_calculator" && (
                      <div className="flex flex-col gap-4">
                        <div className="grid md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xxs text-slate-500 font-bold uppercase tracking-wider mb-1">Poids (kg)</label>
                            <input type="number" min="1" max="300" placeholder="ex: 70"
                              value={(block as UtilityCalculatorBlock).content.weight || ""}
                              onChange={(e) => {
                                const w = parseFloat(e.target.value) || 0;
                                const h = (block as UtilityCalculatorBlock).content.height;
                                const bsa = computeBSA(w, h);
                                const dpm2 = (block as UtilityCalculatorBlock).content.dose_per_m2 || 0;
                                updateBlock(block.id, { content: { ...(block as UtilityCalculatorBlock).content, weight: w, result_bsa: bsa, final_dose_mg: bsa > 0 && dpm2 > 0 ? parseFloat((bsa * dpm2).toFixed(2)) : 0 }} as any);
                              }}
                              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-violet-500 transition-all"
                            />
                          </div>
                          <div>
                            <label className="block text-xxs text-slate-500 font-bold uppercase tracking-wider mb-1">Taille (cm)</label>
                            <input type="number" min="1" max="250" placeholder="ex: 175"
                              value={(block as UtilityCalculatorBlock).content.height || ""}
                              onChange={(e) => {
                                const h = parseFloat(e.target.value) || 0;
                                const w = (block as UtilityCalculatorBlock).content.weight;
                                const bsa = computeBSA(w, h);
                                const dpm2 = (block as UtilityCalculatorBlock).content.dose_per_m2 || 0;
                                updateBlock(block.id, { content: { ...(block as UtilityCalculatorBlock).content, height: h, result_bsa: bsa, final_dose_mg: bsa > 0 && dpm2 > 0 ? parseFloat((bsa * dpm2).toFixed(2)) : 0 }} as any);
                              }}
                              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-violet-500 transition-all"
                            />
                          </div>
                          <div>
                            <label className="block text-xxs text-slate-500 font-bold uppercase tracking-wider mb-1">Dose théorique (mg/m²)</label>
                            <input type="number" min="0" step="0.1" placeholder="ex: 75"
                              value={(block as UtilityCalculatorBlock).content.dose_per_m2 || ""}
                              onChange={(e) => {
                                const dpm2 = parseFloat(e.target.value) || 0;
                                const bsa = (block as UtilityCalculatorBlock).content.result_bsa;
                                updateBlock(block.id, { content: { ...(block as UtilityCalculatorBlock).content, dose_per_m2: dpm2, final_dose_mg: bsa > 0 && dpm2 > 0 ? parseFloat((bsa * dpm2).toFixed(2)) : 0 }} as any);
                              }}
                              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-violet-500 transition-all"
                            />
                          </div>
                        </div>
                        {/* Live result display */}
                        {(block as UtilityCalculatorBlock).content.result_bsa > 0 && (
                          <div className="p-4 bg-violet-50 rounded-2xl border border-violet-100 flex items-center gap-4">
                            <Calculator className="w-6 h-6 text-violet-600 shrink-0" />
                            <div className="flex-1 grid grid-cols-2 gap-3">
                              <div>
                                <span className="text-[10px] text-violet-500 font-bold uppercase block">Surface Corporelle (BSA)</span>
                                <span className="text-lg font-black text-violet-900">{(block as UtilityCalculatorBlock).content.result_bsa} m²</span>
                              </div>
                              {(block as UtilityCalculatorBlock).content.final_dose_mg !== undefined && (block as UtilityCalculatorBlock).content.final_dose_mg! > 0 && (
                                <div>
                                  <span className="text-[10px] text-violet-500 font-bold uppercase block">Dose Totale à Administrer</span>
                                  <span className="text-lg font-black text-violet-900">{(block as UtilityCalculatorBlock).content.final_dose_mg} mg</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* PASI Score Block (Dermatology) */}
                    {block.type === "utility_score" && (
                      <div className="flex flex-col gap-4">
                        {(block as UtilityScoreBlock).content.zones.map((zone, zi) => (
                          <div key={zi} className="p-3 rounded-xl bg-amber-50/30 border border-amber-100">
                            <span className="text-xxs font-bold text-amber-800 block mb-2">{zone.name}</span>
                            <div className="grid grid-cols-4 gap-2">
                              {(["erythema", "induration", "desquamation", "area"] as const).map(field => (
                                <div key={field}>
                                  <label className="block text-[9px] text-slate-500 font-bold uppercase mb-0.5">
                                    {field === "erythema" ? "Érythème" : field === "induration" ? "Induration" : field === "desquamation" ? "Desquam." : "Surface"}
                                    <span className="text-slate-400 ml-0.5">({field === "area" ? "0-6" : "0-4"})</span>
                                  </label>
                                  <input type="number" min="0" max={field === "area" ? 6 : 4} step="1"
                                    value={zone[field]}
                                    onChange={(e) => {
                                      const val = Math.min(parseInt(e.target.value) || 0, field === "area" ? 6 : 4);
                                      const newZones = [...(block as UtilityScoreBlock).content.zones];
                                      newZones[zi] = { ...newZones[zi], [field]: val };
                                      const { total, severity } = computePASI(newZones);
                                      updateBlock(block.id, { content: { ...(block as UtilityScoreBlock).content, zones: newZones, total_score: total, severity }} as any);
                                    }}
                                    className="w-full px-2 py-1.5 text-xs rounded-lg border border-slate-200 bg-white outline-none focus:border-amber-500 transition-all text-center"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                        {/* Live PASI result */}
                        <div className={`p-4 rounded-2xl border flex items-center gap-4 ${
                          (block as UtilityScoreBlock).content.total_score > 20 ? "bg-rose-50 border-rose-200" :
                          (block as UtilityScoreBlock).content.total_score > 10 ? "bg-amber-50 border-amber-200" :
                          "bg-teal-50 border-teal-200"
                        }`}>
                          <ClipboardList className="w-6 h-6 text-amber-600 shrink-0" />
                          <div>
                            <span className="text-[10px] font-bold uppercase text-slate-500 block">Score PASI Total</span>
                            <span className="text-lg font-black text-slate-900">{(block as UtilityScoreBlock).content.total_score}</span>
                            <span className={`ml-2 text-xxs font-bold px-2 py-0.5 rounded ${
                              (block as UtilityScoreBlock).content.severity === "Sévère" ? "bg-rose-100 text-rose-800" :
                              (block as UtilityScoreBlock).content.severity === "Modéré" ? "bg-amber-100 text-amber-800" :
                              "bg-teal-100 text-teal-800"
                            }`}>{(block as UtilityScoreBlock).content.severity}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Block creation triggers */}
            <div className="relative pt-4 border-t border-slate-100 flex justify-center">
              <button
                type="button"
                onClick={() => setShowBlockMenu(!showBlockMenu)}
                className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition-all flex items-center gap-1.5 shadow-sm hover:scale-[1.01]"
              >
                <Plus className="w-4 h-4 text-teal-400" />
                Ajouter un bloc clinique
              </button>

              {/* Block Select Dropdown Menu */}
              {showBlockMenu && (
                <div className="absolute top-[calc(100%+4px)] left-1/2 -translate-x-1/2 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 flex flex-col gap-1 w-64 z-50 animate-fade-in">
                  <button
                    type="button"
                    onClick={addCosmeticStepBlock}
                    className="p-2.5 rounded-xl text-left hover:bg-teal-50 hover:text-teal-900 transition-all text-xs flex items-center gap-2"
                  >
                    <Clock className="w-4 h-4 text-teal-600" />
                    <div>
                      <span className="font-bold block">Routine Dermo-Cosmétique</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Produit sponsorisé, moment, consigne</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={addMedicationBlock}
                    className="p-2.5 rounded-xl text-left hover:bg-sky-50 hover:text-sky-900 transition-all text-xs flex items-center gap-2"
                  >
                    <Stethoscope className="w-4 h-4 text-sky-600" />
                    <div>
                      <span className="font-bold block">Traitement Médicalisé</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Soin, posologie, durée, précautions</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={addMedicalAlertBlock}
                    className="p-2.5 rounded-xl text-left hover:bg-rose-50 hover:text-rose-900 transition-all text-xs flex items-center gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <div>
                      <span className="font-bold block">Alerte Médicale & Toxicité</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Symptôme, seuil danger, appel d'urgence</span>
                    </div>
                  </button>

                  <div className="border-t border-slate-100 mt-1 pt-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider px-2.5 block mb-1">Utilitaires Cliniques</span>
                    {doctor?.specialty?.toLowerCase().includes("oncol") && (
                      <button
                        type="button"
                        onClick={addBSACalculatorBlock}
                        className="p-2.5 rounded-xl text-left hover:bg-violet-50 hover:text-violet-900 transition-all text-xs flex items-center gap-2 w-full"
                      >
                        <Calculator className="w-4 h-4 text-violet-600" />
                        <div>
                          <span className="font-bold block">Calculateur BSA / Dose</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Surface corporelle et dose exacte</span>
                        </div>
                      </button>
                    )}
                    {doctor?.specialty?.toLowerCase().includes("dermat") && (
                      <button
                        type="button"
                        onClick={addPASIScoreBlock}
                        className="p-2.5 rounded-xl text-left hover:bg-amber-50 hover:text-amber-900 transition-all text-xs flex items-center gap-2 w-full"
                      >
                        <ClipboardList className="w-4 h-4 text-amber-600" />
                        <div>
                          <span className="font-bold block">Score PASI (Psoriasis)</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Évaluation de sévérité par zones</span>
                        </div>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3">
            <Link
              href="/dashboard"
              className="px-5 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition-all text-xs"
            >
              Annuler
            </Link>

            <button
              type="submit"
              disabled={loading || blocks.length === 0}
              className="px-6 py-3 rounded-xl bg-teal-600 text-white font-semibold hover:bg-teal-700 transition-all flex items-center gap-2 shadow-lg shadow-teal-600/20 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.01] text-xs"
            >
              <Save className="w-4 h-4" />
              {loading ? "Création en cours..." : "Générer le Plan de Soins"}
            </button>
          </div>
        </form>

        {/* Right side: Smart Suggestion Engine (Brique B) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Priority Suggestions */}
          <div className="bg-white p-5 rounded-3xl border border-slate-150 shadow-premium flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-teal-600" />
              <div>
                <h3 className="text-xs font-bold text-slate-800">Suggéré pour votre pratique</h3>
                <p className="text-[10px] text-slate-400">{doctor?.specialty} — Labos activés</p>
              </div>
            </div>

            {priorityTemplates.length === 0 && priorityProducts.length === 0 ? (
              <div className="text-center py-4 text-xxs text-slate-400">Aucune suggestion prioritaire disponible.</div>
            ) : (
              <div className="flex flex-col gap-3">
                {priorityTemplates.map(temp => (
                  <div key={temp.id} className="p-3.5 rounded-2xl border border-teal-100 bg-teal-50/20 hover:border-teal-300 transition-all flex flex-col gap-2 group">
                    <div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-50 border border-teal-100 text-teal-700">{temp.specialty}</span>
                      <h4 className="text-xs font-bold text-slate-800 mt-2">{temp.title}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">{temp.blocks.length} bloc(s)</p>
                    </div>
                    <button type="button" onClick={() => handleImportTemplate(temp)}
                      className="w-full py-2 rounded-xl bg-teal-600 text-white transition-all text-xxs font-bold flex items-center justify-center gap-1 hover:bg-teal-700">
                      <Import className="w-3.5 h-3.5" /> Importer
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Global Catalog Accordion */}
          <div className="bg-white rounded-3xl border border-slate-150 shadow-premium overflow-hidden">
            <button type="button" onClick={() => setShowGlobalTemplates(!showGlobalTemplates)}
              className="w-full p-5 flex items-center justify-between text-left hover:bg-slate-50/50 transition-all">
              <div className="flex items-center gap-2">
                <Beaker className="w-5 h-5 text-sky-600" />
                <div>
                  <h3 className="text-xs font-bold text-slate-800">Catalogue Global</h3>
                  <p className="text-[10px] text-slate-400">Tous les protocoles hors spécialité</p>
                </div>
              </div>
              {showGlobalTemplates ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </button>

            {showGlobalTemplates && (
              <div className="px-5 pb-5 flex flex-col gap-3 animate-fade-in">
                {/* Search */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input type="text" placeholder="Rechercher un protocole..."
                    value={templateSearch} onChange={(e) => setTemplateSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-sky-500 focus:ring focus:ring-sky-500/10 outline-none transition-all"
                  />
                </div>

                {globalTemplates.filter(t => t.title.toLowerCase().includes(templateSearch.toLowerCase()) || t.specialty.toLowerCase().includes(templateSearch.toLowerCase())).map(temp => (
                  <div key={temp.id} className="p-3.5 rounded-2xl border border-slate-100 bg-white hover:border-sky-300 transition-all flex flex-col gap-2 group">
                    <div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-50 border border-sky-100 text-sky-700">{temp.specialty}</span>
                      <h4 className="text-xs font-bold text-slate-800 mt-2">{temp.title}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">{temp.blocks.length} bloc(s)</p>
                    </div>
                    <button type="button" onClick={() => handleImportTemplate(temp)}
                      className="w-full py-2 rounded-xl bg-slate-50 group-hover:bg-sky-600 group-hover:text-white text-slate-600 transition-all text-xxs font-bold flex items-center justify-center gap-1">
                      <Import className="w-3.5 h-3.5" /> Importer le modèle
                    </button>
                  </div>
                ))}
                {globalTemplates.filter(t => t.title.toLowerCase().includes(templateSearch.toLowerCase())).length === 0 && (
                  <div className="text-center py-3 text-xxs text-slate-400">Aucun protocole trouvé.</div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
