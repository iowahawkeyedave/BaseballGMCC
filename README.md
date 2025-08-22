# ⚾ Baseball GM Assistant

An AI-powered assistant for Out of the Park Baseball that analyzes your organization's data and provides detailed GM recommendations.

## Features

- 📊 **CSV Upload**: Upload any CSV export from Out of the Park Baseball
- 🤖 **Multiple AI Providers**: Support for OpenAI, Ollama (local), and LM Studio (local)
- 📋 **Detailed Reports**: Comprehensive analysis with recommendations and action items
- 🎯 **Multiple Data Types**: Support for players, prospects, staff, finances, and team stats
- 🏠 **Privacy Options**: Use local AI models for complete data privacy
- 💻 **Modern UI**: Clean, baseball-themed interface with responsive design

## Quick Start

### Prerequisites

- Node.js 14 or higher
- npm or yarn

### Installation

1. Clone or download this project
2. Install dependencies for all components:
   ```bash
   npm run install:all
   ```

3. Set up environment variables:
   ```bash
   cd server
   cp .env.example .env
   ```
   
4. Configure your AI provider in `server/.env` (choose one):

   **Option A: OpenAI (Cloud)**
   ```env
   AI_PROVIDER=openai
   OPENAI_API_KEY=your_api_key_here
   OPENAI_MODEL=gpt-3.5-turbo
   ```

   **Option B: Ollama (Local)**
   ```env
   AI_PROVIDER=ollama
   OLLAMA_URL=http://localhost:11434
   OLLAMA_MODEL=llama2
   ```

   **Option C: LM Studio (Local)**
   ```env
   AI_PROVIDER=lmstudio
   LMSTUDIO_URL=http://localhost:1234
   ```

### Running the Application

Start both the server and client:
```bash
npm run dev
```

This will start:
- Backend API on http://localhost:5000
- React frontend on http://localhost:3000

## AI Provider Setup

### 🌐 OpenAI (Cloud-based)
1. Sign up for an OpenAI account at https://platform.openai.com
2. Create an API key in your dashboard
3. Set `AI_PROVIDER=openai` and add your `OPENAI_API_KEY` in `.env`
4. **Pros**: Most advanced AI, no local setup
5. **Cons**: Requires internet, costs per use, data sent to OpenAI

### 🏠 Ollama (Local)
1. Install Ollama from https://ollama.com
2. Pull a model: `ollama pull llama2` (or `mistral`, `codellama`, etc.)
3. Start Ollama: `ollama serve`
4. Set `AI_PROVIDER=ollama` and configure model in `.env`
5. **Pros**: Free, private, works offline
6. **Cons**: Requires powerful hardware, slower than cloud

### 🖥️ LM Studio (Local)
1. Download LM Studio from https://lmstudio.ai
2. Install a compatible model through LM Studio's interface
3. Start the local server in LM Studio
4. Set `AI_PROVIDER=lmstudio` in `.env`
5. **Pros**: User-friendly interface, private, works offline
6. **Cons**: Requires powerful hardware, slower than cloud

## How to Use

1. **Export Data from OOTP**: Export any roster, prospect, or organizational data as CSV
2. **Upload**: Select your CSV file and choose the appropriate data type
3. **Analyze**: Click "Analyze with AI GM" to process your data
4. **Review**: Get detailed recommendations and insights from the AI GM

## Supported Data Types

- **Players**: Active roster, stats, contracts
- **Prospects**: Minor league players, ratings, development
- **Staff**: Coaches, scouts, front office personnel  
- **Finances**: Payroll, revenue, expenses
- **Team Stats**: Performance metrics, analytics

## Project Structure

```
baseball-gm-assistant/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   └── ...
├── server/                 # Express backend
│   ├── index.js           # Main server file
│   └── uploads/           # Temporary file storage
└── package.json           # Root package.json
```

## Development

### Backend (Express.js)
```bash
cd server
npm run dev
```

### Frontend (React)
```bash
cd client
npm start
```

## API Endpoints

- `GET /` - Health check
- `POST /api/upload` - Upload and analyze CSV data

## Technologies Used

- **Frontend**: React, TypeScript, CSS3
- **Backend**: Node.js, Express.js
- **File Processing**: Multer, CSV-Parser
- **AI Integration**: OpenAI API
- **Styling**: Modern CSS with glassmorphism effects

## Contributing

1. Fork the repository
2. Create your feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

---

*Built for Out of the Park Baseball enthusiasts who want AI-powered insights into their organization.*