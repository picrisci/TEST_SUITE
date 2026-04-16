from fastapi import FastAPI

from . import models
from .api import router
from .database import Base, engine

app = FastAPI(title="ISO 27001/NIST CSF Risk Platform")


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)


@app.get("/health")
def healthcheck():
    return {"status": "ok"}


app.include_router(router)
