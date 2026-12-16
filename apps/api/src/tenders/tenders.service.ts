
import { createHash } from 'node:crypto';
import {
    Injectable,
    InternalServerErrorException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService as DatabaseService } from '../prisma/prisma.service.js';
import { AiService } from './ai.service.js';
import { CompanyProfileService } from './company-profile.service.js';

const API_URL = process.env.PROZORRO_API_URL;
const TENDERS_SYNC_LIMIT = 10;

interface ProzorroTender {
    id: string;
    tenderID?: string;
    title?: string;
    description?: string;
    procuringEntity?: {
        name?: string;
    };
    value?: {
        amount?: number;
        currency?: string;
    };
    status?: string;
    datePublished?: string;
    tenderPeriod?: {
        endDate?: string;
    };
    [key: string]: unknown;
}

interface ProzorroFeed {
    data: Array<{
        id: string;
    }>;
}

function calculateTenderHash(tender: ProzorroTender): string {
    const content = {
        title: tender.title,
        description: tender.description,
        buyerName: tender.procuringEntity?.name,
        amount: tender.value?.amount,
        currency: tender.value?.currency,
        status: tender.status,
        publishedAt: tender.datePublished,
        deadlineAt: tender.tenderPeriod?.endDate,
    };

    return createHash('sha256')
        .update(JSON.stringify(content))
        .digest('hex');
}

@Injectable()
export class TendersService {
    constructor(
        private readonly prisma: DatabaseService,
        private readonly aiService: AiService,
        private readonly companyProfile: CompanyProfileService,
    ) { }

    async findAll() {
        return this.prisma.tender.findMany({
            orderBy: { publishedAt: 'desc' },
            take: 50,
        });
    }

    async findOne(id: string) {
        return this.prisma.tender.findUnique({
            where: { id },
        });
    }

    async syncFromProzorro() {
        if (!API_URL) {
            throw new InternalServerErrorException(
                'PROZORRO_API_URL is not configured',
            );
        }

        try {
            const feedResponse = await fetch(
                `${API_URL}/tenders?limit=${TENDERS_SYNC_LIMIT}`,
            );

            if (!feedResponse.ok) {
                throw new Error(`Prozorro feed error: ${feedResponse.status}`);
            }

            const feed = (await feedResponse.json()) as ProzorroFeed;

            let synced = 0;
            let skipped = 0;
            let alreadyProcessed = 0;

            const newTenders = [];

            for (const item of feed.data) {
                const response = await fetch(
                    `${API_URL}/tenders/${item.id}`,
                );

                if (!response.ok) {
                    skipped++;
                    continue;
                }

                const result = (await response.json()) as {
                    data: ProzorroTender;
                };

                const tender = result.data;
                const externalId = tender.tenderID ?? tender.id;

                const contentHash = calculateTenderHash(tender);

                const existingProcessed =
                    await this.prisma.processedTender.findUnique({
                        where: {
                            source_externalId: {
                                source: 'prozorro',
                                externalId,
                            },
                        },
                    });

                // Якщо тендер вже обробляли і його дані не змінилися
                if (existingProcessed?.contentHash === contentHash) {
                    console.log(`Already processed: ${externalId}`);
                    alreadyProcessed++;
                    continue;
                }

                if (existingProcessed) {
                    console.log(`Tender changed, reanalyzing: ${externalId}`);
                }

                // AI аналіз
                const analysis = await this.aiService.analyzeTender({
                    title: tender.title ?? 'Без назви',
                    description: tender.description,
                    buyerName: tender.procuringEntity?.name,
                    amount: tender.value?.amount ?? null,
                    currency: tender.value?.currency ?? null,
                    deadlineAt: tender.tenderPeriod?.endDate
                        ? new Date(tender.tenderPeriod.endDate)
                        : null,
                });

                const profile = this.companyProfile.getProfile();

                console.log('AI analysis:', {
                    title: tender.title,
                    score: analysis.relevanceScore,
                    recommendation: analysis.recommendation,
                    explanation: analysis.explanation,
                });

                // Запам'ятовуємо результат AI незалежно від релевантності
                await this.prisma.processedTender.upsert({
                    where: {
                        source_externalId: {
                            source: 'prozorro',
                            externalId,
                        },
                    },
                    create: {
                        source: 'prozorro',
                        externalId,
                        title: tender.title ?? 'Без назви',
                        contentHash,
                        relevanceScore: analysis.relevanceScore,
                        recommendation: analysis.recommendation,
                        aiExplanation: analysis.explanation,
                        risks: analysis.risks as Prisma.InputJsonValue,
                        requirements: analysis.requirements as Prisma.InputJsonValue,
                    },
                    update: {
                        title: tender.title ?? 'Без назви',
                        contentHash,
                        relevanceScore: analysis.relevanceScore,
                        recommendation: analysis.recommendation,
                        aiExplanation: analysis.explanation,
                        risks: analysis.risks as Prisma.InputJsonValue,
                        requirements: analysis.requirements as Prisma.InputJsonValue,
                        processedAt: new Date(),
                    },
                });

                if (analysis.relevanceScore < profile.ai.minimumRelevanceScore) {
                    await this.prisma.tender.deleteMany({
                        where: {
                            source: 'prozorro',
                            externalId,
                        },
                    });

                    skipped++;
                    continue;
                }

                console.log('AI analysis:', {
                    title: tender.title,
                    score: analysis.relevanceScore,
                    recommendation: analysis.recommendation,
                });

                // Збереження в БД
                const savedTender = await this.prisma.tender.upsert({
                    where: {
                        source_externalId: {
                            source: 'prozorro',
                            externalId,
                        },
                    },
                    create: {
                        source: 'prozorro',
                        externalId,
                        title: tender.title ?? 'Без назви',
                        description: tender.description,
                        buyerName: tender.procuringEntity?.name,
                        amount: tender.value?.amount,
                        currency: tender.value?.currency ?? 'UAH',
                        status: tender.status,
                        tenderUrl: tender.tenderID
                            ? `https://prozorro.gov.ua/tender/${tender.tenderID}`
                            : undefined,
                        publishedAt: tender.datePublished
                            ? new Date(tender.datePublished)
                            : undefined,
                        deadlineAt: tender.tenderPeriod?.endDate
                            ? new Date(tender.tenderPeriod.endDate)
                            : undefined,
                        rawData: tender as Prisma.InputJsonValue,

                        relevanceScore: analysis.relevanceScore,
                        recommendation: analysis.recommendation,
                        aiExplanation: analysis.explanation,
                        risks: analysis.risks,
                        requirements: analysis.requirements,
                        analyzedAt: new Date(),
                    },
                    update: {
                        title: tender.title ?? 'Без назви',
                        description: tender.description,
                        buyerName: tender.procuringEntity?.name,
                        amount: tender.value?.amount,
                        currency: tender.value?.currency ?? 'UAH',
                        status: tender.status,
                        publishedAt: tender.datePublished
                            ? new Date(tender.datePublished)
                            : undefined,
                        deadlineAt: tender.tenderPeriod?.endDate
                            ? new Date(tender.tenderPeriod.endDate)
                            : undefined,
                        rawData: tender as Prisma.InputJsonValue,

                        relevanceScore: analysis.relevanceScore,
                        recommendation: analysis.recommendation,
                        aiExplanation: analysis.explanation,
                        risks: analysis.risks,
                        requirements: analysis.requirements,
                        analyzedAt: new Date(),
                    },
                });

                newTenders.push({
                    title: savedTender.title,
                    amount: savedTender.amount?.toString() ?? null,
                    currency: savedTender.currency,
                    tenderUrl: savedTender.tenderUrl,
                    relevanceScore: savedTender.relevanceScore,
                });

                synced++;
            }

            return {
                message: 'Prozorro synchronization completed',
                received: feed.data.length,
                synced,
                skipped,
                alreadyProcessed,
                newTenders,
            };
        } catch (error) {
            console.error('Prozorro sync error:', error);

            throw new InternalServerErrorException(
                'Failed to synchronize tenders from Prozorro',
            );
        }
    }

    async getStats() {
        const [total, participate, review, skip, average] =
            await Promise.all([
                this.prisma.tender.count(),
                this.prisma.tender.count({
                    where: { recommendation: 'participate' },
                }),
                this.prisma.tender.count({
                    where: { recommendation: 'review' },
                }),
                this.prisma.tender.count({
                    where: { recommendation: 'skip' },
                }),
                this.prisma.tender.aggregate({
                    _avg: { relevanceScore: true },
                }),
            ]);

        return {
            total,
            participate,
            review,
            skip,
            averageRelevanceScore: Math.round(
                average._avg.relevanceScore ?? 0,
            ),
        };
    }


    async resetData() {
        const [tenders, processedTenders] =
            await this.prisma.$transaction([
                this.prisma.tender.deleteMany(),
                this.prisma.processedTender.deleteMany(),
            ]);

        return {
            message: 'Tender data reset completed',
            deletedTenders: tenders.count,
            deletedProcessedTenders: processedTenders.count,
        };
    }
}
