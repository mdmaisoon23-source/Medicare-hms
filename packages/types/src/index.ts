// Shared TypeScript types for MediCare HMS

export * from "./branding";

export type UserRole =
  | "admin"
  | "receptionist"
  | "doctor"
  | "nurse"
  | "pharmacist"
  | "lab_technician"
  | "patient";

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  hospital_id: string;
  hospital_name?: string;
  is_active: boolean;
}

export interface Hospital {
  id: string;
  name: string;
  code: string;
  address?: string;
  phone?: string;
  email?: string;
  is_active: boolean;
}

export interface Patient {
  id: string;
  hospital_id: string;
  user_id?: string;
  uhid: string;
  first_name: string;
  last_name: string;
  date_of_birth?: string;
  gender?: string;
  blood_group?: string;
  phone?: string;
  address?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  allergies?: string;
  chronic_conditions?: string;
  is_active: boolean;
  created_at?: string;
}

export interface Appointment {
  id: string;
  hospital_id: string;
  patient_id: string;
  doctor_id: string;
  slot_id?: string;
  visit_id?: string;
  appointment_date: string;
  appointment_type: string;
  status: string;
  token_number?: number;
  reason?: string;
  created_by?: string;
  created_at?: string;
}

export interface Consultation {
  id: string;
  hospital_id: string;
  patient_id: string;
  visit_id?: string;
  doctor_id: string;
  consultation_date?: string;
  vitals?: string;
  symptoms?: string;
  diagnosis?: string;
  notes?: string;
  follow_up_date?: string;
  next_appointment_id?: string;
  created_at?: string;
}

export interface Medicine {
  id: string;
  hospital_id: string;
  name: string;
  generic_name?: string;
  category?: string;
  strength?: string;
  form?: string;
  hsn_code?: string;
  is_active: boolean;
  created_at?: string;
}

export interface MedicineBatch {
  id: string;
  medicine_id: string;
  hospital_id: string;
  batch_number: string;
  expiry_date: string;
  mrp: number;
  purchase_price: number;
  received_quantity: number;
  remaining_quantity: number;
  supplier_id?: string;
  grn_id?: string;
}

export interface Dispensing {
  id: string;
  hospital_id: string;
  prescription_id?: string;
  patient_id: string;
  pharmacist_id: string;
  dispensed_at?: string;
  total_amount: number;
}

export interface LabTest {
  id: string;
  hospital_id: string;
  name: string;
  category?: string;
  price: number;
  sample_type?: string;
  normal_range?: string;
  unit?: string;
  is_active: boolean;
}

export interface LabOrder {
  id: string;
  hospital_id: string;
  patient_id: string;
  consultation_id?: string;
  test_id: string;
  ordered_by: string;
  order_date?: string;
  status: string;
  result_value?: string;
  verified_by?: string;
  verified_at?: string;
}

export interface Bill {
  id: string;
  hospital_id: string;
  patient_id: string;
  bill_number: string;
  bill_type: string;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  grand_total: number;
  amount_paid: number;
  amount_due: number;
  payment_mode?: string;
  status: string;
  created_at?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}
