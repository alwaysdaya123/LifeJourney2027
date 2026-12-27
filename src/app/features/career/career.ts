import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../core/storage';

type ApplicationStatus =
  | 'Applied'
  | 'Shortlisted'
  | 'Interview'
  | 'Selected'
  | 'Rejected';

type SkillStatus =
  | 'Learning'
  | 'Practicing'
  | 'Completed';

interface JobApplication {
  id: number;
  company: string;
  position: string;
  location: string;
  appliedDate: string;
  status: ApplicationStatus;
}

interface CareerInterview {
  id: number;
  company: string;
  position: string;
  interviewDate: string;
  interviewType: string;
  result: string;
}

interface CareerSkill {
  id: number;
  name: string;
  level: string;
  status: SkillStatus;
}

interface Certification {
  id: number;
  name: string;
  provider: string;
  completionDate: string;
}

@Component({
  selector: 'app-career',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './career.html',
  styleUrl: './career.css'
})
export class Career {

  activeTab = 'applications';

  showApplicationForm = false;
  showInterviewForm = false;
  showSkillForm = false;
  showCertificationForm = false;

  editingApplicationId: number | null = null;
  editingInterviewId: number | null = null;
  editingSkillId: number | null = null;
  editingCertificationId: number | null = null;

  applicationStatuses: ApplicationStatus[] = [
    'Applied',
    'Shortlisted',
    'Interview',
    'Selected',
    'Rejected'
  ];

  skillStatuses: SkillStatus[] = [
    'Learning',
    'Practicing',
    'Completed'
  ];

  interviewTypes = [
    'Technical',
    'HR',
    'Managerial',
    'Online Assessment',
    'Other'
  ];

  profile = {
    designation: 'Digital Developer Intern',
    company: 'Tata Electronics Systems Solutions',
    experience: '1 Year',
    careerGoal: 'Become a Full Stack Developer'
  };

  applications: JobApplication[] = [];

  interviews: CareerInterview[] = [];

  skills: CareerSkill[] = [
    {
      id: 1,
      name: 'Angular',
      level: 'Intermediate',
      status: 'Practicing'
    },
    {
      id: 2,
      name: 'ASP.NET Core Web API',
      level: 'Intermediate',
      status: 'Practicing'
    },
    {
      id: 3,
      name: 'SQL Server',
      level: 'Intermediate',
      status: 'Completed'
    },
    {
      id: 4,
      name: 'C#',
      level: 'Intermediate',
      status: 'Learning'
    }
  ];

  certifications: Certification[] = [];

  newApplication: JobApplication = this.emptyApplication();
  newInterview: CareerInterview = this.emptyInterview();
  newSkill: CareerSkill = this.emptySkill();
  newCertification: Certification = this.emptyCertification();

  constructor(private storageService: StorageService) {
  this.loadCareerData();
}
loadCareerData(): void {
  this.applications = this.storageService.get(
    'career_applications',
    this.applications
  );

  this.interviews = this.storageService.get(
    'career_interviews',
    this.interviews
  );

  this.skills = this.storageService.get(
    'career_skills',
    this.skills
  );

  this.certifications = this.storageService.get(
    'career_certifications',
    this.certifications
  );
}
saveCareerData(): void {
  const applicationsSaved = this.storageService.save(
    'career_applications',
    this.applications
  );

  const interviewsSaved = this.storageService.save(
    'career_interviews',
    this.interviews
  );

  const skillsSaved = this.storageService.save(
    'career_skills',
    this.skills
  );

  const certificationsSaved = this.storageService.save(
    'career_certifications',
    this.certifications
  );

  if (
    !applicationsSaved ||
    !interviewsSaved ||
    !skillsSaved ||
    !certificationsSaved
  ) {
    alert('Unable to save some career data. Browser storage may be full.');
  }
}
  get totalApplications(): number {
    return this.applications.length;
  }

  get selectedApplications(): number {
    return this.applications.filter(
      a => a.status === 'Selected'
    ).length;
  }

  get activeApplications(): number {
    return this.applications.filter(
      a => !['Selected', 'Rejected'].includes(a.status)
    ).length;
  }

  get totalInterviews(): number {
    return this.interviews.length;
  }

  get totalSkills(): number {
    return this.skills.length;
  }

  get completedSkills(): number {
    return this.skills.filter(
      s => s.status === 'Completed'
    ).length;
  }

  get skillProgress(): number {
    if (this.totalSkills === 0) return 0;

    return Math.round(
      (this.completedSkills / this.totalSkills) * 100
    );
  }

  setTab(tab: string): void {
    this.activeTab = tab;
  }

  emptyApplication(): JobApplication {
    return {
      id: 0,
      company: '',
      position: '',
      location: '',
      appliedDate: this.today(),
      status: 'Applied'
    };
  }

  emptyInterview(): CareerInterview {
    return {
      id: 0,
      company: '',
      position: '',
      interviewDate: this.today(),
      interviewType: 'Technical',
      result: 'Scheduled'
    };
  }

  emptySkill(): CareerSkill {
    return {
      id: 0,
      name: '',
      level: 'Beginner',
      status: 'Learning'
    };
  }

  emptyCertification(): Certification {
    return {
      id: 0,
      name: '',
      provider: '',
      completionDate: this.today()
    };
  }

  today(): string {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // JOB APPLICATIONS

  openApplicationForm(): void {
    this.editingApplicationId = null;
    this.newApplication = this.emptyApplication();
    this.showApplicationForm = true;
  }

  editApplication(application: JobApplication): void {
    this.editingApplicationId = application.id;
    this.newApplication = { ...application };
    this.showApplicationForm = true;
  }

  saveApplication(): void {
    if (!this.newApplication.company.trim() ||
        !this.newApplication.position.trim()) {
      alert('Company and position are required.');
      return;
    }

    if (this.editingApplicationId !== null) {
      const index = this.applications.findIndex(
        a => a.id === this.editingApplicationId
      );

      if (index !== -1) {
        this.applications[index] = {
          ...this.newApplication,
          id: this.editingApplicationId
        };
      }
    } else {
      this.applications.unshift({
        ...this.newApplication,
        id: Date.now()
      });
    }
      this.saveCareerData();

    this.showApplicationForm = false;
    this.editingApplicationId = null;
    this.newApplication = this.emptyApplication();
  }

  deleteApplication(id: number): void {
    if (confirm('Delete this job application?')) {
      this.applications = this.applications.filter(
        a => a.id !== id
      );
    }
    this.saveCareerData();
  }

  // INTERVIEWS

  openInterviewForm(): void {
    this.editingInterviewId = null;
    this.newInterview = this.emptyInterview();
    this.showInterviewForm = true;
  }

  editInterview(interview: CareerInterview): void {
    this.editingInterviewId = interview.id;
    this.newInterview = { ...interview };
    this.showInterviewForm = true;
  }

  saveInterview(): void {
    if (!this.newInterview.company.trim() ||
        !this.newInterview.position.trim()) {
      alert('Company and position are required.');
      return;
    }

    if (this.editingInterviewId !== null) {
      const index = this.interviews.findIndex(
        i => i.id === this.editingInterviewId
      );

      if (index !== -1) {
        this.interviews[index] = {
          ...this.newInterview,
          id: this.editingInterviewId
        };
      }
    } else {
      this.interviews.unshift({
        ...this.newInterview,
        id: Date.now()
      });
    }
this.saveCareerData();
    this.showInterviewForm = false;
    this.editingInterviewId = null;
    this.newInterview = this.emptyInterview();
  }

  deleteInterview(id: number): void {
    if (confirm('Delete this interview?')) {
      this.interviews = this.interviews.filter(
        i => i.id !== id
      );
    }
    this.saveCareerData();
  }

  // SKILLS

  openSkillForm(): void {
    this.editingSkillId = null;
    this.newSkill = this.emptySkill();
    this.showSkillForm = true;
  }

  editSkill(skill: CareerSkill): void {
    this.editingSkillId = skill.id;
    this.newSkill = { ...skill };
    this.showSkillForm = true;
  }

  saveSkill(): void {
    if (!this.newSkill.name.trim()) {
      alert('Please enter a skill name.');
      return;
    }

    if (this.editingSkillId !== null) {
      const index = this.skills.findIndex(
        s => s.id === this.editingSkillId
      );

      if (index !== -1) {
        this.skills[index] = {
          ...this.newSkill,
          id: this.editingSkillId
        };
      }
    } else {
      this.skills.unshift({
        ...this.newSkill,
        id: Date.now()
      });
    }
    this.saveCareerData();

    this.showSkillForm = false;
    this.editingSkillId = null;
    this.newSkill = this.emptySkill();
  }

  deleteSkill(id: number): void {
    if (confirm('Delete this skill?')) {
      this.skills = this.skills.filter(s => s.id !== id);
    }
    this.saveCareerData();
  }

  // CERTIFICATIONS

  openCertificationForm(): void {
    this.editingCertificationId = null;
    this.newCertification = this.emptyCertification();
    this.showCertificationForm = true;
  }

  editCertification(certification: Certification): void {
    this.editingCertificationId = certification.id;
    this.newCertification = { ...certification };
    this.showCertificationForm = true;
  }

  saveCertification(): void {
    if (!this.newCertification.name.trim() ||
        !this.newCertification.provider.trim()) {
      alert('Certification name and provider are required.');
      return;
    }

    if (this.editingCertificationId !== null) {
      const index = this.certifications.findIndex(
        c => c.id === this.editingCertificationId
      );

      if (index !== -1) {
        this.certifications[index] = {
          ...this.newCertification,
          id: this.editingCertificationId
        };
      }
    } else {
      this.certifications.unshift({
        ...this.newCertification,
        id: Date.now()
      });
    }
this.saveCareerData();
    this.showCertificationForm = false;
    this.editingCertificationId = null;
    this.newCertification = this.emptyCertification();
  }

  deleteCertification(id: number): void {
    if (confirm('Delete this certification?')) {
      this.certifications = this.certifications.filter(
        c => c.id !== id
      );
    }
    this.saveCareerData();
  }
}