from fastapi import APIRouter

router = APIRouter()

@router.get("/status")
def weather_status():
    return {"status": "Weather route is functional setup"}
