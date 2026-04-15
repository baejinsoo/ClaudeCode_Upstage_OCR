# Receipt Tracker — 영수증 지출 관리 앱

영수증 이미지/PDF를 업로드하면 **Upstage Document AI**가 자동으로 내용을 파싱·구조화하여 지출 내역을 관리할 수 있는 경량 웹 애플리케이션입니다.

---

## 주요 기능

- **OCR 자동 파싱** — JPG · PNG · PDF 영수증을 업로드하면 가게명, 날짜, 품목, 금액 등을 자동 추출
- **파싱 결과 수정** — OCR 결과를 저장 전에 인라인으로 편집
- **대시보드** — 전체/이번달 지출 요약, 카테고리별 통계, 날짜 범위 필터
- **지출 상세** — 품목 목록 조회, 필드 수정, 삭제
- **로컬 폴백** — Vercel 서버리스 환경에서 localStorage로 데이터 유지

---

## 기술 스택

| 구분 | 기술 |
|------|------|
| 프론트엔드 | React 18 · Vite 5 · TailwindCSS 3 · React Router v7 · Axios |
| 백엔드 | Python · FastAPI 0.111 |
| AI / OCR | Upstage Document AI (`ocr`) + LangChain · ChatUpstage (`solar-pro`) |
| 데이터 저장 | `backend/data/expenses.json` (DB 미사용) |
| 배포 | Vercel (정적 빌드 + Python 서버리스) |

---

## 프로젝트 구조

```
receipt-tracker/
├── backend/
│   ├── main.py                  # FastAPI 앱 진입점
│   ├── routers/
│   │   ├── upload.py            # POST /api/upload — OCR 파싱
│   │   ├── expenses.py          # GET · PUT · DELETE /api/expenses
│   │   └── summary.py           # GET /api/summary
│   ├── services/
│   │   ├── ocr_service.py       # Upstage OCR + LLM 파싱 로직
│   │   └── data_service.py      # expenses.json I/O 유틸
│   ├── data/
│   │   └── expenses.json        # 지출 데이터 저장소
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx    # 대시보드 (목록 + 요약)
│   │   │   ├── UploadPage.jsx   # 영수증 업로드
│   │   │   └── ExpenseDetail.jsx# 지출 상세/수정
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── SummaryCard.jsx  # 지출 요약 카드
│   │   │   ├── FilterBar.jsx    # 날짜 범위 필터
│   │   │   ├── ExpenseCard.jsx  # 목록 카드
│   │   │   ├── DropZone.jsx     # 파일 업로드 영역
│   │   │   ├── ParsePreview.jsx # OCR 결과 미리보기/편집
│   │   │   ├── EditForm.jsx     # 지출 수정 폼
│   │   │   ├── Modal.jsx        # 삭제 확인 다이얼로그
│   │   │   ├── ReceiptImage.jsx # 원본 이미지 미리보기
│   │   │   ├── Badge.jsx        # 카테고리 배지
│   │   │   ├── ProgressBar.jsx  # OCR 처리 중 표시
│   │   │   └── Toast.jsx        # 성공/실패 알림
│   │   └── api/
│   │       └── axios.js         # Axios 인스턴스
│   ├── package.json
│   └── vite.config.js
├── images/                      # 테스트용 영수증 샘플
├── vercel.json                  # Vercel 배포 설정
└── .env.example                 # 환경변수 샘플
```

---

## 시작하기

### 사전 요구사항

- Python 3.10+
- Node.js 18+
- [Upstage API 키](https://console.upstage.ai)

### 1. 환경변수 설정

```bash
cp .env.example .env
```

`.env` 파일을 열고 Upstage API 키를 입력합니다.

```env
UPSTAGE_API_KEY=up_xxxxxxxxxxxxxxxxxxxxxxxx
```

### 2. 백엔드 실행

```bash
# 가상환경 생성 및 활성화
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# 의존성 설치
pip install -r backend/requirements.txt

# 개발 서버 실행 (포트 8000)
uvicorn backend.main:app --reload
```

### 3. 프론트엔드 실행

```bash
cd frontend
npm install
npm run dev     # 개발 서버: http://localhost:5173
```

### 4. 영수증 업로드 테스트 (curl)

```bash
curl -X POST http://localhost:8000/api/upload \
  -F "file=@images/01_emart.png"
```

---

## API 엔드포인트

| 메서드 | URL | 설명 |
|--------|-----|------|
| `POST` | `/api/upload` | 영수증 업로드 → OCR 파싱 → 저장 |
| `GET` | `/api/expenses` | 지출 목록 조회 (`?from=YYYY-MM-DD&to=YYYY-MM-DD`) |
| `GET` | `/api/summary` | 통계 요약 (`total_amount`, `this_month_amount`, `category_summary`) |
| `PUT` | `/api/expenses/{id}` | 지출 내역 수정 |
| `DELETE` | `/api/expenses/{id}` | 지출 내역 삭제 |

---

## 데이터 스키마

```json
{
  "id": "uuid-v4",
  "created_at": "2026-01-15T09:00:00+00:00",
  "store_name": "GS25 성내동원점",
  "receipt_date": "2026-01-15",
  "receipt_time": "09:30",
  "category": "편의점",
  "payment_method": "신용카드",
  "items": [
    { "name": "품목명", "quantity": 1, "unit_price": 1500, "total_price": 1500 }
  ],
  "subtotal": 4000,
  "discount": 0,
  "tax": 0,
  "total_amount": 4000,
  "raw_image_path": "uploads/..."
}
```

**카테고리**: 식료품 · 외식 · 카페 · 편의점 · 의류 · 영화 · 교통 · 의료 · 기타

---

## Vercel 배포

1. GitHub 저장소를 Vercel에 Import
2. 환경변수 `UPSTAGE_API_KEY` 등록
3. `git push` → 자동 빌드 트리거

> Vercel 서버리스는 파일 시스템이 요청마다 초기화됩니다.  
> 데이터 영속성이 필요한 경우 Vercel KV(Redis) 또는 Railway/Render 배포를 권장합니다.

---

## 지원 파일 형식 및 제한

| 항목 | 내용 |
|------|------|
| 지원 형식 | JPG, PNG, PDF |
| 최대 크기 | 10MB |
| 지원 언어 | 한국어, 영어 |

---

## 테스트용 샘플 영수증

`images/` 디렉터리에 다양한 업종의 샘플 영수증이 포함되어 있습니다.

| 파일 | 업종 |
|------|------|
| `01_emart.png` | 대형마트 |
| `02_starbucks.png` | 카페 |
| `03_cu.jpg` | 편의점 |
| `06_uniqlo.png` | 의류 |
| `07_cgv.png` | 영화관 |
| `09_medical.png` | 의료 |
| `11_taxi.png` | 교통 |
| `GS25편의점_영수증.pdf` | PDF 영수증 |

---

## 라이선스

MIT
