import { Employee, TimeLog, LogType } from '../types';

const EMPLOYEES_KEY = 'swiftclock_employees';
const LOGS_KEY = 'swiftclock_logs';

export const getEmployees = (): Employee[] => {
  const data = localStorage.getItem(EMPLOYEES_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveEmployee = (employee: Employee): void => {
  const employees = getEmployees();
  employees.push(employee);
  localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(employees));
};

export const getLogs = (): TimeLog[] => {
  const data = localStorage.getItem(LOGS_KEY);
  return data ? JSON.parse(data) : [];
};

export const addLog = (log: TimeLog): void => {
  const logs = getLogs();
  logs.push(log);
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
};

export const getLastLogForEmployee = (employeeId: string): TimeLog | undefined => {
  const logs = getLogs();
  // Filter for this employee and sort descending by time
  const employeeLogs = logs
    .filter(log => log.employeeId === employeeId)
    .sort((a, b) => b.timestamp - a.timestamp);
  
  return employeeLogs[0];
};

export const isEmployeeClockedIn = (employeeId: string): boolean => {
  const lastLog = getLastLogForEmployee(employeeId);
  return lastLog?.type === LogType.CLOCK_IN;
};

// Helper for demo data seeding
export const seedDemoData = () => {
  if (getEmployees().length === 0) {
    const demoEmployees: Employee[] = [
      { id: '1', firstName: 'Sarah', lastName: 'Connor', role: 'Manager', type: 'Full Time' as any, joinedAt: Date.now() },
      { id: '2', firstName: 'John', lastName: 'Doe', role: 'Developer', type: 'Part Time' as any, joinedAt: Date.now() },
    ];
    localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(demoEmployees));
  }
};