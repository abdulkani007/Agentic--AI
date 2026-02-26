# Voice Loan Assistant - Setup Instructions

## 1. Environment Setup

Add to your `.env` file:
```
REACT_APP_OPENAI_API_KEY=your_openai_api_key_here
```

## 2. Integration with Dashboard

```jsx
// In your Dashboard.jsx file
import VoiceLoanAssistant from '../components/VoiceLoanAssistant';

const Dashboard = () => {
  return (
    <div className="dashboard">
      {/* Your existing dashboard content */}
      
      {/* Add Voice Assistant - it will show as floating button */}
      <VoiceLoanAssistant />
    </div>
  );
};
```

## 3. Features

- **Voice Recognition**: Uses Web Speech API
- **GPT Integration**: Extracts structured data from natural speech
- **Conversation Flow**: Intelligent question asking
- **Auto Submission**: Integrates with existing `/api/apply-loan` endpoint
- **Professional UI**: Dark fintech theme with animations

## 4. Usage Flow

1. User clicks floating microphone button
2. AI says: "Hello, I am your AI Loan Officer. Tell me your loan requirement."
3. User speaks naturally: "I need 3 lakh personal loan, my salary is 40 thousand"
4. AI extracts data using GPT and asks for missing information
5. Once complete, AI confirms details and submits application

## 5. Supported Speech Patterns

- "I need two lakh loan"
- "My salary is 25k"
- "I want 5 lakh for business"
- "I am self employed"
- "Make it 3 lakh instead"

## 6. Error Handling

- Microphone permission denied → Alert shown
- GPT API fails → Automatic retry once
- Backend submission fails → Error message spoken
- Speech recognition errors → Graceful fallback

## 7. Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Limited speech synthesis
- Safari: Basic support
- Mobile: Works on modern browsers

## 8. No Changes Required

- Existing forms remain unchanged
- Backend routes unchanged
- Just add the component to your dashboard