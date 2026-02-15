---
description: How to deploy any new FastAPI backend to Hugging Face Spaces from scratch
---

# Deploy a FastAPI Backend to Hugging Face Spaces

## Step 1: Prepare your project files

Make sure you have:
- Your FastAPI code (`main.py`, etc.)
- `requirements.txt` (run `pip freeze > requirements.txt` in your venv)

## Step 2: Add `root_path` to your FastAPI app

In your `main.py`, add `root_path="/"` so the docs page works on HF:
```python
app = FastAPI(root_path="/")
```

## Step 3: Add CORS middleware (if frontend is hosted separately)

```python
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
```

## Step 4: Create a `Dockerfile` in your project root

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 7860
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860"]
```
> Port **7860** is required by HF Spaces.

## Step 5: Create a `README.md` with HF metadata

```yaml
---
title: Your App Name
emoji: 🚀
colorFrom: indigo
colorTo: purple
sdk: docker
app_port: 7860
---
```

## Step 6: Create a new Space on Hugging Face

1. Go to https://huggingface.co/new-space
2. Enter a name for your Space
3. Select **Docker** as the SDK
4. Click **Create Space**

## Step 7: Clone, copy files, and push

```powershell
# Clone the empty Space
git lfs install
git clone https://huggingface.co/spaces/YOUR_USERNAME/YOUR_SPACE_NAME deploy-folder

# Copy your project files into it (exclude venv, __pycache__, etc.)
Copy-Item main.py, schema.py, requirements.txt, Dockerfile, README.md -Destination deploy-folder\ -Force

# Push to HF
cd deploy-folder
git add -A
git commit -m "Initial deployment"
git push origin main
```

## Step 8: Wait and verify

- Go to `https://huggingface.co/spaces/YOUR_USERNAME/YOUR_SPACE_NAME`
- Wait until status shows **"Running"** (1-2 minutes)
- Open docs at: `https://YOUR_USERNAME-YOUR_SPACE_NAME.hf.space/docs`
  - ⚠️ Open this URL **directly in browser**, not inside the HF iframe

## Your API URL will be:
```
https://YOUR_USERNAME-YOUR_SPACE_NAME.hf.space
```

## Updating after changes
```powershell
# Copy updated files into deploy folder
Copy-Item main.py, ... -Destination deploy-folder\ -Force

cd deploy-folder
git add -A
git commit -m "Update"
git push origin main
```
