from fastapi import APIRouter

router = APIRouter()

@router.get("/status")
def disease_detection_status():
    return {"status": "Disease detection route is functional setup"}
