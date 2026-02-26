export type StudentStatus =
  | "Account Creation"
  | "1st FU Sent"
  | "Account Created"
  | "Human Notified";

export interface Student {
  fullName: string;
  email: string;
  phone: string;
  status: StudentStatus;
  paymentDate: string;
  firstFollowUp: string;
  humanTakeOver: string;
  businessName: string;
  teamSize: string;
  goal: string;
  ninetyDays: string;
}

export interface NewStudentPayload {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
}

export interface StatsData {
  total: number;
  accountCreated: number;
  needsFollowUp: number;
  escalated: number;
}
