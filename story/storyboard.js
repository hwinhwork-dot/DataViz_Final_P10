/* The storyboard of M9, drawn by an AI tool (Claude Code) with the lecturer's permission, from the drawings of the
   presentation site. Eight frames in the order a reader meets them; ?lang=en gives the English sheet for the report.
   Every number comes from data/facts.json, which tools/build_story_data.py writes from the clean tables. */
(async () => {
  "use strict";
  const EN = new URLSearchParams(location.search).get("lang") === "en";
  document.documentElement.lang = EN ? "en" : "vi";
  await window.P10.loadShared();
  const bg = document.querySelector(".bg");
  if (bg) bg.remove();                                                   // the sheet keeps its own paper background
  const F = await (await fetch("data/facts.json", { cache: "no-store" })).json();

  const num = (v, d = 0) => v.toLocaleString(EN ? "en-GB" : "vi-VN", { minimumFractionDigits: d, maximumFractionDigits: d });
  const money = v => (EN ? num(v) + " VND" : num(v) + " đồng");
  const short = v => (EN ? num(v) : num(v)) + (EN ? "" : "đ");
  const p1 = v => num(v, 1) + "%";
  const an = (x, y, s, pose) => `<g transform="translate(${x} ${y}) scale(${s})">${window.P10.student(pose)}</g>`;
  const sky = id => `<defs><linearGradient id="sky${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FBF4E4"/><stop offset=".55" stop-color="#E7BE8C"/><stop offset="1" stop-color="#211B17"/></linearGradient>
    <filter id="sk${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="${id + 3}"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter></defs>
    <rect width="328" height="214" rx="4" fill="url(#sky${id})"/><rect y="176" width="328" height="38" fill="#D8A96B"/><path d="M0 177 H328" stroke="#211B17" stroke-width="2"/>`;
  const tag = (x, y, txt, col, w = 86) => `<g transform="translate(${x} ${y})"><line x1="0" y1="-16" x2="0" y2="0" stroke="#211B17" stroke-width="1.5"/>
    <rect x="${-w / 2}" y="0" width="${w}" height="28" rx="7" fill="#FFF8E8" stroke="${col}" stroke-width="3"/><circle cx="0" cy="6" r="2.4" fill="#211B17"/>
    <text x="0" y="21" text-anchor="middle" font-size="11.5" font-weight="800" fill="#211B17">${txt}</text></g>`;

  const T = EN ? {
    h1: "Storyboard of The Price of Dinner", stamp: "M9, CP3, Team 10", anim: "Animation:",
    sub: "Eight frames of the presentation site, in the order of the script of my group. Each frame gives what the reader sees and its animation. The lecturer allowed the team to draw the storyboard with AI; Claude Code drew this sheet on 22/11/2026 from the drawings of the site and drew it again after the script on 24/11/2026.",
  } : {
    h1: "Storyboard của trang Giá của một bữa tối", stamp: "M9, CP3, Nhóm 10", anim: "Hình động:",
    sub: "Tám khung của trang trình bày, theo thứ tự kịch bản thuyết trình của nhóm em. Mỗi khung ghi điều người xem thấy và hình động của khung. Giảng viên cho phép dùng AI để vẽ storyboard; bản này do Claude Code vẽ ngày 22/11/2026 từ chính hình vẽ của trang và vẽ lại theo kịch bản ngày 24/11/2026.",
  };

  const v = F.basket.vnd, pc = F.basket.pct_over_market;
  const frames = [
    { t: EN ? "An's story" : "Câu chuyện của An",
      see: EN ? `An, a second year UEH student, wants to cook at home and asks where to buy food. The Big Idea of my group is that buying at the wet market instead of the app keeps ${F.bigidea.save_min_pct}% to ${F.bigidea.save_max_pct}% of the weekly basket.` : `An, sinh viên năm hai UEH, muốn tự nấu ăn và chưa biết nên mua ở đâu. Theo thông điệp chính của nhóm em, nếu mua ở chợ thay vì qua app, An tiết kiệm được ${F.bigidea.save_min_pct}% đến ${F.bigidea.save_max_pct}% tiền giỏ hàng mỗi tuần.`,
      anim: EN ? "the campus rises, An walks in and waves, a question bubble pops up." : "trường hiện lên, An đi vào vẫy tay, bong bóng câu hỏi bật ra.",
      pic: id => `${sky(id)}<g filter="url(#sk${id})"><rect x="168" y="52" width="140" height="124" rx="4" fill="#2E5784" stroke="#211B17" stroke-width="2.5"/>
        ${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${180 + c * 31}" y="${84 + r * 28}" width="18" height="14" rx="2" fill="${(r + c) % 3 ? "#E8B03A" : "#E8CB98"}"/>`).join("")).join("")}
        <rect x="200" y="60" width="76" height="18" rx="4" fill="#C3352B"/><path d="M40 30 h112 a12 12 0 0 1 12 12 v38 a12 12 0 0 1 -12 12 h-74 l-14 14 v-14 h-24 a12 12 0 0 1 -12 -12 v-38 a12 12 0 0 1 12 -12 z" fill="#FFF8E8" stroke="#211B17" stroke-width="2"/>
        <use href="#basket" x="44" y="44" width="40" height="28"/><use href="#coin" x="90" y="44" width="26" height="26"/><rect x="124" y="42" width="18" height="30" rx="4" fill="#211B17"/></g>
        <text x="238" y="73" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">UEH</text><text x="150" y="122" font-size="40" font-weight="800" fill="#C3352B" font-family="Lora, serif">?</text>
        ${an(96, 178, .66, "happy")}` },
    { t: EN ? "The data" : "Dữ liệu",
      see: EN ? `12 foods, 3 channels, 2 districts, 8 weeks; my group recorded ${num(F.design.prices)} prices and kept ${num(F.design.usable)} usable prices.` : `Nhóm em ghi giá 12 món ở 3 kênh, 2 quận trong 8 tuần, được ${num(F.design.prices)} giá và giữ lại ${num(F.design.usable)} giá dùng được.`,
      anim: EN ? "the 12 foods fall into the basket one by one, the counters count up." : "12 món lần lượt rơi vào giỏ, các con số đếm lên.",
      pic: id => `${sky(id)}<g filter="url(#sk${id})">${["SP01", "SP02", "SP03", "SP04", "SP05", "SP07", "SP08", "SP11", "SP12"].map((c, i) => `<use href="#i-${c}" x="${92 + (i % 5) * 30 + (i > 4 ? 14 : 0)}" y="${i > 4 ? 28 : 50 + (i % 2) * 10}" width="28" height="28" transform="rotate(${(i * 37) % 50 - 25} ${106 + (i % 5) * 30} ${i > 4 ? 42 : 64})"/>`).join("")}
        <use href="#basket" x="96" y="82" width="136" height="92"/></g>
        <rect x="14" y="184" width="132" height="22" rx="11" fill="#211B17" stroke="#C98E1E"/><text x="80" y="199" text-anchor="middle" font-size="11.5" font-weight="700" fill="#C3352B">${num(F.design.prices)} ${EN ? "prices" : "giá"}</text>
        <rect x="182" y="184" width="132" height="22" rx="11" fill="#211B17" stroke="#C98E1E"/><text x="248" y="199" text-anchor="middle" font-size="11.5" font-weight="700" fill="#C3352B">${num(F.design.usable)} ${EN ? "usable" : "dùng được"}</text>` },
    { t: EN ? "Three places and the fee" : "Ba nơi mua và phí giao", mod: EN ? "Chart 1" : "Hình 11",
      see: EN ? `The basket costs ${money(v["Chợ"])} at the wet market, ${p1(pc["Siêu thị"])} more at the supermarket and ${p1(pc.App)} more on the app; ${p1(F.fee.app_with_fee_pct_over_market)} more with one delivery fee.` : `Giỏ hàng ở chợ hết ${money(v["Chợ"])}, ở siêu thị đắt hơn ${p1(pc["Siêu thị"])} và qua app đắt hơn ${p1(pc.App)}. Khi cộng một lần phí giao, app đắt hơn chợ ${p1(F.fee.app_with_fee_pct_over_market)}.`,
      anim: EN ? "An walks to each place and a price tag swings down; a rickshaw puller brings the parcel and a coin flies to the fee." : "An đi qua từng nơi, thẻ giá rơi xuống rồi đếm số, sau đó phu kéo xe tay chở hàng tới và đồng xu phí giao bay vào.",
      pic: id => `${sky(id)}<g filter="url(#sk${id})">
        <path d="M14 70 Q59.0 78 104 70 L84 46 Q59.0 40 34 46 Z" fill="#D9A548" stroke="#211B17" stroke-width="3" stroke-linejoin="round"/><path d="M35 45 l-2 9 M44 45 l-2 9 M53 45 l-2 9 M62 45 l-2 9 M71 45 l-2 9 M80 45 l-2 9 M30 51 l-2 9 M39 51 l-2 9 M48 51 l-2 9 M57 51 l-2 9 M66 51 l-2 9 M75 51 l-2 9 M84 51 l-2 9 M25 57 l-2 9 M34 57 l-2 9 M43 57 l-2 9 M52 57 l-2 9 M61 57 l-2 9 M70 57 l-2 9 M79 57 l-2 9 M88 57 l-2 9 " stroke="#9A6532" stroke-width="1.6" stroke-linecap="round"/><path d="M28 48 Q59.0 39 90 48" fill="none" stroke="#9A6532" stroke-width="7" stroke-linecap="round"/><path d="M28 48 Q59.0 39 90 48" fill="none" stroke="#211B17" stroke-width="1.5"/><rect x="24" y="70" width="70" height="52" fill="#B85C38" stroke="#211B17" stroke-width="2"/>
        <rect x="122" y="44" width="84" height="78" rx="4" fill="#1F3D55" stroke="#211B17" stroke-width="2"/><rect x="132" y="56" width="64" height="14" rx="3" fill="#E8B03A"/><path d="M140 88 h40 l-6 18 h-28 z" fill="none" stroke="#211B17" stroke-width="2.5"/><circle cx="148" cy="112" r="3.5" fill="#FFF8E8"/><circle cx="170" cy="112" r="3.5" fill="#FFF8E8"/>
        <rect x="244" y="38" width="48" height="84" rx="8" fill="#211B17" stroke="#9BBDD6" stroke-width="3"/><rect x="250" y="48" width="36" height="58" rx="3" fill="#9BBDD6"/><circle cx="268" cy="114" r="3" fill="#FFF8E8"/></g>
        ${tag(59, 140, short(v["Chợ"]), "#B85C38", 94)}${tag(164, 140, "+" + p1(pc["Siêu thị"]), "#1F3D55")}${tag(268, 140, "+" + p1(pc.App), "#9BBDD6")}` },
    { t: EN ? "Three checks" : "Ba lần kiểm chứng", mod: EN ? "Checks" : "Hình 8",
      see: EN ? `The app costs ${p1(F.weekly.app_gap_min_pct)} to ${p1(F.weekly.app_gap_max_pct)} more in every complete week; ${F.districts.within_5pct} of 12 foods differ by less than 5% between the districts; the basket moves by less than 6% in 8 weeks.` : `App đắt hơn chợ ${p1(F.weekly.app_gap_min_pct)} đến ${p1(F.weekly.app_gap_max_pct)} ở mọi tuần đủ dữ liệu, ${F.districts.within_5pct} trên 12 món chênh dưới 5% giữa hai quận, và sau 8 tuần giỏ hàng thay đổi chưa tới 6%.`,
      anim: EN ? "a calendar flips from week 1 to week 8 while three lines draw themselves; a cyclist rides between the districts; the needle of a scale settles." : "tờ lịch lật từ tuần 1 đến tuần 8 trong khi ba đường tự vẽ ra, người đạp xe đi giữa hai quận, kim cân lắc rồi dừng.",
      pic: id => `${sky(id)}<g filter="url(#sk${id})"><rect x="18" y="40" width="86" height="96" rx="8" fill="#FFF8E8" stroke="#211B17" stroke-width="2"/><rect x="18" y="40" width="86" height="24" rx="8" fill="#C3352B"/>
        <path d="M128 140 L160 128 L192 132 L224 118 L256 124 L288 112" fill="none" stroke="#9BBDD6" stroke-width="4" stroke-linecap="round"/>
        <path d="M128 152 L160 146 L192 150 L224 140 L256 144 L288 138" fill="none" stroke="#1F3D55" stroke-width="4" stroke-linecap="round"/>
        <path d="M128 162 L160 160 L192 162 L224 156 L256 160 L288 154" fill="none" stroke="#B85C38" stroke-width="4" stroke-linecap="round"/>
        <path d="M150 40 c0 -14 22 -14 22 0 c0 12 -11 22 -11 22 c0 0 -11 -10 -11 -22 z" fill="#C3352B" stroke="#211B17" stroke-width="2"/><path d="M250 54 c0 -14 22 -14 22 0 c0 12 -11 22 -11 22 c0 0 -11 -10 -11 -22 z" fill="#8DBE7C" stroke="#211B17" stroke-width="2"/></g>
        <text x="61" y="122" text-anchor="middle" font-size="56" font-weight="800" fill="#211B17" font-family="Lora, serif">8</text>
        <text x="161" y="96" text-anchor="middle" font-size="11" font-weight="700" fill="#211B17">${EN ? "District 3" : "Quận 3"}</text><text x="261" y="96" text-anchor="middle" font-size="11" font-weight="700" fill="#211B17">${EN ? "District 10" : "Quận 10"}</text>` },
    { t: EN ? "Two groups of foods" : "Hai nhóm món", mod: EN ? "Chart 2" : "Hình 16",
      see: EN ? `Six foods cost a median ${F.groups["Large channel gap"].app_median_pct}% more on the app, the other six ${F.groups["Small channel gap"].app_median_pct}%; at the supermarket meat costs only ${F.supermarket.meat_min_pct}% to ${F.supermarket.meat_max_pct}% more, tofu ${F.supermarket.tofu_pct}% more.` : `Mức chênh trung vị giữa app và chợ là ${F.groups["Large channel gap"].app_median_pct}% ở nhóm chênh lớn và ${F.groups["Small channel gap"].app_median_pct}% ở nhóm chênh nhỏ. Ở siêu thị, thịt chỉ đắt hơn chợ ${F.supermarket.meat_min_pct}% đến ${F.supermarket.meat_max_pct}%, còn đậu hũ đắt hơn ${F.supermarket.tofu_pct}%.`,
      anim: EN ? "the 12 foods fly into two baskets, the carrying pole tips towards the large gap, the dot plot fills in line by line; a tap on a basket keeps only that group in the chart." : "12 món bay vào hai giỏ, đòn gánh nghiêng về giỏ chênh lớn, rồi biểu đồ chấm hiện từng hàng; bấm vào một giỏ thì biểu đồ chỉ còn nhóm đó.",
      pic: id => `${sky(id)}<g filter="url(#sk${id})"><path d="M70 92 L40 130 M70 92 L100 130 M258 92 L228 130 M258 92 L288 130" stroke="#9A6532" stroke-width="2"/>
        <path d="M50 96 Q164 78 278 96" fill="none" stroke="#211B17" stroke-width="7" stroke-linecap="round"/><path d="M50 96 Q164 78 278 96" fill="none" stroke="#9A6532" stroke-width="4" stroke-linecap="round"/>
        ${["SP08", "SP12", "SP10"].map((c, i) => `<use href="#i-${c}" x="${34 + i * 24}" y="104" width="26" height="26"/>`).join("")}${["SP05", "SP03", "SP11"].map((c, i) => `<use href="#i-${c}" x="${222 + i * 24}" y="104" width="26" height="26"/>`).join("")}
        <use href="#basket" x="22" y="118" width="96" height="66"/><use href="#basket" x="210" y="118" width="96" height="66"/></g>
        <text x="70" y="50" text-anchor="middle" font-size="26" font-weight="800" fill="#C3352B" font-family="Lora, serif">${F.groups["Large channel gap"].app_median_pct}%</text>
        <text x="258" y="50" text-anchor="middle" font-size="26" font-weight="800" fill="#211B17" font-family="Lora, serif">${F.groups["Small channel gap"].app_median_pct}%</text>
        <text x="70" y="67" text-anchor="middle" font-size="11" font-weight="600" fill="#211B17">${EN ? "6 large gap foods" : "6 món chênh lớn"}</text>
        <text x="258" y="67" text-anchor="middle" font-size="11" font-weight="600" fill="#211B17">${EN ? "6 small gap foods" : "6 món chênh nhỏ"}</text>` },
    { t: EN ? "The basket and the money gap" : "Cơ cấu giỏ và tiền chênh", mod: EN ? "Chart 3" : "Hình 19",
      see: EN ? `Protein foods are ${F.structure.protein_min_pct}% to ${F.structure.protein_max_pct}% of the basket, so the six small gap foods (beef, pork belly, chicken, mackerel, eggs, potato) hold ${F.saving.small_group_share_pct}% of the money the app costs more.` : `Nhóm đạm chiếm ${F.structure.protein_min_pct}% đến ${F.structure.protein_max_pct}% tiền giỏ hàng, nên sáu món chênh nhỏ (thịt bò, thịt ba chỉ, gà ta, cá thu, trứng, khoai tây) chiếm ${F.saving.small_group_share_pct}% số tiền app đắt hơn chợ.`,
      anim: EN ? "a hanging balance tips towards the protein foods; 24 coins drop into one stack, then split into two stacks." : "cân treo nghiêng hẳn về mẹt nhóm đạm, sau đó 24 đồng xu rơi thành một chồng rồi tách thành hai chồng.",
      pic: id => { const nA = Math.round(24 * F.saving.large_group_share_pct / 100);
        const stack = (x, n) => Array.from({ length: n }, (_, i) => `<g transform="translate(${x} ${170 - i * 7})"><rect x="-30" y="0" width="60" height="8" fill="#C9973F"/><ellipse cx="0" cy="8" rx="30" ry="7" fill="#B8862E"/><ellipse cx="0" cy="0" rx="30" ry="7" fill="#E8B03A" stroke="#B8862E" stroke-width="1.5"/></g>`).join("");
        return `${sky(id)}<g filter="url(#sk${id})">${stack(96, nA)}${stack(232, 24 - nA)}</g>
        <text x="96" y="76" text-anchor="middle" font-size="26" font-weight="800" fill="#C3352B" font-family="Lora, serif">${F.saving.large_group_share_pct}%</text>
        <text x="232" y="44" text-anchor="middle" font-size="26" font-weight="800" fill="#C3352B" font-family="Lora, serif">${100 - F.saving.large_group_share_pct}%</text>
        <text x="96" y="92" text-anchor="middle" font-size="11" font-weight="600" fill="#211B17">${EN ? "6 large gap foods" : "6 món chênh lớn"}</text>
        <text x="232" y="61" text-anchor="middle" font-size="11" font-weight="600" fill="#211B17">${EN ? "6 small gap foods" : "6 món chênh nhỏ"}</text>`; } },
    { t: EN ? "Advice and conclusion" : "Gợi ý và kết luận",
      see: EN ? "Three suggestions for the wet market, the supermarket and the app; An chooses the place food by food, because smart shopping means the choice that fits you best." : "Nhóm em đưa ra ba gợi ý cho cả chợ, siêu thị và app. An chọn nơi mua theo từng món, vì mua sắm thông minh là tìm lựa chọn phù hợp nhất với mình.",
      anim: EN ? "An walks into the kitchen and waves; the scroll on the wall unrolls and the dinner tray appears." : "An đi vào nhà và vẫy tay, tờ giấy treo tường mở ra, mâm cơm tối hiện lên.",
      pic: id => `${sky(id)}<g filter="url(#sk${id})"><rect x="40" y="26" width="150" height="86" fill="#FFF8E8" stroke="#211B17" stroke-width="2"/><rect x="48" y="33" width="134" height="72" fill="none" stroke="#C3352B" stroke-width="1.5"/>
        <rect x="34" y="20" width="162" height="8" rx="4" fill="#7B4A2A"/><rect x="34" y="110" width="162" height="8" rx="4" fill="#7B4A2A"/>
        <ellipse cx="196" cy="168" rx="70" ry="15" fill="#8E2219" stroke="#211B17" stroke-width="2"/><ellipse cx="196" cy="163" rx="70" ry="15" fill="#C3352B" stroke="#211B17" stroke-width="2"/>
        <path d="M156 160 q16 12 32 0 Z" fill="#FFF8E8" stroke="#211B17" stroke-width="1.6"/><ellipse cx="212" cy="160" rx="18" ry="5" fill="#FFF8E8" stroke="#211B17" stroke-width="1.6"/><path d="M202 158 q6 -8 10 -1 q5 -8 10 0" fill="#3E7B4F"/></g>
        ${(EN ? ["Smart shopping is", "the choice that", "fits you best."] : ["Mua sắm thông minh", "là tìm lựa chọn", "phù hợp nhất với mình."]).map((l, i) => `<text x="115" y="${56 + i * 18}" text-anchor="middle" font-size="11.5" font-style="italic" font-weight="700" fill="#211B17" font-family="Lora, serif">${l}</text>`).join("")}
        ${an(292, 196, .5, "happy")}` },
    { t: EN ? "Your turn" : "Đến lượt bạn", mod: "M9 và M10",
      see: EN ? "If the lecturer agrees, one student picks a district, about three foods and the three places; then the reader rates the site with star lanterns and sends the review." : "Nếu thầy cô đồng ý, một bạn lên chọn quận, chọn khoảng ba món và thử mua ở ba nơi. Sau đó người xem chấm điểm trang bằng đèn ông sao và gửi phiếu đánh giá.",
      anim: EN ? "foods fly into the basket, An walks to the stall, the phone zooms to the screen, coins stack up and a stamp lands; lanterns light up for the rating." : "món bay vào giỏ, An đi tới sạp, điện thoại phóng to, đồng xu chồng lên, con dấu Rẻ nhất đập xuống, và đèn sáng lên theo điểm.",
      pic: id => `${sky(id)}<g filter="url(#sk${id})"><path d="M148 214 L180 214 L170 150 L158 150 Z M70 214 L100 214 L150 150 L138 150 Z M230 214 L260 214 L190 150 L178 150 Z" fill="#3A2E26"/>
        <g transform="translate(66 150)"><rect x="-44" y="-62" width="88" height="14" fill="#C3352B"/>${[0, 1, 2, 3].map(i => `<rect x="${-44 + i * 22}" y="-62" width="11" height="14" fill="#FFF8E8"/>`).join("")}
          <rect x="-40" y="-48" width="5" height="48" fill="#A86A35"/><rect x="35" y="-48" width="5" height="48" fill="#A86A35"/><rect x="-42" y="-24" width="84" height="24" rx="3" fill="#C98A4B"/>
          <use href="#i-SP04" x="-30" y="-44" width="20" height="20"/><use href="#i-SP02" x="-6" y="-46" width="22" height="22"/><use href="#i-SP07" x="18" y="-42" width="20" height="20"/></g>
        <g transform="translate(164 150)"><rect x="-42" y="-72" width="84" height="72" rx="3" fill="#1F3D55" stroke="#211B17" stroke-width="2"/><rect x="-34" y="-86" width="68" height="14" rx="3" fill="#E8B03A"/><rect x="-16" y="-34" width="32" height="34" fill="#9DBBD8" opacity=".7"/></g>
        <g transform="translate(262 150)"><rect x="-24" y="-92" width="48" height="92" rx="9" fill="#211B17" stroke="#9BBDD6" stroke-width="3"/><rect x="-18" y="-84" width="36" height="74" rx="4" fill="#9BBDD6"/></g></g>
      <g transform="translate(66 74) rotate(-10)"><rect x="-38" y="-12" width="76" height="24" rx="6" fill="#FFF8E8" stroke="#C3352B" stroke-width="3"/><text y="5" text-anchor="middle" font-size="12" font-weight="800" fill="#C3352B">${EN ? "CHEAPEST" : "RẺ NHẤT"}</text></g>
      ${an(164, 210, .38, "waving")}` },

  ];

  document.getElementById("h1").textContent = T.h1;
  document.getElementById("sub").textContent = T.sub;
  document.getElementById("stamp").textContent = T.stamp;
  document.getElementById("grid").innerHTML = frames.map((f, i) => `<article class="frame"><span class="no">${i + 1}</span>${f.mod ? `<span class="mod">${f.mod}</span>` : ""}
    <svg class="pic" viewBox="0 0 328 214" role="img" aria-label="${f.t}">${f.pic(i)}</svg>
    <h2>${f.t}</h2><p class="see">${f.see}</p><p class="anim"><b>${T.anim}</b> ${f.anim}</p></article>`).join("");
  document.documentElement.dataset.ready = "1";
})();
