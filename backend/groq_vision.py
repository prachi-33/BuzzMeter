"""
groq_vision.py — Groq Vision + LLM Analysis Module
=====================================================
Powers all AI-driven image analysis and video virality prediction features.
Uses Groq's LLaMA Vision model for image understanding, and LLaMA text model
for video signal scoring.
"""

import os
import base64
import json
import re
from groq import Groq


def get_groq_client():
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise ValueError("GROQ_API_KEY not set in environment variables")
    return Groq(api_key=api_key)


def encode_image_to_base64(image_bytes: bytes) -> str:
    return base64.b64encode(image_bytes).decode("utf-8")


def analyze_image_advanced(image_bytes: bytes, platform: str = "Instagram") -> dict:
    """
    Full Groq Vision analysis of an image post for virality signals.
    """
    client = get_groq_client()
    b64 = encode_image_to_base64(image_bytes)

    system_prompt = """You are an expert social media virality analyst specializing in visual content.
Analyze images for viral potential using computer vision insights.
Always respond with ONLY valid JSON — no markdown, no explanation."""

    user_prompt = f"""Analyze this social media image for {platform} and return ONLY this JSON (no markdown):

{{
  "virality_score": <0-100>,
  "visual_hook_score": <0-100 how attention-grabbing in 0.3 sec>,
  "aesthetic_score": <0-10 professional quality>,
  "clutter_score": <0-100 where 100=clean>,
  "meme_potential": <0-100>,
  "platform_fit": <0-100 fit for {platform}>,
  "thumbnail_score": <0-100>,
  "accessibility_score": <0-100>,
  "face_detected": <true/false>,
  "face_count": <number>,
  "dominant_emotion": "<happy/sad/surprised/neutral/angry/excited>",
  "dominant_colors": ["<color1>", "<color2>", "<color3>"],
  "color_emotion": "<urgency/happiness/trust/excitement/calm/luxury>",
  "color_psychology": "<one sentence emotional impact>",
  "has_text_overlay": <true/false>,
  "text_readability": <0-100>,
  "text_content": "<extracted text or empty>",
  "composition_type": "<rule-of-thirds/centered/symmetric/dynamic/cluttered>",
  "virality_hooks": ["<hook1>", "<hook2>", "<hook3>"],
  "improvement_suggestions": ["<s1>", "<s2>", "<s3>"],
  "caption_suggestions": ["<cap1>", "<cap2>", "<cap3>"],
  "hashtag_suggestions": ["<h1>", "<h2>", "<h3>", "<h4>", "<h5>"],
  "viral_archetype": "<shock/humor/inspiration/education/controversy/aesthetic>",
  "estimated_ctr": "<Very Low/Low/Medium/High/Very High>",
  "before_after_edit": "<specific edit to boost virality>"
}}"""

    try:
        response = client.chat.completions.create(
            model="meta-llama/llama-4-scout-17b-16e-instruct",
            messages=[
                {"role": "system", "content": system_prompt},
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image_url",
                            "image_url": {"url": f"data:image/jpeg;base64,{b64}"}
                        },
                        {"type": "text", "text": user_prompt}
                    ]
                }
            ],
            temperature=0.3,
            max_tokens=1500,
        )
        raw = response.choices[0].message.content.strip()
        raw = re.sub(r"```json\s*", "", raw)
        raw = re.sub(r"```\s*", "", raw)
        return json.loads(raw)
    except json.JSONDecodeError as e:
        return {"error": f"JSON parse error: {str(e)}"}
    except Exception as e:
        return {"error": str(e)}


def compare_images_ab(image_bytes_a: bytes, image_bytes_b: bytes, platform: str = "Instagram") -> dict:
    """
    A/B test two images — Groq vision picks the winner with reasoning.
    """
    client = get_groq_client()
    b64_a = encode_image_to_base64(image_bytes_a)
    b64_b = encode_image_to_base64(image_bytes_b)

    user_prompt = f"""Compare Image A vs Image B for virality on {platform}. Return ONLY this JSON:

{{
  "winner": "<A or B>",
  "confidence": <0-100>,
  "winner_score": <0-100>,
  "loser_score": <0-100>,
  "reasoning": "<2-3 sentence explanation>",
  "winner_strengths": ["<s1>", "<s2>", "<s3>"],
  "loser_weaknesses": ["<w1>", "<w2>"],
  "what_to_take_from_loser": "<one better thing from losing image>"
}}"""

    try:
        response = client.chat.completions.create(
            model="meta-llama/llama-4-scout-17b-16e-instruct",
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": "Image A:"},
                        {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64_a}"}},
                        {"type": "text", "text": "Image B:"},
                        {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64_b}"}},
                        {"type": "text", "text": user_prompt},
                    ]
                }
            ],
            temperature=0.3,
            max_tokens=800,
        )
        raw = response.choices[0].message.content.strip()
        raw = re.sub(r"```json\s*", "", raw)
        raw = re.sub(r"```\s*", "", raw)
        return json.loads(raw)
    except Exception as e:
        return {"error": str(e)}


def predict_llm_virality(content: str, platform: str) -> dict:
    """
    Scores a post's virality from 0–100 using current platform knowledge.
    Used as the LLM half of the Hybrid Score system.
    Returns: { llm_score, reasoning, trend_signals, platform_fit, content_strengths, content_weaknesses }
    """
    client = get_groq_client()

    system_prompt = """You are a world-class viral content strategist with deep knowledge of what 
is trending RIGHT NOW on every social media platform. You understand current algorithm changes, 
trending content formats, popular sounds, cultural moments, and engagement patterns as of 2025.
Always respond with ONLY valid JSON — no markdown, no explanation."""

    user_prompt = f"""Score this {platform} post for virality potential based on CURRENT trends, 
platform algorithm behavior, and what's actually working in 2025.

Platform: {platform}
Post text: {content}

Consider:
- Current {platform} algorithm preferences (Reels, Shorts, FYP, etc.)
- Trending content formats and styles right now
- Cultural relevance and timing  
- Hook strength in first 3 seconds / first line
- Comment-bait and share-trigger psychology
- Platform-specific best practices for 2025

Return ONLY this JSON:
{{
  "llm_score": <0-100>,
  "trend_alignment": <0-100>,
  "platform_fit": <0-100>,
  "hook_strength": <0-100>,
  "share_trigger": <0-100>,
  "reasoning": "<2-3 sentence explanation of the score>",
  "trend_signals": ["<signal1>", "<signal2>", "<signal3>"],
  "content_strengths": ["<strength1>", "<strength2>"],
  "content_weaknesses": ["<weakness1>", "<weakness2>"],
  "current_trend_tip": "<one specific current trend this post could leverage>"
}}"""

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.4,
            max_tokens=800,
        )
        raw = response.choices[0].message.content.strip()
        raw = re.sub(r"```json\s*", "", raw)
        raw = re.sub(r"```\s*", "", raw)
        return json.loads(raw)
    except json.JSONDecodeError as e:
        return {"error": f"JSON parse error: {str(e)}"}
    except Exception as e:
        return {"error": str(e)}


def predict_video_virality(video_data: dict) -> dict:
    """
    Predicts video virality from described attributes using Groq LLaMA.
    """
    client = get_groq_client()

    system_prompt = """You are a top-tier viral video strategist who has analyzed 1M+ videos.
Score video virality signals based on described attributes.
Always respond with ONLY valid JSON — no markdown, no extra text."""

    user_prompt = f"""Analyze this video for {video_data.get('platform', 'TikTok')} virality:

Title: {video_data.get('title', 'N/A')}
Platform: {video_data.get('platform', 'TikTok')}
Duration: {video_data.get('duration_seconds', 60)} seconds
Content type: {video_data.get('content_type', 'entertainment')}
Hook (first 3 sec): {video_data.get('hook_description', 'N/A')}
Pacing/edit style: {video_data.get('pacing', 'medium cuts')}
Audio/sound: {video_data.get('audio_name', 'original audio')}
Emotional arc: {video_data.get('emotional_arc', 'N/A')}
Ends with question/controversy: {video_data.get('ends_with_cta', False)}
Trend topic: {video_data.get('trend_topic', 'N/A')}
Thumbnail description: {video_data.get('thumbnail_desc', 'N/A')}

Return ONLY this JSON:
{{
  "overall_virality_score": <0-100>,
  "viral_verdict": "<VIRAL/LIKELY VIRAL/BORDERLINE/UNLIKELY/FLOP>",
  "hook_strength_score": <0-100>,
  "hook_analysis": "<why hook works or fails>",
  "retention_estimate": "<e.g. 45%>",
  "retention_drop_point": "<e.g. '30 seconds in'>",
  "title_ctr_score": <0-100>,
  "title_ctr_analysis": "<why title will or won't get clicks>",
  "thumbnail_score": <0-100>,
  "pacing_score": <0-100>,
  "pacing_analysis": "<is pacing right for this platform>",
  "audio_trend_score": <0-100>,
  "audio_analysis": "<is audio trending or dead>",
  "emotional_arc_score": <0-100>,
  "emotional_arc_analysis": "<does emotional journey pay off>",
  "comment_bait_score": <0-100>,
  "share_trigger_score": <0-100>,
  "share_trigger_reason": "<what makes people share or why they won't>",
  "trend_alignment_score": <0-100>,
  "trend_analysis": "<alignment with current platform trends>",
  "platform_algorithm_fit": <0-100>,
  "predicted_reach": "<Small/Medium/Large/Massive>",
  "peak_performance_window": "<e.g. first 6 hours>",
  "top_improvements": ["<imp1>", "<imp2>", "<imp3>"],
  "viral_formula_missing": "<ONE thing that would push this to viral>",
  "similar_viral_pattern": "<what viral video type this resembles>"
}}"""

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.4,
            max_tokens=1200,
        )
        raw = response.choices[0].message.content.strip()
        raw = re.sub(r"```json\s*", "", raw)
        raw = re.sub(r"```\s*", "", raw)
        return json.loads(raw)
    except json.JSONDecodeError as e:
        return {"error": f"JSON parse error: {str(e)}"}
    except Exception as e:
        return {"error": str(e)}
