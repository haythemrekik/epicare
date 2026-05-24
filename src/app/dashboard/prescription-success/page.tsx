"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { 
  Activity, 
  CheckCircle2, 
  Copy, 
  Share2, 
  MessageSquare, 
  ArrowLeft, 
  Smartphone,
  ExternalLink,
  ChevronRight,
  ActivityIcon,
  Loader2
} from "lucide-react";
import { mockAuth, mockDB, Prescription } from "@/utils/supabase/mock";

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [prescription, setPrescription] = useState<Prescription | null>(null);
  const [copied, setCopied] = useState(false);
  const [sendingWhatsapp, setSendingWhatsapp] = useState(false);
  const [whatsappSent, setWhatsappSent] = useState(false);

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

    if (!token) {
      router.push("/dashboard");
      return;
    }

    const presc = mockDB.getPrescriptionByToken(token);
    if (presc) {
      setPrescription(presc);
    } else {
      router.push("/dashboard");
    }
  }, [token, router]);

  const handleCopyLink = () => {
    if (!prescription) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "https://epicare.tn";
    const shareUrl = `${origin}/patient/${prescription.token}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getWhatsAppMessage = () => {
    if (!prescription) return "";
    const origin = typeof window !== "undefined" ? window.location.origin : "https://epicare.tn";
    const shareUrl = `${origin}/patient/${prescription.token}`;
    return `Bonjour ${prescription.patient_name}, voici votre plan de soins médical interactif EpiCare généré par votre praticien. Retrouvez votre routine, vos conseils d'application et consignes de vigilance ici : ${shareUrl}`;
  };

  const handleWhatsAppShare = () => {
    if (!prescription) return;
    const phone = prescription.patient_phone.replace(/\s+/g, "").replace("+", "");
    const text = encodeURIComponent(getWhatsAppMessage());
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${phone}&text=${text}`;
    window.open(whatsappUrl, "_blank");
  };

  const simulateWhatsAppAPI = async () => {
    if (!prescription) return;
    setSendingWhatsapp(true);
    setWhatsappSent(false);

    try {
      const response = await fetch("/api/send-whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: prescription.patient_phone,
          message: getWhatsAppMessage(),
          patient_name: prescription.patient_name
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        setWhatsappSent(true);
      } else {
        alert("Erreur lors de la simulation de l'API WhatsApp.");
      }
    } catch (e) {
      console.error(e);
      alert("Erreur de communication avec l'API de simulation.");
    } finally {
      setSendingWhatsapp(false);
    }
  };

  if (!prescription) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Activity className="w-6 h-6 text-teal-600 animate-spin" />
      </div>
    );
  }

  const patientUrl = typeof window !== "undefined" ? `${window.location.origin}/patient/${prescription.token}` : "";

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-6 lg:px-8 relative overflow-hidden selection:bg-teal-500 selection:text-white">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-teal-400/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-sky-400/5 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center animate-slide-up">
        <div className="w-16 h-16 rounded-3xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 mx-auto shadow-md">
          <CheckCircle2 className="w-8 h-8 text-teal-600 fill-teal-50" />
        </div>
        <h2 className="mt-6 text-2xl font-black text-slate-900 tracking-tight">
          Plan de soins généré !
        </h2>
        <p className="mt-2 text-xs text-slate-500 max-w">
          Le plan de soins pour <strong className="text-slate-800">{prescription.patient_name}</strong> est maintenant en ligne.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg animate-slide-up [animation-delay:100ms]">
        <div className="bg-white py-8 px-6 shadow-premium rounded-3xl border border-slate-100 sm:px-10 flex flex-col gap-6">
          
          {/* Patient URL Box */}
          <div className="p-4 bg-teal-50/50 border border-teal-100/50 rounded-2xl flex flex-col gap-2">
            <span className="text-[10px] font-bold text-teal-700 uppercase tracking-wider">Lien de la Timeline Patient</span>
            <div className="flex gap-2 items-center">
              <input
                type="text"
                readOnly
                value={patientUrl}
                className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xxs font-mono text-slate-600 outline-none"
              />
              <button
                onClick={handleCopyLink}
                className={`p-2.5 rounded-xl border transition-all ${
                  copied 
                    ? "bg-teal-600 text-white border-teal-600" 
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
                title="Copier le lien"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Share Actions */}
          <div className="grid sm:grid-cols-2 gap-3">
            {/* Native WhatsApp redirection */}
            <button
              onClick={handleWhatsAppShare}
              className="py-3 px-4 bg-[#25D366] hover:bg-[#20ba5a] text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all hover:scale-[1.01]"
            >
              <MessageSquare className="w-4.5 h-4.5 fill-white text-[#25D366]" />
              Partager via WhatsApp
            </button>

            {/* Simulating backend server notification */}
            <button
              onClick={simulateWhatsAppAPI}
              disabled={sendingWhatsapp}
              className="py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-50 hover:scale-[1.01]"
            >
              {sendingWhatsapp ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Simulation d'envoi...
                </>
              ) : (
                <>
                  <Smartphone className="w-4 h-4 text-teal-400" />
                  Simuler envoi API SMS
                </>
              )}
            </button>
          </div>

          {whatsappSent && (
            <div className="p-3 bg-teal-50 border border-teal-200 text-teal-800 rounded-xl text-xxs font-semibold text-center animate-fade-in">
              📱 API WhatsApp Simulée avec succès ! Le patient recevra son lien par messagerie.
            </div>
          )}

          {/* Separation line */}
          <div className="border-t border-slate-100 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
            <Link 
              href={`/patient/${prescription.token}`}
              target="_blank"
              className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1"
            >
              Consulter la Timeline Patient <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <Link
              href="/dashboard"
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1"
            >
              Retour au cabinet <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PrescriptionSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
