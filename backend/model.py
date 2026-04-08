from pydantic import BaseModel, Field, validator
from typing import Optional

class PostFeatures(BaseModel):
    """
    These are the exact 15 features expected by the trained machine learning model.
    """
    sentiment_score: float = Field(..., ge=-1.0, le=1.0, description="TextBlob sentiment (-1 to 1)")
    subjectivity: float = Field(..., ge=0.0, le=1.0, description="TextBlob subjectivity (0 to 1)")
    vader_compound: float = Field(..., ge=-1.0, le=1.0, description="VADER compound score (-1 to 1)")
    word_count: int = Field(..., ge=0, description="Length of post in words")
    has_question: int = Field(..., ge=0, le=1, description="1 if post has '?', else 0")
    has_exclamation: int = Field(..., ge=0, le=1, description="1 if post has '!', else 0")
    hashtag_count: int = Field(..., ge=0, description="Number of hashtags")
    hour_sin: float = Field(..., ge=-1.0, le=1.0, description="Cyclical sine of hour")
    hour_cos: float = Field(..., ge=-1.0, le=1.0, description="Cyclical cosine of hour")
    day_sin: float = Field(..., ge=-1.0, le=1.0, description="Cyclical sine of day")
    day_cos: float = Field(..., ge=-1.0, le=1.0, description="Cyclical cosine of day")
    platform: int = Field(..., ge=0, description="LabelEncoded platform")
    content_type: int = Field(..., ge=0, description="LabelEncoded content type")
    follower_count: float = Field(..., ge=0, description="Number of followers (unscaled here, scaled later)")
    cluster_id: int = Field(..., ge=0, description="K-Means cluster ID (0-4)")

    # 5 Image Predictor Features
    image_engagement_score: float = Field(0.0, description="Visual appeal score")
    image_has_faces: int = Field(0, description="0 or 1")
    image_brightness: float = Field(0.5, description="0-1")
    image_colorfulness: float = Field(0.5, description="0-1")
    image_text_overlay: int = Field(0, description="0 or 1")

class PostInput(BaseModel):
    """
    This is the raw input from the frontend form.
    The backend will convert this into PostFeatures.
    """
    post_text: str = Field(..., min_length=1, description="The actual text of the post")
    platform: str = Field("Twitter", description="e.g. Twitter, Instagram, YouTube, Reddit")
    content_type: str = Field("text", description="e.g. text, image, video, link")
    post_hour: int = Field(12, ge=0, le=23, description="Hour of the day 0-23")
    post_day: int = Field(0, ge=0, le=6, description="Day of the week 0=Monday, 6=Sunday")
    follower_count: float = Field(1000, ge=0, description="Number of followers")

    # Image features + insights passed dynamically from the ImageAnalyzer upload
    image_features: Optional[dict] = None
    image_insights: Optional[list] = None

    @validator('platform')
    def validate_platform(cls, v):
        valid = ["Twitter", "Instagram", "YouTube", "Reddit", "TikTok", "LinkedIn"]
        if v not in valid:
            raise ValueError(f"Platform must be one of {valid}")
        return v

    @validator('content_type')
    def validate_content_type(cls, v):
        valid = ["text", "image", "video", "link"]
        if v.lower() not in valid:
            raise ValueError(f"Content type must be one of {valid}")
        return v.lower()
