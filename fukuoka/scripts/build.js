#!/usr/bin/env node
// 핫플 보드 + 동선 엔진 산출물 생성: 템플릿의 __THUMBS__ 자리에 data/thumbs_all.json 주입
// 사용: node scripts/build.js   (fukuoka/ 디렉터리 기준)
// ※ 이 빌드 환경은 유튜브/구글 차단이라 thumbs_all.json이 비어 있어도({}) 정상 동작한다.
//    유튜브 접근 환경에서 yt_crawl.py/make_thumbs.py로 실썸네일을 채우면 카드가 자동 표시.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const tplPath = path.join(root, 'scripts/hotboard_template.html');
const thumbsPath = path.join(root, 'data/thumbs_all.json');
const outPath = path.join(root, 'outputs/fukuoka_hot_board.html');

const tpl = fs.readFileSync(tplPath, 'utf8');
if (!tpl.includes('__THUMBS__')) {
  console.error('오류: 템플릿에 __THUMBS__ 플레이스홀더가 없습니다.');
  process.exit(1);
}
const thumbs = fs.readFileSync(thumbsPath, 'utf8').trim() || '{}';
const keys = Object.keys(JSON.parse(thumbs)).length; // JSON 유효성 검증 겸

fs.writeFileSync(outPath, tpl.replace('__THUMBS__', thumbs));
console.log(`생성 완료 → outputs/fukuoka_hot_board.html (${(fs.statSync(outPath).size / 1024).toFixed(1)}KB, 썸네일 ${keys}개)`);
