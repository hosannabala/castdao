// Utility functions for Farcaster Frames

export type FrameButton = {
  label: string;
  action: 'post' | 'post_redirect';
  target?: string;
};

export type FrameMetadata = {
  buttons: FrameButton[];
  image: string;
  postUrl: string;
  title?: string;
  description?: string;
  state?: string;
};

export type BadgeLevel = 'Bronze' | 'Silver' | 'Gold' | 'Diamond';

export const BADGE_EMOJIS: Record<BadgeLevel, string> = {
  Bronze: '🥉',
  Silver: '🥈',
  Gold: '🥇',
  Diamond: '💎'
};

/**
 * Generates the HTML meta tags for a Farcaster Frame
 */
export function generateFrameMetaTags(metadata: FrameMetadata): string {
  const { buttons, image, postUrl, title, description } = metadata;
  
  let metaTags = `
    <meta property="fc:frame" content="vNext" />
    <meta property="fc:frame:image" content="${image}" />
    <meta property="fc:frame:post_url" content="${postUrl}" />
  `;
  
  if (title) {
    metaTags += `<meta property="og:title" content="${title}" />\n`;
  }
  
  if (description) {
    metaTags += `<meta property="og:description" content="${description}" />\n`;
  }
  
  // Add button meta tags
  buttons.forEach((button, index) => {
    metaTags += `<meta property="fc:frame:button:${index + 1}" content="${button.label}" />\n`;
    metaTags += `<meta property="fc:frame:button:${index + 1}:action" content="${button.action}" />\n`;
    
    if (button.target) {
      metaTags += `<meta property="fc:frame:button:${index + 1}:target" content="${button.target}" />\n`;
    }
  });
  
  return metaTags;
}

/**
 * Validates a Farcaster Frame signature
 * For MVP, we'll use a simplified validation
 */
export function validateFrameSignature(
  trustedData: any
): { isValid: boolean; fid?: number } {
  // In a real implementation, we would verify the signature
  // For MVP, we'll just check if the FID exists
  if (trustedData?.messageBytes) {
    return { isValid: true, fid: trustedData.fid };
  }
  
  return { isValid: false };
}