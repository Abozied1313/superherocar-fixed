// Types for Super Hero In Your Car App

export interface Car {
  id: string;
  brand: string;
  model: string;
  year: number;
  image?: string;
  specs?: CarSpecs;
  commonIssues?: CommonIssue[];
}

export interface CarSpecs {
  engine: string;
  horsepower: string;
  torque: string;
  fuelType: string;
  transmission: string;
  fuelConsumption: string;
}

export interface CommonIssue {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  estimatedCost: string;
}

export interface DiagnosisResult {
  id: string;
  issue: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  confidence: number;
  recommendedAction: string;
  estimatedCost?: string;
}

export interface ServiceCenter {
  id: string;
  name: string;
  address: string;
  phone: string;
  rating: number;
  reviewCount: number;
  location: {
    lat: number;
    lng: number;
  };
  services: string[];
  isOpen: boolean;
  distance?: string;
}

export interface MaintenanceRecord {
  id: string;
  date: string;
  type: string;
  description: string;
  cost: number;
  mileage: number;
  serviceCenter?: string;
}

export interface MaintenanceReminder {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  dueMileage?: number;
  isOverdue: boolean;
}

export interface VideoTutorial {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  duration: string;
  category: string;
}

export interface ChatMessage {
  id: string;
  type: 'user' | 'bot';
  message: string;
  timestamp: Date;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  cars: Car[];
}

export type AppPage = 
  | 'home' 
  | 'diagnosis' 
  | 'car-database' 
  | 'maintenance' 
  | 'service-centers' 
  | 'education' 
  | 'profile' 
  | 'chat';

export type Language = 'ar' | 'en';
