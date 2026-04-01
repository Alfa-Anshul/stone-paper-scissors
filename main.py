from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
import random, os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

choices = ["stone", "paper", "scissors"]

wins = {
    "stone": "scissors",
    "scissors": "paper",
    "paper": "stone",
}

class MoveRequest(BaseModel):
    player: str

@app.post("/play")
def play(req: MoveRequest):
    if req.player not in choices:
        return {"error": "invalid choice"}
    ai = random.choice(choices)
    if req.player == ai:
        result = "draw"
    elif wins[req.player] == ai:
        result = "win"
    else:
        result = "lose"
    return {"player": req.player, "ai": ai, "result": result}

@app.get("/health")
def health():
    return {"status": "ok"}

# Serve React build
if os.path.exists("frontend/dist"):
    app.mount("/assets", StaticFiles(directory="frontend/dist/assets"), name="assets")

    @app.get("/{full_path:path}")
    def serve_react(full_path: str):
        return FileResponse("frontend/dist/index.html")
