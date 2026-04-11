export type Proficiency = 'Beginner' | 'Intermediate' | 'Advanced';
export type VerificationStatus = 'Pending' | 'Verified' | 'Rejected';

export interface Skill {
  id: string;
  name: string;
  category: string;
  proficiency: Proficiency;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  date: string;
  url?: string;
  status: VerificationStatus;
}

export interface Workshop {
  id: string;
  title: string;
  date: string;
  duration: string;
  description: string;
  status: VerificationStatus;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  dateEarned: string;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  department: string;
  year: string;
  skills: Skill[];
  certifications: Certification[];
  workshops: Workshop[];
  badges: Badge[];
  avatarUrl?: string;
  bio?: string;
}

export type UserRole = 'student' | 'admin' | 'placement_cell' | 'faculty' | 'recruiter';

export interface UserProfile extends Student {
  role: UserRole;
}

export interface RoleRequirement {
  roleName: string;
  requiredSkills: string[];
  requiredCerts: string[];
}
