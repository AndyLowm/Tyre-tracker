from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from app.app_info import description, title
from app.routers import tyres, views, logins, auth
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

@app.middleware("http")
async def no_cache_html(request: Request, call_next):
    response = await call_next(request)
    if response.headers.get("content-type", "").startswith("text/html"):
        response.headers.setdefault("Cache-Control", "no-store")
    return response

# Mount static files path
app.mount('/static', StaticFiles(directory='app/static'), name='static')
# Add webpage router and remove from schema
app.include_router(views.router, include_in_schema=False)
app.include_router(tyres.router, prefix="/api")
app.include_router(logins.router)
app.include_router(auth.router, prefix="/api")
