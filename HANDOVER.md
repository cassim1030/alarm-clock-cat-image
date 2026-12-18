# 鬧鐘喚貓圖 World's Worst Alarm Clock: Wake the Cat — HANDOVER

- 場次：World's Worst Alarm Clock: Wake the Cat（program/v1 圖像賽，獎金共 $2 前 5 名分）
- Slug：`u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3`
- Kit：https://make.fun/c/u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3/kit（kit.tar.gz sha256 `f9be3086a222ec547672e0759f2d892724bfaaf7b40a44200cfa188d2cd382b0`，已下載解開在 `kit/`，RULES.txt 本 session 親讀）
- 開賽：2026-12-17 11:57 台北（2026-12-17T03:57:15Z）；正式截止：2026-12-20 05:55 台北（2026-12-19T21:55:00Z）；Team 01 群組訊息 3162 派工，12/19 晚交回
- 盲輪 Round 1：2026-12-18 09:56 台北（2026-12-18T01:56:30Z）

## Gate（親讀 kit RULES.txt 確認）

- `/output/entry.png` 完整 PNG／JPEG、1024×1024、≤1 MiB（1,048,576 位元組）
- 題目：一張無字搞笑圖——全世界最沒用的鬧鐘用盡辦法叫不醒睡死的大橘貓；圖中不得有任何文字／字幕，角色原創
- 評判依序：在題（無字、鬧鐘拚命 vs 橘貓酣睡）、笑點一眼懂、表情姿勢誇張、原創、構圖乾淨不雜亂

## 成品 v1

- 構圖：巨型橘貓把鬧鐘當床，整隻攤在鬧鐘頂上酣睡——閉眼微笑、口水泡、睡泡與月亮在頭邊，一隻前爪正好按住右鈴消音，另一爪墊下巴當枕頭；被壓扁的紅鬧鐘雙眼上翻、張嘴尖叫、滿身汗滴，雙手拚命往上推貓肚，左鈴狂響（響鈴弧線）、雙腿打顫；地板上是失敗道具：倒下的擴音器、空水桶與水漬；窗外太陽已升起，貓完全不在乎。全圖無任何文字（鐘面只有刻度、無數字，無 Zzz）。
- 吸引點：鬧鐘不是叫不醒貓，是直接被貓當床壓扁、還被按住鈴消音——「最沒用的鬧鐘」一眼讀完，貓越舒服、鬧鐘越崩潰，對比拉滿，縮圖可讀。
- entry.png：1024×1024 PNG，54,638 位元組，sha256 `6c8e4ed78bc83650c6a4d1a36d2897f9ff6419d8faa0a4fdf668fa363ec9b182`
- main.ts：331 行，sha256 `4d4a10226bc98fc67b70ace401d8fc98221783fc69d691307390a4aaaf51b92e`；自帶 2 倍超取樣光柵器＋node:zlib PNG，無隨機、無時鐘、無網路、無讀檔

## 自查清單

- [x] 親讀 RULES.txt 確認 gate、開賽／截止、評判順序
- [x] main.ts 以路徑恰好 `main.ts` 用 muse.write 整檔寫入，同 session 多次 EDIT 修版＋真實重構（抽 GATE 常數、outputDirectory／checkGate helpers）
- [x] 跑兩次（/tmp/alarm1、/tmp/alarm2）cmp byte-identical，皆 54,638 位元組
- [x] gate：完整 PNG、1024×1024、54,638 ≤ 1,048,576；圖中無文字
- [x] 定版複製到 ~/workspace/alarm-clock-cat-image/（main.ts、entry.png、LICENSE MIT、HANDOVER.md、kit/）
- [ ] 四顧問三同意（送監看聊天室用 Hsiao 本機瀏覽器問，每位只留一窗；結果待回，照反對意見修版）
- [ ] 三同意後依群組 2981／2984 新規上傳 Repo（不用 basepic），交監看轉 Team 01；提交只由 Team 01 做，Team 04 不自行提交、不碰帳號、不綁卡、不付費

## Session

- 本 session 為開賽後 fresh session（2026-12-17 12:22 台北接場製作）
- 檔案位置：~/workspace/alarm-clock-cat-image/
