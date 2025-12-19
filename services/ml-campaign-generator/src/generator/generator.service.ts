import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import { supabase } from '../config/supabase.config';
import { AI_MODELS, TRANSLATION_PROMPTS } from '../config/ai.config';
import * as crypto from 'crypto';

interface TranslationRequest {
  workspaceId: string;
  campaignId?: string;
  sourceLanguage: string;
  targetLanguages: string[];
  content: {
    headline?: string;
    description?: string;
    bodyText?: string;
    ctaText?: string;
  };
  brandVoice?: string;
  contentType?: string;
  userId: string;
}

interface TranslationResult {
  language: string;
  variantId: string;
  content: {
    headline?: string;
    description?: string;
    bodyText?: string;
    ctaText?: string;
  };
  qualityScore: number;
  culturalScore: number;
  generationTimeMs: number;
}

@Injectable()
export class GeneratorService {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async generateMultiLanguageCampaigns(
    request: TranslationRequest,
  ): Promise<TranslationResult[]> {
    const results: TranslationResult[] = [];

    for (const targetLanguage of request.targetLanguages) {
      try {
        const result = await this.generateSingleVariant(
          request,
          targetLanguage,
        );
        results.push(result);
      } catch (error) {
        console.error(
          `Failed to generate variant for ${targetLanguage}:`,
          error,
        );
        await this.logGenerationError(
          request.workspaceId,
          request.sourceLanguage,
          targetLanguage,
          error.message,
        );
      }
    }

    return results;
  }

  private async generateSingleVariant(
    request: TranslationRequest,
    targetLanguage: string,
  ): Promise<TranslationResult> {
    const startTime = Date.now();

    const translatedContent = {
      headline: request.content.headline
        ? await this.translateText(
            request.content.headline,
            request.sourceLanguage,
            targetLanguage,
            'headline',
            request.brandVoice,
          )
        : undefined,
      description: request.content.description
        ? await this.translateText(
            request.content.description,
            request.sourceLanguage,
            targetLanguage,
            'description',
            request.brandVoice,
          )
        : undefined,
      bodyText: request.content.bodyText
        ? await this.translateText(
            request.content.bodyText,
            request.sourceLanguage,
            targetLanguage,
            'body',
            request.brandVoice,
          )
        : undefined,
      ctaText: request.content.ctaText
        ? await this.translateText(
            request.content.ctaText,
            request.sourceLanguage,
            targetLanguage,
            'cta',
            request.brandVoice,
          )
        : undefined,
    };

    const qualityScore = await this.calculateQualityScore(
      request.content,
      translatedContent,
      request.sourceLanguage,
      targetLanguage,
    );

    const variantId = await this.saveVariant(
      request.workspaceId,
      request.campaignId,
      targetLanguage,
      translatedContent,
      qualityScore,
      request.userId,
    );

    const generationTimeMs = Date.now() - startTime;

    await this.logGeneration(
      request.workspaceId,
      variantId,
      request.sourceLanguage,
      targetLanguage,
      JSON.stringify(request.content),
      JSON.stringify(translatedContent),
      AI_MODELS.OPENAI_GPT4,
      generationTimeMs,
      qualityScore,
    );

    return {
      language: targetLanguage,
      variantId,
      content: translatedContent,
      qualityScore: qualityScore.overall,
      culturalScore: qualityScore.cultural,
      generationTimeMs,
    };
  }

  private async translateText(
    text: string,
    sourceLanguage: string,
    targetLanguage: string,
    contentType: string,
    brandVoice?: string,
  ): Promise<string> {
    const cacheKey = this.generateCacheKey(
      text,
      sourceLanguage,
      targetLanguage,
    );
    const cached = await this.getCachedTranslation(cacheKey, sourceLanguage, targetLanguage);

    if (cached) {
      await this.incrementCacheHit(cached.id);
      return cached.translated_text;
    }

    const prompt = TRANSLATION_PROMPTS.TRANSCREATION.replace(
      '{source_language}',
      sourceLanguage,
    )
      .replace('{target_language}', targetLanguage)
      .replace('{content_type}', contentType)
      .replace('{brand_voice}', brandVoice || 'professional and engaging')
      .replace('{original_text}', text)
      .replace('{target_language}', targetLanguage);

    const completion = await this.openai.chat.completions.create({
      model: AI_MODELS.OPENAI_GPT4,
      messages: [
        {
          role: 'system',
          content:
            'You are an expert marketing transcreation specialist with deep cultural knowledge.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    const translatedText =
      completion.choices[0]?.message?.content?.trim() || text;

    await this.cacheTranslation(
      cacheKey,
      sourceLanguage,
      targetLanguage,
      text,
      translatedText,
      AI_MODELS.OPENAI_GPT4,
    );

    return translatedText;
  }

  private async calculateQualityScore(
    original: any,
    translated: any,
    sourceLanguage: string,
    targetLanguage: string,
  ): Promise<{
    overall: number;
    fluency: number;
    accuracy: number;
    cultural: number;
    engagement: number;
  }> {
    const prompt = TRANSLATION_PROMPTS.QUALITY_ASSESSMENT.replace(
      '{source_language}',
      sourceLanguage,
    )
      .replace('{target_language}', targetLanguage)
      .replace('{original}', JSON.stringify(original))
      .replace('{translation}', JSON.stringify(translated));

    try {
      const completion = await this.openai.chat.completions.create({
        model: AI_MODELS.OPENAI_GPT4,
        messages: [
          {
            role: 'system',
            content: 'You are a translation quality expert. Return scores in JSON format.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' },
      });

      const response = JSON.parse(
        completion.choices[0]?.message?.content || '{}',
      );

      return {
        overall: response.overall_score || 85,
        fluency: response.fluency || 85,
        accuracy: response.accuracy || 85,
        cultural: response.cultural_fit || 85,
        engagement: response.engagement || 85,
      };
    } catch (error) {
      console.error('Quality scoring failed:', error);
      return {
        overall: 75,
        fluency: 75,
        accuracy: 75,
        cultural: 75,
        engagement: 75,
      };
    }
  }

  private async saveVariant(
    workspaceId: string,
    campaignId: string | undefined,
    languageCode: string,
    content: any,
    qualityScore: any,
    userId: string,
  ): Promise<string> {
    const { data, error } = await supabase
      .from('ml_campaign_variants')
      .insert({
        workspace_id: workspaceId,
        campaign_id: campaignId,
        language_code: languageCode,
        name: `Campaign - ${languageCode.toUpperCase()}`,
        headline: content.headline,
        description: content.description,
        body_text: content.bodyText,
        cta_text: content.ctaText,
        generation_method: 'AI',
        ai_model: AI_MODELS.OPENAI_GPT4,
        quality_score: qualityScore.overall,
        cultural_appropriateness_score: qualityScore.cultural,
        readability_score: qualityScore.fluency,
        engagement_prediction: qualityScore.engagement,
        status: 'DRAFT',
        created_by: userId,
      })
      .select('id')
      .single();

    if (error) throw error;
    return data.id;
  }

  private async logGeneration(
    workspaceId: string,
    variantId: string,
    sourceLanguage: string,
    targetLanguage: string,
    inputText: string,
    generatedText: string,
    aiModel: string,
    generationTimeMs: number,
    qualityScore: any,
  ): Promise<void> {
    await supabase.from('ml_generation_logs').insert({
      workspace_id: workspaceId,
      variant_id: variantId,
      source_language: sourceLanguage,
      target_language: targetLanguage,
      input_text: inputText,
      generated_text: generatedText,
      ai_model: aiModel,
      ai_provider: 'openai',
      generation_time_ms: generationTimeMs,
      quality_score: qualityScore.overall,
      cultural_score: qualityScore.cultural,
      success: true,
    });
  }

  private async logGenerationError(
    workspaceId: string,
    sourceLanguage: string,
    targetLanguage: string,
    errorMessage: string,
  ): Promise<void> {
    await supabase.from('ml_generation_logs').insert({
      workspace_id: workspaceId,
      source_language: sourceLanguage,
      target_language: targetLanguage,
      input_text: '',
      ai_model: AI_MODELS.OPENAI_GPT4,
      ai_provider: 'openai',
      success: false,
      error_message: errorMessage,
    });
  }

  private generateCacheKey(
    text: string,
    sourceLanguage: string,
    targetLanguage: string,
  ): string {
    return crypto
      .createHash('sha256')
      .update(`${text}:${sourceLanguage}:${targetLanguage}`)
      .digest('hex');
  }

  private async getCachedTranslation(
    hash: string,
    sourceLanguage: string,
    targetLanguage: string,
  ): Promise<any> {
    const { data } = await supabase
      .from('ml_translation_cache')
      .select('*')
      .eq('source_text_hash', hash)
      .eq('source_language', sourceLanguage)
      .eq('target_language', targetLanguage)
      .maybeSingle();

    return data;
  }

  private async cacheTranslation(
    hash: string,
    sourceLanguage: string,
    targetLanguage: string,
    sourceText: string,
    translatedText: string,
    aiModel: string,
  ): Promise<void> {
    await supabase.from('ml_translation_cache').insert({
      source_text_hash: hash,
      source_language: sourceLanguage,
      target_language: targetLanguage,
      translated_text: translatedText,
      ai_model: aiModel,
      quality_score: 85,
    });
  }

  private async incrementCacheHit(cacheId: string): Promise<void> {
    await supabase.rpc('increment_cache_hit', { cache_id: cacheId });
  }

  async getSupportedLanguages(): Promise<any[]> {
    const { data } = await supabase
      .from('ml_languages')
      .select('*')
      .eq('enabled', true)
      .order('population', { ascending: false });

    return data || [];
  }

  async getVariantsByWorkspace(
    workspaceId: string,
    filters?: any,
  ): Promise<any[]> {
    let query = supabase
      .from('ml_campaign_variants')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false });

    if (filters?.languageCode) {
      query = query.eq('language_code', filters.languageCode);
    }

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.campaignId) {
      query = query.eq('campaign_id', filters.campaignId);
    }

    const { data } = await query;
    return data || [];
  }

  async updateVariantStatus(
    variantId: string,
    status: string,
    reviewerId?: string,
  ): Promise<void> {
    await supabase
      .from('ml_campaign_variants')
      .update({
        status,
        reviewed_by: reviewerId,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', variantId);
  }
}
