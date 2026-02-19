from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from tasks import generate_video_task
from celery.result import AsyncResult

app = FastAPI(title="AI Video Generation Engine")

class GenerationRequest(BaseModel):
    prompt: str
    negative_prompt: str = ""
    width: int = 1024
    height: int = 576
    num_frames: int = 24
    num_inference_steps: int = 30
    guidance_scale: float = 7.5
    seed: int = -1

@app.post("/generate")
async def generate_video(request: GenerationRequest):
    """
    Submit a video generation job to the GPU queue.
    """
    task = generate_video_task.delay(request.dict())
    return {"job_id": task.id, "status": "queued"}

@app.get("/status/{job_id}")
async def get_status(job_id: str):
    """
    Check the status of a generation job.
    """
    task_result = AsyncResult(job_id)
    return {
        "job_id": job_id,
        "status": task_result.status,
        "result": task_result.result if task_result.ready() else None
    }
