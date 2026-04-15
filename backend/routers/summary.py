from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter

from backend.services.data_service import load_expenses

router = APIRouter()


@router.get("/summary")
def get_summary(month: Optional[str] = None):
    """지출 합계 통계 조회.

    - month: YYYY-MM 형식 (생략 시 전체 기간)
    - 반환: 총합계, 이번달 합계, 카테고리별 합계
    """
    expenses = load_expenses()

    # 월 필터 적용
    if month:
        expenses = [e for e in expenses if (e.get("receipt_date") or "").startswith(month)]

    total_amount = sum(e.get("total_amount", 0) for e in expenses)

    # 이번달 합계 (month 파라미터 없을 때도 자동 계산)
    current_month = datetime.now(timezone.utc).strftime("%Y-%m")
    this_month_expenses = [
        e for e in load_expenses()
        if (e.get("receipt_date") or "").startswith(current_month)
    ]
    this_month_amount = sum(e.get("total_amount", 0) for e in this_month_expenses)

    # 카테고리별 합계
    category_map: dict = {}
    for e in expenses:
        cat = e.get("category") or "기타"
        category_map[cat] = category_map.get(cat, 0) + e.get("total_amount", 0)

    category_summary = [
        {"category": cat, "amount": amount}
        for cat, amount in sorted(category_map.items(), key=lambda x: -x[1])
    ]

    return {
        "total_amount": total_amount,
        "this_month_amount": this_month_amount,
        "count": len(expenses),
        "category_summary": category_summary,
    }
