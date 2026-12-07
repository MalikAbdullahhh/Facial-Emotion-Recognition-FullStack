# Facial Emotion Recognition — Real-Time Web App + Source Code (React, TensorFlow.js, MobileNetV2)

**FER is a full-stack facial emotion recognition project that detects seven facial expressions from your webcam or a photo in real time, right in the browser.** Built by [Abdullah Malik](https://abdullahmalik.work) at [Fluxwright](https://www.fluxwright.co).

**▶ Live demo: [facial-emotion-recognition.fluxwright.co](https://facial-emotion-recognition.fluxwright.co)** — no sign-up needed to try it on your face.

**Guides:** [How it works](https://facial-emotion-recognition.fluxwright.co/how-it-works) · [Source code walkthrough](https://facial-emotion-recognition.fluxwright.co/source-code) · [Use cases](https://facial-emotion-recognition.fluxwright.co/use-cases) · [Fluxwright case study](https://www.fluxwright.co/projects/facial-emotion-recognition)

[![FER facial emotion recognition web app reading a facial expression live](docs/fer-facial-emotion-recognition-web-app.jpg)](https://facial-emotion-recognition.fluxwright.co)

FER (facial expression recognition) is a deep learning emotion detection web app: a face emotion recognition model finds your face and scores **happy, sad, angry, surprised, fearful, disgusted and neutral** about three times a second. Inference runs on-device with TensorFlow.js, so camera frames are never uploaded. Signed-in users get a dashboard, saved sessions, photo history and report export. The repo also contains the original **Python training pipeline: a MobileNetV2 model fine-tuned on an AffectNet-format dataset** and a Flask prediction API.

## Features

- **Real-time emotion detection** from a webcam — about three readings per second, face box, live probability bars and a session timeline.
- **Photo emotion recognition** — drop, paste or link up to twelve photos; a higher-resolution pass finds small and distant faces.
- **Seven expressions per face** with a probability for each, not just a single label.
- **Private by design** — the detector and expression model run in the browser tab; only labels, confidence and timestamps are stored for live readings.
- **Dashboard & history** — readings over 24 hours, 7 days or all time; filter, inspect and delete saved photo analyses.
- **Reports** — one-click PNG summary with the photo, face box and all seven scores.
- **Accounts & admin console** — JWT auth, roles, password resets, contact inbox and newsletter subscribers.
- Light/dark theme, responsive layout, reduced-motion support.

## How it works

| Stage | What runs | Where |
| --- | --- | --- |
| 1. Face detection | Tiny Face Detector (face-api / TensorFlow.js) | Browser |
| 2. Expression scoring | FaceExpressionNet — 7 classes (~0.5 MB with the detector) | Browser |
| 3. Smoothing & UI | React 19, Framer Motion, Recharts | Browser |
| 4. Saving results | Express + MongoDB REST API (labels, scores, saved photos) | Cloudflare Workers |

### The original deep learning model (`face-emotion-model/`, `python_api/`)

FER started as a server-side model, and that code is kept in the repo for anyone looking for a **facial emotion recognition model to train**:

- **Architecture:** a transfer-learning CNN — MobileNetV2 (ImageNet weights) with global average pooling → Dropout 0.4 → Dense(8, softmax), trained with TensorFlow/Keras.
- **Data:** an AffectNet-format dataset from Kaggle (YOLO layout, converted to class folders by `face-emotion-model/1.py`, which crops the largest labelled face) with **8 classes**: Anger, Contempt, Disgust, Fear, Happy, Neutral, Sad, Surprise. It is **not FER-2013** (48×48 grayscale, 7 classes); these are colour crops resized to 224×224.

  | Split | Images |
  | --- | --- |
  | Train | 17,101 |
  | Validation | 5,406 |
  | Test | 2,755 |
  | **Total** | **25,262** (1,616–2,819 training images per class) |

- **Training (`2.py`):** 224×224 RGB input rescaled to 0–1; augmentation (rotation 15°, shift/shear/zoom 0.12, horizontal flip); balanced class weights; stage 1 = 8 epochs with the base frozen (Adam 1e-3); stage 2 = unfreeze from layer 100 and fine-tune 12 more epochs (Adam 1e-4); best-checkpoint on val accuracy, early stopping (patience 6), ReduceLROnPlateau (×0.5, patience 3).
- **Evaluation (`3.py`):** classification report and confusion matrix on the test split. No accuracy figure is published in this repo — run `3.py` to measure it.
- **Inference (`3.py`, `4.py`, `python_api/app.py`):** OpenCV Haar-cascade face detection, EMA smoothing and "emotion locking" for stable real-time predictions; Flask endpoints `/health`, `/predict`, `/reset` (see [`python_api/README.md`](python_api/README.md)).
- Trained weights: `affectnet_mobilenetv2.h5` and `labels.json`.

The live web app moved inference into the browser for privacy and speed (no network round-trip per frame).

## Use cases

UX research (with consent), presentation and interview practice, teaching how face detection and expression classification work, personal reflection, photo analysis, and as a reference full-stack computer-vision project. **Not** for hiring, grading, surveillance, lie detection, medical use or identifying people — expressions are not feelings. More on the [use cases page](https://facial-emotion-recognition.fluxwright.co/use-cases).

## Tech stack

- **Frontend:** React 19 (Create React App), React Router 7, @vladmandic/face-api (TensorFlow.js), Framer Motion, Recharts, Lenis
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth — deployed on Cloudflare Workers
- **ML:** Python, TensorFlow/Keras, MobileNetV2, OpenCV, Flask
- **Hosting:** Cloudflare Workers (static assets + API)

## Project structure

```
frontend/            React app (live demo, dashboard, history, admin)
backend/             Express + MongoDB API (auth, emotion records, image analyses, contact, newsletter)
face-emotion-model/  Dataset prep, MobileNetV2 training and webcam test scripts
python_api/          Flask API serving the trained MobileNetV2 model
```

## Getting started

```bash
git clone https://github.com/MalikAbdullahhh/Facial-Emotion-Recognition-FullStack.git
cd Facial-Emotion-Recognition-FullStack

# 1. API (needs MongoDB — see backend/README_ENV.md for the .env variables)
cd backend && npm install && npm run dev        # http://localhost:5000

# 2. Web app
cd ../frontend && npm install && npm start       # http://localhost:3000
#    set REACT_APP_API_URL if the API is not on http://localhost:5000/api

# 3. Optional: the Python model API
cd ../python_api && pip install -r requirements.txt && python app.py   # http://localhost:8000
```

To retrain the model, place an AffectNet-format dataset in `face-emotion-model/dataset/`, then run `python 1.py` (convert) and `python 2.py` (train).

## FAQ

**What is FER?**
FER is a free facial emotion recognition web app built by Abdullah Malik at Fluxwright. It reads seven facial expressions from a live webcam feed or an uploaded photo, in real time, directly in the browser.

**How does the face emotion recognition model work?**
Two small neural networks run in the browser with TensorFlow.js (via face-api): a Tiny Face Detector finds each face, then FaceExpressionNet scores seven expressions for that face — roughly three readings per second.

**Which emotions can it detect?**
Happy, sad, angry, surprised, fearful, disgusted and neutral. The original Python model (MobileNetV2) uses 8 AffectNet classes, adding contempt.

**Is this a CNN / deep learning emotion recognition project?**
Yes. Both models are convolutional neural networks: the in-browser FaceExpressionNet and the Python MobileNetV2 transfer-learning model.

**Does it use the FER-2013 dataset?**
No. The Python model was trained on an AffectNet-format dataset from Kaggle (25,262 images, 8 classes, 224×224 colour). The in-browser model is face-api's pre-trained FaceExpressionNet.

**Is it written in Python and TensorFlow?**
The training pipeline is Python + TensorFlow/Keras, OpenCV and Flask. The live web app is React + TensorFlow.js, with an Express/MongoDB API.

**Is the source code available?**
Yes — this repository contains the complete project: React frontend, Express/MongoDB API, the MobileNetV2 training scripts and the Flask model API.

**Is my camera feed uploaded anywhere?**
No. Frames are analysed in memory in your browser and discarded.

**How accurate is real-time emotion detection?**
It is reliable for clear, front-facing faces in good light, and less so with strong shadows, side angles or partly hidden faces. Facial expressions are not the same as feelings — treat results as probabilities.

**Can I use this as a deep learning / final-year project reference?**
You can study the code and the live demo freely. Please credit the author and get in touch before reusing substantial parts.

## Author

Built by **[Fluxwright](https://www.fluxwright.co)** · Founder **[Abdullah Malik](https://abdullahmalik.work)** — AI agents, web apps and product design. Read the [Fluxwright case study](https://www.fluxwright.co/projects/facial-emotion-recognition).
[GitHub](https://github.com/MalikAbdullahhh) · [LinkedIn](https://www.linkedin.com/in/abdullahmalik7/)

If this project helped you, consider starring the repo.
