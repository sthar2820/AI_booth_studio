const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_API_KEY;
const WEBSOCKET_URL = 'ws://localhost:8080';

export interface EditRequest {
  image: string; // base64 encoded image
  prompt: string;
}

export interface EditResponse {
  success: boolean;
  editedImage?: string; // base64 encoded image
  error?: string;
}

export async function editImageWithGemini(request: EditRequest): Promise<EditResponse> {
  try {
    // Check if API key is available
    if (!API_KEY) {
      console.warn('Gemini API key not configured');
      return {
        success: false,
        error: 'API key not configured',
      };
    }

    // Use WebSocket connection through the server
    return new Promise((resolve) => {
      const ws = new WebSocket(WEBSOCKET_URL);
      
      ws.onopen = () => {
        ws.send(JSON.stringify({
          type: 'edit_image',
          data: request,
        }));
      };

      ws.onmessage = (event) => {
        const response = JSON.parse(event.data);
        ws.close();
        resolve(response);
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        ws.close();
        resolve({
          success: false,
          error: 'Failed to connect to server',
        });
      };

      // Timeout after 30 seconds
      setTimeout(() => {
        ws.close();
        resolve({
          success: false,
          error: 'Request timeout',
        });
      }, 30000);
    });
  } catch (error) {
    console.error('Error editing image:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
