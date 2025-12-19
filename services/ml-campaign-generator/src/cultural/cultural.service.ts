import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import { supabase } from '../config/supabase.config';
import { AI_MODELS, TRANSLATION_PROMPTS, LANGUAGE_CONFIGS } from '../config/ai.config';

interface CulturalAnalysisRequest {
  content: string;
  targetLanguage: string;
  region?: string;
  contentType?: string;
}

interface CulturalAnalysisResult {
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  issues: CulturalIssue[];
  recommendations: string[];
  culturalNotes: string[];
  overallScore: number;
}

interface CulturalIssue {
  category: string;
  severity: string;
  description: string;
  suggestion: string;
}

@Injectable()
export class CulturalService {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async analyzeCulturalContext(
    request: CulturalAnalysisRequest,
  ): Promise<CulturalAnalysisResult> {
    const insights = await this.getCulturalInsights(
      request.targetLanguage,
      request.region,
    );

    const aiAnalysis = await this.performAIAnalysis(request);

    const combinedResult = this.combineAnalysis(insights, aiAnalysis);

    return combinedResult;
  }

  private async getCulturalInsights(
    languageCode: string,
    region?: string,
  ): Promise<any[]> {
    let query = supabase
      .from('ml_cultural_insights')
      .select('*')
      .eq('language_code', languageCode);

    if (region) {
      query = query.or(`region.eq.${region},region.is.null`);
    }

    const { data } = await query;
    return data || [];
  }

  private async performAIAnalysis(
    request: CulturalAnalysisRequest,
  ): Promise<any> {
    const languageInfo = await this.getLanguageInfo(request.targetLanguage);

    const prompt = TRANSLATION_PROMPTS.CULTURAL_CHECK.replace(
      '{target_language}',
      request.targetLanguage,
    )
      .replace('{region}', request.region || languageInfo?.region || 'Global')
      .replace('{content}', request.content);

    try {
      const completion = await this.openai.chat.completions.create({
        model: AI_MODELS.OPENAI_GPT4,
        messages: [
          {
            role: 'system',
            content:
              'You are a cultural sensitivity expert with deep knowledge of global markets. Return analysis in JSON format.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' },
      });

      return JSON.parse(completion.choices[0]?.message?.content || '{}');
    } catch (error) {
      console.error('AI cultural analysis failed:', error);
      return {
        risk_level: 'LOW',
        issues: [],
        recommendations: [],
      };
    }
  }

  private combineAnalysis(
    dbInsights: any[],
    aiAnalysis: any,
  ): CulturalAnalysisResult {
    const issues: CulturalIssue[] = [];

    for (const insight of dbInsights) {
      if (insight.severity === 'CRITICAL' || insight.severity === 'WARNING') {
        issues.push({
          category: insight.category,
          severity: insight.severity,
          description: insight.description,
          suggestion: insight.insight_value?.suggestion || 'Review carefully',
        });
      }
    }

    if (aiAnalysis.issues) {
      issues.push(...aiAnalysis.issues);
    }

    const criticalCount = issues.filter((i) => i.severity === 'CRITICAL').length;
    const highCount = issues.filter((i) => i.severity === 'HIGH').length;
    const mediumCount = issues.filter((i) => i.severity === 'MEDIUM').length;

    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
    if (criticalCount > 0) riskLevel = 'CRITICAL';
    else if (highCount > 0) riskLevel = 'HIGH';
    else if (mediumCount > 1) riskLevel = 'MEDIUM';

    const overallScore = Math.max(
      0,
      100 - criticalCount * 40 - highCount * 20 - mediumCount * 10,
    );

    return {
      riskLevel,
      issues,
      recommendations: aiAnalysis.recommendations || [],
      culturalNotes: aiAnalysis.cultural_notes || [],
      overallScore,
    };
  }

  async addCulturalInsight(insight: {
    languageCode: string;
    region?: string;
    category: string;
    insightKey: string;
    insightValue: any;
    description: string;
    severity: string;
    examples?: any[];
    sources?: string[];
  }): Promise<void> {
    await supabase.from('ml_cultural_insights').insert({
      language_code: insight.languageCode,
      region: insight.region,
      category: insight.category,
      insight_key: insight.insightKey,
      insight_value: insight.insightValue,
      description: insight.description,
      severity: insight.severity,
      examples: insight.examples || [],
      sources: insight.sources || [],
      confidence_score: 85,
      last_verified_at: new Date().toISOString(),
    });
  }

  async getLanguageRequirements(languageCode: string): Promise<any> {
    const languageInfo = await this.getLanguageInfo(languageCode);

    if (!languageInfo) {
      return null;
    }

    return {
      code: languageInfo.code,
      name: languageInfo.name,
      nativeName: languageInfo.native_name,
      script: languageInfo.script,
      direction: languageInfo.direction,
      isRTL: LANGUAGE_CONFIGS.RTL_LANGUAGES.includes(languageCode),
      isComplex: LANGUAGE_CONFIGS.COMPLEX_SCRIPTS.includes(languageCode),
      isFormal: LANGUAGE_CONFIGS.FORMAL_LANGUAGES.includes(languageCode),
      isHighContext: LANGUAGE_CONFIGS.HIGH_CONTEXT_CULTURES.includes(languageCode),
      culturalNotes: languageInfo.cultural_notes,
      region: languageInfo.region,
      population: languageInfo.population,
      internetUsers: languageInfo.internet_users,
      aiModelSupport: languageInfo.ai_model_support,
    };
  }

  private async getLanguageInfo(languageCode: string): Promise<any> {
    const { data } = await supabase
      .from('ml_languages')
      .select('*')
      .eq('code', languageCode)
      .maybeSingle();

    return data;
  }

  async seedCulturalInsights(): Promise<void> {
    const insights = [
      {
        languageCode: 'ar',
        region: 'Middle East',
        category: 'TABOOS',
        insightKey: 'alcohol_advertising',
        insightValue: { prohibited: true, penalty: 'severe' },
        description: 'Alcohol advertising is prohibited in most Arab countries',
        severity: 'CRITICAL',
        examples: ['No beer ads', 'No wine promotions'],
        sources: ['Cultural guidelines', 'Legal regulations'],
      },
      {
        languageCode: 'zh',
        region: 'China',
        category: 'COLORS',
        insightKey: 'red_significance',
        insightValue: { meaning: 'luck and prosperity', usage: 'positive' },
        description: 'Red is a lucky color in Chinese culture',
        severity: 'INFO',
        examples: ['Use red for celebrations', 'Avoid white for weddings'],
      },
      {
        languageCode: 'zh',
        region: 'China',
        category: 'TABOOS',
        insightKey: 'number_four',
        insightValue: { avoid: true, reason: 'sounds like death' },
        description: 'Number 4 is considered unlucky',
        severity: 'WARNING',
        examples: ['Avoid pricing at 4.00', 'Skip floor 4 in buildings'],
      },
      {
        languageCode: 'ja',
        region: 'Japan',
        category: 'FORMALITY',
        insightKey: 'honorific_language',
        insightValue: { required: true, level: 'high' },
        description: 'Japanese requires appropriate honorific levels',
        severity: 'WARNING',
        examples: ['Use keigo for business', 'Adjust formality by context'],
      },
      {
        languageCode: 'hi',
        region: 'India',
        category: 'SENSITIVITIES',
        insightKey: 'religious_diversity',
        insightValue: { consideration: 'multiple religions', approach: 'inclusive' },
        description: 'India has diverse religious communities',
        severity: 'WARNING',
        examples: ['Avoid religious imagery', 'Use inclusive language'],
      },
      {
        languageCode: 'de',
        region: 'Germany',
        category: 'PREFERENCES',
        insightKey: 'data_privacy',
        insightValue: { importance: 'very high', gdpr: 'strict compliance' },
        description: 'Germans highly value data privacy',
        severity: 'WARNING',
        examples: ['Emphasize privacy', 'Clear data policies'],
      },
      {
        languageCode: 'es',
        region: 'Latin America',
        category: 'PREFERENCES',
        insightKey: 'family_values',
        insightValue: { importance: 'high', messaging: 'family-focused' },
        description: 'Family-oriented messaging resonates well',
        severity: 'INFO',
        examples: ['Family imagery', 'Multigenerational appeal'],
      },
      {
        languageCode: 'ar',
        region: 'Middle East',
        category: 'SENSITIVITIES',
        insightKey: 'gender_imagery',
        insightValue: { modesty: 'required', guidelines: 'conservative' },
        description: 'Conservative dress expectations in imagery',
        severity: 'CRITICAL',
        examples: ['Modest clothing', 'Respect cultural norms'],
      },
      {
        languageCode: 'ko',
        region: 'South Korea',
        category: 'PREFERENCES',
        insightKey: 'beauty_standards',
        insightValue: { emphasis: 'skincare', trends: 'k-beauty' },
        description: 'Beauty and skincare highly valued',
        severity: 'INFO',
        examples: ['Skincare focus', 'Natural beauty emphasis'],
      },
      {
        languageCode: 'fr',
        region: 'France',
        category: 'FORMALITY',
        insightKey: 'language_purity',
        insightValue: { importance: 'high', anglicisms: 'avoid' },
        description: 'French prefer proper French over anglicisms',
        severity: 'WARNING',
        examples: ['Use French terms', 'Avoid English borrowings'],
      },
    ];

    for (const insight of insights) {
      try {
        await this.addCulturalInsight(insight);
      } catch (error) {
        console.log(`Insight already exists: ${insight.insightKey}`);
      }
    }
  }
}
