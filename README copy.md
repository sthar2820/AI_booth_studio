# AI Photo Booth with Hand Gesture Control

An interactive AI-powered photo booth application that transforms your photos using Google's Gemini AI. Now featuring **hands-free photo capture** with palm gesture detection!

## ✨ Features

- 📸 **Webcam Capture** - Take photos directly in the browser
- 🤖 **AI Image Transformation** - Powered by Gemini 2.5 Flash Image model
- 🤚 **Hand Gesture Mode** - NEW! Capture photos by showing your palm
- 🎨 **Multiple Themes** - Professional headshots or Winter Holiday scenes
- 🎡 **Spinning Wheel** - Random holiday prompt generator
- 🖼️ **Session Gallery** - Save and download all your creations
- 🎄 **Holiday Decorations** - Snowfall, garlands, and Christmas lights
- 🛡️ **Content Moderation** - Built-in prompt safety filtering
- 🔒 **Secure API Proxy** - Keeps your API keys safe

## 🤚 Hand Gesture Mode

Enable hands-free photo capture by showing your open palm to the camera!

- **Easy Activation**: Toggle gesture mode with one click
- **Visual Feedback**: See real-time hand tracking overlays
- **Smart Detection**: Uses MediaPipe for accurate palm recognition
- **Safety Cooldown**: 5-second cooldown prevents accidental triggers

[📖 Hand Gesture User Guide](./HAND_GESTURE_GUIDE.md) | [🔧 Setup Instructions](./HAND_GESTURE_SETUP.md)

## 🚀 Quick Start

**Prerequisites**:
- Node.js 18+ and npm
- Gemini API Key ([Get one here](https://aistudio.google.com/app/apikey))

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   cd server && npm install && cd ..
   ```

2. **Configure API Key**:
   Create `.env.local` in the root directory:
   ```bash
   GEMINI_API_KEY=your_api_key_here
   ```

3. **Start the application**:
   ```bash
   # Start the proxy server (Terminal 1)
   cd server
   npm start

   # Start the frontend (Terminal 2)
   npm run dev
   ```

4. **Open in browser**:
   - Navigate to `http://localhost:3000`
   - Grant camera permissions
   - Start capturing!

## 📁 Project Structure

```
ai-photo-booth/
├── components/          # React components
│   ├── CaptureAndEditScreen.tsx
│   ├── ThemeSelection.tsx
│   ├── SpinningWheel.tsx
│   └── icons/
├── services/           # Core services
│   ├── geminiService.ts
│   ├── handGestureService.ts  # NEW!
│   ├── promptReviewService.ts
│   └── garlandService.ts
├── server/            # API proxy server
│   ├── server.js
│   └── package.json
├── styles/            # CSS styles
│   ├── shared.css
│   └── gesture.css    # NEW!
└── constants.ts       # Prompt templates

## 🎮 How to Use

### Basic Mode

1. **Select Theme**: Choose between Professional Headshot or Winter Holiday
2. **Position Camera**: Allow camera access and select your camera
3. **Capture Photo**: Click the white button or wait for countdown
4. **AI Transform**: Your photo is automatically transformed
5. **Download**: Save your creation or try different prompts

### Gesture Mode

1. **Enable Gesture Mode**: Click the "👋 Gesture Mode" button
2. **Show Palm**: Raise your hand with palm facing camera
3. **Hold Steady**: Keep palm visible for 1-2 seconds
4. **Auto Capture**: Photo captures automatically!

See [Hand Gesture Guide](./HAND_GESTURE_GUIDE.md) for detailed instructions.

## 🎨 Themes

### Professional Headshot
Transform casual photos into professional DSLR-quality headshots with perfect lighting and gradient backgrounds.

### Winter Holiday
Choose from 25+ festive scenes:
- Building snowmen ⛄
- Skiing down slopes ⛷️
- Warming by bonfires 🔥
- Meeting polar bears 🐻‍❄️
- Northern lights viewing 🌌
- And many more!

## 🔧 Configuration

### Gesture Detection Settings

Edit `components/CaptureAndEditScreen.tsx`:

```typescript
const detector = new HandGestureDetector({
  confidenceThreshold: 0.7,  // Detection accuracy (0.0-1.0)
  cooldownMs: 5000,          // Time between captures (ms)
  requireOpenPalm: true,     // Require all fingers extended
});
```

### Content Moderation

Adjust filtering in `services/promptReviewService.ts`:

```typescript
const moderator = new ContentModerator();
const result = moderator.moderate(userPrompt);
```

## 🏗️ Technical Architecture

### Frontend
- **React 19** with TypeScript
- **Vite** for fast development
- **TailwindCSS** for styling
- **MediaPipe Hands** for gesture detection

### Backend
- **Express.js** proxy server
- **WebSocket** support for real-time AI
- **Rate limiting** for security
- **CORS** handling

### AI Integration
- **Gemini 2.5 Flash Image** model
- Direct API integration via proxy
- Safety filtering enabled
- Image-to-image generation

## 📦 Dependencies

### Main Dependencies
```json
{
  "@google/genai": "^1.28.0",
  "@mediapipe/hands": "^0.4.1675469240",
  "@mediapipe/camera_utils": "^0.3.1675465747",
  "react": "^19.2.0",
  "react-dom": "^19.2.0"
}
```

## 🌐 Cloud Deployment

Deploy to Cloud Run with API key management:

**Prerequisites**:
- [Google Cloud SDK / gcloud CLI](https://cloud.google.com/sdk/docs/install)
- (Optional) Gemini API Key

**Prerequisites**:
- [Google Cloud SDK / gcloud CLI](https://cloud.google.com/sdk/docs/install)
- Gemini API Key

**Steps**:

1. Create a secret for your API key:
     ```bash
     echo -n "${GEMINI_API_KEY}" | gcloud secrets create gemini_api_key --data-file=-
     ```

2. Deploy to Cloud Run with the secret:
    ```bash
    gcloud run deploy ai-photo-booth --source=. --update-secrets=GEMINI_API_KEY=gemini_api_key:latest
    ```

## 🐛 Troubleshooting

### Camera Issues
- Ensure HTTPS is used (required for camera access)
- Check browser permissions (lock icon in address bar)
- Try different browsers (Chrome recommended)

### Gesture Detection Not Working
- Verify MediaPipe libraries loaded (check browser console)
- Improve lighting (face a light source)
- Stand 3-6 feet from camera
- Spread fingers wider for better detection

### API Errors
- Verify API key is set in `.env.local`
- Check proxy server is running on port 3000
- Review console for specific error messages

### Performance Issues
- Close unnecessary browser tabs
- Reduce video resolution in camera settings
- Disable gesture mode when not needed
- Try Simple Detector fallback mode

## 🔒 Security & Privacy

- ✅ **API Keys Protected**: Never exposed to client
- ✅ **Local Processing**: Hand detection runs in-browser
- ✅ **No Data Collection**: Images not stored on servers
- ✅ **Rate Limited**: 100 requests per 15 minutes per IP
- ✅ **Content Filtered**: Prompt moderation enabled

## 🧪 Testing

```bash
# Run development mode
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📊 Browser Support

| Browser | Camera | Gesture Mode | AI Generation |
|---------|--------|--------------|---------------|
| Chrome 90+ | ✅ | ✅ | ✅ |
| Edge 90+ | ✅ | ✅ | ✅ |
| Firefox 88+ | ✅ | ✅ | ✅ |
| Safari 14+ | ✅ | ⚠️ Limited | ✅ |

## 🤝 Contributing

Contributions welcome! Areas for improvement:
- Additional gesture types (peace sign, thumbs up)
- More theme options
- Performance optimizations
- Accessibility enhancements

## 📄 License

This project uses:
- Google Gemini API (subject to Google's terms)
- MediaPipe (Apache License 2.0)

## 🙏 Acknowledgments

- Google Gemini AI for image transformation
- MediaPipe team for hand tracking
- React and Vite communities

## 📞 Support

- [Hand Gesture Guide](./HAND_GESTURE_GUIDE.md) - User documentation
- [Setup Instructions](./HAND_GESTURE_SETUP.md) - Technical setup
- Check browser console for error messages
- Verify all dependencies are installed

---

**Built with ❤️ using Google Gemini AI and MediaPipe**

**Take photos hands-free! 📸✋**

````