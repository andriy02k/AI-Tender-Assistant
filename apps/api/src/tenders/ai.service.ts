import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import { CompanyProfileService } from './company-profile.service.js';

export interface TenderAnalysis {
    relevanceScore: number;
    recommendation: 'participate' | 'review' | 'skip';
    explanation: string;
    risks: string[];
    requirements: string[];
}

@Injectable()
export class AiService {
    private readonly ai: GoogleGenAI;

    constructor(
        private readonly companyProfile: CompanyProfileService,
    ) {
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            throw new Error('GEMINI_API_KEY is not configured');
        }

        this.ai = new GoogleGenAI({ apiKey });
    }

    async analyzeTender(tender: {
        title: string;
        description?: string | null;
        buyerName?: string | null;
        amount?: number | null;
        currency?: string | null;
        deadlineAt?: Date | null;
    }): Promise<TenderAnalysis> {
        const profile = this.companyProfile.getProfile();

        const prompt = `
You are an expert procurement analyst.

Analyze this public procurement tender for the following company.

COMPANY PROFILE:
${JSON.stringify(profile, null, 2)}

TENDER:
${JSON.stringify(tender, null, 2)}

Return ONLY valid JSON with this exact structure:
{
  "relevanceScore": 0,
  "recommendation": "participate",
  "explanation": "Short explanation in Ukrainian",
  "risks": ["Risk 1"],
  "requirements": ["Requirement 1"]
}

Rules:
- relevanceScore must be an integer from 0 to 100.
- recommendation must be "participate", "review", or "skip".
- Consider the company's specializations, budget and keywords.
- Identify technical, financial and eligibility risks where possible.
- Extract requirements explicitly mentioned in the tender.
- Do not invent facts. If information is missing, mention that.
- Write explanation, risks and requirements in Ukrainian.
`;

        try {
            let response;
            const maxAttempts = 4;

            for (let attempt = 1; attempt <= maxAttempts; attempt++) {
                try {
                    response = await this.ai.models.generateContent({
                        model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
                        contents: prompt,
                        config: {
                            responseMimeType: 'application/json',
                            responseSchema: {
                                type: 'OBJECT',
                                properties: {
                                    relevanceScore: {
                                        type: 'INTEGER',
                                    },
                                    recommendation: {
                                        type: 'STRING',
                                        enum: ['participate', 'review', 'skip'],
                                    },
                                    explanation: {
                                        type: 'STRING',
                                    },
                                    risks: {
                                        type: 'ARRAY',
                                        items: { type: 'STRING' },
                                    },
                                    requirements: {
                                        type: 'ARRAY',
                                        items: { type: 'STRING' },
                                    },
                                },
                                required: [
                                    'relevanceScore',
                                    'recommendation',
                                    'explanation',
                                    'risks',
                                    'requirements',
                                ],
                            },
                        },
                    });

                    break;
                } catch (error) {
                    const status = (error as { status?: number }).status;
                    const retryable = [429, 500, 503, 504].includes(status ?? 0);

                    if (!retryable || attempt === maxAttempts) {
                        throw error;
                    }

                    const delay = 2000 * Math.pow(2, attempt - 1);

                    console.warn(
                        `Gemini unavailable (${status}). Retry ${attempt}/${maxAttempts} in ${delay}ms`,
                    );

                    await new Promise((resolve) => setTimeout(resolve, delay));
                }
            }

            const responseText = response?.text;

            if (!responseText) {
                throw new Error('Gemini returned an empty response');
            }

            const result = JSON.parse(responseText) as TenderAnalysis;

            if (
                typeof result.relevanceScore !== 'number' ||
                !['participate', 'review', 'skip'].includes(result.recommendation) ||
                typeof result.explanation !== 'string' ||
                !Array.isArray(result.risks) ||
                !Array.isArray(result.requirements)
            ) {
                throw new Error('Gemini returned an invalid analysis format');
            }

            return result;
        } catch (error) {
            console.error('Gemini analysis failed:', error);

            throw new InternalServerErrorException(
                'Failed to analyze tender with AI',
            );
        }
    }
}