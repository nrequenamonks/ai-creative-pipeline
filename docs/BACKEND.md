# ⚙️ BACKEND DOCUMENT
## AI Generative Creative Pipeline — Backend Options

---

## Overview

The frontend is backend-agnostic by design — every generation is triggered by a simple HTTP `POST` from the browser. Two backend architectures are described below:

| Option | Technology         | Priority             |
|--------|--------------------|----------------------|
| **A**  | n8n Webhooks       | ✅ **PRIMARY (NOW)** |
| **B**  | Python + Flask API | 🔄 Alternative       |

---

---

# ✅ OPTION A — n8n Webhooks (Priority)

## Architecture

```
Browser (Vanilla JS)
        │
        │  POST /webhook/{type}
        ▼
   n8n Instance
        │
        ├── Image Node  → Gemini Imagen / Stable Diffusion / DALL·E
        ├── Copy Node   → Gemini Pro / GPT-4o
        ├── Video Node  → Runway / Stability Video / Gemini
        └── Audio Node  → ElevenLabs / Google TTS
        │
        │  JSON Response
        ▼
   Browser (slot updates)
```

## Why n8n

- **Zero backend code** — workflows are built visually
- **Integrated AI nodes** — native Gemini, OpenAI, HTTP nodes out of the box
- **Webhook triggers** — each workflow has a unique HTTPS endpoint
- **Easily modifiable** — change AI model without touching frontend code
- **Self-hostable** (n8n Community) or managed (n8n Cloud)

---

## Webhook Endpoints

One webhook per generation **type**. Each webhook points to a separate n8n workflow:

| Generation Type | Webhook URL Pattern                          | n8n Trigger Node    |
|-----------------|----------------------------------------------|---------------------|
| Image           | `https://n8n.yourdomain.com/webhook/gen-image`  | Webhook → AI Image  |
| Copy / Headline | `https://n8n.yourdomain.com/webhook/gen-copy`   | Webhook → LLM Text  |
| Video           | `https://n8n.yourdomain.com/webhook/gen-video`  | Webhook → Video AI  |
| Audio           | `https://n8n.yourdomain.com/webhook/gen-audio`  | Webhook → TTS AI    |

> **Tip:** A single `gen-all` webhook can also receive the full job config and fan out internally using n8n's Switch node.

---

## Request Payload (Frontend → n8n)

All generation requests follow this **unified schema**:

```json
{
  "jobId": "job_1712345678_abc",
  "campaignName": "Summer Collection Ads",
  "prompt": "Vibrant summer beach scene with product placement, modern minimal style",
  "type": "image",
  "slotIndex": 1,
  "slotId": "slot_image_1",
  "metadata": {
    "aspectRatio": "1:1",
    "style": "photorealistic",
    "numberOfVariations": 1
  }
}
```

**Field descriptions:**

| Field         | Type   | Required | Description                              |
|---------------|--------|----------|------------------------------------------|
| `jobId`       | string | ✅        | Unique run identifier                    |
| `campaignName`| string | ✅        | Campaign display name                    |
| `prompt`      | string | ✅        | Creative direction / user prompt         |
| `type`        | enum   | ✅        | `image`, `copy`, `video`, `audio`        |
| `slotIndex`   | int    | ✅        | Slot number within its type group        |
| `slotId`      | string | ✅        | Unique slot DOM ID for UI targeting      |
| `metadata`    | object | ❌        | Type-specific parameters (optional)      |

---

## Response Payload (n8n → Frontend)

n8n **responds synchronously** (HTTP 200 with body) after generation completes:

### Image Response
```json
{
  "status": "success",
  "slotId": "slot_image_1",
  "type": "image",
  "output": {
    "url": "https://drive.google.com/uc?id=FILE_ID",
    "base64": "data:image/png;base64,...",
    "driveFileId": "1aBcDeFg...",
    "driveFileName": "summer_collection_img_1.png",
    "width": 1024,
    "height": 1024
  }
}
```

### Copy / Headline Response
```json
{
  "status": "success",
  "slotId": "slot_copy_2",
  "type": "copy",
  "output": {
    "text": "Summer Never Felt This Good — Shop the Collection",
    "variations": [
      "Dive Into Summer. Bold Looks, Brighter Days.",
      "Your Summer, Elevated."
    ]
  }
}
```

### Video Response
```json
{
  "status": "success",
  "slotId": "slot_video_1",
  "type": "video",
  "output": {
    "url": "https://drive.google.com/uc?id=FILE_ID",
    "base64": "data:video/mp4;base64,...",
    "driveFileId": "1xYzAb...",
    "driveFileName": "summer_collection_video_1.mp4",
    "duration": 15,
    "resolution": "1920x1080"
  }
}
```

### Audio Response
```json
{
  "status": "success",
  "slotId": "slot_audio_1",
  "type": "audio",
  "output": {
    "url": "https://drive.google.com/file/d/FILE_ID",
    "base64": "data:audio/mpeg;base64,...",
    "driveFileId": "1pQrSt...",
    "duration": 30,
    "voice": "en-US-Wavenet-D"
  }
}
```

### Error Response (any type)
```json
{
  "status": "error",
  "slotId": "slot_image_2",
  "type": "image",
  "error": {
    "code": "POLICY_VIOLATION",
    "message": "Prompt policy violation detected. Please revise your prompt."
  }
}
```

---

## n8n Workflow Design (per type)

### Image Generation Workflow

```
[Webhook Trigger]
      │
      ▼
[Set Variables]  ← extract prompt, slotId, metadata
      │
      ▼
[HTTP Request → Gemini Imagen API]
      or
[HTTP Request → OpenAI DALL·E 3]
      │
      ▼
[Upload to Google Drive]  ← optional, for persistence
      │
      ▼
[Respond to Webhook]  ← return structured JSON
```

### Copy Generation Workflow

```
[Webhook Trigger]
      │
      ▼
[Set Variables]
      │
      ▼
[Google Gemini Pro Node]
  system_prompt: "You are a creative copywriter..."
  user_prompt: {{ $json.prompt }}
      │
      ▼
[Code Node] ← parse and structure LLM output
      │
      ▼
[Respond to Webhook]
```

---

## n8n Configuration Notes

- **Webhook Response Mode**: Set to "Respond to Webhook" at the end of the workflow (not "Immediately")
- **Timeout**: Set n8n execution timeout to `120s` minimum (AI generation can be slow)
- **CORS**: Enable CORS on the n8n webhook node for browser-direct calls:
  - `Access-Control-Allow-Origin: *`
  - `Access-Control-Allow-Headers: Content-Type`
- **Error Handling**: Add a dedicated error branch in each workflow that responds with the standard error JSON format

---

## Environment Variables (Frontend)

Store webhook URLs in a config file, not hardcoded:

```js
// js/config.js
const WEBHOOK_URLS = {
  image: 'https://n8n.yourdomain.com/webhook/gen-image',
  copy:  'https://n8n.yourdomain.com/webhook/gen-copy',
  video: 'https://n8n.yourdomain.com/webhook/gen-video',
  audio: 'https://n8n.yourdomain.com/webhook/gen-audio',
  all:   'https://n8n.yourdomain.com/webhook/gen-all'
};
```

---
---

# 🔄 OPTION B — Python + Flask API (Alternative)

## Architecture

```
Browser (Vanilla JS)
        │
        │  POST /api/{type}
        ▼
   Flask REST API (Python)
        │
        ├── /api/image  → google-generativeai (Imagen)
        ├── /api/copy   → google-generativeai (Gemini Pro)
        ├── /api/video  → Runway SDK / Stability AI
        └── /api/audio  → google-cloud-texttospeech
        │
        │  JSON Response (same schema as Option A)
        ▼
   Browser (slot updates)
```

## Setup

### Requirements

```txt
# requirements.txt
flask==3.0.3
flask-cors==4.0.0
google-generativeai==0.7.2
google-cloud-aiplatform==1.58.0
google-cloud-texttospeech==2.16.3
python-dotenv==1.0.1
requests==2.32.3
pillow==10.3.0
```

### Project Structure

```
backend/
├── app.py               # Flask app + route registration
├── routes/
│   ├── image.py         # /api/image endpoint
│   ├── copy.py          # /api/copy endpoint
│   ├── video.py         # /api/video endpoint
│   └── audio.py         # /api/audio endpoint
├── services/
│   ├── gemini.py        # Google Gemini API wrapper
│   ├── video_gen.py     # Video generation service
│   └── tts.py           # Text-to-Speech service
├── utils/
│   ├── drive_upload.py  # Google Drive upload helper
│   └── response.py      # Unified response builder
├── .env                 # API keys (never commit)
└── requirements.txt
```

### Core Flask App

```python
# app.py
from flask import Flask
from flask_cors import CORS
from routes.image import image_bp
from routes.copy import copy_bp
from routes.video import video_bp
from routes.audio import audio_bp
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)  # Allow browser-direct calls

app.register_blueprint(image_bp, url_prefix='/api')
app.register_blueprint(copy_bp, url_prefix='/api')
app.register_blueprint(video_bp, url_prefix='/api')
app.register_blueprint(audio_bp, url_prefix='/api')

if __name__ == '__main__':
    app.run(debug=True, port=5000)
```

### Image Generation Route

```python
# routes/image.py
from flask import Blueprint, request, jsonify
import google.generativeai as genai
import os

image_bp = Blueprint('image', __name__)
genai.configure(api_key=os.getenv('GOOGLE_API_KEY'))

@image_bp.route('/image', methods=['POST'])
def generate_image():
    data = request.json
    prompt = data.get('prompt')
    slot_id = data.get('slotId')

    try:
        model = genai.ImageGenerationModel("imagen-3.0-generate-001")
        result = model.generate_images(
            prompt=prompt,
            number_of_images=1,
            aspect_ratio="1:1"
        )
        image_data = result.images[0]._image_bytes
        import base64
        b64 = "data:image/png;base64," + base64.b64encode(image_data).decode()

        return jsonify({
            "status": "success",
            "slotId": slot_id,
            "type": "image",
            "output": { "base64": b64 }
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "slotId": slot_id,
            "type": "image",
            "error": { "code": "GENERATION_FAILED", "message": str(e) }
        }), 500
```

### Copy Generation Route

```python
# routes/copy.py
from flask import Blueprint, request, jsonify
import google.generativeai as genai
import os

copy_bp = Blueprint('copy', __name__)

@copy_bp.route('/copy', methods=['POST'])
def generate_copy():
    data = request.json
    prompt = data.get('prompt')
    slot_id = data.get('slotId')
    campaign = data.get('campaignName', '')

    try:
        model = genai.GenerativeModel('gemini-1.5-pro')
        system = f"You are a world-class creative copywriter. Campaign: {campaign}. Generate a single punchy headline."
        response = model.generate_content(f"{system}\n\nCreative brief: {prompt}")

        return jsonify({
            "status": "success",
            "slotId": slot_id,
            "type": "copy",
            "output": { "text": response.text.strip() }
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "slotId": slot_id,
            "type": "copy",
            "error": { "code": "GENERATION_FAILED", "message": str(e) }
        }), 500
```

### Environment Variables

```env
# .env
GOOGLE_API_KEY=your_gemini_api_key_here
GOOGLE_CLOUD_PROJECT=your_gcp_project_id
RUNWAYML_API_KEY=your_runway_key_here      # for video
ELEVENLABS_API_KEY=your_elevenlabs_key     # for audio
GOOGLE_DRIVE_FOLDER_ID=your_folder_id     # for asset storage
```

### Running Locally

```bash
# Create and activate virtual environment
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start Flask server
python app.py
# → Running on http://localhost:5000
```

---

## Comparison: Option A vs Option B

| Criterion              | Option A (n8n)           | Option B (Python/Flask)        |
|------------------------|--------------------------|--------------------------------|
| Setup time             | ⚡ Minutes (visual)       | 🕐 Hours (code)                |
| Customization          | Moderate (node-based)    | ✅ Full (code)                  |
| AI model flexibility   | ✅ Any via HTTP node      | ✅ Any via SDK                  |
| Debugging              | Visual execution logs    | Standard Python debugging      |
| Error handling         | Node-level branching     | Try/except, structured logging |
| Deployment             | n8n Cloud or self-hosted | Any Python host (Render, GCP)  |
| Code required          | ❌ Minimal               | ✅ Yes                          |
| Cost (self-hosted)     | Free (Community)         | Free (compute costs only)      |
| Recommended for V1     | ✅ **YES**               | For V2+ or complex logic       |

---

## Recommendation

> **Start with Option A (n8n Webhooks).**
>
> Build and test the UI end-to-end with simple n8n workflows. When you need logic that n8n struggles with (complex image post-processing, batch operations, custom model fine-tuning), migrate individual generation types to Option B Python scripts one at a time — keeping the same request/response JSON schema so the frontend requires zero changes.
