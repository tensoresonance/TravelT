# TRAVEL ARCADE｜旅行遊戲儀表板

首頁世界地圖從香港出發。用「匯入足跡」載入個人地圖 JSON，以「＋ 留一筆」新增足跡、計劃及待探索目的地。地圖獨立存檔，重置旅行設定不會清除地圖。請勿提交私人存檔至公開儲存庫。

地圖資料：[Natural Earth / world-atlas](https://github.com/topojson/world-atlas)、[world-countries](https://github.com/mledoze/countries)、[GeoNames](https://www.geonames.org/) 經 [cities.json](https://github.com/lutangar/cities.json) 選取城市座標（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）。如需重建地圖依賴，執行 npm ci 及 npm run build，網站本身可直接開啟。

把旅行規劃變成闖關遊戲的互動儀表板。韓系 K-POP × Y2K × 復古街機風格，純前端（HTML / CSS / JavaScript），不需要建置或後端。

## 功能

| 分頁 | 內容 |
| --- | --- |
| 旅行設定 PLAYER SETUP | 國家／城市、出發及回程日期、天數（自動計算）、旅伴及人數、航班、住宿、預算、偏好、已確定景點及預約 |
| 每日關卡 STAGE MAP | 按天數生成關卡地圖；航班、入住／退房、景點按日期自動放入對應關卡；任務可勾選、改字、新增、刪除 |
| 行前任務 QUEST LOG | 按設定生成出發前清單，可自由增刪 |
| 金幣預算 COIN BANK | 按偏好分配預算分類，可改金額；支出記帳、超支提示、每人每日預算 |
| 景點相簿 PHOTO BOOTH | 景點以拍立得相框拼貼顯示，可上傳自己的照片 |

- 初始為空白，不預設任何個人資料、地點或日期。
- 完成任務得 10 XP，每 100 XP 升一級；HP 愛心隨預算使用比例減少（超過 60%、85%、100%）。
- 方向鍵 ◀ ▶ 切換分頁，▲ ▼ 捲動；A 鍵生成關卡，B 鍵回到設定。
- 修改設定後重新生成，會保留已勾選的進度及自訂任務。

## 使用方法

1. 下載或 clone 本儲存庫。
2. 直接用瀏覽器開啟 `index.html`，或在資料夾內執行 `python3 -m http.server 8000` 後開啟 `http://localhost:8000`。
3. 若想用網址存取，可在 GitHub 的 Settings → Pages 啟用 GitHub Pages（私人儲存庫需要付費方案，或先把儲存庫改為公開）。

## 資料儲存

- 資料自動儲存在瀏覽器的 localStorage（`js/storage.js`），不會上傳到任何伺服器。
- 換裝置或換瀏覽器時，用「匯出存檔」下載 JSON，再於另一邊「匯入存檔」。
- 若瀏覽器封鎖本機儲存，介面會顯示 `MEMORY ONLY`，此時請用匯出存檔保存。

## 限制

- 關卡由規則生成，只會編排你輸入的航班、住宿、景點，以及按偏好加入的通用「建議」任務；不會自動查找或推薦實際景點。
- 入境及簽證要求請以官方公告為準。

## 字型

- 中文像素字型：[Cubic 11（俐方體11號）](https://github.com/ACh-K/Cubic-11)，SIL Open Font License 1.1，授權文字見 `assets/fonts/OFL.txt`。
- 英文裝飾字型：Press Start 2P（Google Fonts，SIL Open Font License 1.1）。
