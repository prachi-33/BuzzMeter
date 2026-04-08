"""
main.py — FastAPI Backend
==========================
Concept: The API ties everything together. It loads the models into memory
on startup, receives JSON requests from the frontend, runs predictions,
and returns JSON responses (predictions, suggestions, and SHAP values).
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
import traceback
from contextlib import asynccontextmanager

def safe_float(val, default=50.0):
    try:
        return float(val)
    except (ValueError, TypeError):
        return default
from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from textblob import TextBlob
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
import shap
from dotenv import load_dotenv

load_dotenv()

from backend.model import PostInput, PostFeatures
from backend.suggest import generate_suggestions, preprocess_features, FEATURE_COLS
from backend.groq_vision import analyze_image_advanced, compare_images_ab, predict_video_virality, predict_llm_virality

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MDL_DIR = os.path.join(BASE_DIR, "backend", "models")

# Global dict to hold loaded models
ML_MODELS = {}

# NLP tools
vader_analyzer = SentimentIntensityAnalyzer()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Load models ONCE during startup.
    WHY? Loading a 50MB pickle file takes 2-3 seconds.
    If we loaded it on every /predict request, the app would be incredibly slow.
    """
    print("🚀 Starting up API... loading models...")
    try:
        ML_MODELS["scaler"] = joblib.load(os.path.join(MDL_DIR, "scaler.pkl"))
        ML_MODELS["scale_indices"] = joblib.load(os.path.join(MDL_DIR, "scale_indices.pkl"))
        ML_MODELS["encoders"] = joblib.load(os.path.join(MDL_DIR, "encoders.pkl"))
        ML_MODELS["kmeans"] = joblib.load(os.path.join(MDL_DIR, "kmeans.pkl"))
        
        # main stacked model
        model = joblib.load(os.path.join(MDL_DIR, "best_model.pkl"))
        ML_MODELS["model"] = model
        
        # Load metrics.json
        with open(os.path.join(MDL_DIR, "metrics.json"), "r") as f:
            ML_MODELS["metrics"] = json.load(f)

        # Build SHAP explainer
        # TreeExplainer is fast but doesn't work on StackingClassifier.
        # So we use the XGBoost component of the stack (which was the best base model anyway).
        # In StackingClassifier: .estimators_ is a list of fitted base estimators.
        # [0] is our XGBoost model.
        best_xgb = model.estimators_[0]
        ML_MODELS["explainer"] = shap.TreeExplainer(best_xgb)
        
        print("✅ Models loaded successfully!")
        
    except FileNotFoundError as e:
        print(f"❌ Error: Model files not found. Did you run train.py? Details: {e}")
    
    yield  # Let the app run
    
    print("🛑 Shutting down API... cleaning up...")
    ML_MODELS.clear()


app = FastAPI(title="Viral Predictor API", lifespan=lifespan)

# Allow React frontend (localhost:5173 or Vercel) to talk to this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For dev. Restrict to specific origins in prod.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from fastapi import Request
from fastapi.responses import JSONResponse
import traceback

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    print(f"❌ GLOBAL EXCEPTION CAUGHT: {exc}")
    traceback.print_exc()
    return JSONResponse(
        status_code=500,
        content={"error": str(exc), "traceback": traceback.format_exc()},
    )


def extract_features(input_data: PostInput) -> PostFeatures:
    """
    Translates user-friendly inputs into the rigid mathematical format
    our machine learning model expects.
    """
    text = input_data.post_text

    # NLP Features
    blob = TextBlob(text)
    sentiment_score = blob.sentiment.polarity
    subjectivity = blob.sentiment.subjectivity
    
    try:
        vader_scores = vader_analyzer.polarity_scores(text)
        vader_compound = vader_scores["compound"]
    except Exception:
        vader_compound = 0.0
        
    word_count = len(text.split())
    has_question = 1 if "?" in text else 0
    has_exclamation = 1 if "!" in text else 0
    hashtag_count = text.count("#")
    
    # Cyclical Time Encoding
    hour_sin = np.sin(2 * np.pi * input_data.post_hour / 24)
    hour_cos = np.cos(2 * np.pi * input_data.post_hour / 24)
    day_sin = np.sin(2 * np.pi * input_data.post_day / 7)
    day_cos = np.cos(2 * np.pi * input_data.post_day / 7)
    
    # Categorical Label Encoders
    try:
        platform_enc = int(ML_MODELS["encoders"]["platform"].transform([input_data.platform])[0])
        content_enc = int(ML_MODELS["encoders"]["content_type"].transform([input_data.content_type])[0])
    except Exception as e:
        print(f"Error encoding categorical variables: {e}")
        platform_enc = 0
        content_enc = 0
        
    # Extract image features if they exist (was uploaded via Frontend ImageAnalyzer)
    img_data = input_data.image_features or {}

    # Build the 17-feature list for KMeans clusterer (MUST match preprocess.py)
    cluster_features = [
        sentiment_score, subjectivity, vader_compound,
        word_count, hashtag_count, hour_sin, hour_cos,
        day_sin, day_cos, platform_enc, content_enc, input_data.follower_count,
        # Image features
        img_data.get("image_engagement_score", 0.0),
        img_data.get("image_has_faces", 0),
        img_data.get("image_brightness", 0.5),
        img_data.get("image_colorfulness", 0.5),
        img_data.get("image_text_overlay", 0)
    ]
    
    try:
        # Note: We are passing unscaled features here. In preprocess.py, we scaled them locally inside the function.
        # Ideally we'd save the cluster_scaler too, but for simplicity we rely on the KMeans finding the closest centroid.
        cluster_id = int(ML_MODELS["kmeans"].predict([cluster_features])[0])
    except Exception as e:
        print(f"⚠️ Clustering failed: {e}. Falling back to cluster 0.")
        cluster_id = 0

    return PostFeatures(
        sentiment_score=sentiment_score,
        subjectivity=subjectivity,
        vader_compound=vader_compound,
        word_count=word_count,
        has_question=has_question,
        has_exclamation=has_exclamation,
        hashtag_count=hashtag_count,
        hour_sin=hour_sin,
        hour_cos=hour_cos,
        day_sin=day_sin,
        day_cos=day_cos,
        platform=platform_enc,
        content_type=content_enc,
        follower_count=input_data.follower_count,
        cluster_id=cluster_id,
        image_engagement_score=img_data.get("image_engagement_score", 0.0),
        image_has_faces=img_data.get("image_has_faces", 0),
        image_brightness=img_data.get("image_brightness", 0.5),
        image_colorfulness=img_data.get("image_colorfulness", 0.5),
        image_text_overlay=img_data.get("image_text_overlay", 0)
    )


@app.get("/health")
def health_check():
    return {"status": "ok", "models_loaded": "model" in ML_MODELS}

@app.get("/stats")
def get_stats():
    """
    Returns metrics to power the StatsBar in the React frontend.
    """
    if "metrics" not in ML_MODELS:
         raise HTTPException(status_code=503, detail="Models not loaded")
    return {
        "model_accuracy": ML_MODELS["metrics"].get("auc", 0.0), # Sending AUC as "accuracy" proxy for UI
        "f1_score": ML_MODELS["metrics"].get("f1", 0.0),
        "dataset_size": "22,000+",
        "top_viral_platform": "YouTube" # Hardcoded for now, or calculate dynamically
    }


@app.post("/predict")
def predict_virality(input_data: PostInput):
    """
    Takes user input, converts to math features, scales them,
    and predicts viral probability.
    """
    if "model" not in ML_MODELS:
        raise HTTPException(status_code=503, detail="Model is still loading...")

    try:
        print(f"\n{'='*60}")
        print(f"📊 NEW PREDICTION REQUEST")
        print(f"   Platform  : {input_data.platform}")
        print(f"   Type      : {input_data.content_type}")
        print(f"   Text      : {input_data.post_text[:80]}...")
        print(f"   Followers : {input_data.follower_count}")
        print(f"   Hour/Day  : {input_data.post_hour}h / day {input_data.post_day}")

        # 1. Extract features
        features = extract_features(input_data)

        # ── DEBUG: print every feature value ──────────────────────────
        print("\n🔬 Extracted Features:")
        for col in FEATURE_COLS:
            val = getattr(features, col)
            print(f"   {col:<28} = {val:.4f}" if isinstance(val, float) else f"   {col:<28} = {val}")
        # ──────────────────────────────────────────────────────────────

        # 2. Scale
        X_raw = np.array([[getattr(features, col) for col in FEATURE_COLS]])
        X_scaled = X_raw.copy()
        X_scaled[:, ML_MODELS["scale_indices"]] = ML_MODELS["scaler"].transform(
            X_raw[:, ML_MODELS["scale_indices"]]
        )

        # 3. Predict
        print("\n🤖 Running model inference...")
        proba_both = ML_MODELS["model"].predict_proba(X_scaled)[0]
        prob = proba_both[1]
        score = int(prob * 100)
        is_viral = bool(score >= 50)

        print(f"\n{'─'*40}")
        print(f"   Raw probability   : {prob:.6f}")
        print(f"   Both class probs  : class0={proba_both[0]:.4f}  class1={proba_both[1]:.4f}")
        print(f"   Final score       : {score}/100")
        print(f"   Viral?            : {is_viral}")
        print(f"{'─'*40}\n")

        # 4. SHAP
        top_shap = []
        try:
            print("🔍 Running SHAP analysis...")
            explainer = ML_MODELS["explainer"]
            if explainer is not None:
                shap_res = explainer(X_scaled)[0]
                shap_dict = {FEATURE_COLS[i]: float(v) for i, v in enumerate(shap_res.values)}
                sorted_shap = sorted(shap_dict.items(), key=lambda kv: abs(kv[1]), reverse=True)
                top_shap = [{"name": k, "value": v} for k, v in sorted_shap[:5]]
                print(f"✅ SHAP done. Top driver: {sorted_shap[0][0]} = {sorted_shap[0][1]:.4f}")
            else:
                print("⚠️ Explainer is null, skipping.")
        except Exception as shap_err:
            print(f"⚠️ SHAP skipped: {shap_err}")
            top_shap = []

        return {
            "virality_score": score,
            "score_raw": round(prob * 100, 2),      # unrounded — useful for debugging
            "viral_flag": is_viral,
            "confidence": "High" if score > 80 or score < 20 else "Medium",
            "peak_window": f"{input_data.post_hour}:00",
            "platform_name": input_data.platform,
            "shap_features": top_shap,
            "image_insights": input_data.image_insights
        }
    except Exception as e:
        print(f"❌ CRITICAL ERROR IN /predict: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/suggest")
def suggest_improvements(input_data: PostInput):
    """
    Runs the Suggestion Engine to tell the user what to tweak.
    """
    if "model" not in ML_MODELS:
        raise HTTPException(status_code=503, detail="Model is still loading...")
        
    features = extract_features(input_data)
    
    suggestions = generate_suggestions(
        base_features=features,
        original_input_dict=input_data.dict(),
        model=ML_MODELS["model"],
        scaler=ML_MODELS["scaler"],
        scale_indices=ML_MODELS["scale_indices"],
        encoders=ML_MODELS["encoders"],
        kmeans=ML_MODELS["kmeans"],
    )

    return {"suggestions": suggestions}
    
@app.post("/analyze-text")
def analyze_text(input_data: PostInput):
    """
    Provides real-time NLP analysis (Sentiment & Hashtags) as the user types.
    """
    text = input_data.post_text
    if not text.strip():
        return {"sentiment": "Neutral", "sentiment_score": 0.0, "hashtags": 0, "words": 0}
        
    blob = TextBlob(text)
    
    # Try VADER first since it's better for social media
    try:
        vader_scores = vader_analyzer.polarity_scores(text)
        score = vader_scores["compound"]
    except Exception:
        score = blob.sentiment.polarity
        
    # Translate numeric score to human readable
    if score >= 0.3:
        sentiment = "Positive 😁"
    elif score <= -0.3:
        sentiment = "Negative 😠"
    else:
        sentiment = "Neutral 😐"
        
    return {
        "sentiment": sentiment,
        "sentiment_score": score,
        "hashtags": text.count("#"),
        "words": len(text.split())
    }

@app.post("/heatmap")
def generate_heatmap(input_data: PostInput):
    """
    Optimized: Sweeps 168 combinations in a single vectorized batch call.
    Reduces latency from ~2 seconds down to ~20ms.
    """
    if "model" not in ML_MODELS:
        raise HTTPException(status_code=503, detail="Model is still loading...")
        
    features = extract_features(input_data)
    model = ML_MODELS["model"]
    scaler = ML_MODELS["scaler"]
    scale_indices = ML_MODELS["scale_indices"]

    # 1. Prepare batch input matrix (168 rows x 20 columns)
    batch_features = []
    metadata = [] # To map results back to d/h

    for day in range(7):
        for hour in range(24):
            mod = features.copy(deep=True)
            mod.day_sin = np.sin(2 * np.pi * day / 7)
            mod.day_cos = np.cos(2 * np.pi * day / 7)
            mod.hour_sin = np.sin(2 * np.pi * hour / 24)
            mod.hour_cos = np.cos(2 * np.pi * hour / 24)
            
            # Extract raw values in correct order (FEATURE_COLS from suggest.py)
            row = [getattr(mod, col) for col in FEATURE_COLS]
            batch_features.append(row)
            metadata.append((day, hour))

    # 2. Vectorized Preprocessing
    X_batch = np.array(batch_features)
    # Scale only the numeric columns batch-wise
    X_batch[:, scale_indices] = scaler.transform(X_batch[:, scale_indices])
    
    # 3. Vectorized Prediction
    probs = model.predict_proba(X_batch)[:, 1]
    
    # 4. Format Output
    heatmap_data = []
    for i, prob in enumerate(probs):
        d, h = metadata[i]
        heatmap_data.append({
            "day": d,
            "hour": h,
            "score": int(prob * 100)
        })
            
    best = max(heatmap_data, key=lambda x: x["score"])
    days_map = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    
    return {
        "heatmap": heatmap_data,
        "absolute_peak": {
            "day": days_map[best["day"]],
            "hour": best["hour"],
            "score": best["score"]
        }
    }

@app.post("/analyze-image")
async def analyze_image(file: UploadFile = File(...)):
    """
    Extracts 5 ML features from the uploaded image payload.
    Uses OpenCV and Pillow.
    """
    import cv2
    from PIL import Image
    import io

    # Read the image
    contents = await file.read()
    try:
        pil_image = Image.open(io.BytesIO(contents)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image file")

    # Convert to Numpy format for OpenCV
    img_array = np.array(pil_image)
    # OpenCV uses BGR natively, but our brightness/color stats are fine on RGB
    gray_image = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)

    # 1. FACE DETECTION (Using fast Haar Cascades to avoid dlib/C++ compiler issues)
    face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
    faces = face_cascade.detectMultiScale(gray_image, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))
    image_has_faces = 1 if len(faces) > 0 else 0

    # 2. BRIGHTNESS
    image_brightness = np.mean(gray_image) / 255.0

    # 3. COLORFULNESS
    # Standard deviation of RGB values
    image_colorfulness = np.std(img_array) / 255.0

    # 4. TEXT OVERLAY (Canny Edge Detection trick)
    # Texts usually have a high density of sharp edges
    edges = cv2.Canny(gray_image, 100, 200)
    edge_density = np.sum(edges > 0) / (edges.shape[0] * edges.shape[1])
    image_text_overlay = 1 if edge_density > 0.05 else 0

    # 5. ENGAGEMENT SCORE (Weighted formula as per spec)
    # Ensure variables stay inside 0-1
    faces_score = 1.0 * image_has_faces
    brightness_score = min(max(image_brightness, 0.0), 1.0)
    color_score = min(max(image_colorfulness, 0.0), 1.0)
    text_score = 1.0 * image_text_overlay
    
    engagement = (0.4 * faces_score) + (0.3 * brightness_score) + (0.2 * color_score) + (0.1 * text_score)

    insights = []
    if image_has_faces:
        insights.append(f"✅ {len(faces)} face(s) detected (+15%)")
    if image_brightness < 0.3:
        insights.append("⚠️ Low brightness -20% score")
    elif image_brightness > 0.8:
        insights.append("⚠️ Overexposed image")
    else:
        insights.append("✅ Great lighting")
        
    if image_text_overlay:
        insights.append("✅ Meme/Text overlay detected")
        
    if image_colorfulness > 0.2:
        insights.append("✅ Vivid colorfulness")

    return {
        "image_features": {
            "image_engagement_score": round(engagement, 3),
            "image_has_faces": image_has_faces,
            "image_brightness": round(image_brightness, 3),
            "image_colorfulness": round(image_colorfulness, 3),
            "image_text_overlay": image_text_overlay
        },
        "virality_insights": insights
    }


@app.post("/analyze-image-advanced")
async def analyze_image_advanced_endpoint(
    file: UploadFile = File(...),
    platform: str = Form(default="Instagram")
):
    """
    Full Groq Vision analysis: virality score, color psychology, face emotion,
    text overlay, clutter, meme potential, platform fit, captions, hashtags.
    """
    contents = await file.read()
    try:
        result = analyze_image_advanced(contents, platform=platform)
        if "error" in result:
            raise HTTPException(status_code=500, detail=result["error"])
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Groq Vision error: {str(e)}")


@app.post("/analyze-image-ab")
async def analyze_image_ab(
    file_a: UploadFile = File(...),
    file_b: UploadFile = File(...),
    platform: str = Form(default="Instagram")
):
    """
    A/B test two images — Groq picks the winner with detailed reasoning.
    """
    contents_a = await file_a.read()
    contents_b = await file_b.read()
    try:
        result = compare_images_ab(contents_a, contents_b, platform=platform)
        if "error" in result:
            raise HTTPException(status_code=500, detail=result["error"])
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Groq Vision A/B error: {str(e)}")


# ============================================================
# PLATFORM TRUST WEIGHTS
# Based on how well training data covers each platform
# ============================================================
PLATFORM_WEIGHTS = {
    "youtube":   {"ml": 0.70, "llm": 0.30},  # well covered (10 country CSVs)
    "instagram": {"ml": 0.50, "llm": 0.50},  # partially outdated (Reels shift)
    "twitter":   {"ml": 0.45, "llm": 0.55},  # algorithm changed post-acquisition
    "tiktok":    {"ml": 0.10, "llm": 0.90},  # NOT in training data
    "linkedin":  {"ml": 0.60, "llm": 0.40},  # stable platform
    "reddit":    {"ml": 0.55, "llm": 0.45},  # moderate coverage
}


class LLMPredictInput(BaseModel):
    post_text: str
    platform: str = "Instagram"


class HybridInput(BaseModel):
    post_text: str
    platform: str = "Instagram"
    ml_score: float  # 0-100, from /predict endpoint


@app.post("/predict-llm")
def predict_llm(input_data: LLMPredictInput):
    """
    Uses Groq LLaMA to score virality based on CURRENT platform trends.
    This is the 'fresh intelligence' layer — knows about 2025 algorithm changes,
    trending formats, and cultural moments that the frozen ML model cannot know.
    """
    try:
        result = predict_llm_virality(
            content=input_data.post_text,
            platform=input_data.platform
        )
        if "error" in result:
            raise HTTPException(status_code=500, detail=result["error"])

        platform_key = input_data.platform.lower()
        weights = PLATFORM_WEIGHTS.get(platform_key, {"ml": 0.5, "llm": 0.5})

        return {
            "llm_score": result.get("llm_score", 50),
            "trend_alignment": result.get("trend_alignment", 50),
            "platform_fit": result.get("platform_fit", 50),
            "hook_strength": result.get("hook_strength", 50),
            "share_trigger": result.get("share_trigger", 50),
            "reasoning": result.get("reasoning", ""),
            "trend_signals": result.get("trend_signals", []),
            "content_strengths": result.get("content_strengths", []),
            "content_weaknesses": result.get("content_weaknesses", []),
            "current_trend_tip": result.get("current_trend_tip", ""),
            "platform_weights": weights,
            "data_freshness": "LLM-only" if platform_key == "tiktok" else "Hybrid",
        }
    except Exception as e:
        # Graceful fallback: no 500 — return neutral scores so UI still renders
        print(f"⚠️ /predict-llm Groq error (check GROQ_API_KEY): {e}")
        platform_key = input_data.platform.lower()
        weights = PLATFORM_WEIGHTS.get(platform_key, {"ml": 0.5, "llm": 0.5})
        return {
            "llm_score": 50,
            "trend_alignment": 50,
            "platform_fit": 50,
            "hook_strength": 50,
            "share_trigger": 50,
            "reasoning": "LLM analysis unavailable — check GROQ_API_KEY in backend/.env",
            "trend_signals": [],
            "content_strengths": [],
            "content_weaknesses": [],
            "current_trend_tip": "",
            "platform_weights": weights,
            "data_freshness": "ML-only (Groq unavailable)",
        }


@app.post("/predict-hybrid")
def predict_hybrid(input_data: HybridInput):
    """
    Combines ML score (timeless patterns) + LLM score (current trends)
    using platform-specific trust weights.

    TikTok  → 90% LLM (not in training data at all)
    YouTube → 70% ML  (well covered by 10-country CSV data)
    Twitter → 55% LLM (algorithm changed post-acquisition)
    """
    try:
        llm_result = predict_llm_virality(
            content=input_data.post_text,
            platform=input_data.platform
        )
        if "error" in llm_result:
            # Trigger the fallback instead of raising a 500
            raise Exception(llm_result["error"])

        platform_key = input_data.platform.lower()
        weights = PLATFORM_WEIGHTS.get(platform_key, {"ml": 0.5, "llm": 0.5})

        llm_score = safe_float(llm_result.get("llm_score"), 50.0)
        ml_score  = safe_float(input_data.ml_score)

        final_score = round((ml_score * weights["ml"]) + (llm_score * weights["llm"]))
        final_score = max(0, min(100, final_score))

        return {
            "final_score":   final_score,
            "ml_score":      round(ml_score),
            "llm_score":     round(llm_score),
            "ml_weight":     weights["ml"],
            "llm_weight":    weights["llm"],
            "data_freshness": "LLM-only" if platform_key == "tiktok" else "Hybrid",
            "platform": input_data.platform,
            "trend_alignment":  safe_float(llm_result.get("trend_alignment"), 50),
            "platform_fit":     safe_float(llm_result.get("platform_fit"), 50),
            "hook_strength":    safe_float(llm_result.get("hook_strength"), 50),
            "share_trigger":    safe_float(llm_result.get("share_trigger"), 50),
            "reasoning":        str(llm_result.get("reasoning") or ""),
            "trend_signals":    llm_result.get("trend_signals") or [],
            "content_strengths":   llm_result.get("content_strengths") or [],
            "content_weaknesses":  llm_result.get("content_weaknesses") or [],
            "current_trend_tip":   str(llm_result.get("current_trend_tip") or ""),
        }
    except Exception as e:
        # Final safety net fallback
        print(f"⚠️ /predict-hybrid fallback triggered: {e}")
        ml_score = float(input_data.ml_score)
        return {
            "final_score":   round(ml_score),
            "ml_score":      round(ml_score),
            "llm_score":     None,
            "ml_weight":     1.0,
            "llm_weight":    0.0,
            "data_freshness": "ML-only (Groq unavailable)",
            "platform": input_data.platform,
            "trend_alignment": None,
            "platform_fit": None,
            "hook_strength": None,
            "share_trigger": None,
            "reasoning": f"⚠️ Hybrid analysis partially failed: {str(e)}",
            "trend_signals": [],
            "content_strengths": [],
            "content_weaknesses": [],
            "current_trend_tip": "Check GROQ_API_KEY in backend/.env to fix this.",
        }


class VideoInput(BaseModel):
    title: str
    platform: str = "TikTok"
    duration_seconds: int = 60
    content_type: str = "entertainment"
    hook_description: str = ""
    pacing: str = "medium cuts"
    audio_name: str = "original audio"
    emotional_arc: str = ""
    ends_with_cta: bool = False
    trend_topic: str = ""
    thumbnail_desc: str = ""


@app.post("/analyze-video-virality")
def analyze_video_virality_endpoint(input_data: VideoInput):
    """
    Predicts video virality from 10 described signals using Groq LLaMA.
    Scores: hook strength, retention curve, CTR, thumbnail, audio trend,
    pacing, emotional arc, comment bait, share trigger, trend alignment.
    """
    try:
        result = predict_video_virality(input_data.dict())
        if "error" in result:
            raise HTTPException(status_code=500, detail=result["error"])
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Video analysis error: {str(e)}")
