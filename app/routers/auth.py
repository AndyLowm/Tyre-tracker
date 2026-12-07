from fastapi import APIRouter, status, Response, Request, Depends
from typing import Annotated
from app.schemas.auth import SignUpRequest, LogInRequest, AccountOut
from app.dependencies.database import Session_Dep
from app.dependencies.auth_flow import set_auth_cookie, log_failed_login, clear_auth_cookie, get_acc_id
from app.services import auth_service as AS
from app.services.utils import normalise_string
from app.exceptions import InvalidCredentialsError

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/signup", status_code=status.HTTP_201_CREATED, response_model=AccountOut)
def signup(
    session: Session_Dep,
    data: SignUpRequest,
    response: Response,
):

    acc_id = AS.create_user_account(
        session,
        data.username,
        data.password,
        data.confirm_password,
    )
    session.commit()
    set_auth_cookie(response, acc_id)
    return AccountOut(username=normalise_string(data.username))

@router.post("/login", response_model=AccountOut)
def login(
    session: Session_Dep,
    data: LogInRequest,
    response: Response,
    request: Request,
):
    try:
        acc_id = AS.verify_user(session, data.username, data.password)
    except InvalidCredentialsError:
        log_failed_login(request)
        raise
    set_auth_cookie(response, acc_id)
    return AccountOut(username=normalise_string(data.username))

@router.post("/logout", status_code= status.HTTP_204_NO_CONTENT)
def logout(
    response: Response
)-> None:
    clear_auth_cookie(response= response)
    return None

@router.get("/me", status_code=status.HTTP_200_OK, response_model= AccountOut)
def me(
    session: Session_Dep,
    acc_id: Annotated[int, Depends(get_acc_id)]
):
    me = AS.get_username(session=session, acc_id=acc_id)
    return AccountOut(username=me)