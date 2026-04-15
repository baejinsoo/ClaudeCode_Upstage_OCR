import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, File, HTTPException, UploadFile

from backend.services.data_service import load_expenses, save_expenses
from backend.services.ocr_service import process_receipt

router = APIRouter()

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/jpg", "image/png", "application/pdf"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB


@router.post("/upload")
async def upload_receipt(file: UploadFile = File(...)):
    """영수증 파일 업로드 → OCR 파싱 → expenses.json 저장"""

    # 파일 형식 검증
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail=(
                f"지원하지 않는 파일 형식입니다. JPG, PNG, PDF만 허용됩니다. "
                f"(받은 형식: {file.content_type})"
            ),
        )

    file_bytes = await file.read()

    # 파일 크기 검증
    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="파일 크기가 10MB를 초과합니다.",
        )

    # OCR 처리
    try:
        parsed = process_receipt(file_bytes, file.filename or "receipt", file.content_type)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"OCR 처리 중 오류가 발생했습니다: {str(e)}",
        )

    # 메타데이터 부여
    expense = {
        "id": str(uuid.uuid4()),
        "created_at": datetime.now(timezone.utc).isoformat(),
        **parsed,
        "raw_image_path": f"uploads/{file.filename}",
    }

    # expenses.json에 저장
    expenses = load_expenses()
    expenses.append(expense)
    save_expenses(expenses)

    return expense
