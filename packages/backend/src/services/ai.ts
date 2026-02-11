import axios from 'axios';
import config from '../config';
import logger from '../utils/logger';

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface AIResponse {
  response: string;
  confidence: number;
  timestamp: string;
}

class AIService {
  private apiKey: string;
  private conversationHistory: ChatMessage[] = [];
  private apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

  constructor() {
    this.apiKey = config.gemini.apiKey || '';
  }

  async generateResponse(userMessage: string, context?: Record<string, any>): Promise<AIResponse> {
    try {
      if (!this.apiKey) {
        logger.warn('Gemini API key not configured');
        return {
          response: 'AI service is not available. Please contact support.',
          confidence: 0,
          timestamp: new Date().toISOString(),
        };
      }

      const systemPrompt = this.buildSystemPrompt(context);
      const messages = [
        { role: 'system', content: systemPrompt },
        ...this.conversationHistory,
        { role: 'user', content: userMessage },
      ];

      const response = await axios.post(
        `${this.apiUrl}?key=${this.apiKey}`,
        {
          contents: [
            {
              parts: [
                {
                  text: userMessage,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            topP: 0.9,
            topK: 40,
            maxOutputTokens: 500,
          },
        },
        {
          timeout: config.timeouts.payment, // 30 seconds
        }
      );

      const aiResponse = response.data.candidates[0]?.content?.parts[0]?.text || 'No response generated';

      // Add to conversation history
      this.conversationHistory.push({ role: 'user', content: userMessage });
      this.conversationHistory.push({ role: 'assistant', content: aiResponse });

      // Keep conversation history manageable (last 10 messages)
      if (this.conversationHistory.length > 20) {
        this.conversationHistory = this.conversationHistory.slice(-20);
      }

      return {
        response: aiResponse,
        confidence: 0.95,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      logger.error('AI service error:', error);
      return {
        response: 'I encountered an error processing your request. Please try again later.',
        confidence: 0,
        timestamp: new Date().toISOString(),
      };
    }
  }

  async customerSupportQuery(userMessage: string, customerId: string, userData?: Record<string, any>): Promise<AIResponse> {
    const context = {
      role: 'customer_support',
      customerId,
      userData,
      knowledgeBase: [
        'Plans and pricing',
        'Device compatibility',
        'Coverage information',
        'Account management',
        'Payment and refunds',
        'Technical support',
      ],
    };

    return this.generateResponse(userMessage, context);
  }

  async generateReport(reportType: string, data: Record<string, any>): Promise<string> {
    try {
      const prompt = `Generate a ${reportType} report with the following data: ${JSON.stringify(data)}`;
      const response = await this.generateResponse(prompt);
      return response.response;
    } catch (error) {
      logger.error('Report generation error:', error);
      throw error;
    }
  }

  async predictUsagePattern(userData: Record<string, any>): Promise<{ prediction: string; recommendation: string }> {
    try {
      const prompt = `Based on this user data: ${JSON.stringify(userData)}, predict their eSIM usage patterns for the next month and provide recommendations.`;
      const response = await this.generateResponse(prompt);

      // Parse response to extract prediction and recommendation
      const lines = response.response.split('\n');
      return {
        prediction: lines[0] || 'Unable to predict usage patterns',
        recommendation: lines[1] || 'Please check back later for recommendations',
      };
    } catch (error) {
      logger.error('Usage prediction error:', error);
      throw error;
    }
  }

  async detectAnomalies(userActivity: Record<string, any>): Promise<{ hasAnomalies: boolean; anomalies: string[] }> {
    try {
      const prompt = `Analyze this user activity for anomalies: ${JSON.stringify(userActivity)}. List any suspicious patterns.`;
      const response = await this.generateResponse(prompt);

      const anomalies = response.response
        .split('\n')
        .filter((line) => line.trim().length > 0)
        .slice(0, 5);

      return {
        hasAnomalies: anomalies.length > 0,
        anomalies,
      };
    } catch (error) {
      logger.error('Anomaly detection error:', error);
      throw error;
    }
  }

  async generatePersonalizedRecommendations(userData: Record<string, any>): Promise<string[]> {
    try {
      const prompt = `Based on this user profile: ${JSON.stringify(userData)}, generate 3 personalized eSIM plan recommendations.`;
      const response = await this.generateResponse(prompt);

      return response.response
        .split('\n')
        .filter((line) => line.trim().length > 0)
        .slice(0, 3);
    } catch (error) {
      logger.error('Recommendation generation error:', error);
      throw error;
    }
  }

  async optimizeCost(usageData: Record<string, any>): Promise<{ currentPlan: string; recommendedPlan: string; savings: string }> {
    try {
      const prompt = `Analyze this usage data: ${JSON.stringify(usageData)} and recommend a more cost-effective eSIM plan. Show potential savings.`;
      const response = await this.generateResponse(prompt);

      // Simple parsing - in production, use more sophisticated parsing
      const lines = response.response.split('\n');
      return {
        currentPlan: lines[0] || 'Unknown',
        recommendedPlan: lines[1] || 'Unknown',
        savings: lines[2] || '0%',
      };
    } catch (error) {
      logger.error('Cost optimization error:', error);
      throw error;
    }
  }

  clearConversationHistory(): void {
    this.conversationHistory = [];
  }

  resetSession(): void {
    this.conversationHistory = [];
  }

  private buildSystemPrompt(context?: Record<string, any>): string {
    let prompt = `You are a helpful assistant for NexoraSIM, an enterprise eSIM management platform.
    
Your responsibilities:
1. Answer questions about eSIM plans, pricing, and features
2. Help with account and wallet management
3. Provide technical support
4. Assist with device compatibility and coverage information
5. Process payment and refund inquiries

Available features:
- eSIM plan options with various data limits
- Global coverage in 150+ countries
- Multiple device compatibility (iPhone, Android, Pixel, Huawei)
- Wallet management with multi-currency support
- Quick activation and management

Be helpful, professional, and accurate. If you don't know something, say so and suggest contacting support at support@nexorasim.com.`;

    if (context?.role === 'customer_support') {
      prompt += `\n\nCustomer Context:\n`;
      prompt += `Customer ID: ${context.customerId}\n`;
      if (context.userData) {
        prompt += `Account Status: ${context.userData.isActive ? 'Active' : 'Inactive'}\n`;
        if (context.userData.walletBalance !== undefined) {
          prompt += `Wallet Balance: $${context.userData.walletBalance}\n`;
        }
      }
    }

    return prompt;
  }
}

export default new AIService();
