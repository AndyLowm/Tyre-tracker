from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from app.app_info import description, title
from app.routers import tyres, auth
from app.exceptions import TyreTrackerError


app = FastAPI(
    description= description,
    title= title
)

@app.exception_handler(TyreTrackerError)
async def tyre_tracker_error_handler(request: Request, exc: TyreTrackerError) -> JSONResponse:
    return JSONResponse(
        status_code= exc.status_code,
        content= {
            "detail": str(exc)
        }
    )

app.include_router(tyres.router, prefix="/api")
app.include_router(auth.router, prefix="/api")
