from fastapi import APIRouter

router = APIRouter()

@router.get("/status")
def agronomist_status():
    return {"status": "Agronomist route is functional setup"}
