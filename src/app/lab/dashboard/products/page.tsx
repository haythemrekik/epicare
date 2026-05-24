"use client";

import { useState, useEffect } from "react";
import { mockDB, mockAuth, Product, Laboratory, LaboratoryMember } from "@/utils/supabase/mock";
import { Package, Plus, Trash2, Save, X, Image as ImageIcon } from "lucide-react";

const SAMPLE_IMAGES = [
  "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop&q=80",
  "https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=400&h=400&fit=crop&q=80",
  "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=400&h=400&fit=crop&q=80",
  "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400&h=400&fit=crop&q=80",
  "https://images.unsplash.com/photo-1617897903246-719242758050?w=400&h=400&fit=crop&q=80",
];

export default function LabProducts() {
  const [lab, setLab] = useState<Laboratory | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ name: "", description: "", image_url: SAMPLE_IMAGES[0] });

  useEffect(() => {
    const user = mockAuth.getCurrentUser();
    if (!user) return;
    const members = mockDB.getItems<LaboratoryMember>("epicare_lab_members");
    const member = members.find(m => m.id === user.id);
    if (!member) return;
    const userLab = mockDB.getAllLaboratories().find(l => l.id === member.laboratory_id);
    if (userLab) {
      setLab(userLab);
      setProducts(mockDB.getItems<Product>("epicare_products").filter(p => p.laboratory_id === userLab.id));
    }
  }, []);

  const handleSave = async () => {
    if (!lab || !form.name.trim()) return;
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));

    const newProd: Product = {
      id: "prod-" + Math.random().toString(36).substring(2, 9),
      laboratory_id: lab.id,
      name: form.name,
      description: form.description,
      image_url: form.image_url,
      created_at: new Date().toISOString(),
    };

    const all = mockDB.getItems<Product>("epicare_products");
    all.push(newProd);
    mockDB.setItems("epicare_products", all);
    setProducts(all.filter(p => p.laboratory_id === lab.id));
    setForm({ name: "", description: "", image_url: SAMPLE_IMAGES[0] });
    setShowForm(false);
    setSaving(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm("Supprimer ce produit ?")) return;
    const all = mockDB.getItems<Product>("epicare_products").filter(p => p.id !== id);
    mockDB.setItems("epicare_products", all);
    setProducts(all.filter(p => p.laboratory_id === lab?.id));
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Package className="w-6 h-6 text-teal-600" /> Catalogue Produits
          </h1>
          <p className="text-xs text-slate-500 mt-1">{products.length} produit(s) dans le catalogue de {lab?.brand_name}.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2.5 rounded-xl bg-sky-600 text-white text-xs font-bold hover:bg-sky-700 transition-all flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Ajouter un produit
        </button>
      </div>

      {/* New Product Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-2xl border border-sky-200 shadow-premium animate-slide-up flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-800">Nouveau produit</h3>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-700">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Nom du Produit</label>
              <input
                type="text"
                placeholder="ex: Crème Hydratante Intense"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:border-sky-500 focus:ring focus:ring-sky-500/10 outline-none transition-all"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Description</label>
              <textarea
                placeholder="Propriétés, bénéfices cliniques, indication..."
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                rows={2}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:border-sky-500 focus:ring focus:ring-sky-500/10 outline-none transition-all"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                Visuel Produit (Supabase Storage simulé)
              </label>
              <div className="flex gap-2 flex-wrap">
                {SAMPLE_IMAGES.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setForm({ ...form, image_url: img })}
                    className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${
                      form.image_url === img ? "border-sky-500 ring-2 ring-sky-500/20" : "border-transparent"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={saving || !form.name.trim()}
            className="self-end px-5 py-2.5 bg-sky-600 text-white rounded-xl text-xs font-bold hover:bg-sky-700 transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? "Sauvegarde..." : "Enregistrer le produit"}
          </button>
        </div>
      )}

      {/* Products Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {products.map(prod => (
          <div key={prod.id} className="bg-white rounded-2xl border border-slate-150 shadow-premium overflow-hidden group hover:border-sky-200 transition-all">
            <div className="aspect-video w-full overflow-hidden bg-slate-100">
              {prod.image_url ? (
                <img src={prod.image_url} alt={prod.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ImageIcon className="w-8 h-8 text-slate-300" />
                </div>
              )}
            </div>
            <div className="p-4 flex flex-col gap-2">
              <h4 className="text-xs font-bold text-slate-800 leading-tight">{prod.name}</h4>
              <p className="text-[10px] text-slate-500 leading-relaxed line-clamp-2">{prod.description}</p>
              <button
                onClick={() => handleDelete(prod.id)}
                className="self-end mt-1 p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                title="Supprimer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {products.length === 0 && !showForm && (
        <div className="py-16 text-center border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs">
          Aucun produit dans le catalogue. Cliquez sur "Ajouter un produit".
        </div>
      )}
    </div>
  );
}
