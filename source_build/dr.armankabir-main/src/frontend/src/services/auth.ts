/**
 * Auth Service
 *
 * All authentication operations go through the PHP API.
 * No tokens or credentials stored in localStorage.
 * PHP session cookies handle authentication.
 */

import { ApiError, clearCsrfToken, get, post, prepareCsrfToken } from '../lib/apiClient';
import type { StaffRole } from '../types';

export interface DoctorAccount {
  id: number;
  doctor_id?: number|null;
  doctor_profile?: {
    doctor_id: number;
    slug: string;
    display_name: string;
    professional_title?: string;
    profile_status?: string;
    homepage_visible?: boolean;
  }|null;
  email: string;
  full_name: string;
  name: string;
  name_bn: string;
  role: StaffRole;
  specialization: string;
  phone: string;
  photo_url?: string;
  signature_url?: string;
  bmdc_registration?: string;
  created_at?: string;
  createdAt?: string;
}

export interface PatientAccount {
  id: number;
  patient_id: number;
  phone: string;
  full_name: string;
  name: string;
  name_bn: string;
  gender?: string;
  date_of_birth?: string;
  register_number?: string;
  registerNumber?: string;
  photo_url?: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface AdminAccount {
  id: number;
  username: string;
  display_name: string;
  role?: string;
}

export interface ContentAdminAccount extends AdminAccount {
  sessionType: 'admin_content';
}

function normalizeContentAdmin(admin: AdminAccount): ContentAdminAccount {
  return { ...admin, sessionType: 'admin_content' };
}

function normalizeDoctor(user: DoctorAccount): DoctorAccount {
  const doctorId =
    user.doctor_id ?? user.doctor_profile?.doctor_id ?? null;
  return {
    ...user,
    doctor_id: doctorId,
    name: user.full_name,
    createdAt: user.created_at ?? user.createdAt ?? new Date(0).toISOString(),
  };
}

function normalizePatient(patient: PatientAccount): PatientAccount {
  return {
    ...patient,
    name: patient.full_name,
    registerNumber: patient.register_number,
  };
}

function isSessionUnavailable(error: unknown): boolean {
  return error instanceof ApiError && (error.statusCode === 401 || error.statusCode === 403);
}

export const authService = {
  /** Revoke every active session for the authenticated account. */
  async logoutAll(): Promise<void> {
    await post('/auth/logout-all.php', {});
  },
  /** Verify current PHP session and return doctor account */
  async verifySession(): Promise<DoctorAccount | null> {
    try {
      const result = await get<{ user: DoctorAccount }>('/auth/verify.php');
      return result?.user ? normalizeDoctor(result.user) : null;
    } catch (error) {
      if (isSessionUnavailable(error)) return null;
      throw error;
    }
  },

  /** Sign in with email and password */
  async signIn(email: string, password: string, portal: "doctor"|"staff"|"all"="all"): Promise<{ user: DoctorAccount }> {
    const result = await post<{ user: DoctorAccount }>('/auth/login.php', { email, password, portal });
    return { user: normalizeDoctor(result.user) };
  },

  /** Sign in to the public portal content manager */
  async adminSignIn(username: string, password: string): Promise<
    | { admin: ContentAdminAccount; is_admin: true }
    | { admin: null; is_admin: false }
  > {
    await prepareCsrfToken();
    const result = await post<{
      admin?: AdminAccount | null;
      is_admin: boolean;
    }>('/auth/admin_login.php', { username, password });
    if (!result.is_admin || !result.admin) {
      return { admin: null, is_admin: false };
    }
    return { admin: normalizeContentAdmin(result.admin), is_admin: true };
  },

  /** Change the authenticated administrator password and rotate its session. */
  async changeAdminPassword(currentPassword: string, newPassword: string): Promise<void> {
    await post('/auth/admin_password.php', {
      current_password: currentPassword,
      new_password: newPassword,
    });
  },

  /** Request a neutral, email-based password recovery response. */
  async requestPasswordReset(email: string): Promise<void> {
    await post('/auth/forgot_password.php', { email });
  },

  /** Validate a reset token with the PHP API before showing the reset form. */
  async validatePasswordResetToken(token: string): Promise<void> {
    const result = await post<{ valid: boolean }>('/auth/validate_reset_token.php', {
      token,
    });
    if (!result.valid) {
      throw new ApiError('This password reset link is invalid or has expired.', 400);
    }
  },

  /** Change a password using a single-use recovery token. */
  async resetPassword(
    token: string,
    password: string,
    confirmPassword: string,
  ): Promise<void> {
    await post('/auth/reset_password.php', {
      token,
      password,
      confirm_password: confirmPassword,
    });
  },

  /** Restore a valid public portal admin session */
  async verifyAdminSession(): Promise<ContentAdminAccount | null> {
    try {
      const result = await get<{ admin: AdminAccount }>('/auth/admin_verify.php');
      return result?.admin ? normalizeContentAdmin(result.admin) : null;
    } catch (error) {
      if (isSessionUnavailable(error)) return null;
      throw error;
    }
  },

  /** Restore an approved patient session */
  async verifyPatientSession(): Promise<PatientAccount | null> {
    try {
      const result = await get<{ patient: PatientAccount }>('/auth/patients/verify.php');
      return result?.patient ? normalizePatient(result.patient) : null;
    } catch (error) {
      if (isSessionUnavailable(error)) return null;
      throw error;
    }
  },

  /** Restore an approved classroom student session */
  async verifyStudentSession(): Promise<{
    user: {
      id: number;
      email: string;
      full_name: string;
      student_id: string;
    };
    dashboard: {
      enrolled_courses: Array<{
        course_id: number;
        course_title: string;
        category?: string;
        thumbnail_url?: string;
      }>;
    };
  } | null> {
    try {
      return await get('/classroom/auth/verify.php');
    } catch (error) {
      if (isSessionUnavailable(error)) return null;
      throw error;
    }
  },

  /** Sign up a new staff account */
  async signUp(data: {
    email: string;
    password: string;
    full_name: string;
    name_bn?: string;
    role?: string;
    account_type?: "doctor"|"staff";
    requested_category?: string;
    specialization?: string;
    phone?: string;
    designation?: string;
    degree?: string;
    hospital_name?: string;
    department?: string;
    bmdc_registration?: string;
  }): Promise<{ status: string; message: string }> {
    return post<{ status: string; message: string }>('/auth/register.php', data);
  },

  async updateProfile(data: Partial<DoctorAccount>): Promise<DoctorAccount> {
    const result = await post<Record<string,unknown>>('/auth/update_profile.php', {
      fullName: data.full_name ?? data.name,
      nameBn: data.name_bn,
      designation: data.role ? undefined : undefined,
      degree: undefined,
      hospitalName: undefined,
      specialization: data.specialization,
      phone: data.phone,
      photoUrl: data.photo_url,
      signatureUrl: data.signature_url,
    });
    return normalizeDoctor(result as unknown as DoctorAccount);
  },

  /** Sign out (server-side session clear) */
  async signOut(): Promise<void> {
    try {
      await post('/auth/logout.php');
    } finally {
      clearCsrfToken();
    }
  },
  /** Sign out of the classroom student session specifically. */
  async signOutStudent(): Promise<void> {
    await post('/classroom/auth/logout.php', {});
  },

  /** Get pending staff accounts for admin approval */
  async getPendingAccounts(): Promise<DoctorAccount[]> {
    const result = await get<{ users: DoctorAccount[] }>('/auth/pending.php');
    return (result.users ?? []).map(normalizeDoctor);
  },

  /** Approve a staff account */
  async approveAccount(id: number, role?: string): Promise<void> {
    await post('/auth/approve.php', { user_id: id, ...(role ? { role } : {}) });
  },

  /** Reject a staff account */
  async rejectAccount(id: number): Promise<void> {
    await post('/auth/reject.php', { user_id: id });
  },

  /** Reassign a user's role */
  async reassignRole(id: number, role: StaffRole): Promise<void> {
    await post('/auth/reassign_role.php', { user_id: id, role });
  },

  /** Patient sign up */
  async patientSignUp(data: { registerNumber: string; phone: string; password: string }): Promise<{ message: string; status: string }> {
    return post<{ message: string; status: string }>('/auth/patients/register.php', {
      register_number: data.registerNumber.trim(),
      phone: data.phone,
      password: data.password,
    });
  },

  /** Patient sign in */
  async patientSignIn(phone: string, password: string): Promise<{ patient: PatientAccount }> {
    const result = await post<{ patient: PatientAccount }>('/auth/patients/login.php', { phone, password });
    return { patient: normalizePatient(result.patient) };
  },

  /** Get pending patient accounts */
  async getPendingPatients(): Promise<PatientAccount[]> {
    const result = await get<{ patients: PatientAccount[] }>('/auth/patients/pending.php');
    return (result.patients ?? []).map(normalizePatient);
  },

  /** Approve a patient account */
  async approvePatient(id: number): Promise<void> {
    await post('/auth/patients/approve.php', { patient_login_id: id });
  },

  /** Reject a patient account */
  async rejectPatient(id: number): Promise<void> {
    await post('/auth/patients/reject.php', { patient_login_id: id });
  },

  /** Update patient credentials */
  async updatePatientCredentials(registerNumber: string, newPhone?: string, newPassword?: string, currentPassword?: string): Promise<void> {
    await post('/auth/patients/update.php', {
      register_number: registerNumber,
      phone: newPhone,
      password: newPassword,
      current_password: currentPassword,
    });
  },
};
