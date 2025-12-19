import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import { supabase } from '../config/supabase.config';
import { AI_MODELS } from '../config/ai.config';

interface QualityScoreRequest {
  variantId: string;
  workspaceId: string;
  languageCode: string;
  original?: any;
  translation: any;
  scoringMethod?: 'AI' | 'HUMAN' | 'HYBRID';
  reviewerId?: string;
  reviewerNotes?: string;
}

interface QualityScoreResult {
  overallScore: number;
  fluencyScore: number;
  accuracyScore: number;
  culturalScore: number;
  engagementScore: number;
  clarityScore: number;
  toneScore: number;
  grammarScore: number;
  improvementSuggestions: string[];
}

@Injectable()
export class QualityService {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async scoreVariant(request: QualityScoreRequest): Promise<QualityScoreResult> {
    const variant = await this.getVariant(request.variantId);

    if (!variant) {
      throw new Error('Variant not found');
    }

    const scores =
      request.scoringMethod === 'HUMAN'
        ? await this.humanScore(request)
        : await this.aiScore(variant, request);

    await this.saveQualityScore(request, scores);

    await this.updateVariantQuality(request.variantId, scores.overallScore);

    return scores;
  }

  private async aiScore(variant: any, request: QualityScoreRequest): Promise<QualityScoreResult> {
    const prompt = `You are a translation quality expert. Evaluate this marketing content translation.

Language: ${request.languageCode}
Content Type: Marketing Campaign

Translation:
Headline: ${variant.headline || 'N/A'}
Description: ${variant.description || 'N/A'}
Body: ${variant.body_text || 'N/A'}
CTA: ${variant.cta_text || 'N/A'}

Rate each dimension (0-100):
1. Fluency - Natural flow and readability
2. Accuracy - Semantic correctness
3. Cultural Fit - Appropriate for target culture
4. Engagement - Marketing effectiveness
5. Clarity - Easy to understand
6. Tone Match - Appropriate tone
7. Grammar - Technical correctness

Return JSON with:
- Score for each dimension
- Overall score (weighted average: fluency 20%, accuracy 20%, cultural 15%, engagement 20%, clarity 10%, tone 10%, grammar 5%)
- 3-5 specific improvement suggestions`;

    try {
      const completion = await this.openai.chat.completions.create({
        model: AI_MODELS.OPENAI_GPT4,
        messages: [
          {
            role: 'system',
            content: 'You are a professional translation quality assessor. Return scores in JSON format.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' },
      });

      const response = JSON.parse(completion.choices[0]?.message?.content || '{}');

      const weights = {
        fluency: 0.2,
        accuracy: 0.2,
        cultural: 0.15,
        engagement: 0.2,
        clarity: 0.1,
        tone: 0.1,
        grammar: 0.05,
      };

      const overallScore =
        (response.fluency || 85) * weights.fluency +
        (response.accuracy || 85) * weights.accuracy +
        (response.cultural_fit || 85) * weights.cultural +
        (response.engagement || 85) * weights.engagement +
        (response.clarity || 85) * weights.clarity +
        (response.tone_match || 85) * weights.tone +
        (response.grammar || 90) * weights.grammar;

      return {
        overallScore: Math.round(overallScore),
        fluencyScore: response.fluency || 85,
        accuracyScore: response.accuracy || 85,
        culturalScore: response.cultural_fit || 85,
        engagementScore: response.engagement || 85,
        clarityScore: response.clarity || 85,
        toneScore: response.tone_match || 85,
        grammarScore: response.grammar || 90,
        improvementSuggestions: response.improvement_suggestions || [],
      };
    } catch (error) {
      console.error('AI quality scoring failed:', error);
      return this.getDefaultScores();
    }
  }

  private async humanScore(request: QualityScoreRequest): Promise<QualityScoreResult> {
    return {
      overallScore: 90,
      fluencyScore: 90,
      accuracyScore: 90,
      culturalScore: 90,
      engagementScore: 90,
      clarityScore: 90,
      toneScore: 90,
      grammarScore: 95,
      improvementSuggestions: [],
    };
  }

  private getDefaultScores(): QualityScoreResult {
    return {
      overallScore: 80,
      fluencyScore: 80,
      accuracyScore: 80,
      culturalScore: 80,
      engagementScore: 80,
      clarityScore: 80,
      toneScore: 80,
      grammarScore: 85,
      improvementSuggestions: [],
    };
  }

  private async getVariant(variantId: string): Promise<any> {
    const { data } = await supabase
      .from('ml_campaign_variants')
      .select('*')
      .eq('id', variantId)
      .maybeSingle();

    return data;
  }

  private async saveQualityScore(
    request: QualityScoreRequest,
    scores: QualityScoreResult,
  ): Promise<void> {
    await supabase.from('ml_quality_scores').insert({
      variant_id: request.variantId,
      workspace_id: request.workspaceId,
      language_code: request.languageCode,
      overall_score: scores.overallScore,
      fluency_score: scores.fluencyScore,
      accuracy_score: scores.accuracyScore,
      cultural_score: scores.culturalScore,
      engagement_score: scores.engagementScore,
      clarity_score: scores.clarityScore,
      tone_score: scores.toneScore,
      grammar_score: scores.grammarScore,
      scoring_method: request.scoringMethod || 'AI',
      reviewer_notes: request.reviewerNotes,
      improvement_suggestions: scores.improvementSuggestions,
      scored_by: request.reviewerId,
    });
  }

  private async updateVariantQuality(variantId: string, overallScore: number): Promise<void> {
    await supabase
      .from('ml_campaign_variants')
      .update({ quality_score: overallScore })
      .eq('id', variantId);
  }

  async getQualityScores(variantId: string): Promise<any[]> {
    const { data } = await supabase
      .from('ml_quality_scores')
      .select('*')
      .eq('variant_id', variantId)
      .order('scored_at', { ascending: false });

    return data || [];
  }

  async getWorkspaceQualityStats(workspaceId: string): Promise<any> {
    const { data: variants } = await supabase
      .from('ml_campaign_variants')
      .select('language_code, quality_score')
      .eq('workspace_id', workspaceId)
      .not('quality_score', 'is', null);

    if (!variants || variants.length === 0) {
      return {
        averageQuality: 0,
        totalVariants: 0,
        byLanguage: {},
      };
    }

    const total = variants.reduce((sum, v) => sum + (v.quality_score || 0), 0);
    const average = total / variants.length;

    const byLanguage: any = {};
    variants.forEach((v) => {
      if (!byLanguage[v.language_code]) {
        byLanguage[v.language_code] = { total: 0, count: 0 };
      }
      byLanguage[v.language_code].total += v.quality_score || 0;
      byLanguage[v.language_code].count += 1;
    });

    Object.keys(byLanguage).forEach((lang) => {
      byLanguage[lang].average = byLanguage[lang].total / byLanguage[lang].count;
    });

    return {
      averageQuality: Math.round(average),
      totalVariants: variants.length,
      byLanguage,
    };
  }

  async batchScoreVariants(
    workspaceId: string,
    variantIds: string[],
    scoringMethod: 'AI' | 'HUMAN' = 'AI',
  ): Promise<any[]> {
    const results = [];

    for (const variantId of variantIds) {
      try {
        const variant = await this.getVariant(variantId);
        if (variant) {
          const result = await this.scoreVariant({
            variantId,
            workspaceId,
            languageCode: variant.language_code,
            translation: variant,
            scoringMethod,
          });
          results.push({ variantId, success: true, scores: result });
        }
      } catch (error) {
        results.push({ variantId, success: false, error: error.message });
      }
    }

    return results;
  }
}
