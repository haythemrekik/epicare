// Type definitions for polymorphic prescription blocks (JSONB structure)

export type BlockType = 'cosmetic_step' | 'medical_alert' | 'medication_block' | 'utility_calculator' | 'utility_score';

export interface BaseBlock {
  id: string;
  type: BlockType;
}

export interface CosmeticStepBlock extends BaseBlock {
  type: 'cosmetic_step';
  title: string;
  moment: 'morning' | 'midday' | 'evening' | 'both';
  product_name: string;
  product_id?: string;
  instruction: string;
  // Track compliance checking on patient side
  checked?: boolean;
  checkedAt?: string;
}

export interface MedicalAlertBlock extends BaseBlock {
  type: 'medical_alert';
  title: string;
  symptom: string;
  danger_threshold: string;
  action_immediate: string;
  phone_to_call?: string;
}

export interface MedicationBlock extends BaseBlock {
  type: 'medication_block';
  title: string;
  drug_name: string;
  dosage: string;
  duration: string;
  instruction: string;
  checked?: boolean;
  checkedAt?: string;
}

// Utility Calculator Block — e.g. BSA for oncology
export interface UtilityCalculatorBlock extends BaseBlock {
  type: 'utility_calculator';
  title: string;
  content: {
    calculator_name: string; // "BSA", "CrCl", etc.
    weight: number;
    height: number;
    result_bsa: number;
    dose_per_m2?: number;
    final_dose_mg?: number;
  };
}

// Utility Score Block — e.g. PASI for dermatology
export interface UtilityScoreBlock extends BaseBlock {
  type: 'utility_score';
  title: string;
  content: {
    score_name: string; // "PASI", "SCORAD", etc.
    zones: {
      name: string;
      erythema: number;    // 0-4
      induration: number;  // 0-4
      desquamation: number; // 0-4
      area: number;        // 0-6
    }[];
    total_score: number;
    severity: string; // "Léger", "Modéré", "Sévère"
  };
}

export type PrescriptionBlock = CosmeticStepBlock | MedicalAlertBlock | MedicationBlock | UtilityCalculatorBlock | UtilityScoreBlock;

export interface PrescriptionData {
  id?: string;
  doctor_id: string;
  patient_name: string;
  patient_phone: string;
  token?: string;
  blocks: PrescriptionBlock[];
  created_at?: string;
}
