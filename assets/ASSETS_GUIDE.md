# v2.2 高清素材与换图指南

普通 script、相对路径，双击 index.html 即可运行，无需构建或服务器。

| 配置键 | 文件 | 用途 |
| --- | --- | --- |
| pilot_rocket | pilot_rocket.jpg | 驾驶舱圆形舷窗、剧情头像、HUD |
| npc_wild_raccoons | npc_wild_raccoons.jpg | L3 铁笼两只浣熊、结局贺卡 |
| boss_miejianguo / boss_thanos_zhapi | boss_thanos_zhapi.jpg | 扎啤灭霸装甲徽章、HUD、剧情 |
| easter_charlie | easter_charlie.jpg | 查理潜水彩蛋与踹飞动画 |
| relic_hanjian | relic_hanjian.jpg | 冬雪莲首杀罕舰、典藏柜 |

所有配置在根目录 assets-config.js。crop 的 x/y/w/h 是原图宽高的 0~1 比例；medallion 模式融合装甲徽章，cutout 模式保留原有透明素材支持。剧情 Canvas 头像按比例居中裁切，圆形舷窗使用 clip + drawImage；不读取像素、不导出 Canvas，不受 file:// 图片画布污染影响。两只浣熊图保持完整双人构图。新增五张原图为用户提供的 JPG，发布时保留原文件内容。

最终 Boss 的内部 ID 仍为 boss_miejianguo，确保旧档图鉴、击杀、典藏记录连续。现显示名称为扎啤灭霸（最终威力无限手套），HP 3900 不变。

最终威力无限手套继续使用高精六宝石矢量绘制。可在 assets-config.js 的 MJ_CUSTOM_ASSETS.infinity_gauntlet 填入已有图片相对路径来替换，默认空字符串不请求不存在文件。

音效配置 sfx 已接入本地 MP3，Web Audio 只作加载失败兜底。可将合法音频放到 assets/sfx/ 后填写相对路径。只填写真实文件路径；intro/attack/defeat/snap/bgm 沿用原命名。查理使用合成 Duang 与下滑音，并遵守静音开关。

发布包包括全部运行 HTML/CSS/JS 与新旧图片，不含 deploy/、Markdown 或 node_modules。SHA256 清单位于源码 deploy/qa/package-v22-manifest.json。


## v2.3 实际音频清单

所有文件均为 24kHz 单声道 MP3，攻击/人声 80kbps，BGM 64kbps。可直接替换同名文件，无需构建。

- `assets/sfx/boss_bgm.mp3` — 25.0s / 200777 bytes
- `assets/sfx/boss_miejianguo_attack.mp3` — 1.15s / 12309 bytes
- `assets/sfx/boss_miejianguo_huh.mp3` — 0.287s / 3644 bytes
- `assets/sfx/boss_miejianguo_snap.mp3` — 1.45s / 15497 bytes
- `assets/sfx/boss_sun_attack.mp3` — 0.65s / 7577 bytes
- `assets/sfx/boss_sun_wave.mp3` — 1.15s / 12284 bytes
- `assets/sfx/boss_victory.mp3` — 2.916s / 30078 bytes
- `assets/sfx/boss_xuelian_attack.mp3` — 0.55s / 6369 bytes
- `assets/sfx/easter_charlie_kick.mp3` — 0.915s / 10225 bytes
- `assets/sfx/torpedo_hit.mp3` — 0.691s / 7813 bytes
- `assets/sfx/torpedo_launch.mp3` — 0.55s / 6383 bytes
- `assets/sfx/vine_boom.mp3` — 1.15s / 12364 bytes

总计 325320 bytes。B 站四条原声使用标准浏览器 UA / Referer 仍均返回 HTTP 412，未留下无效 MP3。孙笑川登场/战败、冬雪莲战败使用 Vine Boom，灭建国问句使用 Huh Cat（who 槽为空，代码回退），过滤器使用胜利号角。以上替代不冒充原声。原始来源、失败日志见 deploy/qa/audio-v23.json。


## v2.4 中文人声与加载修复（历史版本，以下 SAPI 已替换）
上述 v2.3 的 Vine Boom / Huh / 号角人声替代已废弃。四条指定 B 站视频通过 yt-dlp --cookies-from-browser edge 本地尝试均失败；未输出、导出或保存 cookie 明文。当前六条全部为 Windows SAPI Huihui 中文合成 + ffmpeg 定制变调/回声，并非 B 站原声或本人录音；不宣称真人声线或四川方言还原。

| 文件 | 台词 | 声音处理 |
| --- | --- | --- |
| boss_sun_intro.mp3 | 海底不许找浮木，家长不免票！ | 0.80 倍音高、短回声 |
| boss_sun_defeat.mp3 | 我本来就是一具尸体了！ | 0.80 倍音高、短回声 |
| boss_xuelian_intro.mp3 | 想过去，伊利牛奶要两箱！ | 1.22 倍音高、短回声 |
| boss_xuelian_defeat.mp3 | 骂谁罕舰？！ | 1.22 倍音高、短回声 |
| boss_miejianguo_who.mp3 | 灭建国是谁啊？！ | 0.72 倍音高、短回声 |
| relic_filter.mp3 | 我已经打捞到海水过滤器了！ | 1.05 倍音高、短回声 |

全部 24kHz、单声道、64kbps MP3，首尾静音清理、-16 LUFS 响度归一。六条总计 110280 字节，时长 1.725–2.773 秒。胜利舞台 3.3 秒后接号角，给人声留完整播放时间。音频参数/ffprobe 结果见 deploy/qa/audio-v24.json。

主海域 5×5 激活，已激活区块在 7×7 内保留。受伤、警戒、追击及 1450px 内怪物独立保留，chunkKey 跟随位置。死亡记录保留在原生成区块，避免重复生成；竞技场守卫不会混入主海域。渲染按视口边界加怪物半径余量裁剪，弹幕不做距离提前裁剪。

发布 SHA256 清单：deploy/qa/package-v24-manifest.json。发布目录与 ZIP 不含 deploy/、Markdown。


## v2.4 B 站原声音频（当前版本）

七个槽位全部替换为 BBDown 下载的 B 站真人/角色原声音轨，经静音区间检测与人声复核精准裁剪完整句段（无 TTS、无变调、无截断）。统一为 44.1kHz 单声道 MP3、96kbps、`-16 LUFS` loudnorm 与 30ms/80ms 首尾淡入淡出。胜利人声阶段延长到 5.2 秒，避免号角遮盖句尾。

| 槽位 | BV | 源时间段（秒） | MP3 秒数 | 字节 | 原声内容 |
| --- | --- | --- | --- | --- | --- |
| boss_xuelian_defeat | BV1D84118741 | 2.50–5.00 | 2.500000 | 31068 | 骂谁罕见呢？ |
| boss_xuelian_intro | BV1zt4y1g7sC | 0.85–3.55 | 2.700000 | 33593 | 你爹都不认识了是吧 |
| boss_miejianguo_who | BV18cxv6SEe7 | 32.55–35.95 | 3.400068 | 41934 | 灭建国是谁呀？不跟你玩了，那是我爸的名字 |
| boss_miejianguo_intro | BV1234n6zEdK | 43.65–46.85 | 3.200000 | 39399 | 你们一直嘲笑我，我不跟你们玩了！ |
| boss_sun_intro | BV1gogZzdEAD | 46.15–50.50 | 4.350000 | 53213 | 关你锤子事播什么！问锤子，老子不知道播什么！ |
| boss_sun_defeat | BV1HG411A7Pq | 34.30–37.30 | 3.000000 | 37173 | 哎呀我好恼火啊真的 |
| relic_filter | BV1Ta1TzeEZS | 42.20–44.80 | 2.600000 | 32399 | 因为我已经打捞到海水过滤器了，马上就搬进高级避难所！ |
