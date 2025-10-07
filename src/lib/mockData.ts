// Mock data for RATHAM system

export interface StaffMember {
  id: string;
  name: string;
  attendance: {
    day1: boolean;
    day2: boolean;
    day3: boolean;
  };
  nextDayAvailability: "Available" | "Not Available";
}

export interface Train {
  id: string;
  distanceRun: number;
  brandingExposure: number;
  hoursLeft: number;
  jobCardStatus: 0 | 1 | 2 | 3;
}

export interface RLRanking {
  maintenance: Array<{ trainId: string; reason: string }>;
  standby: Array<{ trainId: string; reason: string }>;
  service: Array<{ trainId: string; reason: string }>;
}

export const mockStaffData: StaffMember[] = [
  {
    id: "S001",
    name: "Rajesh Kumar",
    attendance: { day1: true, day2: true, day3: true },
    nextDayAvailability: "Available",
  },
  {
    id: "S002",
    name: "Priya Menon",
    attendance: { day1: true, day2: false, day3: true },
    nextDayAvailability: "Available",
  },
  {
    id: "S003",
    name: "Arun Nair",
    attendance: { day1: true, day2: true, day3: false },
    nextDayAvailability: "Not Available",
  },
  {
    id: "S004",
    name: "Deepa Thomas",
    attendance: { day1: false, day2: true, day3: true },
    nextDayAvailability: "Available",
  },
  {
    id: "S005",
    name: "Vinod Krishnan",
    attendance: { day1: true, day2: true, day3: true },
    nextDayAvailability: "Available",
  },
  {
    id: "S006",
    name: "Sneha Iyer",
    attendance: { day1: true, day2: false, day3: false },
    nextDayAvailability: "Not Available",
  },
  {
    id: "S007",
    name: "Manoj Pillai",
    attendance: { day1: true, day2: true, day3: true },
    nextDayAvailability: "Available",
  },
  {
    id: "S008",
    name: "Lakshmi Varma",
    attendance: { day1: false, day2: true, day3: true },
    nextDayAvailability: "Available",
  },
];

export const mockTrainData: Train[] = Array.from({ length: 25 }, (_, i) => ({
  id: `T${String(i + 1).padStart(3, "0")}`,
  distanceRun: Math.floor(Math.random() * 5000) + 1000,
  brandingExposure: Math.floor(Math.random() * 2000) + 500,
  hoursLeft: Math.floor(Math.random() * 500) + 50,
  jobCardStatus: Math.floor(Math.random() * 4) as 0 | 1 | 2 | 3,
}));

export const mockRLRanking: RLRanking = {
  maintenance: [
    { trainId: "T003", reason: "Critical job card status (3), high distance run" },
    { trainId: "T012", reason: "Medium-high job card status (2), low hours left" },
    { trainId: "T018", reason: "High branding exposure, maintenance recommended" },
    { trainId: "T007", reason: "Distance threshold exceeded" },
    { trainId: "T021", reason: "Job card status requires attention" },
  ],
  standby: [
    { trainId: "T005", reason: "Moderate distance run, backup capacity" },
    { trainId: "T014", reason: "Low job card status, reserve train" },
    { trainId: "T019", reason: "Recently serviced, standby ready" },
    { trainId: "T022", reason: "Balanced metrics, backup option" },
  ],
  service: [
    { trainId: "T001", reason: "Excellent condition, low job card status" },
    { trainId: "T002", reason: "Optimal distance run, ready for service" },
    { trainId: "T004", reason: "High branding complete, service ready" },
    { trainId: "T006", reason: "Recently maintained, full capacity" },
    { trainId: "T008", reason: "Balanced metrics, service approved" },
    { trainId: "T009", reason: "Low distance, optimal condition" },
    { trainId: "T010", reason: "Service ready, no maintenance needed" },
    { trainId: "T011", reason: "Excellent operational status" },
    { trainId: "T013", reason: "Ready for morning operations" },
    { trainId: "T015", reason: "Optimal for service schedule" },
    { trainId: "T016", reason: "High availability, service ready" },
    { trainId: "T017", reason: "Peak condition for operations" },
    { trainId: "T020", reason: "Service approved, good metrics" },
    { trainId: "T023", reason: "Ready for passenger service" },
    { trainId: "T024", reason: "Optimal operational condition" },
    { trainId: "T025", reason: "Service ready, all systems go" },
  ],
};

export const mockUsers = {
  manager: {
    employeeCode: "MGR001",
    password: "manager123",
    role: "manager",
    name: "Suresh Menon",
  },
  admin: {
    employeeCode: "ADM001",
    password: "admin123",
    role: "admin",
    name: "Anitha Krishnan",
  },
};
