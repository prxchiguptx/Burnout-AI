from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from . import models
from .routers import users, logs, journal

app = FastAPI()
# Create database tables
Base.metadata.create_all(bind=engine)
origins = [
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(logs.router)
app.include_router(journal.router)

@app.get("/")
def root():
    return {"message": "Burnout AI backend running"}
