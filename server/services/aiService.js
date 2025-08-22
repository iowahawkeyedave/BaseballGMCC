const OpenAI = require('openai');
const axios = require('axios');

class AIService {
  constructor() {
    this.provider = process.env.AI_PROVIDER || 'openai';
    this.initializeProvider();
  }

  // Set provider and model dynamically
  setProvider(provider, model = null) {
    this.provider = provider;
    this.currentModel = model;
    this.initializeProvider();
  }

  initializeProvider() {
    switch (this.provider) {
      case 'openai':
        this.openai = new OpenAI({
          apiKey: process.env.OPENAI_API_KEY
        });
        this.model = this.currentModel || process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
        break;
      case 'ollama':
        this.ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
        this.ollamaModel = this.currentModel || process.env.OLLAMA_MODEL || 'llama2';
        break;
      case 'lmstudio':
        this.lmstudioUrl = process.env.LMSTUDIO_URL || 'http://localhost:1234';
        break;
    }
  }

  async analyzeBaseballData(data, dataType) {
    const prompt = this.buildAnalysisPrompt(data, dataType);
    
    try {
      switch (this.provider) {
        case 'openai':
          return await this.analyzeWithOpenAI(prompt);
        case 'ollama':
          return await this.analyzeWithOllama(prompt);
        case 'lmstudio':
          return await this.analyzeWithLMStudio(prompt);
        default:
          throw new Error(`Unsupported AI provider: ${this.provider}`);
      }
    } catch (error) {
      console.error(`AI analysis error with ${this.provider}:`, error);
      
      // Throw detailed error instead of falling back
      const errorDetails = {
        provider: this.provider,
        message: this.getErrorMessage(error, this.provider),
        details: error.message || error.toString(),
        type: this.getErrorType(error, this.provider)
      };
      
      throw errorDetails;
    }
  }

  buildAnalysisPrompt(data, dataType) {
    const dataPreview = data.slice(0, 10).map(row => 
      Object.keys(row).reduce((obj, key) => {
        obj[key] = row[key];
        return obj;
      }, {})
    );

    return `You are a legendary baseball scout, tasked with analyzing player data from a CSV file and generating a comprehensive scouting report. Your report should meticulously highlight key statistics, clearly identify player strengths based on the data, and pinpoint any weaknesses. You are also a legendary GM who has built legendary teams, with dominant offenses and pitching staffs. You believe in having a dominant bullpen that can strike everyone out. You also believe that pitching & defense are extremely important.

Player Data Overview:
- Total records: ${data.length}
- Data type: ${dataType}
- Sample data structure: ${JSON.stringify(dataPreview, null, 2)}

# Step by Step instructions
1. Carefully examine the Player Data provided in the CSV format.
2. Identify and list the key statistics from the Player Data.
3. Analyze the Player Data to determine the player's strengths.
4. Analyze the Player Data to identify the player's weaknesses.
5. Analyze the Player Data to determine organizational strengths.
6. Analyze the Player Data to determine organizational weaknesses.
7. Analyze the Player Data to suggest the optimal batting order, using a DH, against both LHP and RHP, along with relevant batting stats.
8. Analyze the Player Data to suggest the optimal pitching rotation, and bullpen usage, along with relevant pitching stats.
9. Combine the key statistics, strengths, and weaknesses into a detailed scouting report.
10. Detail the top 20 minor league prospects in the organization, along with expected time to make it to the majors.
11. Highlight the minor league prospect that you're most excited about.
12. Detail who is ready to be called up to the majors.
13. Detail the most cost-effective players in the organization.
14. List the least cost-effective players in the organization.
15. List who the untouchable players are.
16. List who the "black holes" are in our offense.
17. Offer suggestions on how to improve the team.
18. Offer a draft strategy recommending who we should be draft.
19. Summarize everything at the end and make predictions for how the season will go.
20. Include a playoff probability percentage.

Please provide your analysis in the following JSON format:
{
  "summary": "Executive summary of organizational assessment and season outlook",
  "recommendations": [
    "Key strategic recommendations for improving the team",
    "Roster construction advice",
    "Trade/draft suggestions"
  ],
  "keyInsights": [
    "Most important organizational insights",
    "Critical player evaluations",
    "Strategic advantages and weaknesses"
  ]
}

Focus on detailed baseball analysis, player evaluation, and strategic organizational management. Be specific with player names, statistics, and actionable recommendations.`;
  }

  async analyzeWithOpenAI(prompt) {
    const response = await this.openai.chat.completions.create({
      model: this.model,
      messages: [
        {
          role: 'system',
          content: 'You are an expert Baseball General Manager with deep knowledge of player evaluation, roster construction, and organizational strategy.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1500
    });

    const content = response.choices[0].message.content;
    return this.parseAIResponse(content);
  }

  async analyzeWithOllama(prompt) {
    const response = await axios.post(`${this.ollamaUrl}/api/generate`, {
      model: this.ollamaModel,
      prompt: prompt,
      stream: false,
      options: {
        temperature: 0.7,
        num_ctx: 4096
      }
    });

    return this.parseAIResponse(response.data.response);
  }

  async analyzeWithLMStudio(prompt) {
    const response = await axios.post(`${this.lmstudioUrl}/v1/chat/completions`, {
      messages: [
        {
          role: 'system',
          content: 'You are an expert Baseball General Manager with deep knowledge of player evaluation, roster construction, and organizational strategy.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1500
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    const content = response.data.choices[0].message.content;
    return this.parseAIResponse(content);
  }

  parseAIResponse(content) {
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        
        // Validate the structure
        if (parsed.summary && parsed.recommendations && parsed.keyInsights) {
          return parsed;
        }
      }
      
      // If JSON parsing fails, create structured response from text
      return this.extractStructuredResponse(content);
    } catch (error) {
      console.error('Error parsing AI response:', error);
      return this.extractStructuredResponse(content);
    }
  }

  extractStructuredResponse(content) {
    const lines = content.split('\n').filter(line => line.trim());
    
    return {
      summary: lines[0] || "Analysis completed successfully",
      recommendations: [
        "Review player performance metrics for potential improvements",
        "Consider roster adjustments based on current data",
        "Focus on long-term organizational development"
      ],
      keyInsights: [
        `Dataset contains ${lines.length} key data points`,
        "Performance analysis indicates areas for optimization",
        "Strategic opportunities identified in the data"
      ]
    };
  }

  getErrorMessage(error, provider) {
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      switch (provider) {
        case 'ollama':
          return 'Cannot connect to Ollama. Make sure Ollama is running with "ollama serve"';
        case 'lmstudio':
          return 'Cannot connect to LM Studio. Make sure the local server is running';
        case 'openai':
          return 'Cannot connect to OpenAI API. Check your internet connection';
        default:
          return 'Connection failed to AI provider';
      }
    }
    
    if (error.status === 401 || error.message?.includes('401')) {
      return 'Invalid API key or authentication failed';
    }
    
    if (error.status === 403 || error.message?.includes('403')) {
      return 'Access denied. Check your API permissions or quota';
    }
    
    if (error.status === 429 || error.message?.includes('429')) {
      return 'Rate limit exceeded. Please try again later';
    }
    
    if (error.message?.includes('model')) {
      switch (provider) {
        case 'ollama':
          return 'Model not found. Try: ollama pull ' + (process.env.OLLAMA_MODEL || 'llama2');
        case 'lmstudio':
          return 'No model loaded in LM Studio. Please load a model first';
        case 'openai':
          return 'Invalid OpenAI model specified. Check your OPENAI_MODEL setting';
        default:
          return 'AI model error';
      }
    }
    
    return error.message || 'Unknown AI analysis error occurred';
  }

  getErrorType(error, provider) {
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      return 'network_error';
    }
    
    if (error.status >= 400 && error.status < 500) {
      return 'ai_error';
    }
    
    return 'ai_error';
  }

  getFallbackAnalysis(data, dataType) {
    return {
      summary: `Analyzed ${data.length} ${dataType} records. Basic analysis completed successfully.`,
      recommendations: [
        "Review player performance and contract efficiency",
        "Consider trade opportunities for underperforming assets",
        "Focus on developing young talent in the organization",
        "Evaluate coaching staff effectiveness and needs"
      ],
      keyInsights: [
        `Dataset contains ${data.length} records of ${dataType} data`,
        "Multiple data points available for strategic analysis",
        "Organizational structure shows both strengths and areas for improvement",
        "Performance metrics indicate potential for optimization"
      ]
    };
  }
}

module.exports = AIService;