#!/bin/bash
cd "$(dirname "$0")"
target=${1:-wechatgame}
if [[ $target == wechatgame && -z "$WX_APPID" && -f build/wechatgame/project.config.json ]]; then
  export WX_APPID="$(node -p "require('./build/wechatgame/project.config.json').appid || ''")"
fi
mkdir -p temp
config="$PWD/temp/landscape-$target.json"
node - "$target" "$config" <<'JS'
const [, , platform, path]=process.argv
const options={orientation:'landscape'}
if(platform==='wechatgame' && process.env.WX_APPID) options.appid=process.env.WX_APPID
require('fs').writeFileSync(path,JSON.stringify({platform,packages:{[platform]:options}}))
JS
/Applications/Cocos/Creator/3.8.8/CocosCreator.app/Contents/MacOS/CocosCreator --project "$PWD" --build "platform=$target;buildPath=project://build;configPath=$config"
status=$?
[[ $status == 36 || $status == 0 ]] || exit "$status"
if [[ $target == wechatgame ]]; then
node <<'JS' || exit 1
const fs=require('fs')
function update(file,values){
 let path='build/wechatgame/'+file
 fs.writeFileSync(path,JSON.stringify({...JSON.parse(fs.readFileSync(path)),...values},null,2))
}
update('game.json',{deviceOrientation:'landscape'})
update('project.config.json',{appid:process.env.WX_APPID||''})
JS
node tools/pack-wechat.cjs || exit 1
elif [[ $target == web-mobile ]]; then
node <<'JS'
const fs=require('fs'),file='build/web-mobile/src/settings.json'
const settings=JSON.parse(fs.readFileSync(file))
settings.screen.orientation='landscape'
fs.writeFileSync(file,JSON.stringify(settings))
JS
fi
