from typing import Any, Dict, Optional

from fastapi import APIRouter, Body, HTTPException

from backend.services.data_service import load_expenses, save_expenses

router = APIRouter()


@router.get("/expenses")
def get_expenses(from_date: Optional[str] = None, to_date: Optional[str] = None):
    """지출 내역 목록 조회 (날짜 범위 필터 지원)"""
    expenses = load_expenses()

    if from_date:
        expenses = [e for e in expenses if (e.get("receipt_date") or "") >= from_date]
    if to_date:
        expenses = [e for e in expenses if (e.get("receipt_date") or "") <= to_date]

    return expenses


@router.delete("/expenses/{expense_id}")
def delete_expense(expense_id: str):
    """특정 지출 항목 삭제"""
    expenses = load_expenses()
    filtered = [e for e in expenses if e.get("id") != expense_id]

    if len(filtered) == len(expenses):
        raise HTTPException(status_code=404, detail="해당 지출 항목을 찾을 수 없습니다.")

    save_expenses(filtered)
    return {"message": "삭제되었습니다.", "id": expense_id}


@router.put("/expenses/{expense_id}")
def update_expense(expense_id: str, updates: Dict[str, Any] = Body(...)):
    """특정 지출 항목 부분 수정 (id, created_at 변경 불가)"""
    expenses = load_expenses()

    for i, expense in enumerate(expenses):
        if expense.get("id") == expense_id:
            # 변경 불가 필드 제거
            updates.pop("id", None)
            updates.pop("created_at", None)
            expenses[i] = {**expense, **updates}
            save_expenses(expenses)
            return expenses[i]

    raise HTTPException(status_code=404, detail="해당 지출 항목을 찾을 수 없습니다.")
