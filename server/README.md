# AI 도깨비 서버 (나중에)

지금 시험판은 앱 설정의 "🔑 AI 열쇠"에 넣은 열쇠로 휴대폰에서 바로 Claude에 묻습니다(주인 혼자 시험할 때만).
여러 사람에게 앱을 줄 때는 열쇠를 앱에 넣으면 안 되므로, 이 `worker.js`를 Cloudflare Workers에 올리고
`ANTHROPIC_API_KEY`를 서버 비밀값으로 넣은 뒤, 앱의 `PROXY` 값에 서버 주소를 넣습니다.
