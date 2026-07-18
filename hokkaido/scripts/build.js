#!/usr/bin/env node
// 랭킹 보드 + 동선 엔진 산출물 생성: 템플릿의 __THUMBS__ 자리에 data/thumbs_all.json 주입
// 사용: node scripts/build.js   (hokkaido/ 디렉터리 기준)
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const tplPath = path.join(root, 'scripts/hotboard_template.html');
const thumbsPath = path.join(root, 'data/thumbs_all.json');
const outPath = path.join(root, 'outputs/sapporo_hot_ranking_v2.html');

const tpl = fs.readFileSync(tplPath, 'utf8');
if (!tpl.includes('__THUMBS__')) {
  console.error('오류: 템플릿에 __THUMBS__ 플레이스홀더가 없습니다.');
  process.exit(1);
}
const thumbs = fs.readFileSync(thumbsPath, 'utf8').trim();
const keys = Object.keys(JSON.parse(thumbs)).length; // JSON 유효성 검증 겸

fs.writeFileSync(outPath, tpl.replace('__THUMBS__', thumbs));
console.log(`생성 완료 → outputs/sapporo_hot_ranking_v2.html (${(fs.statSync(outPath).size / 1024 / 1024).toFixed(2)}MB, 썸네일 ${keys}개)`);
