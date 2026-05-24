"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Activity, Beaker, Users, Package, FileText, BarChart3,
  LogOut, ChevronRight
} from "lucide-react";
import { mockAuth, mockDB, Laboratory, LaboratoryMember } from "@/utils/supabase/mock";

export default function LabDashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [lab, setLab] = useState<Laboratory | null>(null);
  const [activeSection, setActiveSection] = useState("overview");

  useEffect(() => {
    const user = mockAuth.getCurrentUser();
    const role = mockAuth.getCurrentRole();
    if (!user || role !== "lab_admin") {
      router.push("/login");
      return;
    }
    // Find this user's lab
    const members = mockDB.getItems<LaboratoryMember>("epicare_lab_members");
    const member = members.find(m => m.id === user.id);
    if (member) {
      const labs = mockDB.getAllLaboratories();
      const userLab = labs.find(l => l.id === member.laboratory_id);
      if (userLab) setLab(userLab);
    }
  }, [router]);

  const navItems = [
    { key: "overview", label: "Vue d'ensemble", icon: BarChart3, href: "/lab/dashboard" },
    { key: "doctors", label: "Réseau Médecins", icon: Users, href: "/lab/dashboard/doctors" },
    { key: "products", label: "Catalogue Produits", icon: Package, href: "/lab/dashboard/products" },
    { key: "templates", label: "Modèles Protocoles", icon: FileText, href: "/lab/dashboard/templates" },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 selection:bg-sky-500 selection:text-white">
      {/* Sidebar */}
      <aside className="w-60 shrink-0 bg-slate-900 flex flex-col hidden md:flex">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-bold text-sm">
              Epi<span className="text-sky-400">Care</span>
            </span>
          </div>
          {lab && (
            <div className="mt-3 px-2 py-2 rounded-xl bg-white/5 border border-white/5">
              <span className="text-[10px] text-sky-400 font-bold uppercase tracking-wider block">Portail Lab</span>
              <span className="text-xs font-bold text-white">{lab.brand_name}</span>
              <span className="text-[10px] text-slate-400 block">{lab.company_name}</span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {navItems.map(item => (
            <Link
              key={item.key}
              href={item.href}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:bg-white/5 hover:text-white transition-all group"
            >
              <item.icon className="w-4 h-4 group-hover:text-sky-400 transition-colors" />
              {item.label}
              <ChevronRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-all" />
            </Link>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-white/5">
          <button
            onClick={() => { mockAuth.signOut(); router.push("/"); }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-all"
          >
            <LogOut className="w-4 h-4" /> Déconnexion
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="md:hidden sticky top-0 z-40 glass border-b border-slate-200/80 px-4 py-3 flex items-center justify-between">
          <span className="font-bold text-slate-800 text-sm">EpiCare <span className="text-sky-600">Lab</span></span>
          <button onClick={() => { mockAuth.signOut(); router.push("/"); }} className="text-xs text-slate-500">
            Déconnexion
          </button>
        </header>

        <div className="flex-1 p-6 md:p-8 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
