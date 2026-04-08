"""
suggest.py — The Suggestion Engine
===================================
Concept: How do we tell the user to improve their post?
We take their current post features, create dozens of "what if" copies (tweaking the hour,
hashtag count, word count, etc.), and run the trained model on ALL of them.

If changing the hour from 9AM to 2PM increases the virality score from 0.40 to 0.55,
we return that as a top suggestion!

This is a classic "perturbation" technique in ML.
"""

import numpy as np
import pandas as pd
from backend.model import PostFeatures

# These are the exact columns the scaler and model expect
FEATURE_COLS = [
    "sentiment_score", "subjectivity", "vader_compound",
    "word_count", "has_question", "has_exclamation",
    "hashtag_count", "hour_sin", "hour_cos",
    "day_sin", "day_cos", "platform", "content_type",
    "follower_count", "cluster_id",
    "image_engagement_score", "image_has_faces", "image_brightness",
    "image_colorfulness", "image_text_overlay"
]

# The ones that need scaling:
SCALE_COLS = [
    "follower_count", "word_count", "hashtag_count",
    "sentiment_score", "vader_compound", "subjectivity",
]

def preprocess_features(features: PostFeatures, scaler, scale_indices) -> np.ndarray:
    """
    Takes a PostFeatures object, extracts the values in the right order,
    and scales the continuous variables using the pre-fitted scaler.
    """
    # 1. Convert to a list in the exact order of FEATURE_COLS
    feature_dict = features.dict()
    row = np.array([feature_dict[col] for col in FEATURE_COLS], dtype=float)
    
    # 2. Scale the continuous features
    # Note: scaler.transform expects a 2D array, so we reshape(1, -1)
    scaled_values = scaler.transform(row[scale_indices].reshape(1, -1))[0]
    
    # Put the scaled values back into the row
    row[scale_indices] = scaled_values
    
    return row.reshape(1, -1)


def generate_suggestions(
    base_features: PostFeatures,
    original_input_dict: dict,
    model,
    scaler,
    scale_indices,
    encoders,
    kmeans
):
    """
    Optimized: Collects all 50+ perturbations and predicts them in ONE vectorized batch.
    """
    print("\n💡 STEP 12: Generating suggestions (Vectorized)...")
    
    # 1. Get baseline
    X_base = preprocess_features(base_features, scaler, scale_indices)
    base_score = model.predict_proba(X_base)[0, 1]

    perturbations = [] # List of (PostFeatures, metadata)
    
    # A. Platforms
    for plat in ["Twitter", "Instagram", "YouTube", "Reddit"]:
        if plat == original_input_dict.get("platform"): continue
        try:
            mod = base_features.copy(deep=True)
            mod.platform = int(encoders["platform"].transform([plat])[0])
            perturbations.append((mod, {"feature": "platform", "val": plat, "msg": f"Try posting this on {plat} instead."}))
        except: continue

    # B. Hours
    for hour in range(24):
        if hour == original_input_dict.get("post_hour"): continue
        mod = base_features.copy(deep=True)
        mod.hour_sin = np.sin(2 * np.pi * hour / 24)
        mod.hour_cos = np.cos(2 * np.pi * hour / 24)
        perturbations.append((mod, {"feature": "post_hour", "val": f"{hour}:00", "msg": f"Wait until {hour}:00 to post."}))

    # C. Hashtag Count
    for h_count in [3, 5, 7, 10, 15]:
        if h_count == base_features.hashtag_count: continue
        mod = base_features.copy(deep=True)
        mod.hashtag_count = h_count
        perturbations.append((mod, {"feature": "hashtag_count", "val": h_count, "msg": f"Use exactly {h_count} hashtags."}))

    # D. Word Count
    for wc in [20, 50, 100, 200, 300]:
        if abs(wc - base_features.word_count) < 10: continue
        mod = base_features.copy(deep=True)
        mod.word_count = wc
        perturbations.append((mod, {"feature": "word_count", "val": wc, "msg": f"Target around {wc} words."}))

    # E. Viral Phrases (Requires NLP re-calc but still batchable)
    viral_phrases = ["What do you guys think?", "Wait for it...", "Link in bio", "Drop a comment!"]
    current_text = original_input_dict.get("post_text", "")
    from textblob import TextBlob
    from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
    vader = SentimentIntensityAnalyzer()

    for phrase in viral_phrases:
        if phrase.lower() in current_text.lower(): continue
        mod = base_features.copy(deep=True)
        new_text = f"{current_text} {phrase}"
        blob = TextBlob(new_text)
        mod.sentiment_score = blob.sentiment.polarity
        mod.vader_compound = vader.polarity_scores(new_text)["compound"]
        mod.word_count = len(new_text.split())
        perturbations.append((mod, {"feature": "viral_phrase", "val": phrase, "msg": f'Add phrase: "{phrase}"'}))

    if not perturbations: return []

    # 2. Batch Preprocessing
    batch_rows = []
    for mod, _ in perturbations:
        row = [getattr(mod, col) for col in FEATURE_COLS]
        batch_rows.append(row)
    
    X_batch = np.array(batch_rows)
    X_batch[:, scale_indices] = scaler.transform(X_batch[:, scale_indices])
    
    # 3. Batch Prediction
    probs = model.predict_proba(X_batch)[:, 1]
    
    # 4. Filter & Sort
    all_suggestions = []
    for i, prob in enumerate(probs):
        delta = prob - base_score
        if delta > 0.02: # Lower threshold to find more variety
            meta = perturbations[i][1]
            all_suggestions.append({
                "feature": meta["feature"],
                "new_value": meta["val"],
                "score_improvement": round(delta * 100, 1),
                "message": meta["msg"]
            })

    all_suggestions = sorted(all_suggestions, key=lambda x: x["score_improvement"], reverse=True)
    
    final = []
    seen = set()
    for s in all_suggestions:
        if s["feature"] not in seen:
            final.append(s)
            seen.add(s["feature"])
        if len(final) == 4: break

    return final
