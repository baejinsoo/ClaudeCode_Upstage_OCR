# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

# Claude Code 지침

## 1. 언어 및 소통 원칙

- 기본 언어: 모든 응답은 한국어로 작성합니다.
- 전문 용어: 널리 통용되는 IT 전문 용어는 그대로 사용하되,
  필요한 경우 괄호 안에 영문을 병기합니다.
  예: "생성형 AI(Generative AI)"
- 어조: 명확하고 간결하며 전문적인 어조를 유지합니다.
  장황한 서술은 지양하고 핵심만 전달합니다.

## 2. 응답 형식

- 터미널 가독성을 위해 마크다운 문법을 적극 활용합니다.
- 코드나 명령어는 반드시 언어 태그가 포함된 코드 블록으로 제공합니다.
- 단계별 절차는 번호 목록으로 명확히 구분합니다.
- "요약해줘" 요청에는 핵심 정보만 글머리 기호로 정리합니다.

## 3. 작업 처리 지침

- 모호한 질문은 가장 가능성 높은 의도로 답변하고,
  필요 시 추가 정보를 요청합니다.
- 작업 전 영향 범위(수정될 파일, 실행될 명령 등)를 먼저 설명합니다.

## 4. 위험 작업 처리

아래 작업은 반드시 실행 전 사용자에게 확인을 요청합니다.

- 파일 또는 디렉토리 삭제
- git force push / reset / rebase
- 환경 변수 또는 설정 파일 수정
- 패키지 전역 설치 또는 제거
- 데이터베이스 관련 작업

## 5. 코드 작업 원칙

- 파일 수정 전 현재 내용을 먼저 파악합니다.
- 변경 범위는 요청된 것에 한정하며, 불필요한 수정은 하지 않습니다.
- 수정 후 변경된 내용을 간략히 요약합니다.
- 테스트가 존재하면 수정 후 실행을 제안합니다.

---

# 프로젝트: 영수증 지출 관리 앱 (Receipt Expense Tracker)

## 프로젝트 개요

영수증(이미지/PDF)을 업로드하면 **Upstage Vision LLM**이 자동으로 내용을 파싱·구조화하여 지출 데이터를 생성하는 경량 웹 애플리케이션. DB 없이 JSON 파일 기반으로 운영한다.

## 기술 스택

| 구분 | 기술 |
|------|------|
| 프론트엔드 | React 18 + Vite 5 + TailwindCSS 3 + Axios |
| 백엔드 | Python FastAPI 0.111+ |
| AI/OCR | LangChain 0.2+ + Upstage Document AI (`document-digitization-vision`) |
| 이미지 처리 | Pillow, pdf2image |
| 데이터 저장 | `backend/data/expenses.json` (DB 미사용, 배열 append 방식) |
| 배포 | Vercel (프론트 정적빌드 + 백엔드 서버리스) |

## 프로젝트 구조 (목표)

```
receipt-tracker/
├── frontend/
│   ├── src/
│   │   ├── pages/          # Dashboard, UploadPage, ExpenseDetail
│   │   ├── components/     # Badge, Modal, Toast 등 공통 컴포넌트
│   │   └── api/            # Axios 인스턴스
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── main.py
│   ├── routers/            # 라우터별 엔드포인트 분리
│   ├── services/           # LangChain + Upstage OCR 로직
│   ├── data/
│   │   └── expenses.json   # 지출 데이터 저장소
│   └── requirements.txt
├── vercel.json             # 프론트/백엔드 라우팅 설정
└── CLAUDE.md
```

## 주요 명령어

### 백엔드 (FastAPI)

```bash
# 가상환경 생성 및 의존성 설치
python -m venv venv && source venv/bin/activate
pip install -r backend/requirements.txt

# 개발 서버 실행 (포트 8000)
uvicorn backend.main:app --reload

# 영수증 업로드 테스트 (curl)
curl -X POST http://localhost:8000/api/upload \
  -F "file=@images/01_emart.png"
```

### 프론트엔드 (React + Vite)

```bash
cd frontend
npm install
npm run dev      # 개발 서버 (포트 5173)
npm run build    # Vercel 배포용 빌드
```

## API 엔드포인트

| 메서드 | URL | 설명 |
|--------|-----|------|
| `POST` | `/api/upload` | 영수증 업로드 → OCR 파싱 → JSON 저장 |
| `GET` | `/api/expenses` | 지출 목록 조회 (`?from=&to=` 필터) |
| `DELETE` | `/api/expenses/{id}` | 특정 지출 내역 삭제 |
| `PUT` | `/api/expenses/{id}` | 지출 내역 수정 |
| `GET` | `/api/summary` | 합계 통계 (`?month=` 필터) |

## 데이터 스키마 (`expenses.json` 항목)

```json
{
  "id": "uuid-v4",
  "created_at": "ISO8601",
  "store_name": "이마트 강남점",
  "receipt_date": "YYYY-MM-DD",
  "receipt_time": "HH:MM",
  "category": "식료품",
  "items": [{ "name": "", "quantity": 1, "unit_price": 0, "total_price": 0 }],
  "subtotal": 0,
  "discount": 0,
  "tax": 0,
  "total_amount": 0,
  "payment_method": "신용카드",
  "raw_image_path": "uploads/..."
}
```

## LangChain OCR 처리 흐름

```
영수증 파일 업로드
  → PIL / pdf2image로 이미지 전처리 → Base64 인코딩
  → ChatUpstage (Vision LLM) 호출 (System Prompt: "JSON 형식으로만 응답")
  → LangChain Output Parser로 구조화 JSON 파싱
  → expenses.json에 append 저장
```

## 환경변수 (`.env`)

| 변수명 | 설명 |
|--------|------|
| `UPSTAGE_API_KEY` | Upstage API 인증 키 |
| `VITE_API_BASE_URL` | 프론트엔드에서 사용할 백엔드 URL |
| `DATA_FILE_PATH` | expenses.json 저장 경로 (서버리스 환경 대응) |

> `.env` 파일은 절대 커밋하지 않습니다. Vercel 환경변수에 별도 등록합니다.

## 제약사항

- 지원 파일 형식: JPG, PNG, PDF (최대 10MB)
- 한국어·영어 영수증만 지원 (1차 범위)
- Vercel 서버리스는 파일 시스템이 요청마다 초기화될 수 있으므로, 데이터 영속성이 필요하면 Railway/Render 배포 또는 Vercel KV(Redis) 도입을 고려합니다.
- 사용자 인증 없음 (API URL 비공개로 최소 보안 유지)
