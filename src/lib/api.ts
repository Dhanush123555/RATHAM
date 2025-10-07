// API functions for RATHAM system
// This simulates backend calls - replace with actual API endpoints when backend is ready

import { mockStaffData, mockTrainData, mockRLRanking, mockUsers, StaffMember, Train, RLRanking } from "./mockData";

const API_DELAY = 500; // Simulate network delay

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export interface LoginCredentials {
  employeeCode: string;
  password: string;
  role: "manager" | "admin";
}

export interface OTPVerification {
  employeeCode: string;
  otp: string;
  role: "manager" | "admin";
}

export interface User {
  employeeCode: string;
  role: string;
  name: string;
}

// Authentication APIs
export const login = async (credentials: LoginCredentials): Promise<{ success: boolean; message?: string }> => {
  await delay(API_DELAY);
  
  const user = credentials.role === "manager" ? mockUsers.manager : mockUsers.admin;
  
  if (credentials.employeeCode === user.employeeCode && credentials.password === user.password) {
    return { success: true };
  }
  
  return { success: false, message: "Invalid credentials" };
};

export const sendOTP = async (employeeCode: string): Promise<{ success: boolean; otp?: string }> => {
  await delay(API_DELAY);
  // In real implementation, this would send OTP via SMS/Email
  // For demo, we return the OTP
  const otp = "123456";
  console.log(`OTP for ${employeeCode}: ${otp}`);
  return { success: true, otp };
};

export const verifyOTP = async (verification: OTPVerification): Promise<{ success: boolean; user?: User }> => {
  await delay(API_DELAY);
  
  // Demo: Accept any 6-digit OTP
  if (verification.otp.length === 6) {
    const user = verification.role === "manager" ? mockUsers.manager : mockUsers.admin;
    return { 
      success: true, 
      user: {
        employeeCode: user.employeeCode,
        role: user.role,
        name: user.name,
      }
    };
  }
  
  return { success: false };
};

// Staff Management APIs
export const getStaffData = async (): Promise<StaffMember[]> => {
  await delay(API_DELAY);
  return [...mockStaffData];
};

export const updateAvailability = async (updates: Array<{ id: string; availability: "Available" | "Not Available" }>): Promise<{ success: boolean }> => {
  await delay(API_DELAY);
  console.log("Updating staff availability:", updates);
  // In real implementation, this would update the database
  return { success: true };
};

// Train Management APIs
export const getTrainData = async (): Promise<Train[]> => {
  await delay(API_DELAY);
  return [...mockTrainData];
};

export const getRLRanking = async (): Promise<RLRanking> => {
  await delay(API_DELAY);
  console.log("Fetching RL model output...");
  // In real implementation, this would call the Python RL model
  return { ...mockRLRanking };
};

export const submitAdminDecision = async (decision: {
  rlRanking: RLRanking;
  finalDecision: RLRanking;
  timestamp: string;
}): Promise<{ success: boolean }> => {
  await delay(API_DELAY);
  console.log("Submitting admin decision:", decision);
  // In real implementation, this would store the decision in database for audit
  return { success: true };
};
