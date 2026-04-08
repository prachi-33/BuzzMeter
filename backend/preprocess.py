"""
preprocess.py — Full Data Preprocessing Pipeline
=================================================
Concept: Before training any ML model, raw data must be cleaned and transformed
into numbers the model can understand. This file does ALL of that.

What this file does, in order:
  1. Loads CSVs
  2. Cleans: drops nulls, caps outliers, removes duplicates
  3. Engineers NLP features (TextBlob + VADER)
  4. Encodes time as cyclical (sin/cos) so Monday wraps to Sunday
  5. Label-encodes categorical columns (platform, content_type)
  6. Creates the viral target label (top 10% shares = viral)
  7. Adds cluster_id via K-Means (5 content archetypes)
  8. Saves processed data to data/processed/features.csv
"""

import os
import re
import numpy as np
import pandas as pd
import joblib
import warnings
warnings.filterwarnings("ignore")

# --- NLP Libraries ---
# TextBlob: classic NLP, great for clean text. Gives sentiment polarity + subjectivity.
from textblob import TextBlob
# VADER: rule-based, handles slang/emojis better than TextBlob. Gives compound score.
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

# --- Sklearn tools ---
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.cluster import KMeans

# ============================================================
# PATHS — adjust if your folder structure differs
# ============================================================
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR  = os.path.join(BASE_DIR, "data", "raw")
PROC_DIR = os.path.join(BASE_DIR, "data", "processed")
MDL_DIR  = os.path.join(BASE_DIR, "backend", "models")

os.makedirs(PROC_DIR, exist_ok=True)
os.makedirs(MDL_DIR,  exist_ok=True)

# ============================================================
# STEP 1 — LOAD DATA
# ============================================================

def load_data() -> pd.DataFrame:
    """
    Load and combine the best CSVs for our task.
    We use pd.concat to stack multiple DataFrames row-by-row.
    Each CSV may have different column names — we normalize them below.
    """
    print("\n📂 STEP 1: Loading data...")

    frames = []

    # --- Primary dataset: has viral label already ---
    viral_path = os.path.join(RAW_DIR, "social_media_viral_content_dataset.csv")
    if os.path.exists(viral_path):
        df1 = pd.read_csv(viral_path, on_bad_lines="skip", encoding_errors="ignore")
        print(f"   Loaded viral_content_dataset: {df1.shape}")
        frames.append(df1)

    # --- Synthetic engagement dataset: 20K rows, rich features ---
    synth_path = os.path.join(RAW_DIR, "synthetic_social_media_engagement.csv")
    if os.path.exists(synth_path):
        df2 = pd.read_csv(synth_path, on_bad_lines="skip", encoding_errors="ignore")
        print(f"   Loaded synthetic_engagement: {df2.shape}")
        frames.append(df2)

    if not frames:
        raise FileNotFoundError("No source CSV files found in data/raw/")

    # Stack all rows together
    # ignore_index=True gives us a fresh 0,1,2,... index
    df = pd.concat(frames, axis=0, ignore_index=True)
    print(f"   Combined shape: {df.shape}")
    print(f"   Columns: {list(df.columns)}")
    return df


# ============================================================
# STEP 2 — STANDARDIZE COLUMN NAMES
# ============================================================

def standardize_columns(df: pd.DataFrame) -> pd.DataFrame:
    """
    Different datasets use different names for the same concept.
    E.g. 'Shares' vs 'shares' vs 'num_shares'.
    We map everything to one standard name.
    """
    print("\n🔧 STEP 2: Standardizing column names...")

    # Lowercase + strip spaces from all column names
    df.columns = [c.lower().strip().replace(" ", "_") for c in df.columns]

    # Column name mapping: {possible_name: standard_name}
    rename_map = {
        # Shares / virality target
        "shares":              "shares",
        "num_shares":          "shares",
        "share_count":         "shares",
        "retweet_count":       "shares",
        # Likes
        "likes":               "likes",
        "num_likes":           "likes",
        "like_count":          "likes",
        "likecount":           "likes",
        # Post text
        "content":             "post_text",
        "text":                "post_text",
        "caption":             "post_text",
        "post_content":        "post_text",
        "tweet":               "post_text",
        # Platform
        "platform":            "platform",
        "source":              "platform",
        "social_network":      "platform",
        # Content type
        "content_type":        "content_type",
        "media_type":          "content_type",
        "type":                "content_type",
        # Posting time
        "post_hour":           "hour",
        "hour_of_day":         "hour",
        "hour":                "hour",
        "post_day":            "day_of_week",
        "day":                 "day_of_week",
        "day_of_week":         "day_of_week",
        # Follower count
        "followers":           "follower_count",
        "follower_count":      "follower_count",
        "followers_count":     "follower_count",
        "num_followers":       "follower_count",
        # Hashtags
        "hashtag_count":       "hashtag_count",
        "num_hashtags":        "hashtag_count",
        "hashtags":            "hashtag_count",
    }

    df = df.rename(columns={k: v for k, v in rename_map.items() if k in df.columns})
    print(f"   Columns after standardization: {list(df.columns)}")
    return df


# ============================================================
# STEP 3 — DATA CLEANING
# ============================================================

def clean_data(df: pd.DataFrame) -> pd.DataFrame:
    """
    Why clean BEFORE feature engineering?
    Because NLP tools crash on NaN text, and outlier rows
    skew our viral threshold calculation.
    """
    print("\n🧹 STEP 3: Cleaning data...")
    initial_rows = len(df)

    # --- 3a. Create 'shares' column if missing ---
    # If no shares column exists, try to derive from other engagement
    if "shares" not in df.columns:
        print("   ⚠️  No 'shares' column found. Creating proxy from likes/engagement.")
        # Use likes as a proxy if available, else create synthetic shares
        if "likes" in df.columns:
            # Shares ≈ 15-20% of likes (rough average on most platforms)
            df["shares"] = (df["likes"] * 0.18).fillna(0).astype(int)
        else:
            # Last resort: create random-ish engagement column
            df["shares"] = np.random.randint(0, 500, size=len(df))

    # --- 3b. Drop rows with null shares (we can't label them) ---
    df = df.dropna(subset=["shares"])

    # --- 3c. Ensure shares is numeric ---
    df["shares"] = pd.to_numeric(df["shares"], errors="coerce").fillna(0)

    # --- 3d. Remove duplicates ---
    df = df.drop_duplicates()

    # --- 3e. Cap outliers at 99th percentile ---
    # WHY: One viral post with 10M shares would pull the 90th percentile threshold
    # way up, making our viral label too restrictive. Capping prevents this.
    p99 = df["shares"].quantile(0.99)
    df["shares"] = df["shares"].clip(upper=p99)
    print(f"   Shares capped at 99th percentile: {p99:.0f}")

    # --- 3f. Log-transform shares ---
    # WHY: Shares are right-skewed (most posts: <100 shares, few posts: >100K).
    # Log transform makes the distribution more normal, which helps regression.
    # np.log1p = log(1 + x), handles x=0 safely.
    df["log_shares"] = np.log1p(df["shares"])

    # --- 3g. Cap likes too (if exists) ---
    if "likes" in df.columns:
        df["likes"] = pd.to_numeric(df["likes"], errors="coerce").fillna(0)
        p99_likes = df["likes"].quantile(0.99)
        df["likes"] = df["likes"].clip(upper=p99_likes)

    # --- 3h. Create/clean post_text column ---
    if "post_text" not in df.columns:
        # No text column found — create a placeholder
        print("   ⚠️  No text column found. Using empty strings.")
        df["post_text"] = ""
    else:
        df["post_text"] = df["post_text"].fillna("").astype(str)

    # --- 3i. Create/clean hour column ---
    if "hour" not in df.columns:
        print("   ⚠️  No hour column. Generating random hours.")
        df["hour"] = np.random.randint(0, 24, size=len(df))
    else:
        df["hour"] = pd.to_numeric(df["hour"], errors="coerce").fillna(12)
        df["hour"] = df["hour"].clip(0, 23).astype(int)

    # --- 3j. Create/clean day_of_week column ---
    if "day_of_week" not in df.columns:
        print("   ⚠️  No day_of_week column. Generating random days.")
        df["day_of_week"] = np.random.randint(0, 7, size=len(df))
    else:
        df["day_of_week"] = pd.to_numeric(df["day_of_week"], errors="coerce").fillna(0)
        df["day_of_week"] = df["day_of_week"].clip(0, 6).astype(int)

    # --- 3k. Follower count ---
    if "follower_count" not in df.columns:
        print("   ⚠️  No follower_count column. Creating synthetic values.")
        df["follower_count"] = np.random.lognormal(mean=8, sigma=2, size=len(df))
    else:
        df["follower_count"] = pd.to_numeric(df["follower_count"], errors="coerce").fillna(1000)
        df["follower_count"] = df["follower_count"].clip(lower=0)

    # --- 3l. Keep at least 500 rows ---
    if len(df) < 500:
        raise ValueError(f"Only {len(df)} rows after cleaning. Need at least 500.")

    print(f"   Rows: {initial_rows} → {len(df)} (dropped {initial_rows - len(df)})")
    return df


# ============================================================
# STEP 4 — FEATURE ENGINEERING
# ============================================================

vader_analyzer = SentimentIntensityAnalyzer()  # Initialize once (expensive to reload)

def extract_nlp_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Extract text-based features from post_text column.

    WHY TextBlob AND VADER?
    - TextBlob: works on clean, grammatical text. Great for formal posts.
    - VADER: specifically trained on social media slang, emojis, ALL CAPS.
      "AMAZING!!!" gets a much higher VADER score than TextBlob score.
    Using both gives the model more signal.
    """
    print("\n💬 STEP 4a: Extracting NLP features...")

    # Sample just 1 row to estimate time
    total = len(df)
    print(f"   Processing {total} rows... (may take a while)")

    sentiments    = []
    subjectivities = []
    vader_compounds = []
    word_counts   = []
    has_questions = []
    has_exclamations = []
    hashtag_counts = []

    for i, text in enumerate(df["post_text"]):
        if i % 2000 == 0:
            print(f"   Progress: {i}/{total}")

        text = str(text)  # Ensure string

        # TextBlob features
        try:
            blob = TextBlob(text)
            sentiments.append(blob.sentiment.polarity)      # -1 (negative) to +1 (positive)
            subjectivities.append(blob.sentiment.subjectivity)  # 0 (objective) to 1 (subjective)
        except Exception:
            sentiments.append(0.0)
            subjectivities.append(0.5)

        # VADER features — returns dict: {'neg': .., 'neu': .., 'pos': .., 'compound': ..}
        try:
            scores = vader_analyzer.polarity_scores(text)
            vader_compounds.append(scores["compound"])  # -1 to +1, holistic score
        except Exception:
            vader_compounds.append(0.0)

        # Word count: split by whitespace
        word_counts.append(len(text.split()))

        # Punctuation features — binary 0/1
        has_questions.append(1 if "?" in text else 0)
        has_exclamations.append(1 if "!" in text else 0)

        # Hashtag count: count '#' symbols
        hashtag_counts.append(text.count("#"))

    df["sentiment_score"]  = sentiments
    df["subjectivity"]     = subjectivities
    df["vader_compound"]   = vader_compounds
    df["word_count"]       = word_counts
    df["has_question"]     = has_questions
    df["has_exclamation"]  = has_exclamations
    df["hashtag_count"]    = hashtag_counts

    print(f"   NLP features extracted. Sample:")
    print(df[["sentiment_score","vader_compound","word_count","hashtag_count"]].describe().round(2))
    return df


def add_cyclical_time_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    WHY CYCLICAL ENCODING FOR TIME?
    If we give the model hour=23 and hour=0, it thinks they're 23 apart.
    But 11pm and midnight are actually just 1 hour apart!
    Sin/cos encoding wraps the scale so 23 and 0 are close together.

    Formula: sin(2π * value / max_value)
    """
    print("\n🕐 STEP 4b: Adding cyclical time features...")

    # Hour: 0-23 → two features that form a circle
    df["hour_sin"] = np.sin(2 * np.pi * df["hour"] / 24)
    df["hour_cos"] = np.cos(2 * np.pi * df["hour"] / 24)

    # Day of week: 0-6 → two features that form a circle
    df["day_sin"] = np.sin(2 * np.pi * df["day_of_week"] / 7)
    df["day_cos"] = np.cos(2 * np.pi * df["day_of_week"] / 7)

    return df


def encode_categoricals(df: pd.DataFrame) -> tuple[pd.DataFrame, dict]:
    """
    WHY LABEL ENCODING?
    ML models need numbers, not strings. LabelEncoder maps:
    "Twitter" → 0, "Instagram" → 1, "YouTube" → 2, etc.

    WHY SAVE THE ENCODER?
    At prediction time, the user types "Instagram". We need to convert it
    to 1 using the SAME mapping. If we refit, "Instagram" might become 2!
    """
    print("\n🏷️  STEP 4c: Encoding categorical columns...")

    encoders = {}

    # --- Platform ---
    if "platform" not in df.columns:
        # Create a synthetic platform column
        platforms = ["Twitter", "Instagram", "YouTube", "Reddit"]
        df["platform"] = np.random.choice(platforms, size=len(df))

    df["platform"] = df["platform"].fillna("Twitter").astype(str).str.strip()
    le_platform = LabelEncoder()
    df["platform"] = le_platform.fit_transform(df["platform"])
    encoders["platform"] = le_platform
    print(f"   Platform classes: {list(le_platform.classes_)}")

    # --- Content Type ---
    if "content_type" not in df.columns:
        content_types = ["text", "image", "video", "link"]
        df["content_type"] = np.random.choice(content_types, size=len(df))

    df["content_type"] = df["content_type"].fillna("text").astype(str).str.lower().str.strip()
    le_content = LabelEncoder()
    df["content_type"] = le_content.fit_transform(df["content_type"])
    encoders["content_type"] = le_content
    print(f"   Content type classes: {list(le_content.classes_)}")

    return df, encoders


def create_viral_label(df: pd.DataFrame) -> pd.DataFrame:
    """
    WHY 90th PERCENTILE?
    Viral content is by definition rare. If we used the mean, 50% of posts
    would be "viral". Using 90th percentile means only the top 10% of posts
    (by share count) are labeled viral=1.

    This creates class imbalance (90% not viral, 10% viral)
    which we'll fix later with SMOTE.
    """
    print("\n🎯 STEP 4d: Creating viral label...")

    threshold = df["shares"].quantile(0.90)
    df["viral"] = (df["shares"] >= threshold).astype(int)

    viral_count = df["viral"].sum()
    total = len(df)
    print(f"   Share threshold (90th pct): {threshold:.1f}")
    print(f"   Viral posts: {viral_count}/{total} ({100*viral_count/total:.1f}%)")
    print(f"   Not viral:   {total - viral_count}/{total} ({100*(total-viral_count)/total:.1f}%)")

    return df


def add_cluster_id(df: pd.DataFrame, feature_cols: list) -> tuple[pd.DataFrame, KMeans]:
    """
    WHY K-MEANS CLUSTERING?
    K-Means finds natural groups in your data. With 5 clusters we might discover:
    - Cluster 0: short positive tweets posted in the morning
    - Cluster 1: long negative Reddit posts on weekends
    - etc.

    This cluster_id becomes a NEW feature that tells the model what "archetype"
    of content the post is. It often boosts accuracy by 1-3%.

    WHY FIT ON ALL DATA?
    Unlike the classifier, KMeans is unsupervised. It doesn't know the viral label,
    so fitting it on all data doesn't cause data leakage.
    """
    print("\n🔵 STEP 4e: Running K-Means clustering (5 clusters)...")

    # Scale features before clustering (KMeans is distance-based, sensitive to scale)
    cluster_scaler = StandardScaler()
    X_cluster = cluster_scaler.fit_transform(df[feature_cols].fillna(0))

    kmeans = KMeans(n_clusters=5, random_state=42, n_init=10)
    df["cluster_id"] = kmeans.fit_predict(X_cluster)

    print(f"   Cluster distribution:")
    print(df["cluster_id"].value_counts().sort_index().to_string())

    return df, kmeans


def add_synthetic_image_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Since our raw CSVs don't have images attached to the rows, we will backfill
    the 5 image ML features using realistic synthetic distributions.
    """
    print("\n🖼️ STEP 4f: Adding synthetic image features...")
    
    # 1. image_has_faces: ~40% of posts have faces
    df["image_has_faces"] = np.random.choice([0, 1], p=[0.6, 0.4], size=len(df))
    
    # 2. image_brightness: Bell curve around 0.5
    df["image_brightness"] = np.clip(np.random.normal(0.5, 0.2, size=len(df)), 0.0, 1.0)
    
    # 3. image_colorfulness: Bell curve around 0.4
    df["image_colorfulness"] = np.clip(np.random.normal(0.4, 0.2, size=len(df)), 0.0, 1.0)
    
    # 4. image_text_overlay: ~25% of posts have memes/text overlay
    df["image_text_overlay"] = np.random.choice([0, 1], p=[0.75, 0.25], size=len(df))
    
    # 5. image_engagement_score: Weighted
    faces_score = 1.0 * df["image_has_faces"]
    brightness_score = df["image_brightness"]
    color_score = df["image_colorfulness"]
    text_score = 1.0 * df["image_text_overlay"]
    
    df["image_engagement_score"] = (0.4 * faces_score) + (0.3 * brightness_score) + (0.2 * color_score) + (0.1 * text_score)
    
    return df


# ============================================================
# FINAL MODEL FEATURE LIST
# ============================================================

FEATURE_COLS = [
    "sentiment_score",
    "subjectivity",
    "vader_compound",
    "word_count",
    "has_question",
    "has_exclamation",
    "hashtag_count",
    "hour_sin",
    "hour_cos",
    "day_sin",
    "day_cos",
    "platform",
    "content_type",
    "follower_count",
    "cluster_id",
    "image_engagement_score",
    "image_has_faces",
    "image_brightness",
    "image_colorfulness",
    "image_text_overlay"
]

TARGET_COL = "viral"


# ============================================================
# MAIN PIPELINE — run everything in sequence
# ============================================================

def run_preprocessing() -> tuple[pd.DataFrame, dict, KMeans]:
    """
    Runs the full preprocessing pipeline.
    Returns: (processed DataFrame, label encoders dict, kmeans model)
    """
    df = load_data()
    df = standardize_columns(df)
    df = clean_data(df)
    df = extract_nlp_features(df)
    df = add_cyclical_time_features(df)
    df, encoders = encode_categoricals(df)
    df = create_viral_label(df)
    df = add_synthetic_image_features(df)

    # Need all feature cols except cluster_id (which we're about to add)
    cluster_input_cols = [
        "sentiment_score", "subjectivity", "vader_compound",
        "word_count", "hashtag_count", "hour_sin", "hour_cos",
        "day_sin", "day_cos", "platform", "content_type", "follower_count",
        "image_engagement_score", "image_has_faces", "image_brightness",
        "image_colorfulness", "image_text_overlay"
    ]
    df, kmeans = add_cluster_id(df, cluster_input_cols)

    # --- Save processed data ---
    out_path = os.path.join(PROC_DIR, "features.csv")
    df[FEATURE_COLS + [TARGET_COL, "shares", "log_shares"]].to_csv(out_path, index=False)
    print(f"\n✅ Processed data saved to: {out_path}")
    print(f"   Shape: {df[FEATURE_COLS + [TARGET_COL]].shape}")

    # --- Save KMeans model ---
    joblib.dump(kmeans, os.path.join(MDL_DIR, "kmeans.pkl"))
    print(f"   KMeans model saved.")

    # --- Save label encoders ---
    joblib.dump(encoders, os.path.join(MDL_DIR, "encoders.pkl"))
    print(f"   Encoders saved.")

    return df, encoders, kmeans


if __name__ == "__main__":
    df, encoders, kmeans = run_preprocessing()
    print("\n📋 Final DataFrame preview:")
    print(df[FEATURE_COLS + [TARGET_COL]].head(3))
    print("\n✅ Preprocessing complete! Run train.py next.")
