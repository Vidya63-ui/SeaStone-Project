import * as cheerio from 'cheerio';

export interface ProductData {
  title: string;
  bulletPoints: string[];
  description: string;
}

export async function scrapeAmazonProduct(asin: string): Promise<ProductData> {
  const url = `https://www.amazon.com/dp/${asin}`;
  
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        'Cache-Control': 'max-age=0',
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`Product with ASIN ${asin} not found on Amazon`);
      }
      throw new Error(`Failed to fetch product page: HTTP ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const title = extractTitle($);
    const bulletPoints = extractBulletPoints($);
    const description = extractDescription($);

    if (!title && bulletPoints.length === 0 && !description) {
      throw new Error('Unable to extract product data. Amazon may be blocking automated requests.');
    }

    return {
      title: title || 'Title not available',
      bulletPoints: bulletPoints.length > 0 ? bulletPoints : ['Bullet points not available'],
      description: description || 'Description not available',
    };
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('An unknown error occurred while fetching product data');
  }
}

function extractTitle($: cheerio.CheerioAPI): string {
  const selectors = [
    '#productTitle',
    '#title',
    '.product-title-word-break',
    'h1.a-size-large',
    'h1 span#productTitle',
  ];

  for (const selector of selectors) {
    const element = $(selector);
    if (element.length) {
      const text = element.text().trim();
      if (text) return text;
    }
  }

  return '';
}

function extractBulletPoints($: cheerio.CheerioAPI): string[] {
  const bulletPoints: string[] = [];
  const selectors = [
    '#feature-bullets ul li:not(.aok-hidden) span.a-list-item',
    '#feature-bullets ul li span',
    '.a-unordered-list.a-vertical.a-spacing-mini li span.a-list-item',
    '#featurebullets_feature_div li span',
  ];

  for (const selector of selectors) {
    const elements = $(selector);
    if (elements.length) {
      elements.each((_, el) => {
        const text = $(el).text().trim();
        if (text && !text.includes('Show more') && !text.includes('Show less') && text.length > 5) {
          bulletPoints.push(text);
        }
      });
      if (bulletPoints.length > 0) break;
    }
  }

  return bulletPoints.slice(0, 7);
}

function extractDescription($: cheerio.CheerioAPI): string {
  const selectors = [
    '#productDescription p',
    '#productDescription_feature_div p',
    '#productDescription',
    '.a-section.a-spacing-small.a-spacing-top-small p',
    '#aplus-content p',
    '#aplus p',
  ];

  for (const selector of selectors) {
    const element = $(selector);
    if (element.length) {
      const text = element.text().trim().replace(/\s+/g, ' ');
      if (text && text.length > 20) return text;
    }
  }

  const productOverview = $('#productOverview_feature_div').text().trim().replace(/\s+/g, ' ');
  if (productOverview && productOverview.length > 20) {
    return productOverview;
  }

  return '';
}

export function getMockProductData(asin: string): ProductData {
  return {
    title: `Sample Product for ASIN ${asin} - High Quality Electronics Device with Premium Features and Advanced Technology`,
    bulletPoints: [
      'Premium build quality with durable materials for long-lasting use',
      'Advanced technology integration for enhanced performance',
      'User-friendly design with intuitive controls',
      'Energy efficient operation with eco-friendly components',
      'Compatible with multiple devices and systems',
    ],
    description: `This is a premium quality product designed for discerning customers who value excellence. The ${asin} product features cutting-edge technology, superior craftsmanship, and attention to detail that sets it apart from competitors. Whether you're using it for work or leisure, this product delivers outstanding performance and reliability. Made with high-grade materials and backed by comprehensive customer support, it represents the perfect balance of quality and value.`,
  };
}
