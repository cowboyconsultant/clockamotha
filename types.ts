export enum EmploymentType {
  FULL_TIME = 'Full Time',
  PART_TIME = 'Part Time',
  CONTRACTOR = 'Contractor'
}

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
  type: EmploymentType;
  joinedAt: number;
}

export enum LogType {
  CLOCK_IN = 'CLOCK_IN',
  CLOCK_OUT = 'CLOCK_OUT'
}

export interface TimeLog {
  id: string;
  employeeId: string;
  timestamp: number;
  type: LogType;
  latitude?: number;
  longitude?: number;
  signature?: string; // Base64 encoded image string
}

export interface EmployeeStatus {
  employee: Employee;
  isClockedIn: boolean;
  lastLog?: TimeLog;
}