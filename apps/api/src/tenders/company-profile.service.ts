import { Injectable } from '@nestjs/common';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface CompanyProfile {
  company: {
    name: string;
    description: string;
  };
  specializations: string[];
  requirements: {
    minBudget: number;
    maxBudget: number;
    currency: string;
  };
  ai: {
    minimumRelevanceScore: number;
  };
}

@Injectable()
export class CompanyProfileService {
  private readonly profile: CompanyProfile;

  constructor() {
    const path = join(process.cwd(), 'config', 'company-profile.json');
    this.profile = JSON.parse(
      readFileSync(path, 'utf-8'),
    ) as CompanyProfile;
  }

  getProfile(): CompanyProfile {
    return this.profile;
  }
}