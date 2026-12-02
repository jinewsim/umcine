# 7주차 실습·미션 기록 — 인증 개념 이해와 회원가입 구현하기

> 캡처 파일은 `week7-captures/frontend/`에 있어요. 노션에는 각 항목 아래에 해당 이미지를 끌어다 붙여 주세요.
> 캡처 환경: 로컬 Spring Boot 서버(`movie`, 8080) + umcine `pnpm dev`(5173), 2026-11-11.

---

## 실습 기록

### 3.1 회원가입 컴포넌트 연결

- `src/routes/signup.tsx`에서 `SignupPage`를 `/signup` 경로에 연결했다.
- 노션 예제처럼 `@/pages/...` 경로를 쓰려면 별칭이 필요해서 `vite.config.ts`의 `resolve.alias`와 `tsconfig.app.json`의 `paths`에 `@ → src`를 추가했다. 이 설정이 없으면 `@/pages/auth/signup-page`를 찾지 못해 빌드가 실패한다.

```ts
// vite.config.ts
resolve: {
  alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
},
```

### 3.2 회원가입 폼 구현

- 입력값은 `useState`로 관리하고, 이메일·닉네임(2~12자)·비밀번호(영문 대소문자+숫자+특수문자 8자 이상)·비밀번호 확인을 매 렌더링마다 검사했다.
- **입력을 시작한 필드에만** 오류를 표시한다(`form.email.length > 0 && !isEmailValid`).
- 정규식과 검사 함수는 로그인·내 정보 수정에서도 쓰도록 `src/utils/auth/validation.ts`로 분리했다.
- 라벨·입력창·오른쪽 버튼·안내/오류 문구 구조가 반복돼서 `components/form/text-field.tsx`로 공통 컴포넌트를 만들었다. `status`(default/error/success)에 따라 테두리와 문구 색이 바뀐다.
- `form`에 `noValidate`를 넣어 브라우저 기본 검증 대신 직접 만든 검증만 보이게 했다.

| 빈 폼 (가입하기 비활성화) | 조건 불충족 |
| --- | --- |
| `01 회원가입 화면.jpg` | `02 회원가입 입력 오류.jpg` |

| 조건 충족 (중복 확인 전이라 가입하기는 아직 비활성화) |
| --- |
| `03 회원가입 입력 완료.jpg` |

### 3.3 이메일, 닉네임 중복 확인

- `.env.local`에 `VITE_API_BASE_URL=http://localhost:8080`을 추가하고, `env.apiBaseUrl` → `src/api/api-client.ts`(ky 인스턴스) → `members/check-email-duplicate.ts`, `check-nickname-duplicate.ts`로 요청 함수를 분리했다.
- 확인한 값을 다시 수정하면 그 필드의 확인 결과를 초기화한다. 요청 중에는 해당 입력과 버튼을 비활성화하고 버튼 문구를 "확인 중"으로 바꾼다.
- 결과는 노션 예제대로 alert로 안내하고, 입력창 아래에도 같은 문구를 표시했다. 이를 위해 상태에 `isChecked`를 추가했다.
- `canSubmit = isFormValid && email.isAvailable && nickname.isAvailable`일 때만 가입하기가 활성화된다.

| 사용 가능 | 이미 사용 중 |
| --- | --- |
| `04 중복 확인 통과.jpg` | `06 중복 확인 실패.jpg` |

실제 요청과 응답:

```
GET /members/email/laura.w7%40example.com → 200 {"available":true}
GET /members/nickname/laura_w7           → 200 {"available":true}
(가입 후 같은 값으로 다시 확인)            → {"available":false}
alert: "사용할 수 있는 이메일이에요." / "이미 사용 중인 닉네임이에요."
```

### 3.4 회원가입 API 연결

- `src/api/members/signup.ts`에서 `POST /members`를 요청한다. `passwordConfirm`은 화면에서만 검사하므로 body에 넣지 않았다.
- `isSubmitting` 상태로 중복 제출을 막고, 요청 중에는 버튼을 "가입 중"으로 바꿔 비활성화한다.
- 성공하면 서버 메시지를 alert로 보여 주고, 이번에 로그인 페이지를 만들었으므로 주석을 풀어 `navigate({ to: "/login" })`으로 이동한다. 실패하면 입력값을 유지한 채 다시 시도할 수 있다.

```
POST /members → 201 Created
{"isSuccess":true,"code":"COMMON201","message":"회원가입에 성공했습니다.",
 "result":{"memberId":5,"email":"laura.w7@example.com","nickname":"laura_w7"}}
alert: "회원가입에 성공했습니다." → /login 이동
```

| 가입 성공 후 로그인 화면으로 이동 |
| --- |
| `05 회원가입 성공 후 로그인 이동.jpg` |

---

## 미션 기록

### 필수 미션 — 로그인과 내 정보 화면 퍼블리싱하기

**구현 내용**

- **로그인 (`/login`)**: 디자인대로 메일·자물쇠 아이콘이 있는 이메일·비밀번호 입력창을 만들었다. 이메일 형식이 맞고 비밀번호가 입력되면 로그인 버튼이 활성화된다. 로그인 API는 8주차 범위라 제출하면 입력값을 확인하는 alert만 띄운다. 하단 "회원가입" 링크로 `/signup`에 이동한다.
- **내 정보 (`/my`)**: 기본 정보(프로필 이미지·닉네임·이메일)와 "내 즐겨찾기"를 표시한다. 즐겨찾기는 기존 북마크 store의 영화 ID로 `useQueries` 상세 조회를 해서 `MovieGrid`로 보여 준다. queryKey가 상세 화면과 같아 캐시를 공유한다. 10개 단위 페이지 이동과 빈 상태 안내도 넣었다.
- **내 정보 수정 (`/my/edit`)**
  - 닉네임은 실제 `GET /members/nickname/{nickname}`로 중복을 확인한다.
  - 프로필 이미지는 이미지 파일만, 최대 5MB까지 받는다. `URL.createObjectURL` 미리보기와 변경 취소를 지원한다.
  - 이메일은 수정할 수 없게 비활성화했다.
  - 바뀐 내용이 있고 닉네임 확인을 통과해야 "변경사항 저장"이 활성화된다.
  - 하단에 회원 탈퇴 안내 영역을 만들었다.
- 내 정보 조회·수정 API는 8주차에서 연결하므로, 지금은 `stores/profile-store.ts`(zustand)에 임시 프로필(디자인의 gs0428 / gwangsoo@cinemalab.kr)을 두었다. 수정 페이지에서 저장하면 이 상태가 바뀌어 `/my`에 바로 반영된다.
- 헤더의 "내 정보" 메뉴와 "로그인" 버튼을 각 페이지로 연결했다(현재 경로 밑줄 표시 포함).

**핵심 코드**

```tsx
// pages/my/my-info-edit-page.tsx — 저장 조건
const isNicknameChanged = trimmedNickname !== profile.nickname;
const isImageChanged = previewImageUrl !== profile.profileImageUrl;
// 바뀐 닉네임은 형식 검사와 중복 확인을 통과해야 저장 가능
const isNicknameReady = !isNicknameChanged || (isNicknameValid && nicknameCheck.isAvailable);
const canSave = (isNicknameChanged || isImageChanged) && isNicknameReady;
```

```tsx
// pages/my/my-info-edit-page.tsx — 프로필 이미지 선택
if (!file.type.startsWith("image/")) return alert("이미지 파일만 선택할 수 있어요.");
if (file.size > MAX_PROFILE_IMAGE_SIZE) return alert("프로필 이미지는 최대 5MB까지 올릴 수 있어요.");
if (unsavedPreviewRef.current) URL.revokeObjectURL(unsavedPreviewRef.current);
const nextUrl = URL.createObjectURL(file);
```

```tsx
// pages/my/my-info-page.tsx — 북마크한 영화 상세를 한 번에 조회
const movieQueries = useQueries({
  queries: pageMovieIds.map((movieId) => ({
    queryKey: ["movies", "detail", movieId],
    queryFn: () => getMovieDetail(movieId),
  })),
});
```

**최종 확인 결과**

| 화면 | 확인 내용 | 캡처 |
| --- | --- | --- |
| 로그인 | 입력값이 표시되고 버튼이 활성화됨. 제출 시 alert "laura.w7@example.com 계정으로 로그인 요청을 보낼 준비가 됐어요." | `07 로그인 화면.jpg` |
| 내 정보 | 기본 정보와 북마크한 영화 3편(스파이더맨: 브랜드 뉴 데이, 오디세이, 다크 나이트) 표시 | `08 내 정보 화면.jpg` |
| 내 정보 수정 (진입) | 현재 닉네임·이메일 표시. 변경 전이라 저장 버튼 비활성화 | `09 내 정보 수정 화면.jpg` |
| 내 정보 수정 (변경) | 닉네임 `laura_umc` 중복 확인 통과, 테스트 이미지 미리보기, 저장 버튼 활성화 | `10 내 정보 수정 입력.jpg` |
| 저장 후 내 정보 | alert "변경사항을 저장했어요." → `/my`에 새 닉네임과 이미지가 반영됨 | `11 수정 후 내 정보 반영.jpg` |

- `pnpm build`, `pnpm lint` 통과

### 선택 미션 — 로그인이 필요한 페이지 폴더 구조 설계

```
src/
├─ routes/
│  ├─ login.tsx             /login
│  ├─ signup.tsx            /signup
│  └─ my/                   ← 로그인이 필요한 내 정보 영역
│     ├─ index.tsx          /my       (내 정보 조회)
│     ├─ edit.tsx           /my/edit  (내 정보 수정)
│     └─ (route.tsx)        ← 8주차 이후 추가 예정: 공통 레이아웃 + beforeLoad 로그인 확인
├─ pages/
│  ├─ auth/                 login-page, signup-page
│  └─ my/                   my-info-page, my-info-edit-page
├─ components/
│  ├─ form/                 text-field, primary-button, auth-layout (인증 폼 공통 UI)
│  └─ my/                   profile-avatar
├─ api/members/             check-email/nickname-duplicate, signup (+ 8주차 get-me, update-me)
└─ stores/profile-store.ts  (임시 프로필 → 8주차 API로 교체)
```

- 로그인이 필요한 페이지를 URL `/my/*`와 폴더 `routes/my/`로 묶었다. TanStack Router 파일 기반 라우팅에서는 `routes/my/route.tsx` 하나만 추가하면 하위 페이지 전체에 레이아웃과 `beforeLoad` 로그인 확인을 한 번에 걸 수 있다. 페이지마다 검사 코드를 넣지 않아도 된다.
- 라우트 파일은 경로 연결만 담당하고, 화면은 `pages/`에 두는 기존 규칙(movies와 동일)을 유지했다.
- 이번 주차 조건대로 layout과 접근 제한은 구현하지 않았다.

---

## 핵심 키워드

### 인증과 인가

**인증과 인가는 무엇을 확인하는 과정인가요?**
- **인증(Authentication)**: 요청한 사람이 **누구인지** 확인하는 과정이다. 로그인할 때 이메일·비밀번호를 확인하거나, 이후 요청에서 함께 보낸 JWT를 검증해 "이 요청은 memberId 5번 회원이 보냈다"를 알아내는 것이 인증이다.
- **인가(Authorization)**: 인증된 사용자가 그 기능이나 데이터에 **접근할 권한이 있는지** 판단하는 과정이다. 같은 로그인 사용자라도 자기 평점만 수정할 수 있고, 다른 사람의 평점은 수정할 수 없게 막는 것이 인가다.
- 그래서 인증이 먼저 일어나고, 인가는 인증 결과(누구인지)를 바탕으로 판단한다. HTTP 상태 코드로 보면 인증 실패는 `401 Unauthorized`, 인증은 됐지만 권한이 없으면 `403 Forbidden`으로 구분한다.

**로그인한 사용자도 특정 기능을 이용하지 못할 수 있는 이유는 무엇인가요?**
- 로그인은 "누구인지"만 증명할 뿐, 모든 권한을 주는 것이 아니기 때문이다. 기능마다 필요한 권한(플랜, 역할, 데이터 소유 여부 등)이 따로 있다.
- 워크북의 혁신의숲 예시에서는 로그인하면 매출액·투자 단계는 보이지만, 기업 이메일은 플랜 업그레이드가 필요해 여전히 볼 수 없었다. 인증은 통과했지만 현재 플랜에 조회 권한이 없어 인가에서 막힌 것이다.
- 7주차 서버 실습에서도 같은 상황을 확인했다. 토큰 없이 평점을 수정하면 `401`(인증 실패), 로그인한 B가 A의 평점을 수정하려 하면 `403`(인가 실패)이 났다.
- 화면에서 버튼을 숨기는 것만으로는 부족하다. 요청은 Postman 등으로 직접 보낼 수 있으므로, 서버에서도 매 요청의 권한을 반드시 검사해야 한다.

### JWT

**header, payload, signature는 각각 어떤 역할을 하나요?**
JWT는 `header.payload.signature`처럼 점(.)으로 구분된 세 부분으로 이루어진다.
- **header**: 토큰 유형(`typ: "JWT"`)과 서명 알고리즘(`alg`, 예: HS256)을 담는다. 서버가 어떤 방식으로 서명을 검증할지 알려 준다.
- **payload**: 전달할 정보(클레임)를 담는다. 사용자 식별자(`sub`), 권한, 발급 시각(`iat`), 만료 시각(`exp`) 등이 들어간다. 서버는 이 값으로 "누구의 요청인지"와 "아직 유효한지"를 판단한다.
- **signature**: header와 payload를 서버만 아는 비밀 키로 서명한 값이다. 누군가 payload를 바꾸면 서명이 맞지 않게 되어 **변조 여부**를 알아낼 수 있다. 우리 서버는 `JWT_SECRET`으로 HMAC 키를 만들어 서명하고 검증한다.

**JWT를 디코딩하는 것과 서명을 검증하는 것은 어떻게 다른가요?**
- **디코딩**: Base64URL로 인코딩된 header와 payload를 사람이 읽을 수 있는 JSON으로 되돌리는 것이다. 비밀 키 없이 누구나 할 수 있다. JWT Debugger에 토큰을 붙여 넣으면 바로 내용이 보이는 것이 디코딩이다.
- **서명 검증**: 서버가 비밀 키로 header와 payload의 서명을 다시 계산해 토큰의 signature와 같은지 비교하는 것이다. 비밀 키가 있어야 하고, 이걸 통과해야 "서버가 발급했고 중간에 바뀌지 않은 토큰"이라고 믿을 수 있다. 만료 시간 확인도 이때 함께 한다.
- 즉, 디코딩은 "내용을 읽는 것", 검증은 "그 내용을 믿어도 되는지 확인하는 것"이다. 디코딩만 하고 검증 없이 payload를 믿으면 위조 토큰도 통과시키게 된다. 7주차 서버 실습에서 위조 토큰으로 내 정보를 조회했을 때 거부된 것도 서명 검증에서 걸렸기 때문이다.

**payload에 비밀번호를 담으면 안 되는 이유는 무엇인가요?**
- payload는 **암호화가 아니라 인코딩**만 되어 있어서, 토큰을 가진 사람은 누구나 디코딩해 내용을 그대로 읽을 수 있다.
- 토큰은 요청마다 헤더에 실려 다니고 브라우저 저장소나 로그 등에 남을 수 있으므로 노출될 가능성이 있다. 비밀번호를 넣으면 토큰이 유출됐을 때 비밀번호까지 함께 유출된다.
- 서명은 변조를 막을 뿐 내용을 숨겨 주지 않는다. 그래서 payload에는 회원 ID, 권한, 만료 시간처럼 인증·인가에 필요한 최소한의, 노출돼도 괜찮은 정보만 담아야 한다.

## 학습 후기

이번 주에는 인증과 인가가 확인하는 내용이 다르다는 점부터 정리했다. 인증은 "누구인지", 인가는 "무엇을 할 수 있는지"를 확인한다. 혁신의숲 예시처럼 로그인을 해도 권한이 없으면 볼 수 없는 정보가 있다는 점이 와닿았다. JWT는 header, payload, signature로 나뉜다. payload는 암호화가 아니라 인코딩이어서 누구나 디코딩해 읽을 수 있으므로, 비밀번호 같은 민감한 정보를 넣으면 안 된다는 것도 알게 됐다.

회원가입을 구현하면서는 "입력 검사 → 중복 확인 → 제출"의 각 단계 상태를 직접 관리해 봤다. 입력을 시작한 필드에만 오류를 보여 주는 것, 확인한 값을 바꾸면 중복 확인을 초기화하는 것, 요청 중에는 버튼을 막아 중복 제출을 방지하는 것처럼 작은 조건이 모여 사용성을 만든다는 걸 느꼈다. 직접 만든 Spring 서버에 실제로 요청을 보내 201 응답과 메시지를 받으니 지난 서버 주차와 이번 프론트 주차가 연결되는 느낌이었다.

미션에서는 로그인과 내 정보 화면을 퍼블리싱하면서 반복되는 입력창을 공통 컴포넌트로 분리했고, 로그인이 필요한 페이지를 `/my` 아래로 묶는 구조를 고민했다. 다만 `isChecking`, `isSubmitting` 같은 요청 상태를 화면마다 반복해서 작성해야 해서 코드가 길어졌다. 8주차에 useMutation으로 이 부분을 어떻게 정리하는지 배우고, 로그인 API와 토큰 저장까지 연결해 보고 싶다.

## 트러블 슈팅

**이슈 No.1 `@/` 경로로 import한 파일을 찾지 못함**
- 이슈: 워크북 예제처럼 `import { SignupPage } from "@/pages/auth/signup-page";`로 작성했는데, 프로젝트에서 `@` 경로를 인식하지 못하는 상태였다.
- 원인: `@`는 기본 문법이 아니라 직접 설정해야 하는 경로 별칭(alias)이다. 기존 프로젝트는 `../../`처럼 상대 경로만 쓰고 있어서 별칭 설정이 없었다.
- 해결: 번들러와 타입 검사 양쪽에 별칭을 추가했다.
  ```ts
  // vite.config.ts
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  ```
  ```json
  // tsconfig.app.json
  "paths": { "@/*": ["./src/*"] }
  ```
- 배운 점: Vite만 설정하면 실행은 되어도 TypeScript가 경로를 모르고, tsconfig만 설정하면 타입 검사는 통과해도 실행 때 파일을 찾지 못한다. 별칭은 두 곳 모두 설정해야 한다.

**이슈 No.2 새 라우트를 만들었더니 `pnpm build`에서 타입 오류**
- 이슈: `login.tsx`, `my/index.tsx`, `my/edit.tsx`를 만들고 바로 빌드하니 아래 오류가 났다.
  ```
  src/routes/login.tsx(4,38): error TS2345: Argument of type '"/login"' is not assignable to parameter of type 'keyof FileRoutesByPath | undefined'.
  src/pages/auth/signup-page.tsx(126,18): error TS2322: Type '"/login"' is not assignable to type '"/" | "/search" | "/movies/$movieId" | "." | ".."'.
  ```
- 원인: TanStack Router는 `routes` 폴더를 읽어 `routeTree.gen.ts`에 경로 타입을 생성한다. `build` 스크립트는 `tsc -b && vite build` 순서라서, 라우터 플러그인이 새 경로를 반영하기 전에 `tsc`가 이전 `routeTree.gen.ts`로 타입 검사를 했다.
- 해결: `pnpm dev`(또는 `vite build`)를 한 번 실행해 `routeTree.gen.ts`가 다시 생성되게 한 뒤 `pnpm build`를 실행하니 통과했다.
- 배운 점: `Link`의 `to`, `navigate`의 경로까지 타입으로 검사되는 이유가 자동 생성 파일 덕분이라는 걸 알게 됐다. 새 라우트를 추가하면 개발 서버로 먼저 생성 파일을 갱신해야 한다.

**이슈 No.3 중복 확인 요청이 `Failed to fetch`로 실패**
- 이슈: 회원가입 페이지에서 `GET /members/email/{email}` 요청을 보내 보니 응답 없이 아래처럼 실패했다. 이 상태에서 중복 확인 버튼을 누르면 catch로 넘어가 "중복 확인에 실패했어요. 다시 시도해 주세요." 안내가 뜨는 상황이다.
  ```
  ERR Failed to fetch
  ```
- 원인: 프론트(`localhost:5173`)만 켜고 Spring 서버(`localhost:8080`)를 실행하지 않은 상태였다. 응답을 받은 게 아니라 연결 자체가 안 된 것이다.
- 해결: IntelliJ에서 `MovieApplication`을 실행하고 `Tomcat started on port 8080`을 확인한 뒤 다시 요청하니 `200 {"available":true}`를 받았다. 서버의 `WebConfig`에 `allowedOrigins("http://localhost:5173")`가 설정돼 있어 CORS 문제는 없었다.
- 배운 점: `Failed to fetch`는 서버가 꺼져 있거나 CORS에 막힌 것처럼 응답을 아예 받지 못했을 때 난다. 4xx/5xx처럼 서버가 응답한 오류와는 구분해서 확인해야 한다.
