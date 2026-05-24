-- 1. Table des Laboratoires (Sponsors)
CREATE TABLE IF NOT EXISTS laboratories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name TEXT NOT NULL,
    brand_name TEXT NOT NULL,
    logo_url TEXT,
    max_sponsored_doctors INTEGER DEFAULT 2,
    current_pack_name TEXT DEFAULT 'Pack Bronze (Essentiel)',
    billing_interval TEXT DEFAULT 'month',
    subscription_expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Table de liaison pour les employés/admins des Laboratoires
CREATE TABLE IF NOT EXISTS laboratory_members (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    laboratory_id UUID REFERENCES laboratories(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Table des Médecins
CREATE TABLE IF NOT EXISTS doctors (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    specialty TEXT NOT NULL,
    activated_labs UUID[] DEFAULT '{}', -- Tableau d'IDs des labos payants qui s'affichent chez lui
    has_direct_subscription BOOLEAN DEFAULT FALSE,
    subscription_expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Table des Produits du Catalogue des Labos
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    laboratory_id UUID REFERENCES laboratories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    image_url TEXT,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Table des Modèles de Protocoles créés par les Labos
CREATE TABLE IF NOT EXISTS protocol_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    laboratory_id UUID REFERENCES laboratories(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    specialty TEXT NOT NULL,
    blocks JSONB NOT NULL DEFAULT '[]'::jsonb, -- Raccourcis de blocs pré-configurés
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Table des Prescriptions (Plans de Soins Modulaires envoyés aux patients)
CREATE TABLE IF NOT EXISTS prescriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    doctor_id UUID REFERENCES doctors(id) ON DELETE CASCADE,
    patient_name TEXT NOT NULL,
    patient_phone TEXT NOT NULL,
    token TEXT UNIQUE NOT NULL DEFAULT md5(random()::text),
    blocks JSONB NOT NULL DEFAULT '[]'::jsonb, -- Contenu polymorphique (Routine, Alertes Onco, etc.)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activation obligatoire des Row Level Security (RLS)
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE laboratory_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE protocol_templates ENABLE ROW LEVEL SECURITY;

-- Politiques de sécurité (Isolations strictes des données)
CREATE POLICY "Médecins voient leur propre profil" ON doctors FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Médecins gèrent leurs prescriptions" ON prescriptions FOR ALL USING (auth.uid() = doctor_id);
CREATE POLICY "Membres gèrent leur labo" ON laboratory_members FOR ALL USING (auth.uid() = id);
CREATE POLICY "Membres gèrent leurs produits" ON products FOR ALL USING (
    laboratory_id IN (SELECT laboratory_id FROM laboratory_members WHERE id = auth.uid())
);
CREATE POLICY "Membres gèrent leurs templates" ON protocol_templates FOR ALL USING (
    laboratory_id IN (SELECT laboratory_id FROM laboratory_members WHERE id = auth.uid())
);

-- Fonction pour vérifier si un médecin est actif (Sponsorisé OU Abonné direct)
CREATE OR REPLACE FUNCTION is_doctor_active(doctor_uuid UUID)
RETURNS BOOLEAN AS $$
DECLARE
    is_active BOOLEAN;
BEGIN
    SELECT 
        (has_direct_subscription = TRUE AND subscription_expires_at > NOW()) 
        OR (array_length(activated_labs, 1) > 0)
    INTO is_active
    FROM doctors
    WHERE id = doctor_uuid;
    
    RETURN COALESCE(is_active, FALSE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
