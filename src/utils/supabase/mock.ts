// Mock database and authentication provider for Epicare
// Stores state in localStorage to ensure persistent testing even without Supabase keys.

export interface Laboratory {
  id: string;
  company_name: string;
  brand_name: string;
  logo_url?: string;
  max_sponsored_doctors: number;
  current_pack_name: string;
  billing_interval: 'month' | 'year' | null;
  subscription_expires_at?: string | null;
  created_at: string;
}

export interface LaboratoryMember {
  id: string;
  laboratory_id: string;
  role: string;
  created_at: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  activated_labs: string[]; // UUIDs of active labs
  has_direct_subscription?: boolean;
  subscription_expires_at?: string | null;
  created_at: string;
}

export interface Product {
  id: string;
  laboratory_id: string;
  name: string;
  image_url?: string;
  description: string;
  specialty?: string; // "Dermatologie", "Oncologie", "Généraliste", etc.
  created_at: string;
}

export interface ProtocolTemplate {
  id: string;
  laboratory_id: string;
  title: string;
  specialty: string;
  blocks: any[]; // JSONB content
  created_at: string;
}

export interface Prescription {
  id: string;
  doctor_id: string;
  patient_name: string;
  patient_phone: string;
  token: string;
  blocks: any[]; // JSONB content
  created_at: string;
}

// Pre-seeded Data
const PRESEEDED_LABS: Laboratory[] = [
  {
    id: "lab-la-roche",
    company_name: "L'Oréal Cosmétique Active",
    brand_name: "La Roche-Posay",
    logo_url: "https://images.unsplash.com/photo-1612817288484-6f916006741a?w=120&h=120&fit=crop&q=80",
    max_sponsored_doctors: 2,
    current_pack_name: "Pack Bronze (Essentiel)",
    billing_interval: "month",
    subscription_expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date().toISOString(),
  },
  {
    id: "lab-avene",
    company_name: "Laboratoires Pierre Fabre",
    brand_name: "Eau Thermale Avène",
    logo_url: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=120&h=120&fit=crop&q=80",
    max_sponsored_doctors: 5,
    current_pack_name: "Pack Silver (Professionnel)",
    billing_interval: "year",
    subscription_expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date().toISOString(),
  },
  {
    id: "lab-bioderma",
    company_name: "NAOS",
    brand_name: "Bioderma",
    logo_url: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=120&h=120&fit=crop&q=80",
    max_sponsored_doctors: 1,
    current_pack_name: "Version d'évaluation",
    billing_interval: "month",
    subscription_expires_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date().toISOString(),
  }
];

const PRESEEDED_PRODUCTS: Product[] = [
  // La Roche Posay
  {
    id: "prod-cicaplast",
    laboratory_id: "lab-la-roche",
    name: "Cicaplast Baume B5+",
    description: "Baume réparateur apaisant pour peaux irritées ou agressées. Accélère la réparation épidermique.",
    image_url: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop&q=80",
    specialty: "Dermatologie",
    created_at: new Date().toISOString(),
  },
  {
    id: "prod-effaclar",
    laboratory_id: "lab-la-roche",
    name: "Effaclar Duo+ M",
    description: "Soin triple correction anti-imperfections pour peaux grasses et à tendance acnéique.",
    image_url: "https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=400&h=400&fit=crop&q=80",
    specialty: "Dermatologie",
    created_at: new Date().toISOString(),
  },
  {
    id: "prod-anthelios",
    laboratory_id: "lab-la-roche",
    name: "Anthelios UVMune 400",
    description: "Fluide invisible SPF50+. Très haute protection contre les UVA ultra-longs.",
    image_url: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=400&h=400&fit=crop&q=80",
    specialty: "Dermatologie",
    created_at: new Date().toISOString(),
  },
  // Avène
  {
    id: "prod-cicalfate",
    laboratory_id: "lab-avene",
    name: "Cicalfate+ Crème Protectrice Réparatrice",
    description: "Apaise, répare et assainit les peaux irritées de toute la famille.",
    image_url: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=400&h=400&fit=crop&q=80",
    specialty: "Dermatologie",
    created_at: new Date().toISOString(),
  },
  {
    id: "prod-cleanance",
    laboratory_id: "lab-avene",
    name: "Cleanance Gel Nettoyant",
    description: "Gel nettoyant purifiant pour peaux grasses à imperfections. Nettoie en douceur.",
    image_url: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400&h=400&fit=crop&q=80",
    specialty: "Dermatologie",
    created_at: new Date().toISOString(),
  },
  // Bioderma
  {
    id: "prod-sensibio",
    laboratory_id: "lab-bioderma",
    name: "Sensibio H2O Eau Micellaire",
    description: "Eau micellaire dermatologique nettoyante, démaquillante et apaisante pour peaux sensibles.",
    image_url: "https://images.unsplash.com/photo-1617897903246-719242758050?w=400&h=400&fit=crop&q=80",
    specialty: "Dermatologie",
    created_at: new Date().toISOString(),
  },
  {
    id: "prod-atoderm",
    laboratory_id: "lab-bioderma",
    name: "Atoderm Intensive Baume",
    description: "Soin ultra-apaisant et ultra-nourrissant pour peaux très sèches, irritées à atopiques.",
    image_url: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=400&h=400&fit=crop&q=80",
    specialty: "Oncologie",
    created_at: new Date().toISOString(),
  }
];

const PRESEEDED_TEMPLATES: ProtocolTemplate[] = [
  {
    id: "temp-acne-severe",
    laboratory_id: "lab-la-roche",
    title: "Protocole Acné Sévère / Sous Rétinoïdes",
    specialty: "Dermatologie",
    created_at: new Date().toISOString(),
    blocks: [
      {
        id: "block-acne-1",
        type: "cosmetic_step",
        title: "Étape 1 : Nettoyage doux (Matin & Soir)",
        moment: "both",
        instruction: "Laver le visage à l'eau tiède sans frotter. Sécher en tapotant avec une serviette propre.",
        product_name: "Cleanance Gel Nettoyant",
        product_id: "prod-cleanance"
      },
      {
        id: "block-acne-2",
        type: "cosmetic_step",
        title: "Étape 2 : Réparation de la barrière cutanée",
        moment: "both",
        instruction: "Appliquer généreusement pour soulager les tiraillements et la desquamation dus au traitement.",
        product_name: "Cicaplast Baume B5+",
        product_id: "prod-cicaplast"
      },
      {
        id: "block-acne-3",
        type: "cosmetic_step",
        title: "Étape 3 : Photoprotection obligatoire (Matin)",
        moment: "morning",
        instruction: "Appliquer chaque matin. Indispensable pour éviter l'hyperpigmentation post-inflammatoire.",
        product_name: "Anthelios UVMune 400 SPF50+",
        product_id: "prod-anthelios"
      }
    ]
  },
  {
    id: "temp-onco-skin",
    laboratory_id: "lab-bioderma",
    title: "Protocole Prévention Toxicité Cutanée (Chimio/Radio)",
    specialty: "Oncologie",
    created_at: new Date().toISOString(),
    blocks: [
      {
        id: "block-onco-1",
        type: "medication_block",
        title: "Soin Lavant Surgras Protecteur",
        drug_name: "Atoderm Huile de Douche",
        dosage: "1 application lors de la douche quotidienne",
        duration: "Pendant toute la durée des traitements",
        instruction: "Faire mousser délicatement, rincer abondamment à l'eau tiède. Ne pas utiliser de gant de toilette."
      },
      {
        id: "block-onco-2",
        type: "cosmetic_step",
        title: "Hydratation Intensive Restructurante",
        moment: "both",
        instruction: "Appliquer sur tout le corps et le visage 2 fois par jour. Insister sur les zones sèches et exposées.",
        product_name: "Atoderm Intensive Baume",
        product_id: "prod-atoderm"
      },
      {
        id: "block-onco-3",
        type: "medical_alert",
        title: "Alerte Syndrome Main-Pied",
        symptom: "Rougeurs intenses, gonflements, cloques ou douleurs sur les paumes et plantes des pieds.",
        danger_threshold: "Douleur limitant la marche ou les activités quotidiennes.",
        action_immediate: "Suspendre l'application locale de crème irritante, appliquer un baume froid, et appeler immédiatement votre oncologue ou infirmière coordinatrice.",
        phone_to_call: "+21671999888"
      }
    ]
  }
];

class MockDB {
  private isClient: boolean;

  constructor() {
    this.isClient = typeof window !== "undefined";
    this.init();
  }

  private init() {
    if (!this.isClient) return;

    if (!localStorage.getItem("epicare_labs")) {
      localStorage.setItem("epicare_labs", JSON.stringify(PRESEEDED_LABS));
    }
    if (!localStorage.getItem("epicare_products")) {
      localStorage.setItem("epicare_products", JSON.stringify(PRESEEDED_PRODUCTS));
    }
    if (!localStorage.getItem("epicare_templates")) {
      localStorage.setItem("epicare_templates", JSON.stringify(PRESEEDED_TEMPLATES));
    }
    if (!localStorage.getItem("epicare_doctors")) {
      localStorage.setItem("epicare_doctors", JSON.stringify([
        {
          id: "doc-mock-1",
          name: "Dr. Amel Ben Ali",
          specialty: "Dermatologie",
          activated_labs: ["lab-la-roche", "lab-avene"],
          has_direct_subscription: false,
          subscription_expires_at: null,
          created_at: new Date().toISOString()
        },
        {
          id: "doc-mock-2",
          name: "Dr. Karim Gharbi",
          specialty: "Oncologie",
          activated_labs: ["lab-la-roche", "lab-bioderma"],
          has_direct_subscription: false,
          subscription_expires_at: null,
          created_at: new Date().toISOString()
        },
        {
          id: "doc-mock-inactive",
          name: "Dr. Inactif Test",
          specialty: "Dermatologie",
          activated_labs: [],
          has_direct_subscription: false,
          subscription_expires_at: null,
          created_at: new Date().toISOString()
        }
      ]));
    }
    if (!localStorage.getItem("epicare_lab_members")) {
      localStorage.setItem("epicare_lab_members", JSON.stringify([
        {
          id: "member-mock-1",
          laboratory_id: "lab-la-roche",
          role: "admin",
          created_at: new Date().toISOString()
        }
      ]));
    }
    if (!localStorage.getItem("epicare_prescriptions")) {
      localStorage.setItem("epicare_prescriptions", JSON.stringify([]));
    }
    if (!localStorage.getItem("epicare_users")) {
      localStorage.setItem("epicare_users", JSON.stringify([
        {
          id: "doc-mock-1",
          email: "doctor@epicare.tn",
          password: "password123",
          role: "doctor"
        },
        {
          id: "doc-mock-inactive",
          email: "inactive@epicare.tn",
          password: "password123",
          role: "doctor"
        },
        {
          id: "member-mock-1",
          email: "admin@laroche.tn",
          password: "password123",
          role: "lab_admin"
        }
      ]));
    }
  }

  public getItems<T>(key: string): T[] {
    if (!this.isClient) return [];
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : [];
  }

  public setItems<T>(key: string, items: T[]): void {
    if (!this.isClient) return;
    localStorage.setItem(key, JSON.stringify(items));
  }

  // Database operations
  public getPrescriptionByToken(token: string): Prescription | null {
    const prescriptions = this.getItems<Prescription>("epicare_prescriptions");
    return prescriptions.find(p => p.token === token) || null;
  }

  public getPrescriptionById(id: string): Prescription | null {
    const prescriptions = this.getItems<Prescription>("epicare_prescriptions");
    return prescriptions.find(p => p.id === id) || null;
  }

  public createPrescription(doctor_id: string, patient_name: string, patient_phone: string, blocks: any[]): Prescription {
    const prescriptions = this.getItems<Prescription>("epicare_prescriptions");
    const token = Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10);
    const newPresc: Prescription = {
      id: "presc-" + Math.random().toString(36).substring(2, 9),
      doctor_id,
      patient_name,
      patient_phone,
      token,
      blocks,
      created_at: new Date().toISOString()
    };
    prescriptions.push(newPresc);
    this.setItems("epicare_prescriptions", prescriptions);
    return newPresc;
  }

  public updatePrescriptionBlocks(id: string, blocks: any[]): void {
    const prescriptions = this.getItems<Prescription>("epicare_prescriptions");
    const idx = prescriptions.findIndex(p => p.id === id);
    if (idx !== -1) {
      prescriptions[idx].blocks = blocks;
      this.setItems("epicare_prescriptions", prescriptions);
    }
  }

  public getDoctorPrescriptions(doctor_id: string): Prescription[] {
    const prescriptions = this.getItems<Prescription>("epicare_prescriptions");
    return prescriptions.filter(p => p.doctor_id === doctor_id);
  }

  public getProductsByLabs(lab_ids: string[]): Product[] {
    const products = this.getItems<Product>("epicare_products");
    return products.filter(p => lab_ids.includes(p.laboratory_id));
  }

  public getAllProducts(): Product[] {
    return this.getItems<Product>("epicare_products");
  }

  public getSmartSuggestions(doctor_id: string): {
    priorityTemplates: ProtocolTemplate[];
    priorityProducts: Product[];
    globalTemplates: ProtocolTemplate[];
    globalProducts: Product[];
  } {
    const doc = this.getDoctorById(doctor_id);
    if (!doc) return { priorityTemplates: [], priorityProducts: [], globalTemplates: [], globalProducts: [] };

    const allTemplates = this.getItems<ProtocolTemplate>("epicare_templates");
    const allProducts = this.getItems<Product>("epicare_products");
    const specialty = doc.specialty.toLowerCase();
    const activeLabs = doc.activated_labs || [];

    // Priority: matches specialty AND from activated labs
    const priorityTemplates = allTemplates.filter(t =>
      t.specialty.toLowerCase() === specialty &&
      activeLabs.includes(t.laboratory_id)
    );
    const priorityProducts = allProducts.filter(p =>
      (p.specialty || "").toLowerCase() === specialty &&
      activeLabs.includes(p.laboratory_id)
    );

    // Global: everything else (not in priority)
    const priorityTemplateIds = new Set(priorityTemplates.map(t => t.id));
    const priorityProductIds = new Set(priorityProducts.map(p => p.id));

    const globalTemplates = allTemplates.filter(t => !priorityTemplateIds.has(t.id));
    const globalProducts = allProducts.filter(p => !priorityProductIds.has(p.id));

    return { priorityTemplates, priorityProducts, globalTemplates, globalProducts };
  }

  public getProtocolTemplates(specialty?: string): ProtocolTemplate[] {
    const templates = this.getItems<ProtocolTemplate>("epicare_templates");
    if (specialty) {
      return templates.filter(t => t.specialty.toLowerCase() === specialty.toLowerCase());
    }
    return templates;
  }

  public getDoctorById(doctor_id: string): Doctor | null {
    const doctors = this.getItems<Doctor>("epicare_doctors");
    return doctors.find(d => d.id === doctor_id) || null;
  }

  public updateDoctorActivatedLabs(doctor_id: string, activated_labs: string[]): void {
    const doctors = this.getItems<Doctor>("epicare_doctors");
    const idx = doctors.findIndex(d => d.id === doctor_id);
    if (idx !== -1) {
      doctors[idx].activated_labs = activated_labs;
      this.setItems("epicare_doctors", doctors);
    }
  }

  public isDoctorActive(doctor_id: string): boolean {
    const doc = this.getDoctorById(doctor_id);
    if (!doc) return false;
    const hasSponsors = doc.activated_labs && doc.activated_labs.length > 0;
    const hasSub = doc.has_direct_subscription === true && 
      doc.subscription_expires_at ? new Date(doc.subscription_expires_at) > new Date() : false;
    return !!(hasSponsors || hasSub);
  }

  public updateDoctorSubscription(doctor_id: string, active: boolean, days: number): void {
    const doctors = this.getItems<Doctor>("epicare_doctors");
    const idx = doctors.findIndex(d => d.id === doctor_id);
    if (idx !== -1) {
      doctors[idx].has_direct_subscription = active;
      if (active) {
        const expires = new Date();
        expires.setDate(expires.getDate() + days);
        doctors[idx].subscription_expires_at = expires.toISOString();
      } else {
        doctors[idx].subscription_expires_at = null;
      }
      this.setItems("epicare_doctors", doctors);
    }
  }

  public getAllLaboratories(): Laboratory[] {
    return this.getItems<Laboratory>("epicare_labs");
  }

  public getLaboratoryById(lab_id: string): Laboratory | null {
    const labs = this.getAllLaboratories();
    return labs.find(l => l.id === lab_id) || null;
  }

  public updateLaboratoryPack(lab_id: string, pack_name: string, max_doctors: number, billing_interval: 'month' | 'year'): void {
    const labs = this.getAllLaboratories();
    const idx = labs.findIndex(l => l.id === lab_id);
    if (idx !== -1) {
      labs[idx].current_pack_name = pack_name;
      labs[idx].max_sponsored_doctors = max_doctors;
      labs[idx].billing_interval = billing_interval;
      labs[idx].subscription_expires_at = new Date(Date.now() + (billing_interval === 'month' ? 30 : 365) * 24 * 60 * 60 * 1000).toISOString();
      this.setItems("epicare_labs", labs);

      // Also refresh active session if laboratory_id matches
      const session = localStorage.getItem("epicare_session");
      if (session) {
        const parsed = JSON.parse(session);
        if (parsed.user && parsed.user.profile && parsed.user.profile.laboratory_id === lab_id) {
          // If the profile cached the lab info, update it
          parsed.user.profile.lab_info = labs[idx];
          localStorage.setItem("epicare_session", JSON.stringify(parsed));
        }
      }
    }
  }
}

export const mockDB = new MockDB();

// Mock Auth system
export const mockAuth = {
  getCurrentUser: () => {
    if (typeof window === "undefined") return null;
    const session = localStorage.getItem("epicare_session");
    if (!session) return null;
    const parsed = JSON.parse(session);
    return parsed.user;
  },

  getCurrentRole: (): "doctor" | "lab_admin" | null => {
    if (typeof window === "undefined") return null;
    const session = localStorage.getItem("epicare_session");
    if (!session) return null;
    const parsed = JSON.parse(session);
    return parsed.role;
  },

  signIn: async (email: string, password: string) => {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const users = mockDB.getItems<any>("epicare_users");
    const matched = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    
    if (!matched) {
      throw new Error("Identifiants incorrects ou utilisateur introuvable.");
    }

    let profile = null;
    if (matched.role === "doctor") {
      const doctors = mockDB.getItems<Doctor>("epicare_doctors");
      profile = doctors.find(d => d.id === matched.id);
    } else {
      const members = mockDB.getItems<LaboratoryMember>("epicare_lab_members");
      profile = members.find(m => m.id === matched.id);
    }

    const sessionData = {
      user: {
        id: matched.id,
        email: matched.email,
        profile: profile
      },
      role: matched.role,
      token: "mock-jwt-token-" + Math.random().toString(36).substring(2)
    };

    localStorage.setItem("epicare_session", JSON.stringify(sessionData));
    document.cookie = "epicare_mock_logged_in=true; path=/; max-age=86400";
    window.dispatchEvent(new Event("epicare_auth_change"));
    return sessionData;
  },

  signUpDoctor: async (email: string, name: string, specialty: string) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const users = mockDB.getItems<any>("epicare_users");
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("Cet e-mail est déjà utilisé.");
    }

    const newId = "doc-" + Math.random().toString(36).substring(2, 9);
    
    const newUser = { id: newId, email: email, password: "password123", role: "doctor" };
    users.push(newUser);
    mockDB.setItems("epicare_users", users);

    const doctors = mockDB.getItems<Doctor>("epicare_doctors");
    const newDoc: Doctor = {
      id: newId,
      name: name,
      specialty: specialty,
      activated_labs: ["lab-la-roche", "lab-avene"],
      created_at: new Date().toISOString()
    };
    doctors.push(newDoc);
    mockDB.setItems("epicare_doctors", doctors);

    return mockAuth.signIn(email, "password123");
  },

  signUpLabAdmin: async (email: string, companyName: string, brandName: string) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const users = mockDB.getItems<any>("epicare_users");
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("Cet e-mail est déjà utilisé.");
    }

    const memberId = "member-" + Math.random().toString(36).substring(2, 9);
    const labId = "lab-" + Math.random().toString(36).substring(2, 9);

    const labs = mockDB.getItems<Laboratory>("epicare_labs");
    const newLab: Laboratory = {
      id: labId,
      company_name: companyName,
      brand_name: brandName,
      logo_url: `https://images.unsplash.com/photo-${["1612817288484-6f916006741a", "1608248597279-f99d160bfcbc", "1556228720-195a672e8a03"][Math.floor(Math.random() * 3)]}?w=120&h=120&fit=crop&q=80`,
      max_sponsored_doctors: 2,
      current_pack_name: "Pack Bronze (Essentiel)",
      billing_interval: "month",
      subscription_expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date().toISOString()
    };
    labs.push(newLab);
    mockDB.setItems("epicare_labs", labs);

    const newUser = { id: memberId, email: email, password: "password123", role: "lab_admin" };
    users.push(newUser);
    mockDB.setItems("epicare_users", users);

    const members = mockDB.getItems<LaboratoryMember>("epicare_lab_members");
    const newMember: LaboratoryMember = {
      id: memberId,
      laboratory_id: labId,
      role: "admin",
      created_at: new Date().toISOString()
    };
    members.push(newMember);
    mockDB.setItems("epicare_lab_members", members);

    return mockAuth.signIn(email, "password123");
  },

  signOut: async () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem("epicare_session");
    document.cookie = "epicare_mock_logged_in=; path=/; max-age=0";
    window.dispatchEvent(new Event("epicare_auth_change"));
  }
};
