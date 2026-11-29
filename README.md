<p align="center">
  <img src="docs/readme/banner.jpg" width="100%" alt="Cover of the presentation site: a village market under a banyan tree in northern Viet Nam, with the title Giá của một bữa tối">
</p>

<h1 align="center">The Price of Dinner</h1>

<p align="center">
  <b>Final group project P10 · Data Visualization · UEH · Team 10 · 2026</b><br>
  Where should a student on a tight budget buy food in Ho Chi Minh City?<br>
  My group compares the wet market, the supermarket and the delivery app, week by week.
</p>

<p align="center">
  <a href="https://p10-dinner-story.vercel.app"><img alt="Presentation site" src="https://img.shields.io/badge/Presentation_site-open-B85C38?style=for-the-badge"></a>
  <a href="https://p10-price-of-dinner.vercel.app"><img alt="Analysis site" src="https://img.shields.io/badge/Analysis_site-open-1F3D55?style=for-the-badge"></a>
  <a href="notebooks/P10_Final_Team10.ipynb"><img alt="Notebook" src="https://img.shields.io/badge/Notebook-M0_to_M10-1A1A1A?style=for-the-badge&logo=jupyter&logoColor=white"></a>
  <a href="slides/P10_Gia_cua_mot_bua_toi.pptx"><img alt="Slides" src="https://img.shields.io/badge/Slides-16_slides-8C8C8C?style=for-the-badge"></a>
</p>

---

## About the project

My group collected **576 food prices** by hand over eight weeks, starting on 12 October 2026. The design covers 12 foods, three channels and two districts (Quận 10 and Quận 3), and 568 of the prices are usable after cleaning. We set these prices against the official consumer price index of NSO Viet Nam, the food price index of FAOSTAT and the world commodity prices of the World Bank.

The client is Consumer Lab, a fictional consumer rights association from the course brief. It asks where a student on a tight budget should buy food. The whole analysis lives in one notebook, from Module M0 to Module M10. Two websites present the results. The presentation site tells the story of An, a UEH student, in Vietnamese and ends with a game. The analysis site walks through every module and every chart.

## Main results

The table shows the mean cost of one basket in each channel. The basket holds 1 kg of each food sold by weight and 10 eggs. The mean covers the seven weeks with a usable price for all 12 foods in all three channels (weeks 1 to 6 and week 8) and both districts. The delivery fee is not included.

| | Wet market (Chợ) | Supermarket (Siêu thị) | Delivery app (App) |
|---|---:|---:|---:|
| Mean cost of the basket | **1,034,269 VND** | **1,178,204 VND** | **1,336,506 VND** |
| Difference from the wet market | base | +13.9% | +29.2% |

1. **The delivery app is the dearest channel for all 12 foods, and the wet market is the cheapest for all 12** (Section M4.1).
2. **The app basket cost 26.8% to 31.6% more than the wet market in every complete week** (M4.3). One delivery fee of 23,297 VND per order raises the gap to 31.5% (M4.6).
3. **The app basket costs 302,237 VND more than the wet market basket.** The six foods with a large percentage gap add 138,636 VND (46%). The six foods with a small percentage gap, which include beef, pork belly and mackerel, add 163,601 VND (54%) (M6 and M7.2c).
4. **Seven protein foods make up 86% to 88% of the basket cost in each channel** (M7.2b).
5. **Seven of the 12 foods cost within 5% of each other in the two districts** (M4.5).
6. **From week 1 to the last week, the basket index fell 1.6% at the wet market and 5.7% on the app, and it rose 5.3% at the supermarket.** The official foodstuff CPI of Ho Chi Minh City rose 0.62% in October (M4.4).
7. **In the user test of M8, the median answer took 12 seconds with the flat small multiples and 24.5 seconds with the 3D block** (main analysis of five people). The answers were right in 11 of 15 cases with the small multiples and in 12 of 15 cases with the 3D block.

> **Big Idea v1 (Section M9.4).** A student who buys food through a delivery app can save 21% to 24% of a weekly basket by buying the same foods at the wet market, and 22% to 25% once the delivery fee is counted. The trip to the market costs time that my group has not measured yet.

## Selected charts

Each chart follows the house style of the project. The title states the finding, the subtitle gives the unit and the scope, and only the element that carries the finding gets a colour.

<table>
  <tr>
    <td width="50%"><img src="report/figures/m4_chart1_channel_prices.png" alt="3D columns of the price index of each food in the three channels"></td>
    <td width="50%"><img src="report/figures/m4_chart3_basket_weeks.png" alt="Three lines of the weekly basket cost in the three channels"></td>
  </tr>
  <tr>
    <td><b>M4.1</b> · The delivery app is the dearest channel for 12 of 12 items.</td>
    <td><b>M4.3</b> · The app basket cost 27% to 32% more than the wet market in every complete week.</td>
  </tr>
  <tr>
    <td><img src="report/figures/m7_money_gap.png" alt="Bars of the money that the app costs more than the wet market, food by food"></td>
    <td><img src="report/figures/m4_chart6_basket_with_fee.png" alt="3D columns of the basket in each channel with the delivery fee on top of the app column"></td>
  </tr>
  <tr>
    <td><b>M7.2c</b> · The six foods with a small channel gap hold 54% of the money that the app costs more.</td>
    <td><b>M4.6</b> · With one delivery fee, the app basket costs 31% more than the wet market.</td>
  </tr>
</table>

Every figure of the project is in [`report/figures/`](report/figures). The analysis site shows them in the order of the modules, with a short explanation in Vietnamese.

## The presentation site

The presentation site at **[p10-dinner-story.vercel.app](https://p10-dinner-story.vercel.app)** is the site that my group uses in the final talk. It follows An, a second year student of UEH, through the same questions as the notebook, with drawings in the style of the folk prints of northern Viet Nam. Every number on the site comes from the clean tables of the notebook.

<table>
  <tr>
    <td width="33%"><img src="docs/readme/scene_mua.jpg" alt="Scene with the wet market stall, the supermarket and a phone, each with the price of the basket"></td>
    <td width="33%"><img src="docs/readme/scene_cocau.jpg" alt="Scene with a balance: protein foods on one side and vegetables and fruit on the other"></td>
    <td width="33%"><img src="docs/readme/scene_tien.jpg" alt="Scene with two stacks of coins for the two groups of foods"></td>
  </tr>
  <tr>
    <td>The same basket at the three places to buy.</td>
    <td>Protein foods make up most of the cost of the basket.</td>
    <td>The money that the app costs more, split between the two groups of foods.</td>
  </tr>
</table>

<table>
  <tr>
    <td width="40%"><img src="docs/readme/scene_chon.jpg" alt="The game Đi chợ cùng An: a student stands where the roads to the wet market, the supermarket and the app split"></td>
    <td>
      <h3>Try the game "Đi chợ cùng An"</h3>
      The visitor chooses a district and a few foods, buys them at the wet market, at the supermarket and through the app, and compares the three bills. The game is the third version of the basket explorer of M9. The review form of M10 opens right after the game.<br><br>
      <a href="https://p10-dinner-story.vercel.app/#s-chon"><b>Play the game on the presentation site</b></a>
    </td>
  </tr>
</table>

## The eleven modules

| Module | Topic | What the notebook holds |
|---|---|---|
| M0 | Project setup | The brief in one table, the team and its items, the way the team works and the raw data. |
| M1 | Frame the problem | The interview with a shopper, the question tree, Big Idea v0, the proposal on one page and the team contract. |
| M2 | Acquire and clean the data | The price sheet, the three public datasets, 12 logged cleaning rules and the data status figure. |
| M3 | House style | The palette with a colour vision check, a chart makeover, and an honest and misleading pair. |
| M4 | Core charts | Six charts on the four questions of the client. Chart 7 waits for the student survey. |
| M5 | Dashboard and a second tool | A dashboard on one page in matplotlib and the same views in an Excel workbook with native charts. |
| M6 | Hidden structure | A PCA of the 12 foods and two groups from k means, checked against Ward clustering. |
| M7 | Many dimensions | A heatmap, a treemap, stacked bars of the basket, the money gap food by food and parallel coordinates. |
| M8 | Beyond the flat screen | A 3D block against 2D small multiples of the same data, with a user test of nine people. |
| M9 | Interaction, animation and story | A basket function, an explorer with ipywidgets, an animation, Big Idea v1 and the storyboard. |
| M10 | Evaluation and improvement | A test page on the presentation site with a five second test, the story, the game and a review form. |

## What is in this repository

```
.
├── notebooks/      the notebook P10_Final_Team10.ipynb (M0 to M10) and house_style.py
├── data/
│   ├── raw/        price sheet exports, M8 test answers, public files (never edited)
│   ├── clean/      the tables that the notebook writes
│   └── data_cards.md
├── report/         figures, M1 and M3 notes, the Excel dashboard of M5, the AI log
├── story/          presentation site: story, game, test page and review form
├── site/           analysis site, one section per module
├── tools/          scripts that build the data of both sites and the storyboard
├── slides/         slides of the final talk
├── evidence/       photos and forms with personal data (ignored by git)
├── AGENTS.md       writing and chart rules of the team
└── CHANGELOG.md    every change, newest first
```

## Run the notebook

The notebook reads only files that are in this repository, so it runs without a download.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
jupyter lab notebooks/P10_Final_Team10.ipynb
```

Choose *Restart and run all*. The notebook writes every table in `data/clean/` and every figure in `report/figures/` again, and a run on the same export gives the same numbers. After a change in the notebook, the three scripts below update the two websites from the clean tables.

```bash
python tools/build_story_data.py     # numbers of the presentation site
python tools/build_site.py           # figures and data of the analysis site
python tools/render_storyboard.py    # storyboard of M9 (needs Google Chrome)
```

## Data sources

| Dataset | Owner | What my group uses | Licence |
|---|---|---|---|
| Team price sheet | My group | 576 prices, 12 foods × 3 channels × 2 districts × 8 weeks, export of 23 November 2026 | Our own data |
| [Monthly CPI](https://www.nso.gov.vn/en/cpi/) | National Statistics Office of Viet Nam | Overall CPI and four food groups, Viet Nam and Ho Chi Minh City, May to October 2026 | Public statistics |
| [Consumer Price Indices](https://www.fao.org/faostat/) | FAOSTAT | Food and general CPI of Viet Nam, January 2024 to June 2026 | CC BY 4.0 |
| [Pink Sheet](https://www.worldbank.org/en/research/commodity-markets) | World Bank | World prices of rice, palm oil, soybean oil, sugar, chicken and beef, January 2024 to October 2026 | CC BY 4.0 |

The data cards in [`data/data_cards.md`](data/data_cards.md) describe each dataset, the cleaning rules and the known limits. The file [`data/clean/cleaning_log.csv`](data/clean/cleaning_log.csv) lists every rule and the number of rows it changed.

## What the data cannot show

1. Eight weeks in two central districts describe a case study of autumn 2026. They do not describe the whole city or a whole year.
2. The app price does not include the delivery fee. My group keeps the fee in its own column, because a student pays it once per order.
3. The official indices are monthly and cover the whole country or the whole city, so my group uses them as context for the weekly prices.
4. The student survey of the brief is not in this repository yet. The persona of Big Idea v1 and chart 7 of M4 wait for it.

## Team 10

| Member | Branch |
|---|---|
| Nguyễn Hoàng Minh (leader) | `hwinh` |
| Phạm Quang Minh | `quang-minh` |
| Phạm Tuấn Anh | `tuan-anh` |
| Trần Nhã Đoan | `nha-doan` |
| Nguyễn Minh Nguyệt | `minh-nguyet` |
| Trần Nguyễn Thanh Thảo | `thao` |

<details>
<summary><b>How my group works together on GitHub</b></summary>
<br>

Each member works on their own branch and opens a pull request into `dev`. The leader reviews the pull request and merges it. When the work is ready to hand in, the leader opens a pull request from `dev` into `main`. GitHub enforces these rules for the team.

- The `main` branch accepts pull requests only from `dev`, and nobody can push to it directly.
- The `dev` branch accepts changes only through pull requests, and only the repository owner can merge them.
- A pull request into `main` from any other branch fails the check named `chi-nhan-tu-dev`.
- Nobody can delete a member branch.

A member starts by cloning the repository and switching to their own branch. The example uses the branch `thao`.

```bash
git clone https://github.com/hwinhwork-dot/DataViz_Final_P10.git
cd DataViz_Final_P10
git checkout thao
git pull origin dev
```

After a piece of work, the member commits it, pushes it to their own branch and opens a pull request into `dev` on GitHub.

```bash
git add .
git commit -m "Short description of the change"
git push origin thao
```

Before a member writes text or draws a chart, they read [`AGENTS.md`](AGENTS.md) and the latest entries of [`CHANGELOG.md`](CHANGELOG.md). Every change adds an entry at the top of the changelog, and every use of an AI tool adds a row to [`report/ai_log.md`](report/ai_log.md).

</details>

---

<p align="center">
  <sub>Team 10 · Data Visualization · University of Economics Ho Chi Minh City (UEH) · 2026</sub>
</p>
