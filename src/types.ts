export interface User {
  id: string;
  name: string;
  email: string;
  role: "student" | "admin";
}

export interface Complaint {
  id: string;
  title: string;
  category: string;
  description: string;
  location: string;
  imageUrl: string;
  status: "Pending" | "In Progress" | "Resolved";
  remarks: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export type Category = string;

export interface Notification {
  id: string;
  userId: string;
  complaintId: string;
  message: string;
  createdAt: string;
  read: boolean;
}
