"use client";

import { useState, useEffect } from "react";
import { mockDB, mockAuth, ProtocolTemplate, Laboratory, LaboratoryMember } from "@/utils/supabase/mock";
import { FileText, Plus, Trash2, X, Save, ChevronDown, ChevronUp, Clock, AlertTriangle, Stethoscope } from "lucide-react";

const SPECIALTIES = ["Dermatologie", "Oncologie", "Pédiatrie", "Médecine Esthétique", "Médecine Générale"];

export default function LabTemplates() {
  const [lab, setLab] = useState<Laboratory | null>(null);
  const [templates, setTemplates] = useState<ProtocolTemplate[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    specialty: "Dermatologie",
    blocks: [] as any[]
  });

  useEffect(() => {
    const user = mockAuth.getCurrentUser();
    if (!user) return;
    const members = mockDB.getItems<LaboratoryMember>("epicare_lab_members");
    const member = members.find(m => m.id === user.id);
    if (!member) return;
    const userLab = mockDB.getAllLaboratories().find(l => l.id === member.laboratory_id);
    if (userLab) {
      setLab(userLab);
      setTemplates(mockDB.getItems<ProtocolTemplate>("epicare_templates").filter(t => t.laboratory_id === userLab.id));
    }
  }, []);

  const addBlock = (type: string) => {
    const base = { id: "b-" + Math.random().toString(36).substring(2, 8) };
    let newBlock: any;
    if (type === "cosmetic_step") {
      newBlock = { ...base, type, title: "Étape de soin", moment: "morning", product_name: "", instruction: "" };
    } else if (type === "medical_alert") {
      newBlock = { ...base, type, title: "Alerte", symptom: "", danger_threshold: "", action_immediate: "", phone_to_call: "" };
    } else {
      newBlock = { ...base, type: "medication_block", title: "Traitement", drug_name: "", dosage: "", duration: "", instruction: "" };
    }
    setForm(f => ({ ...f, blocks: [...f.blocks, newBlock] }));
  };

  const removeBlock = (id: string) => {
    setForm(f => ({ ...f, blocks: f.blocks.filter(b => b.id !== id) }));
  };

  const updateBlock = (id: string, field: string, value: string) => {
    setForm(f => ({ ...f, blocks: f.blocks.map(b => b.id === id ? { ...b, [field]: value } : b) }));
  };

  const handleSave = async () => {
    if (!lab || !form.title.trim()) return;
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));

    const newTemplate: ProtocolTemplate = {
      id: "temp-" + Math.random().toString(36).substring(2, 9),
      laboratory_id: lab.id,
      title: form.title,
      specialty: form.specialty,
      blocks: form.blocks,
      created_at: new Date().toISOString(),
    };
    const all = mockDB.getItems<ProtocolTemplate>("epicare_templates");
    all.push(newTemplate);
    mockDB.setItems("epicare_templates", all);
    setTemplates(all.filter(t => t.laboratory_id === lab.id));
    setForm({ title: "", specialty: "Dermatologie", blocks: [] });
    setShowForm(false);
    setSaving(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm("Supprimer ce modèle ?")) return;
    const all = mockDB.getItems<ProtocolTemplate>("epicare_templates").filter(t => t.id !== id);
    mockDB.setItems("epicare_templates", all);
    setTemplates(all.filter(t => t.laboratory_id === lab?.id));
  };

  const blockIcon: Record<string, any> = {
    cosmetic_step: Clock,
    medical_alert: AlertTriangle,
    medication_block: Stethoscope,
  };

  const blockColor: Record<string, string> = {
    cosmetic_step: "text-teal-600 bg-teal-50 border-teal-100",
    medical_alert: "text-rose-600 bg-rose-50 border-rose-100",
    medication_block: "text-sky-600 bg-sky-50 border-sky-100",
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-purple-600" /> Modèles de Protocoles
          </h1>
          <p className="text-xs text-slate-500 mt-1">Créez des protocoles types poussés aux médecins partenaires.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 transition-all flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Créer un modèle
        </button>
      </div>

      {/* Template Creation Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-purple-200 shadow-premium animate-slide-up flex flex-col gap-5">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-800">Nouveau Protocole</h3>
            <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-slate-400" /></button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Titre</label>
              <input
                type="text"
                placeholder="ex: Protocole Acné Sévère"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:border-purple-500 focus:ring focus:ring-purple-500/10 outline-none transition-all"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Spécialité</label>
              <select
                value={form.specialty}
                onChange={e => setForm(f => ({ ...f, specialty: e.target.value }))}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:border-purple-500 outline-none transition-all bg-white text-slate-800"
              >
                {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Blocks in template */}
          <div className="flex flex-col gap-3">
            {form.blocks.map((block, i) => {
              const Icon = blockIcon[block.type] || Clock;
              return (
                <div key={block.id} className={`p-4 rounded-xl border flex flex-col gap-3 ${blockColor[block.type]}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xxs font-bold uppercase tracking-wider">
                      <Icon className="w-3.5 h-3.5" />
                      {block.type === "cosmetic_step" ? "Routine Cosmétique" : block.type === "medical_alert" ? "Alerte Médicale" : "Traitement"}
                    </div>
                    <button type="button" onClick={() => removeBlock(block.id)}>
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {/* Shared title field */}
                  <input
                    type="text"
                    placeholder="Titre du bloc"
                    value={block.title}
                    onChange={e => updateBlock(block.id, "title", e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-current/10 bg-white/80 outline-none focus:bg-white transition-all"
                  />
                  {block.type === "cosmetic_step" && (
                    <>
                      <select value={block.moment} onChange={e => updateBlock(block.id, "moment", e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-current/10 bg-white/80 outline-none text-slate-700">
                        <option value="morning">☀️ Matin</option>
                        <option value="midday">🕛 Midi</option>
                        <option value="evening">🌙 Soir</option>
                        <option value="both">🔄 Matin & Soir</option>
                      </select>
                      <input type="text" placeholder="Nom du produit" value={block.product_name}
                        onChange={e => updateBlock(block.id, "product_name", e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-current/10 bg-white/80 outline-none" />
                      <textarea rows={2} placeholder="Consigne d'application" value={block.instruction}
                        onChange={e => updateBlock(block.id, "instruction", e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-current/10 bg-white/80 outline-none" />
                    </>
                  )}
                  {block.type === "medical_alert" && (
                    <>
                      <input type="text" placeholder="Symptôme à surveiller" value={block.symptom}
                        onChange={e => updateBlock(block.id, "symptom", e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-current/10 bg-white/80 outline-none" />
                      <input type="text" placeholder="Seuil critique" value={block.danger_threshold}
                        onChange={e => updateBlock(block.id, "danger_threshold", e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-current/10 bg-white/80 outline-none" />
                      <input type="text" placeholder="+216 71 000 000" value={block.phone_to_call}
                        onChange={e => updateBlock(block.id, "phone_to_call", e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-current/10 bg-white/80 outline-none" />
                      <textarea rows={2} placeholder="Action immédiate" value={block.action_immediate}
                        onChange={e => updateBlock(block.id, "action_immediate", e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-current/10 bg-white/80 outline-none" />
                    </>
                  )}
                  {block.type === "medication_block" && (
                    <>
                      <input type="text" placeholder="Nom du médicament/produit" value={block.drug_name}
                        onChange={e => updateBlock(block.id, "drug_name", e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-current/10 bg-white/80 outline-none" />
                      <div className="grid grid-cols-2 gap-2">
                        <input type="text" placeholder="Posologie" value={block.dosage}
                          onChange={e => updateBlock(block.id, "dosage", e.target.value)}
                          className="px-3 py-2 text-xs rounded-lg border border-current/10 bg-white/80 outline-none" />
                        <input type="text" placeholder="Durée" value={block.duration}
                          onChange={e => updateBlock(block.id, "duration", e.target.value)}
                          className="px-3 py-2 text-xs rounded-lg border border-current/10 bg-white/80 outline-none" />
                      </div>
                      <textarea rows={2} placeholder="Instructions" value={block.instruction}
                        onChange={e => updateBlock(block.id, "instruction", e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-current/10 bg-white/80 outline-none" />
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Add block buttons */}
          <div className="flex gap-2 flex-wrap">
            <button type="button" onClick={() => addBlock("cosmetic_step")}
              className="px-3 py-1.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 text-xxs font-bold hover:bg-teal-100 transition-all flex items-center gap-1">
              <Plus className="w-3 h-3" /> Soin Cosmétique
            </button>
            <button type="button" onClick={() => addBlock("medication_block")}
              className="px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 text-xxs font-bold hover:bg-sky-100 transition-all flex items-center gap-1">
              <Plus className="w-3 h-3" /> Traitement
            </button>
            <button type="button" onClick={() => addBlock("medical_alert")}
              className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xxs font-bold hover:bg-rose-100 transition-all flex items-center gap-1">
              <Plus className="w-3 h-3" /> Alerte Médicale
            </button>
          </div>

          <button onClick={handleSave} disabled={saving || !form.title.trim()}
            className="self-end px-5 py-2.5 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-700 transition-all flex items-center gap-1.5 disabled:opacity-50">
            <Save className="w-4 h-4" />
            {saving ? "Enregistrement..." : "Publier le modèle"}
          </button>
        </div>
      )}

      {/* Templates List */}
      <div className="flex flex-col gap-3">
        {templates.map(temp => (
          <div key={temp.id} className="bg-white rounded-2xl border border-slate-150 shadow-premium overflow-hidden">
            <div className="px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-slate-50/50 transition-colors"
              onClick={() => setExpanded(expanded === temp.id ? null : temp.id)}>
              <div className="flex items-center gap-3">
                <span className="text-xxs font-bold px-2 py-0.5 rounded bg-purple-50 border border-purple-100 text-purple-700">{temp.specialty}</span>
                <span className="text-sm font-bold text-slate-800">{temp.title}</span>
                <span className="text-[10px] text-slate-400">{temp.blocks.length} bloc(s)</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={e => { e.stopPropagation(); handleDelete(temp.id); }}
                  className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                {expanded === temp.id ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </div>
            </div>

            {expanded === temp.id && (
              <div className="border-t border-slate-100 px-5 py-4 flex flex-col gap-2 animate-fade-in">
                {temp.blocks.map((b: any, i: number) => {
                  const Icon = blockIcon[b.type] || Clock;
                  return (
                    <div key={i} className={`p-3 rounded-xl border text-xxs flex items-start gap-2 ${blockColor[b.type]}`}>
                      <Icon className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                      <div>
                        <span className="font-bold block">{b.title || b.drug_name || "Bloc"}</span>
                        <span className="opacity-70">{b.instruction || b.action_immediate || b.dosage || ""}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}

        {templates.length === 0 && !showForm && (
          <div className="py-16 text-center border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs">
            Aucun modèle de protocole. Cliquez sur "Créer un modèle".
          </div>
        )}
      </div>
    </div>
  );
}
