import os
import json
import re
import requests

from langchain_upstage import ChatUpstage
from langchain_core.messages import HumanMessage, SystemMessage

UPSTAGE_OCR_URL = "https://api.upstage.ai/v1/document-digitization"

# 영수증 구조화 파싱을 위한 시스템 프롬프트
RECEIPT_PARSE_PROMPT = """당신은 영수증 파싱 전문가입니다.
아래 영수증 OCR 텍스트를 분석하여 지정된 JSON 형식으로만 응답하세요.
마크다운 코드 블록, 설명 텍스트 없이 순수 JSON만 반환합니다.

출력 형식:
{
  "store_name": "가게/상호명 (문자열, 미확인 시 '미확인')",
  "receipt_date": "YYYY-MM-DD (찾을 수 없으면 null)",
  "receipt_time": "HH:MM (찾을 수 없으면 null)",
  "category": "카테고리 — 식료품/외식/카페/편의점/의류/영화/교통/의료/기타 중 하나",
  "items": [
    {
      "name": "품목명",
      "quantity": 1,
      "unit_price": 0,
      "total_price": 0
    }
  ],
  "subtotal": 0,
  "discount": 0,
  "tax": 0,
  "total_amount": 0,
  "payment_method": "신용카드/체크카드/현금/모바일페이/기타 중 하나 (미확인 시 '미확인')"
}

규칙:
- 숫자 필드는 쉼표(,) 없이 정수로 표기합니다.
- 날짜는 YYYY-MM-DD 형식으로 변환합니다. (예: 25/07/15 → 2025-07-15)
- 카테고리는 가게 유형을 보고 가장 적절한 것을 선택합니다.
- items가 없으면 빈 배열 []을 반환합니다."""


def call_upstage_ocr(file_bytes: bytes, filename: str, content_type: str) -> str:
    """Upstage Document OCR API 호출 → 전체 텍스트 반환"""
    api_key = os.getenv("UPSTAGE_API_KEY", "")
    headers = {"Authorization": f"Bearer {api_key}"}
    files = {"document": (filename, file_bytes, content_type)}
    data = {"model": "ocr"}

    response = requests.post(
        UPSTAGE_OCR_URL, headers=headers, files=files, data=data, timeout=30
    )
    response.raise_for_status()

    result = response.json()

    # 최상위 text 필드 우선 사용, 없으면 pages에서 수집
    text = result.get("text", "")
    if not text:
        pages = result.get("pages", [])
        text = "\n".join(page.get("text", "") for page in pages)
    return text


def parse_receipt_with_llm(ocr_text: str) -> dict:
    """ChatUpstage(solar-pro)로 OCR 텍스트를 구조화 JSON으로 파싱"""
    api_key = os.getenv("UPSTAGE_API_KEY", "")
    llm = ChatUpstage(api_key=api_key)

    messages = [
        SystemMessage(content=RECEIPT_PARSE_PROMPT),
        HumanMessage(content=f"다음 영수증 텍스트를 분석해주세요:\n\n{ocr_text}"),
    ]

    response = llm.invoke(messages)
    raw = response.content.strip()

    # 마크다운 코드 블록 제거 (```json ... ``` 또는 ``` ... ```)
    raw = re.sub(r"```(?:json)?\s*", "", raw)
    raw = raw.replace("```", "").strip()

    return json.loads(raw)


def process_receipt(file_bytes: bytes, filename: str, content_type: str) -> dict:
    """영수증 파일 처리 메인 함수: OCR → LLM 파싱 → 구조화 dict 반환"""
    ocr_text = call_upstage_ocr(file_bytes, filename, content_type)

    if not ocr_text.strip():
        raise ValueError("OCR 텍스트 추출 결과가 비어 있습니다. 이미지를 확인해 주세요.")

    parsed = parse_receipt_with_llm(ocr_text)
    return parsed
