import { HSTU_DEPARTMENTS, type DepartmentInfo } from '../departments';
import { api } from './client';
import type { Ok } from './types';

export interface AppConfig extends Ok {
  app_name: string;
  faculty: string;
  department: string;
  attendance_min_percent: number;
  email_reset_enabled: boolean;
  min_app_version: string;
  latest_app_version: string;
  download_url: string;
  levels: string[];
  semesters: string[];
  departments?: DepartmentInfo[];
}

const FALLBACK_ATTENDANCE_MIN_PERCENT = 75;

function parseAttendanceMinPercent(raw: string | undefined): number {
  if (raw === undefined || raw.trim() === '') return FALLBACK_ATTENDANCE_MIN_PERCENT;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return FALLBACK_ATTENDANCE_MIN_PERCENT;
  return Math.max(0, Math.min(100, Math.round(parsed)));
}

export const DEFAULT_APP_CONFIG: AppConfig = {
  success: true,
  app_name: 'HSTU Attendance Portal',
  faculty: 'Hajee Mohammad Danesh Science and Technology University',
  department: 'CSE',
  attendance_min_percent: parseAttendanceMinPercent(process.env.EXPO_PUBLIC_ATTENDANCE_MIN_PERCENT),
  email_reset_enabled: false,
  min_app_version: '1.0.0',
  latest_app_version: '1.0.0',
  download_url: 'https://github.com/Class-Attendance-Platform/attendance_portal_frontend/releases/latest',
  levels: ['First', 'Second', 'Third', 'Fourth'],
  semesters: ['I', 'II'],
  departments: HSTU_DEPARTMENTS,
};

export interface FacultiesResponse extends Ok {
  faculties: string[];
}

export interface DepartmentsResponse extends Ok {
  departments: string[];
}

export interface CreditsResponse extends Ok {
  creditEnumMap: Record<string, string>;
  revCreditMap: Record<string, string>;
}

let appConfigRequest: Promise<AppConfig> | null = null;

export const configApi = {
  app: async (): Promise<AppConfig> => {
    // Servers not yet updated send this list as `terms`, so accept both names.
    const { terms, ...value } = await api.get<AppConfig & { terms?: string[] }>('/api/config/app/', undefined, {
      skipAuth: true,
    });
    return {
      ...DEFAULT_APP_CONFIG,
      ...value,
      semesters: value.semesters ?? terms ?? DEFAULT_APP_CONFIG.semesters,
    };
  },

  appCached: (): Promise<AppConfig> => {
    if (!appConfigRequest) {
      appConfigRequest = configApi.app().catch(() => {
        appConfigRequest = null;
        return DEFAULT_APP_CONFIG;
      });
    }
    return appConfigRequest;
  },

  faculties: () => api.get<FacultiesResponse>('/api/config/faculties/', undefined, { skipAuth: true }),
  departments: () => api.get<DepartmentsResponse>('/api/config/departments/', undefined, { skipAuth: true }),
  credits: () => api.get<CreditsResponse>('/api/config/credits/', undefined, { skipAuth: true }),
};
