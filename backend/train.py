"""
train.py — Full ML Training Pipeline
=====================================
Concept: This file takes the clean features.csv and trains, evaluates,
and compares 5 different models, then tunes the best one and saves it.

Pipeline order:
  1. Load features.csv
  2. Split into train/test (stratified so viral ratio is balanced)
  3. Scale numeric features (fit ONLY on train)
  4. Apply SMOTE to fix class imbalance (ONLY on train)
  5. Train 5 models and compare AUC-ROC
  6. Tune XGBoost with Optuna (50 trials)
  7. Build Stacked Ensemble (XGB + RF + LR)
  8. Full evaluation: AUC-ROC, F1, Precision, Recall, Confusion Matrix
  9. Save best model + scaler
"""

import os
import warnings
import json
import numpy as np
import pandas as pd
import joblib
import matplotlib
matplotlib.use("Agg")  # Non-interactive backend (works on servers without display)
import matplotlib.pyplot as plt

warnings.filterwarnings("ignore")

# --- Sklearn ---
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
from sklearn.neural_network import MLPClassifier
from sklearn.ensemble import RandomForestClassifier, StackingClassifier
from sklearn.metrics import (
    roc_auc_score, f1_score, precision_score, recall_score,
    confusion_matrix, roc_curve, classification_report
)
from sklearn.dummy import DummyClassifier

# --- Imbalanced-learn ---
from imblearn.over_sampling import SMOTE

# --- XGBoost ---
from xgboost import XGBClassifier

# --- Optuna (hyperparameter tuning) ---
import optuna
optuna.logging.set_verbosity(optuna.logging.WARNING)  # Suppress trial logs

# ============================================================
# PATHS
# ============================================================
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROC_DIR = os.path.join(BASE_DIR, "data", "processed")
MDL_DIR  = os.path.join(BASE_DIR, "backend", "models")
os.makedirs(MDL_DIR, exist_ok=True)

# These are the ONLY columns the scaler will touch
# We do NOT scale binary or encoded features — they're already in a reasonable range
SCALE_COLS = [
    "follower_count",
    "word_count",
    "hashtag_count",
    "sentiment_score",
    "vader_compound",
    "subjectivity",
]

FEATURE_COLS = [
    "sentiment_score", "subjectivity", "vader_compound",
    "word_count", "has_question", "has_exclamation",
    "hashtag_count", "hour_sin", "hour_cos",
    "day_sin", "day_cos", "platform", "content_type",
    "follower_count", "cluster_id",
    # 5 Image Predictor Features
    "image_engagement_score", "image_has_faces", "image_brightness",
    "image_colorfulness", "image_text_overlay"
]

TARGET_COL = "viral"


# ============================================================
# STEP 1 — LOAD DATA
# ============================================================

def load_features() -> tuple[np.ndarray, np.ndarray]:
    path = os.path.join(PROC_DIR, "features.csv")
    if not os.path.exists(path):
        raise FileNotFoundError(f"Run preprocess.py first! File not found: {path}")

    df = pd.read_csv(path)
    print(f"\n📂 Loaded features.csv: {df.shape}")
    print(f"   Viral rate: {df[TARGET_COL].mean()*100:.1f}%")

    X = df[FEATURE_COLS].values
    y = df[TARGET_COL].values
    return X, y, df[FEATURE_COLS].columns.tolist()


# ============================================================
# STEP 2 — TRAIN/TEST SPLIT
# ============================================================

def split_data(X, y):
    """
    WHY stratify=y?
    Without stratify, you might get a test set with 5% viral posts and train
    with 15% (or vice versa). The model would learn the wrong distribution.
    stratify=y ensures BOTH splits have the same viral ratio.
    """
    print("\n✂️  STEP 2: Train/Test Split (80/20, stratified)...")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y,
        test_size=0.2,
        random_state=42,
        stratify=y  # Ensures same viral % in train and test
    )

    print(f"   Train: {X_train.shape[0]} rows ({y_train.mean()*100:.1f}% viral)")
    print(f"   Test:  {X_test.shape[0]} rows  ({y_test.mean()*100:.1f}% viral)")
    return X_train, X_test, y_train, y_test


# ============================================================
# STEP 3 — FEATURE SCALING
# ============================================================

def scale_features(X_train, X_test, feature_names: list):
    """
    WHY StandardScaler?
    follower_count might be 100,000 while sentiment_score is 0.3.
    Distance-based models (KNN, SVM) and neural nets are VERY sensitive to this.
    StandardScaler: x_scaled = (x - mean) / std → puts everything near 0.

    CRITICAL RULE: fit ONLY on X_train, then transform BOTH.
    If you fit on the test set too, your model 'sees' test data and the evaluation
    becomes invalid (data leakage).
    """
    print("\n📏 STEP 3: Scaling features...")

    # Find indices of columns we want to scale
    scale_indices = [feature_names.index(c) for c in SCALE_COLS if c in feature_names]

    scaler = StandardScaler()

    # Fit ONLY on train
    X_train_scaled = X_train.copy()
    X_train_scaled[:, scale_indices] = scaler.fit_transform(X_train[:, scale_indices])

    # Transform test using train's statistics (mean/std)
    X_test_scaled = X_test.copy()
    X_test_scaled[:, scale_indices] = scaler.transform(X_test[:, scale_indices])

    # Save scaler for API use at prediction time
    joblib.dump(scaler, os.path.join(MDL_DIR, "scaler.pkl"))
    joblib.dump(scale_indices, os.path.join(MDL_DIR, "scale_indices.pkl"))

    print(f"   Scaled {len(scale_indices)} columns: {SCALE_COLS}")
    print(f"   Scaler saved.")
    return X_train_scaled, X_test_scaled, scaler


# ============================================================
# STEP 4 — SMOTE (Fix Class Imbalance)
# ============================================================

def apply_smote(X_train_scaled, y_train):
    """
    WHY SMOTE?
    With 90% not-viral and 10% viral, a naive model learns to ALWAYS predict
    not-viral and gets 90% accuracy but 0% viral recall. Useless!

    SMOTE (Synthetic Minority Oversampling TEchnique):
    - Finds a viral post
    - Finds its K nearest viral neighbors
    - Creates a SYNTHETIC viral post that's a mix of both
    - This adds new data points, not just copies

    sampling_strategy=0.3 means: viral posts will be 30% of not-viral posts.
    So if we have 1000 not-viral, we'll create synthetic posts until viral = 300.

    WHY ONLY ON TRAIN?
    If you apply SMOTE on test data, your evaluation results are fake —
    you're testing on synthetic data you created yourself.
    """
    print("\n⚖️  STEP 4: Applying SMOTE to balance classes...")
    print(f"   Before SMOTE — Viral: {y_train.sum()}, Not-viral: {(y_train==0).sum()}")

    smote = SMOTE(sampling_strategy=0.3, random_state=42)
    X_resampled, y_resampled = smote.fit_resample(X_train_scaled, y_train)

    print(f"   After  SMOTE — Viral: {y_resampled.sum()}, Not-viral: {(y_resampled==0).sum()}")
    print(f"   New training size: {len(y_resampled)} rows")
    return X_resampled, y_resampled


# ============================================================
# STEP 5 — TRAIN 5 MODELS
# ============================================================

def train_all_models(X_train, y_train, X_test, y_test):
    """
    Train 5 different model types and compare AUC-ROC.

    WHY MULTIPLE MODELS?
    Different algorithms work better for different data distributions.
    We don't know in advance which is best, so we try all and compare.

    WHY AUC-ROC over accuracy?
    AUC-ROC measures how well the model RANKS viral vs not-viral posts.
    0.5 = random guessing. 1.0 = perfect.
    With imbalanced classes, accuracy is misleading (90% by predicting nothing).
    """
    print("\n🤖 STEP 5: Training 5 models and comparing AUC-ROC...")

    models = {
        "LogisticRegression": LogisticRegression(
            C=1.0,                    # Regularization strength (lower = more regularization)
            class_weight="balanced",  # Upweights viral class automatically
            max_iter=1000,
            random_state=42
        ),
        "KNN": KNeighborsClassifier(
            n_neighbors=7,            # Use 7 nearest neighbors to vote
            weights="distance"        # Closer neighbors get more vote weight
        ),
        "SVM": SVC(
            kernel="rbf",             # Radial Basis Function: great for nonlinear patterns
            C=10,                     # Allow some misclassification to find better boundary
            gamma="scale",            # Automatic gamma = 1/(n_features * X.var())
            probability=True,         # Need this to get predict_proba() for AUC
            class_weight="balanced",
            random_state=42
        ),
        "MLP": MLPClassifier(
            hidden_layer_sizes=(128, 64, 32),  # 3 hidden layers
            activation="relu",                  # ReLU is faster/better than sigmoid
            max_iter=300,
            early_stopping=True,               # Stop if validation loss plateaus
            random_state=42
        ),
        "XGBoost": XGBClassifier(
            n_estimators=300,
            max_depth=6,
            learning_rate=0.05,
            subsample=0.8,            # Use 80% of rows per tree (reduces overfitting)
            colsample_bytree=0.8,     # Use 80% of features per tree
            scale_pos_weight=9,       # Upweight viral class (ratio of not-viral:viral ≈ 9:1)
            eval_metric="auc",
            use_label_encoder=False,
            random_state=42,
            verbosity=0
        ),
    }

    results = {}
    trained_models = {}

    for name, model in models.items():
        print(f"\n   Training {name}...")
        model.fit(X_train, y_train)

        # Get predicted probabilities (column 1 = P(viral=1))
        y_prob = model.predict_proba(X_test)[:, 1]
        y_pred = model.predict(X_test)

        auc   = roc_auc_score(y_test, y_prob)
        f1    = f1_score(y_test, y_pred, average="macro", zero_division=0)
        prec  = precision_score(y_test, y_pred, zero_division=0)
        rec   = recall_score(y_test, y_pred, zero_division=0)

        results[name]       = {"AUC-ROC": auc, "F1": f1, "Precision": prec, "Recall": rec}
        trained_models[name] = model
        print(f"   {name}: AUC={auc:.4f} | F1={f1:.4f} | Prec={prec:.4f} | Rec={rec:.4f}")

    # Baseline: always predict the majority class
    dummy = DummyClassifier(strategy="most_frequent", random_state=42)
    dummy.fit(X_train, y_train)
    y_dummy_prob = dummy.predict_proba(X_test)[:, 1]
    dummy_auc = roc_auc_score(y_test, y_dummy_prob)
    results["Baseline (Dummy)"] = {"AUC-ROC": dummy_auc, "F1": 0, "Precision": 0, "Recall": 0}

    # Print comparison table
    print("\n" + "=" * 65)
    print(f"  {'Model':<25} {'AUC-ROC':>8} {'F1':>8} {'Precision':>10} {'Recall':>8}")
    print("-" * 65)
    for name, m in results.items():
        print(f"  {name:<25} {m['AUC-ROC']:>8.4f} {m['F1']:>8.4f} {m['Precision']:>10.4f} {m['Recall']:>8.4f}")
    print("=" * 65)

    # Best model by AUC-ROC (excluding baseline)
    best_name = max(
        {k: v for k, v in results.items() if k != "Baseline (Dummy)"},
        key=lambda k: results[k]["AUC-ROC"]
    )
    print(f"\n  Best model: {best_name} (AUC = {results[best_name]['AUC-ROC']:.4f})")

    return trained_models, results, best_name


# ============================================================
# STEP 6 — OPTUNA HYPERPARAMETER TUNING (XGBoost)
# ============================================================

def tune_xgboost_with_optuna(X_train, y_train, n_trials=50):
    """
    WHY HYPERPARAMETER TUNING?
    Default XGBoost settings rarely give the best performance.
    Optuna tries 50 different combinations of parameters and finds
    the combination that maximizes AUC-ROC on cross-validation.

    WHY OPTUNA over GridSearch?
    GridSearch tries EVERY combination (slow).
    Optuna uses Bayesian optimization — it learns which areas of the
    parameter space are promising and focuses trials there (smart + fast).

    WHAT IS StratifiedKFold?
    Cross-validation splits training data into 5 parts.
    It trains on 4 parts and validates on 1 part, rotating 5 times.
    This gives a more reliable AUC estimate than a single validation set.
    """
    print(f"\n🎯 STEP 6: Tuning XGBoost with Optuna ({n_trials} trials)...")

    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

    def objective(trial):
        params = {
            "n_estimators":     trial.suggest_int("n_estimators", 100, 500),
            "max_depth":        trial.suggest_int("max_depth", 3, 10),
            # log=True means it samples more densely near small values (0.01 to 0.1)
            "learning_rate":    trial.suggest_float("learning_rate", 0.01, 0.3, log=True),
            "subsample":        trial.suggest_float("subsample", 0.6, 1.0),
            "colsample_bytree": trial.suggest_float("colsample_bytree", 0.6, 1.0),
            "scale_pos_weight": 9,
            "eval_metric": "auc",
            "use_label_encoder": False,
            "random_state": 42,
            "verbosity": 0,
        }
        model = XGBClassifier(**params)
        # cross_val_score returns AUC for each of the 5 folds
        scores = cross_val_score(model, X_train, y_train, cv=skf, scoring="roc_auc")
        return scores.mean()  # Optuna maximizes this

    study = optuna.create_study(direction="maximize")
    study.optimize(objective, n_trials=n_trials, show_progress_bar=False)

    best_params = study.best_params
    best_auc    = study.best_value
    print(f"   Best Optuna AUC-ROC: {best_auc:.4f}")
    print(f"   Best params: {best_params}")

    # Train final XGBoost with best params on full training set
    best_xgb = XGBClassifier(
        **best_params,
        scale_pos_weight=9,
        eval_metric="auc",
        use_label_encoder=False,
        random_state=42,
        verbosity=0
    )
    best_xgb.fit(X_train, y_train)
    return best_xgb


# ============================================================
# STEP 7 — STACKING ENSEMBLE
# ============================================================

def build_stacking_ensemble(best_xgb, X_train, y_train):
    """
    WHY STACKING?
    Different models make different mistakes. Stacking combines them:
    - Level 1 ("base estimators"): XGBoost, RandomForest, SVM each make predictions
    - Level 2 ("meta learner"): LogisticRegression learns HOW to combine their predictions

    This is often 1-3% better than any single model.
    cv=5 means base estimators use 5-fold CV internally to avoid overfitting.
    """
    print("\n🏗️  STEP 7: Building Stacked Ensemble...")

    rf = RandomForestClassifier(
        n_estimators=200,
        max_depth=8,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1  # Use all CPU cores
    )

    svm = SVC(
        kernel="rbf", C=5, gamma="scale",
        probability=True,
        class_weight="balanced",
        random_state=42
    )

    stack = StackingClassifier(
        estimators=[
            ("xgb", best_xgb),
            ("rf",  rf),
            ("svm", svm),
        ],
        final_estimator=LogisticRegression(max_iter=500, random_state=42),
        cv=5,
        n_jobs=-1
    )

    print("   Training stacked ensemble (this takes a while)...")
    stack.fit(X_train, y_train)
    print("   Stacking complete!")
    return stack


# ============================================================
# STEP 8 — FULL EVALUATION
# ============================================================

def evaluate_model(model, X_test, y_test, model_name="Best Model"):
    """
    Full evaluation report with confusion matrix and ROC curve.
    """
    print(f"\n📊 STEP 8: Evaluating {model_name}...")

    y_prob = model.predict_proba(X_test)[:, 1]
    y_pred = model.predict(X_test)

    auc  = roc_auc_score(y_test, y_prob)
    f1   = f1_score(y_test, y_pred, average="macro", zero_division=0)
    prec = precision_score(y_test, y_pred, zero_division=0)
    rec  = recall_score(y_test, y_pred, zero_division=0)
    cm   = confusion_matrix(y_test, y_pred)

    print(f"\n   AUC-ROC  : {auc:.4f}  (target > 0.80)")
    print(f"   F1 Macro : {f1:.4f}")
    print(f"   Precision: {prec:.4f}")
    print(f"   Recall   : {rec:.4f}")
    print(f"\n   Confusion Matrix:")
    print(f"   {cm}")
    print(f"\n   Full Report:")
    print(classification_report(y_test, y_pred, target_names=["Not Viral", "Viral"],
                                 zero_division=0))

    # Save ROC curve plot
    fpr, tpr, _ = roc_curve(y_test, y_prob)
    plt.figure(figsize=(7, 5))
    plt.plot(fpr, tpr, color="darkorange", lw=2, label=f"ROC curve (AUC = {auc:.2f})")
    plt.plot([0, 1], [0, 1], color="navy", lw=1, linestyle="--", label="Random baseline")
    plt.xlabel("False Positive Rate")
    plt.ylabel("True Positive Rate")
    plt.title("ROC Curve — Viral Content Predictor")
    plt.legend(loc="lower right")
    plt.tight_layout()
    roc_path = os.path.join(MDL_DIR, "roc_curve.png")
    plt.savefig(roc_path, dpi=150)
    plt.close()
    print(f"   ROC curve saved: {roc_path}")

    return {"auc": auc, "f1": f1, "precision": prec, "recall": rec}


# ============================================================
# STEP 9 — SAVE EVERYTHING
# ============================================================

def save_artifacts(model, scaler, metrics, feature_names):
    joblib.dump(model, os.path.join(MDL_DIR, "best_model.pkl"))
    joblib.dump(feature_names, os.path.join(MDL_DIR, "feature_names.pkl"))

    # Save metrics as JSON (used by /stats API endpoint)
    metrics_path = os.path.join(MDL_DIR, "metrics.json")
    with open(metrics_path, "w") as f:
        json.dump(metrics, f, indent=2)

    print(f"\n💾 Saved:")
    print(f"   best_model.pkl    → {MDL_DIR}")
    print(f"   scaler.pkl        → {MDL_DIR}")
    print(f"   feature_names.pkl → {MDL_DIR}")
    print(f"   metrics.json      → {metrics_path}")


# ============================================================
# MAIN
# ============================================================

def run_training():
    print("=" * 65)
    print("   VIRAL CONTENT PREDICTOR — TRAINING PIPELINE")
    print("=" * 65)

    # 1. Load
    X, y, feature_names = load_features()

    # 2. Split
    X_train, X_test, y_train, y_test = split_data(X, y)

    # 3. Scale
    X_train_scaled, X_test_scaled, scaler = scale_features(
        X_train, X_test, feature_names
    )

    # 4. SMOTE
    X_train_res, y_train_res = apply_smote(X_train_scaled, y_train)

    # 5. Train 5 models
    trained_models, results, best_name = train_all_models(
        X_train_res, y_train_res, X_test_scaled, y_test
    )

    # 6. Optuna tune XGBoost
    best_xgb = tune_xgboost_with_optuna(X_train_res, y_train_res, n_trials=50)
    xgb_prob = best_xgb.predict_proba(X_test_scaled)[:, 1]
    tuned_auc = roc_auc_score(y_test, xgb_prob)
    print(f"\n   Tuned XGBoost AUC on test set: {tuned_auc:.4f}")

    # 7. Stacking ensemble
    stack_model = build_stacking_ensemble(best_xgb, X_train_res, y_train_res)

    # 8. Evaluate stacked model
    metrics = evaluate_model(stack_model, X_test_scaled, y_test, "Stacked Ensemble")

    # 9. Save
    save_artifacts(stack_model, scaler, metrics, feature_names)

    print("\n" + "=" * 65)
    print("   TRAINING COMPLETE!")
    print(f"   Final AUC-ROC: {metrics['auc']:.4f}")
    print("   Run: uvicorn backend.main:app --reload to start the API")
    print("=" * 65)

    return stack_model, scaler, metrics


if __name__ == "__main__":
    run_training()
