const express = require('express');
const cors = require('cors');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const AIService = require('./services/aiService');

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize AI service
const aiService = new AIService();

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'), false);
    }
  }
});

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Baseball GM Assistant API' });
});

// Upload CSV endpoint
app.post('/api/upload', upload.single('csvFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No CSV file uploaded' });
    }

    const filePath = req.file.path;
    const results = [];

    // Parse CSV file
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', async () => {
        try {
          // Clean up uploaded file
          fs.unlinkSync(filePath);
          
          // Set provider and model if provided
          if (req.body.provider) {
            aiService.setProvider(req.body.provider, req.body.model);
          }
          
          // Process the data with AI
          const analysis = await aiService.analyzeBaseballData(results, req.body.dataType || 'players');
          
          res.json({
            success: true,
            dataCount: results.length,
            analysis: analysis
          });
        } catch (error) {
          console.error('Analysis error:', error);
          
          // Send detailed error information
          res.status(500).json({
            success: false,
            error: 'AI analysis failed',
            errorInfo: {
              type: error.type || 'ai_error',
              message: error.message || 'Failed to analyze data',
              details: error.details || error.toString(),
              provider: error.provider || aiService.provider
            }
          });
        }
      });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      error: 'File upload failed',
      errorInfo: {
        type: 'upload_error',
        message: 'Failed to process uploaded file',
        details: error.message || error.toString()
      }
    });
  }
});

// Get AI provider status endpoint
app.get('/api/ai-status', (req, res) => {
  res.json({
    provider: aiService.provider,
    available: true,
    supportedProviders: ['openai', 'ollama', 'lmstudio']
  });
});

// Get available models for each provider
app.get('/api/ai-models', async (req, res) => {
  try {
    const models = {
      openai: [
        'gpt-4',
        'gpt-4-turbo',
        'gpt-3.5-turbo',
        'gpt-3.5-turbo-16k'
      ],
      ollama: await getOllamaModels(),
      lmstudio: [
        'Local Model (Auto-detect)'
      ]
    };

    res.json(models);
  } catch (error) {
    console.error('Error fetching AI models:', error);
    // Fallback to static models if there's an error
    const fallbackModels = {
      openai: [
        'gpt-4',
        'gpt-4-turbo',
        'gpt-3.5-turbo',
        'gpt-3.5-turbo-16k'
      ],
      ollama: [
        'llama2',
        'mistral',
        'codellama'
      ],
      lmstudio: [
        'Local Model (Auto-detect)'
      ]
    };
    res.json(fallbackModels);
  }
});

// Helper function to get Ollama models
async function getOllamaModels() {
  const axios = require('axios');
  
  try {
    const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
    const response = await axios.get(`${ollamaUrl}/api/tags`, {
      timeout: 3000 // 3 second timeout
    });
    
    if (response.data && response.data.models) {
      // Extract model names from the response
      const modelNames = response.data.models.map(model => model.name);
      return modelNames.length > 0 ? modelNames : ['llama2']; // fallback if no models
    } else {
      return ['llama2']; // fallback
    }
  } catch (error) {
    console.log('Ollama not available or no models found, using fallback');
    return ['llama2', 'mistral', 'codellama']; // fallback models
  }
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});