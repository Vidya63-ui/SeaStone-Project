import { z } from "zod";
import type { ProductData } from './scraper';

export interface OptimizationResult {
  optimizedTitle: string;
  optimizedBulletPoints: string[];
  optimizedDescription: string;
  keywords: string[];
}

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

const aiResponseSchema = z.object({
  optimizedTitle: z.string().min(1),
  optimizedBulletPoints: z.array(z.string()).min(1).max(7),
  optimizedDescription: z.string().min(1),
  keywords: z.array(z.string()).min(1).max(10),
});

export async function optimizeWithAI(productData: ProductData): Promise<OptimizationResult> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  
  if (!apiKey) {
    console.warn('OPENROUTER_API_KEY not set, using mock optimization');
    return getMockOptimization(productData);
  }

  const prompt = buildOptimizationPrompt(productData);

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://replit.com',
        'X-Title': 'Amazon Listing Optimizer',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.0-flash-001',
        messages: [
          {
            role: 'system',
            content: `You are an expert Amazon product listing optimizer. Your goal is to create compelling, keyword-rich product listings that improve visibility and conversion rates while remaining compliant with Amazon's guidelines.

Key optimization principles:
- Titles should be keyword-rich but readable (under 200 characters)
- Bullet points should be concise, benefit-focused, and scannable
- Descriptions should be persuasive but truthful, avoiding unsubstantiated claims
- Keywords should be relevant, high-volume search terms

Always respond with valid JSON in the exact format requested. Do not include any text outside the JSON object.`,
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenRouter API error:', errorText);
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('No content in AI response');
    }

    return parseAIResponse(content, productData);
  } catch (error) {
    console.error('AI optimization failed:', error);
    return getMockOptimization(productData);
  }
}

function buildOptimizationPrompt(productData: ProductData): string {
  return `Please optimize the following Amazon product listing. Analyze the content and create an improved version that will perform better in search and convert more customers.

ORIGINAL LISTING:

Title: ${productData.title}

Bullet Points:
${productData.bulletPoints.map((bp, i) => `${i + 1}. ${bp}`).join('\n')}

Description: ${productData.description}

OPTIMIZATION REQUIREMENTS:
1. Create an optimized title (max 200 characters) that:
   - Includes primary keywords naturally
   - Mentions the brand if identifiable
   - Highlights key features and benefits
   - Is readable and not keyword-stuffed

2. Rewrite 5 bullet points that:
   - Start with a capitalized benefit or feature
   - Are concise (under 250 characters each)
   - Include relevant keywords naturally
   - Focus on customer benefits, not just features
   - Are scannable and easy to read

3. Create an enhanced description that:
   - Is persuasive and engaging
   - Includes calls to action
   - Highlights unique selling points
   - Avoids unsubstantiated claims (no "best", "#1", etc. without proof)
   - Is 150-300 words

4. Suggest 5 relevant keywords that:
   - Have high search volume potential
   - Are relevant to the product
   - Mix of broad and specific terms
   - Could improve organic ranking

Respond ONLY with a valid JSON object in this exact format (no markdown, no code blocks, just raw JSON):
{
  "optimizedTitle": "Your optimized title here",
  "optimizedBulletPoints": ["Bullet 1", "Bullet 2", "Bullet 3", "Bullet 4", "Bullet 5"],
  "optimizedDescription": "Your optimized description here",
  "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"]
}`;
}

function parseAIResponse(content: string, originalData: ProductData): OptimizationResult {
  try {
    let cleanedContent = content.trim();
    
    if (cleanedContent.startsWith('```json')) {
      cleanedContent = cleanedContent.slice(7);
    } else if (cleanedContent.startsWith('```')) {
      cleanedContent = cleanedContent.slice(3);
    }
    if (cleanedContent.endsWith('```')) {
      cleanedContent = cleanedContent.slice(0, -3);
    }
    cleanedContent = cleanedContent.trim();

    const jsonMatch = cleanedContent.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON object found in response');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    const validated = aiResponseSchema.safeParse(parsed);
    
    if (!validated.success) {
      console.error('AI response validation failed:', validated.error);
      return {
        optimizedTitle: parsed.optimizedTitle || originalData.title,
        optimizedBulletPoints: Array.isArray(parsed.optimizedBulletPoints) 
          ? parsed.optimizedBulletPoints.slice(0, 5).map(String)
          : originalData.bulletPoints,
        optimizedDescription: parsed.optimizedDescription || originalData.description,
        keywords: Array.isArray(parsed.keywords) 
          ? parsed.keywords.slice(0, 5).map(String)
          : ['product', 'quality', 'premium', 'best-seller', 'highly-rated'],
      };
    }

    return {
      optimizedTitle: validated.data.optimizedTitle,
      optimizedBulletPoints: validated.data.optimizedBulletPoints.slice(0, 5),
      optimizedDescription: validated.data.optimizedDescription,
      keywords: validated.data.keywords.slice(0, 5),
    };
  } catch (error) {
    console.error('Failed to parse AI response:', error);
    return getMockOptimization(originalData);
  }
}

function getMockOptimization(productData: ProductData): OptimizationResult {
  const titleKeywords = extractKeywords(productData.title);
  const mainKeyword = titleKeywords[0] || 'Product';
  
  return {
    optimizedTitle: `Premium ${mainKeyword} - High Quality with Advanced Features & Superior Performance | Top Rated`,
    optimizedBulletPoints: [
      `SUPERIOR QUALITY: Crafted with premium materials for exceptional durability and long-lasting performance that exceeds expectations`,
      `ADVANCED TECHNOLOGY: Features cutting-edge innovation designed to enhance your experience and deliver outstanding results`,
      `USER-FRIENDLY DESIGN: Intuitive controls and ergonomic construction ensure effortless operation for users of all skill levels`,
      `VERSATILE COMPATIBILITY: Works seamlessly with multiple devices and systems for maximum flexibility and convenience`,
      `SATISFACTION GUARANTEED: Backed by comprehensive customer support and quality assurance for your peace of mind`,
    ],
    optimizedDescription: `Discover the difference with this exceptional product designed for those who demand the best. Our ${mainKeyword} combines innovative technology with premium craftsmanship to deliver an unparalleled experience.\n\nWhether you're a professional or enthusiast, you'll appreciate the attention to detail and quality materials used in every component. The intuitive design ensures easy setup and operation, while advanced features provide the performance you need.\n\nWhat sets this product apart is our commitment to excellence. Every unit undergoes rigorous quality testing to ensure it meets our high standards. Plus, our dedicated customer support team is always ready to assist with any questions or concerns.\n\nUpgrade your experience today and join thousands of satisfied customers who have made the switch. Order now and experience the difference quality makes!`,
    keywords: [
      `${mainKeyword}`.toLowerCase(),
      `${mainKeyword} accessories`.toLowerCase(),
      `best ${mainKeyword}`.toLowerCase(),
      `${mainKeyword} for home`.toLowerCase(),
      `professional ${mainKeyword}`.toLowerCase(),
    ],
  };
}

function extractKeywords(text: string): string[] {
  const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been', 'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those', 'sample', 'product', 'asin'];
  
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 2 && !stopWords.includes(word))
    .slice(0, 10);
}
