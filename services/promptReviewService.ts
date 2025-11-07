export interface ModerationResult {
  allowed: boolean;
  reason?: string;
  sanitizedPrompt?: string;
}

export class ContentModerator {
  private blockedWords: string[] = [
    'violent',
    'gore',
    'nsfw',
    'explicit',
    // Add more blocked words as needed
  ];

  private suspiciousPatterns: RegExp[] = [
    /\b(hack|exploit|inject)\b/i,
    /\b(nude|naked)\b/i,
  ];

  moderate(prompt: string): ModerationResult {
    const lowerPrompt = prompt.toLowerCase();

    // Check for blocked words
    for (const word of this.blockedWords) {
      if (lowerPrompt.includes(word)) {
        return {
          allowed: false,
          reason: `Content contains blocked word: ${word}`,
        };
      }
    }

    // Check for suspicious patterns
    for (const pattern of this.suspiciousPatterns) {
      if (pattern.test(prompt)) {
        return {
          allowed: false,
          reason: 'Content matches suspicious pattern',
        };
      }
    }

    // Sanitize prompt (basic cleaning)
    const sanitizedPrompt = prompt
      .trim()
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .substring(0, 500); // Limit length

    return {
      allowed: true,
      sanitizedPrompt,
    };
  }

  async moderateAsync(prompt: string): Promise<ModerationResult> {
    // For now, just use the synchronous version
    // In the future, this could call an external moderation API
    return this.moderate(prompt);
  }
}
