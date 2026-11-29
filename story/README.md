# Story site: Giá của bữa tối

This folder holds the presentation site of Team 10. It tells the findings of the project through An, a student of UEH whom my group made up to guide the talk. An walks from the campus to a wet market, a supermarket and a delivery app with the same basket of 12 foods. The site is in Vietnamese, like `site/`, and it follows the same writing rules. Every number on it comes from `data/facts.json` and `data/m9_basket.json`.

The look follows the woodblock prints of Đông Hồ, a village of northern Viet Nam: black ink lines and the five colours of the prints (vermilion, pagoda tree yellow, leaf green, indigo and pink) on giấy điệp paper. The cover shows a village by day: an old banyan (cây đa) at the head of the village stands in the middle, with its aerial roots and a ring of bricks round its foot; under it is a village market: two stalls of bamboo and straw where two women in conical hats sell the foods of the project on flat baskets (mẹt) and fan themselves with palm leaf fans, and a woman who comes to the market with a carrying pole (quang gánh), while banyan leaves fall now and then; a boy on a buffalo pulls the string of a flute kite (diều sáo) and the kite climbs with each pull, two children jump and cheer him, three children play ô ăn quan and wave a pennant on the right, egrets cross the sky, and bamboo, a house with a straw roof and earth walls, two straw stacks (đống rơm), a communal house (đình) with a huge low roof of old tiles and dark ironwood columns, areca palms, rice fields and a lotus pond line the bottom. The page draws the kite strings itself, so they follow the kites as they move. Every scene has details of the old countryside: a seller with a carrying pole and a conical hat in front of UEH, a hat and a sheaf of rice beside the basket, a wet market stall with a straw roof, a rickshaw puller (xe kéo) who brings the parcel to a house with a tiled roof, star lanterns (đèn ông sao) instead of round red lanterns, the two baskets of the item scene on a carrying pole (quang gánh), strings of old coins, a Đông Hồ rooster that crows over the calendar, and a kitchen with a clay pot on an iron tripod, a red tray of rice and a window with wooden bars. The scenes stand on a yard of Bát Tràng bricks, and each one has a small piece of village life: a child who kicks a shuttlecock (đá cầu) in front of UEH, a hen and her chicks, a yellow dog at An's house, a flute kite and egrets over the carrying pole, a clay piggy bank (heo đất) that a coin drops into, children who play jump rope (nhảy dây), and a cat asleep in the kitchen. When the reader scrolls down, a scene rises in and the one before drifts up; when the reader scrolls back up, the scene drops in from above; the kite of the route bar sways. The cards are framed like a print, with a red meander in two corners and a red seal for the label, and a small kite flies along the route bar. The data cards are paper, and every data mark keeps the house colours of the project (wet market terracotta, supermarket dark blue, app light blue). All charts are flat, as the M8 test suggests.

## Files

| File | What it holds |
|---|---|
| `index.html` | The 14 scenes, the shared drawings (cloud scrolls, the village, lanterns, coins, basket, the 12 foods), the cover drawings (the market under the banyan, kites, buffalo, egrets) and the text |
| `style.css` | Colours, type (Lora for every text; Playfair Display only for the title of the cover, "Giá của một bữa tối"), the paper cards, the walk cycle of An, the ambient motion, the explorer and the test mode |
| `app.js` | Reads `data/facts.json` and `data/m9_basket.json`, fills every number, draws the charts, and runs one GSAP timeline per scene |
| `an.js` | Shared by every page: the drawing of An, the copy of the shared drawings for the other pages, and the record of one test in the tab |
| `chon.js` | Scene 12, "Đến lượt bạn", and the game of M9, "Đi chợ cùng An": the stage, the shopping animations, the comparison and the two timed questions of the M10 test |
| `sound.js` | The sound of the game, the cover and the last scene: sound effects in the game and, as a soft background tune, the melody of the folk song "Bèo dạt mây trôi" without words (notes from the electric flute notation of camamviet.com), on a soft flute over a few quiet chords, all made with the Web Audio API (no sound file). On the cover and the last scene the volume of the tune follows how much of the scene is on the screen, so the tune fades out while the reader scrolls on, and a button "Nhạc nền" turns it off; browsers start the tune only after the first tap, click or key. Two buttons in the game turn the effects and the music on or off, and the browser keeps the choice |
| `test.js` | The test mode (`?test`): the welcome card, the five second test of the key chart, and the pill with the step |
| `review.js`, `danh-gia.html`, `forms.css` | The M10 review form, one question per card: who the reader is, seven ratings with lanterns, comments, and the peer review checklist for another team; it opens over the story or as its own page |
| `nhom.html`, `nhom.js` | The team page: every review, summed up, with a CSV download; it needs the team passcode |
| `api/review.js`, `api/reviews.js` | Vercel functions that store a review in the private Blob store, and read or delete reviews for the team page |
| `storyboard.html`, `storyboard.js` | The storyboard of M9 in eight frames; `tools/render_storyboard.py` saves it to `report/figures/` |
| `data/facts.json`, `data/m9_basket.json` | The numbers and the prices of the explorer, written by `tools/build_story_data.py` from `data/clean/` |
| `package.json`, `vercel.json` | The Blob SDK for the functions, and the headers that keep the team page and the API out of search engines |

## User flow and animations

The order of the scenes follows the script of the team (Google Doc "Nội dung thuyết trình", 24 November 2026). The presenter moves with the arrow keys, Page Up and Page Down, the space bar, the dots on the right or the stops of the route at the top. A scene plays when its top passes 65% of the window, and it plays again when the reader comes back to it from above. Each card has a "Xem lại" button that replays its scene.

| # | Scene | What the reader learns | Animation |
|---|---|---|---|
| 0 | Mở đầu | Title, team, the question in one line | Clouds slide in from the top and the bottom, the market under the banyan rises and stands on the fields, the sellers fan themselves, the woman with the carrying pole walks, banyan leaves fall, the words of the title jump in, two kites fly in and sway |
| 1 | Câu chuyện của An | An, a second year UEH student who wants to cook at home, the question, and the Big Idea of the team (21% to 24% of the weekly basket kept by buying at the wet market instead of the app) | The UEH building rises and its windows light up, An walks in and waves, a speech bubble pops up with the market, the basket and the phone, a question mark bobs |
| 2 | Dữ liệu | 12 foods, 3 channels, 2 districts, 8 weeks: 576 prices, 568 usable, and the CPI of the statistics office for comparison | An walks in with a small basket, the 12 foods fall into the big basket one by one, the food chips pop in, the counters count up |
| 3 | Ba nơi mua (chart 1, Hình 11) | The basket costs 1,034,269 VND at the wet market, 13.9% more at the supermarket and 29.2% more on the app; the supermarket is 158,302 VND cheaper than the app | The three shops rise, An walks to each one, a price tag swings down and counts up at each stop, the matching bar grows in the chart |
| 4 | Phí giao hàng (chart 1) | One delivery fee (23,297 VND) brings the app basket to 31.5% above the wet market; three bars with the fee in grey | A rickshaw puller runs in with spinning wheels, a parcel moves to An's door, a coin flies to the fee tag, the bars and the fee part grow |
| 5 | Theo thời gian (Hình 8) | The app basket is 26.8% to 31.6% dearer in every complete week; week 7 on the app is an estimate (red tilapia priced at the mean of weeks 6 and 8), drawn dashed and used for no other number | A block calendar flips from week 1 to week 8 while the three lines draw themselves and the points pop |
| 6 | Theo địa bàn | 7 of 12 foods differ by less than 5% between the districts; water spinach is 10.4% dearer in Quận 10 | The two districts pop in, the pins of the markets and campuses drop, An rides a bicycle along the route, the bars grow from zero |
| 7 | So với CPI | The basket moved by less than 6% in eight weeks; the official foodstuff CPI rose 0.62% in October | A market scale rises and its needle swings and settles, the bars grow left and right of zero |
| 8 | Hai nhóm món (chart 2, Hình 16) | Six foods cost a median 81% more on the app, the other six 21% (M6 groups), as a dot plot with the wet market, the supermarket and the app for each food; the card holds only the chart and the question, and the presenters explain the rest | The 12 foods drop into two baskets on a carrying pole that tips towards the large gap, the badges +81% and +21% pop, the dot plot fills in line by line. The reader taps a basket, a button (Tất cả, Nhóm +81%, Nhóm +21%) or a group title: the other group fades in the chart and the info box under the baskets explains the chosen group |
| 9 | Cơ cấu giỏ hàng (chart 3, Hình 19) | Protein foods are 86% to 88% of the basket in every channel, beef alone 23% to 25%, vegetables and fruit 12% to 14% | The post of a hanging balance rises, the foods drop onto its two flat baskets, the beam tips towards protein and the shares count up; the stacked bars grow |
| 10 | Phần trăm và tiền (chart 3, Hình 20) | The total money gap of one basket (302,237 VND) on one bar, split into the large gap group (46%) and the small gap group (54%) with the labels inside, then the gap of each food | 24 coins drop into one stack and split into two stacks, the amounts count up, the split bar and the bars of the foods grow |
| 11 | Thử 2D và 3D | The M8 test on 5 people: 12 s per answer with the flat version against 24.5 s with the 3D block, with almost the same accuracy (11 and 12 right answers out of 15), so every chart of the talk is flat | Two stopwatches run; the flat one stops at 12 s, the 3D one at 24.5 s, and each pulses when it stops |
| 12 | Gợi ý cho An | Three suggestions that cover the wet market, the supermarket and the app, and the limits of the study | The kitchen fades in, An walks in and waves, the steam rises from the pot, the suggestions slide in line by line |
| 13 | Kết luận | An chooses the place food by food; "Mua sắm thông minh là tìm lựa chọn phù hợp nhất với mình" | The room fades in, the scroll with the same sentence unrolls, the dinner tray rises, An walks in and waves |
| 14 | Đến lượt bạn (M9) | The door to the game "Đi chợ cùng An", for a live demo if the lecturer agrees. In the game the reader picks a district on a map, taps foods on a stall, and picks the wet market, the supermarket or the app at a crossroads; then the game compares the three places week by week | The steps pop in and the button pulses |
| 15 | Kết thúc | Thanks, team, sources, a button to the review form, link to the code | The clouds close in and the end card grows |

Readers who ask their system for less motion get the final state of every scene at once.

## The M10 test

Send testers the link `https://p10-dinner-story.vercel.app/?test` (`?test=new` starts a new test in the same tab). The page shows a welcome card and a five second test of the key chart, then the story with a pill that shows the step. When the tester reaches scene 12, the game opens by itself and cannot be closed; at its end the review form opens by itself and cannot be skipped. The form sends the review, the five second test, the two quick questions and the time of the game together to `/api/review`. Without `?test`, the game opens with the button of scene 12 and the review with the end card, and both can be closed. Nobody can read the answers from a browser: they sit in the private Blob store `p10-m10-reviews` of the Vercel project.

The team reads them on `https://p10-dinner-story.vercel.app/nhom.html` with the team passcode, which the team lead gives to members only. The passcode lives in the `TEAM_KEY` variable of the Vercel project; to change it, run `vercel env rm TEAM_KEY production` and `vercel env add TEAM_KEY production --sensitive` in this folder, then deploy again. The page downloads every review as CSV, and a member can delete a test answer that was sent by mistake.

## Update the numbers

After the notebook runs on new data:

```
python tools/build_story_data.py
```

The script repeats the formulas of the notebook and stops if a number differs from the value that the notebook prints. When the data change on purpose, update the checks at the end of the script.

## Deploy

```
cd story && vercel deploy --prod
```

The folder is linked to the Vercel project `p10-dinner-story`, with the private Blob store `p10-m10-reviews` and the variables `BLOB_READ_WRITE_TOKEN` and `TEAM_KEY`. After a change of the storyboard, run `python tools/render_storyboard.py` from the repository root. Do not pipe the output of `vercel deploy` into `head`: closing the pipe early stops the upload.

## Checks without a browser window

`?still` shows the final state of every scene; `?still&only=s-mua` shows one scene; `?debug` writes errors and the progress of the timelines on the `<html>` element; `?nolag&speed=25` runs the animations faster for a headless browser, which draws few frames.
