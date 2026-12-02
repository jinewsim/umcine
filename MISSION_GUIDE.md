# 5주차 필수 미션 실행·캡처 가이드

## 반영한 내용

- ky 공통 인스턴스와 API 함수를 이용해 인기 영화, 검색, 상세 화면 연결.
- API 응답 모델을 카드와 화면에 적용하고 기존 로컬 영화 배열 의존 제거.
- 목록·검색의 로딩, 오류, 빈 결과, 성공 상태 구분.
- 빈 검색어는 요청하지 않고 검색 입력 안내 표시.
- 상세 ID는 양의 정수만 요청. 유효하지 않은 ID와 HTTP 404 메시지 구분.
- Effect 정리 함수로 이전 응답의 상태 변경 방지. 검색어와 상세 ID가 달라지면 화면을 새로 생성해 이전 데이터와 평점 입력 초기화.
- 포스터·배경 경로를 TMDB 이미지 URL로 변환. 경로가 null이면 같은 크기의 회색 영역에 ‘이미지 없음’ 표시.
- 상세 원제, 개봉일, 장르, 상영 시간, 태그라인, 줄거리 표시. runtime이 null이면 안내 표시.
- 기존 북마크 store와 하단 TMDB 출처 문구 유지.
- fetch 실습의 임시 import 제거.

이번 범위는 필수 미션이다. 선택 미션인 재시도 버튼·URL 페이지 번호·adapter는 추가하지 않았다. 목록은 인기 영화 1페이지, 검색은 검색 결과 1페이지를 표시한다. 이전 로컬 데이터용 페이지 이동 UI는 목록에서 제거했다.

## 확인 완료와 직접 확인할 항목

코드 수정 후 `pnpm build`, `pnpm lint` 통과.
현재 토큰으로 실제 TMDB 목록·검색·상세 응답 200, 검색 결과 0건, 없는 상세 ID 404, 잘못된 토큰 401 확인.
이 확인은 별도 HTTP 요청으로 수행했다. 브라우저의 Network, Console, 화면 렌더링, 직접 접근·새로고침과 디자인 비교는 아래 순서로 직접 확인하고 결과를 기록한다. 제공된 디자인 원본은 이번 요청에 포함되지 않아 픽셀 단위 일치 여부는 확인하지 않았다.

## 1. 개발 서버 실행

프로젝트 루트 터미널에서:

```powershell
pnpm dev
```

터미널에 표시되는 Local 주소를 연다. 보통 `http://localhost:5173`이며 포트가 다르면 아래 URL의 포트를 바꾼다.
F12 → Network → Disable cache 체크 → Fetch/XHR 필터를 선택한다. 정상 화면의 Console 검사 전에는 이전 실험 로그를 지운다.

## 2. 순수 fetch 실습 캡처 (워크북 4.2)

`src/main.tsx` 맨 위에 아래 줄을 잠시 추가하고 저장한다.

```tsx
import "./examples/fetch-movies";
```

1. Network 기록을 지우고 페이지를 새로고침한다.
2. `movie/popular` 요청을 선택한다. 화면의 ky 요청과 실습 요청이 함께 보일 수 있으므로 Initiator가 `get-movies-with-fetch.ts`인 요청을 고른다.
3. Headers의 Request URL과 Status 200, Payload의 `language=ko-KR`, `page=1`을 확인한다.
4. Response 또는 Preview에서 `results` 배열과 페이지 정보를 확인한다.
5. Console에서 영화 배열이 출력되는지 확인한다.
6. 캡처 후 임시 import를 반드시 삭제하고 저장한다.

캡처: **01-fetch-request** (URL·200·query), **02-fetch-response** (`results` 배열).
Authorization 헤더나 환경 변수 토큰은 캡처에 노출하지 않는다.

## 3. 정상 화면과 직접 접근·새로고침

아래 URL을 주소창에 직접 입력하고 각각 새로고침한다.

| 화면 | URL | 확인 | 캡처 이름 |
| --- | --- | --- | --- |
| 목록 | `/` | 인기 영화 카드, 포스터, 제목, 개봉일, TMDB 하단 출처 | 03-list-success |
| 검색 안내 | `/search` | ‘어떤 영화를 찾고 있나요?’, 검색 API 요청 없음 | 04-search-guide |
| 검색 성공 | `/search?query=인셉션` | 실제 검색 결과, Network `search/movie`와 query | 05-search-success |
| 상세 | 목록 카드 클릭 후 `/movies/실제ID` 주소 복사 | 원제·개봉일·장르·시간·줄거리·포스터·배경, `movie/ID` 요청 | 06-detail-success |

상세 ID는 목록에서 얻은 실제 ID를 쓴다. 검증 시점에는 `/movies/969681`이 200이었지만 목록 내용은 바뀔 수 있다.
검색 후 상세로 이동하고 뒤로 가기도 확인한다. 북마크를 클릭하고 새로고침했을 때 상태가 유지되는지 확인한다.
정상 화면에서 Console 오류가 없음을 캡처한다: **07-console-clean**.
검색·상세 요청은 각 Network Response도 펼쳐 캡처하면 API 연결 근거가 명확해진다.

## 4. 로딩 화면

1. Network의 throttling을 Slow 3G로 바꾼다.
2. 목록 새로고침 → ‘영화 목록을 불러오는 중이에요.’ 캡처.
3. 검색 URL 직접 접근 → ‘검색 결과를 불러오는 중이에요.’ 확인.
4. 상세 URL 직접 접근 → ‘영화 정보를 불러오는 중이에요.’ 확인.
5. 끝나면 No throttling으로 복원한다.

캡처: **08-loading**. 목록 한 장을 대표로 남기고 검색·상세 결과는 글로 기록해도 된다.
개발 Strict Mode 또는 ky 재시도로 같은 요청이 여러 번 보일 수 있다.

## 5. 빈 결과·잘못된 ID·404

| 입력 | 예상 결과 | 캡처 이름 |
| --- | --- | --- |
| `/search?query=zzzz_umcine_no_result_947392` | 200 응답, results 빈 배열, ‘검색 결과가 없어요.’ | 09-search-empty |
| `/movies/abc` 또는 `/movies/0` | ‘올바르지 않은 영화 번호예요.’, 상세 API 요청 없음 | 10-invalid-id |
| `/movies/999999999` | 상세 API 404, ‘영화를 찾을 수 없어요.’ | 11-detail-404 |

확인 시점에 위 검색어는 0건, 위 상세 ID는 404였다. Network 기록을 지운 후 확인해야 이전 요청과 혼동하지 않는다.

## 6. 요청 실패 화면과 401

네트워크 실패 화면:

1. Network → Offline 선택 후 앱 내 검색 버튼으로 새 검색어를 제출한다.
2. 재시도가 끝날 때까지 기다리고 ‘검색 결과를 불러오지 못했어요.’를 확인한다.
3. 목록·상세는 해당 API 요청을 Network request blocking으로 막고 앱 내 링크로 이동해 확인할 수도 있다. 문서 자체를 오프라인 새로고침하면 브라우저 오류 페이지가 뜰 수 있다.
4. Online/No throttling 복원, 차단 규칙 해제 후 재접속한다.

401 실습:

1. `.env.local`의 원래 토큰을 안전한 곳에 잠시 보관한다.
2. 토큰 값만 `invalid-workbook-test`로 바꾼다. 빈 값이면 요청 전 환경 변수 검사에 걸려 401 실습이 되지 않는다.
3. 개발 서버를 Ctrl+C로 종료한 다음 `pnpm dev`로 다시 시작한다.
4. 목록 새로고침 → 오류 문구와 Network 401 응답 확인.
5. 원래 토큰 복원 → 개발 서버 재시작 → 목록 200 재확인.

캡처: **12-request-error** (오류 화면과 Network 실패), **13-auth-401** (Status·오류 body).
예상한 401·404·오프라인 오류 중에는 Console에 네트워크 오류가 표시될 수 있다. 정상 Console 캡처는 복원 후 로그를 지우고 다시 수행한다.

## 7. 이미지·상영 시간 예외

실제 응답에서 `poster_path`/`backdrop_path`가 null인 영화를 발견하면 ‘이미지 없음’ 영역을 캡처한다. `runtime`이 null이면 ‘상영 시간 정보가 없어요.’를 확인한다.
항상 같은 영화가 이런 값을 제공하지는 않는다. 반드시 재현하려면 개발자 도구의 로컬 응답 override로 해당 필드를 null로 바꾸어 확인하고, 기록에 ‘응답을 임시 변경해 재현’이라고 명시한다. 끝나면 override를 해제한다.
이미지 요청 차단은 URL이 null인 경우와 다른 실험이므로 null 처리 검증으로 기록하지 않는다.
선택 캡처: **14-image-fallback**.

## 8. 제출 전 최종 확인

실습 import 삭제, 토큰·Network 설정 복원 후 프로젝트 루트에서:

```powershell
pnpm lint
pnpm build
```

캡처: **15-build-success** (명령과 빌드 성공 출력).
핵심 코드는 다음 파일에서 필요한 부분만 기록한다.

- `src/api/movies/get-movies-with-fetch.ts`: URL, header, response.ok 검사.
- `src/api/tmdb-client.ts`: 공통 baseUrl과 인증 header. 실제 토큰 값은 넣지 않는다.
- `src/api/movies/get-movies.ts`, `search-movies.ts`, `get-movie-detail.ts`: endpoint, query, json 타입.
- `src/pages/movies/movie-list-page.tsx`: useEffect, state, ignore 정리 함수와 화면 분기.
- `src/pages/movies/search-page.tsx`: 빈 검색어 요청 방지, URL query 연동, 이전 응답 방지.
- `src/pages/movies/movie-detail-page.tsx`: ID 검사, 404 분기, 상세 필드와 시간 표시.
- `src/utils/movies/tmdb-image.ts`, `src/components/movies/tmdb-image.tsx`: 경로 변환과 null 대체 영역.

## 미션 기록 틀

아래 결과란은 직접 확인한 뒤 채운다. 실행하지 않은 확인을 완료로 적지 않는다.

### 필수 미션

**구현 내용**
순수 fetch로 인기 영화를 요청하고 response.ok로 HTTP 오류를 처리했다. 이후 ky 인스턴스에 base URL과 인증 header를 모으고 목록·검색·상세 요청 함수를 분리했다. 각 화면에 TMDB 데이터를 연결하고 로딩·오류·빈 결과·성공 상태를 구분했다. 검색어가 비면 요청하지 않으며 상세 ID를 검사하고 404를 별도로 처리했다. Effect cleanup으로 이전 응답의 반영을 막고, 이미지 경로가 null이면 대체 영역을 표시했다.

**핵심 코드**
[위 파일에서 직접 선택한 코드 첨부]

**최종 확인 결과**
- fetch Network URL/query/status/results: [결과 + 캡처]
- 목록·검색·상세 직접 접근 및 새로고침: [결과 + 캡처]
- 로딩·빈 검색어·빈 결과·잘못된 ID·404·요청 실패: [결과 + 캡처]
- TMDB 출처 표시·북마크 유지: [결과]
- 정상 화면 Console: [결과 + 캡처]
- pnpm lint / pnpm build: [직접 실행 결과 + 캡처]

### 선택 미션
이번 변경에서는 수행하지 않음.
