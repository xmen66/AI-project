import os
import time
import torch
from celery import Celery
from pipeline import VideoPipeline

# Configure Celery
celery_app = Celery(
    'video_tasks',
    broker=os.environ.get('REDIS_URL', 'redis://localhost:6379/0'),
    backend=os.environ.get('REDIS_URL', 'redis://localhost:6379/0')
)

# Initialize AI Pipeline (lazy loaded on worker start)
pipeline = None

@celery_app.task(bind=True, name="generate_video_task")
def generate_video_task(self, params):
    global pipeline
    if pipeline is None:
        print("Loading AI models to GPU...")
        pipeline = VideoPipeline()
        pipeline.load_models()

    try:
        # Update progress
        self.update_state(state='PROCESSING', meta={'step': 'optimizing_prompt', 'progress': 10})
        
        # Step 1: Enhance Prompt
        enhanced_prompt = pipeline.enhance_prompt(params['prompt'])
        self.update_state(state='PROCESSING', meta={'step': 'generating_image', 'progress': 30})

        # Step 2: Generate Base Image (Text-to-Image)
        image = pipeline.generate_image(enhanced_prompt, params)
        self.update_state(state='PROCESSING', meta={'step': 'animating', 'progress': 60})

        # Step 3: Animate (Image-to-Video)
        video_path = pipeline.animate_image(image, params)
        self.update_state(state='PROCESSING', meta={'step': 'upscaling', 'progress': 80})

        # Step 4: Upscale & Interpolate
        final_video_path = pipeline.post_process(video_path)
        
        # Upload to S3 (mocked here)
        s3_url = f"https://s3.amazonaws.com/my-bucket/{os.path.basename(final_video_path)}"
        
        return {"status": "completed", "url": s3_url, "prompt": enhanced_prompt}

    except Exception as e:
        # Handle failures/fallback
        print(f"Error during generation: {str(e)}")
        # In production: notify backend of failure
        raise e
