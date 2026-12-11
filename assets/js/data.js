/* =========================================================
   PORTFOLIO CONTENT — edit text here.
   Media paths are resolved from the project folders by
   F('<folder prefix>', '<file name>').
   ========================================================= */

window.PROFILE = {
  name: 'Hoàng Hoa Ngọc',
  role: 'Creative Designer',
  since: 'Since 2021',
  location: 'Hanoi, Vietnam',
  email: 'ngochn271099@gmail.com',
  phone: '0934 238 188',
  phoneRaw: '+84934238188',
  portrait: '1.info/86d5c36b-0e76-459d-a7f4-4ebdddc5edf9.png',
  intro: 'Nine rooms, one way of working: read the brief, find the one message that matters, then build a system that carries it to every touchpoint.',
  // shown when the portrait is clicked (from the intro site)
  headline: "Creative Designer",
  bio: "Creative designer with more than 4 years of experience turning briefs into key visuals, social rollouts and cross-platform adaptations for over 30 brands. I create social and in-app formats tailored to each platform, build visual systems that keep one campaign idea consistent across all touchpoints, and use generative AI in my daily work to move from concept to finished asset faster.",
  experience: [
    {
      company: "AWING Technologies and Media", dates: "03/2022 - Present", role: "Graphic Design Specialist",
      intro: "AWING is a location-based advertising technology company operating on Wi-Fi networks. I am responsible for visuals from brief to production across two areas of work.",
      groups: [
        { h: "Advertiser campaigns (AWING Wi-Fi)", items: [
          "Designed static and animated display ads for brands, taking each one from brief through layout and animation, and adapting it to the Wi-Fi ad format, mobile screen specifications and the client's brand guidelines.",
          "Developed interactive and gamified ad concepts from brand insights, covering the game idea, interaction flow, screen UI and interface states.",
          "Conducted UX research and redesigned the UI of in-app style ad flows, working with the internal tech team to confirm what each format could support."] },
        { h: "Company brand (AWING Branding)", items: [
          "Refreshed the AWING brand guidelines, setting visual rules, an icon set, and mockup and photography standards that all teams now follow.",
          "Produced event assets: created key visuals and adapted them for stage screens, email, social media, POSM, microsite and webview UI, and an interactive card game; designed an exhibition booth from concept to 3D preview, with a bilingual brochure, on a limited budget.",
          "Led seasonal campaigns built around cultural moments from brainstorming to production, including a gift box set, dieline and Wi-Fi mini-games under one campaign idea.",
          "Designed the always-on content for AWING's owned channels (Facebook, LinkedIn, Zalo OA and blog), including post templates, carousels, video covers, product launch series and motion posts tailored to each platform, and worked with marketing to turn communication goals into visual ideas."] },
        { h: "AI-powered production", items: [
          "Apply generative AI daily for image creation, visual enhancement and rapid prototyping, following a prompt, generate, refine and final polish workflow with ChatGPT, Gemini, Firefly and Claude.",
          "Upscale and enhance images with Topaz.",
          "Create AI video with Higgsfield and Seedance."] },
        { h: "Leadership and collaboration", items: [
          "Mentor designers on the team and run design reviews.",
          "Brief event agencies and quality-check their output against the brand guidelines.",
          "Collaborate with account, marketing, sales and the internal tech team.",
          "Manage print vendors and event agencies throughout production."] }
      ]
    },
    {
      company: "GHTK (Giao Hàng Tiết Kiệm)", dates: "08/2021 - 01/2022", role: "Employer Branding and Design Collaborator",
      groups: [
        { h: "", items: [
          "Designed recruitment posts and short videos for the company fanpage.",
          "Created employer branding visuals for social media.",
          "Designed event materials, including brochures, banners, standees, catalogs and backdrops."] }
      ]
    }
  ],
  education: [
    {school: "Arena Multimedia", course: "Graphic and Multimedia Design", dates: "2021 - 2022", note: "Distinction"},
    {school: "Hanoi University of Science and Technology", course: "Chemical Engineering", dates: "2017 - 2022"},
    {school: "IELTS", course: "Overall band 6.0", dates: ""}
  ],
  skills: ["Creative concept development", "Key visual design", "Display advertising", "Motion graphics", "UI design", "UX research", "Packaging design", "Generative AI", "Design review", "Team mentoring"],
  toolkit: ["Adobe Photoshop", "Adobe Illustrator", "Adobe InDesign", "Adobe After Effects", "Adobe Premiere Pro", "Figma", "ChatGPT", "Gemini", "Claude", "Adobe Firefly", "Topaz", "Higgsfield", "Seedance"]
};

(function () {
  const M = window.MEDIA || { files: {}, posters: {}, touches: {} };
  const keys = Object.keys(M.files);
  function F(prefix, name) {
    const folder = keys.find(k => k.startsWith(prefix));
    const n = name.normalize('NFC');
    if (folder) {
      const hit = M.files[folder].find(p => p.normalize('NFC').endsWith('/' + n));
      if (hit) return hit;
    }
    return (folder || prefix) + '/' + name;
  }
  function all(prefix, ext) {
    const folder = keys.find(k => k.startsWith(prefix));
    return folder ? M.files[folder].filter(p => !ext || p.toLowerCase().endsWith(ext)) : [];
  }
  window.F = F;

  const BG = '2. AWING Brand', SUB = '2. AWING submit', TET = '3.', IA = '4.', NTT = '5.', MMA = '6.', MOT = '7.', OMC = '8.';

  /* Piece types
     phone   : { type:'phone', src:'.mp4', fit:'screen' | 'portal' }  (portal = ad shown inside a Wi-Fi portal page)
     desktop : { type:'desktop', img:'.jpg', scroll:true } or { type:'desktop', src:'.mp4' }
     screen  : { type:'screen', src:'.mp4' }  (TV / kiosk screen)
     frame   : { type:'frame', img:'.jpg' } or { type:'frame', src:'.mp4' }
     ratio   : width/height of the media inside a frame                  */

  const motionFiles = all(MOT, '.mp4');
  function motionCaption(p) {
    const base = p.split('/').pop().replace(/\.mp4$/i, '').replace(/\s*\(\d+\)$/, '');
    if (/^doc_/i.test(base)) return { client: 'Display ad', title: 'Motion banner' };
    const parts = base.split('_');
    if (parts.length > 1) {
      const rest = parts.slice(1).join(' ');
      return { client: parts[0].replace(/\s+\d+$/, ''), title: /^\d+$/.test(rest) ? 'Motion ad' : rest.replace(/\s+\d+$/, '') };
    }
    return { client: base.replace(/\s*\d+$/, ''), title: 'Motion ad' };
  }
  const motionRatio = p => /Hảo Hảo/.test(p) ? 1 : /Kỷ lục/.test(p) ? 1080 / 1920 : /(Bóng đè|Ocean Park 2)/.test(p) ? 600 / 800 : 600 / 860;

  window.PROJECTS = [
    {
      id: 'brand-guideline',
      accent: '#e3262f',
      extras: [{ face: 'ceil', img: F(BG, 'v3-03.jpg'), ratio: 16 / 9 }, { face: 'floor', img: F(BG, 'v3-24.jpg'), ratio: 16 / 9 }],
      title: 'AWING Brand Guideline',
      kicker: 'Brand identity system',
      client: 'AWING Technologies & Media',
      year: '2026',
      tags: ['Brand system', 'Guideline', 'Iconography'],
      role: 'Graphic Designer — led the visual refresh end to end: audit of what teams were producing, the new visual rules, the icon set and the mockup and photography standards. The guideline then became the reference for every event and channel that followed (Summit, MMA, On-media).',
      deliverables: ['38-page brand guideline v3.0', 'Logo & sub-brand system', 'Icon library', 'Phone mockup standard'],
      challenge: 'AWING had grown from public Wi-Fi marketing into a location-based adtech channel working with international brands and agencies, but its image still read like a small tech start-up, and every team interpreted it its own way. The brief was to refresh the identity so AWING presents as a global adtech company, and to write rules strong enough to hold that image together across markets.',
      approach: 'Global adtech brands earn trust through restraint and consistency, so the refresh was about taking things away. One shape, the Wi-Fi arc of the symbol, now sets the clear-space grid, the curves and the crops. One typeface, a tighter palette and a premium phone frame replace the mix of styles teams had been improvising. Every AWING ad lives on a phone, so the phone mockup became the signature frame that turns any campaign into an AWING showcase.',
      keyMessage: 'AWING is a global adtech company, and it should look like one on every screen, in every market.',
      system: [
        { t: 'Logo & sub-brands', d: 'One lockup logic for the parent brand and every product name, built on the arc grid.' },
        { t: 'Colour', d: 'A tighter palette with approved pairings for every background, so each surface looks deliberate.' },
        { t: 'Typography', d: 'Plus Jakarta Sans as the single typeface, from pitch decks to ad screens.' },
        { t: 'Phone mockup', d: 'One angle and one frame for every ad showcase; the same device later becomes the MMA booth.' },
        { t: 'Photography & icons', d: 'Rules for place-based photography and a full icon set drawn on the same grid, replacing the ones teams kept improvising.' }
      ],
      wall: [
        { type: 'frame', img: F(BG, 'v3-01.jpg'), ratio: 16 / 9 },
        { type: 'frame', img: F(BG, 'v3-37.jpg'), ratio: 16 / 9 }
      ],
      gallery: [
        { title: 'Guideline spreads', layout: 'grid-2', items: all(BG).map(p => ({ type: 'frame', img: p, ratio: 16 / 9 })) }
      ]
    },
    {
      id: 'awing-summit-2026',
      accent: '#3b5bff',
      // KV on the wall facing the devices
      extras: [{ face: 'left', img: F(SUB, 'link-thumb.jpg'), ratio: 1200 / 630, size: 2.3, s: 1.8, u: 0.4 }],
      title: 'AWING Summit 2026 — The Next Chapter',
      kicker: 'Event campaign · Microsite · Interactive game',
      client: 'AWING — 10 Years & Beyond',
      year: '2026',
      tags: ['Key visual', 'Microsite', 'Interactive game', 'Adaptation'],
      role: 'Graphic Designer — owned the key visual, the adaptation system, the microsite UI and the card game. Briefed the event agency and quality-checked every output, so the whole event kept one creative direction and followed the AWING brand guideline.',
      deliverables: ['Key visual & 10+ adaptations', 'Event microsite (desktop & mobile)', 'Flip-the-card interactive game', 'Agency brief & design QC for event production', 'Stage, broadcast & social assets'],
      links: [{ label: 'Visit the live microsite', url: 'https://awing.vn/summit2026/' }],
      challenge: 'AWING turned ten, and one idea had to hold on a stage LED wall, inside the VTV app, in an email thumbnail and as a game on a phone. The microsite also had a job of its own: turn an invitation into a registration.',
      approach: '“The Next Chapter” is about direction, so the key visual is one forward-pointing chevron of light. It reads as an arrow in a thumbnail and as a light tunnel on stage, which meant the idea survived every size the brief listed. I then cut it into a strict adaptation system, so each placement keeps the chevron, the date and the line, in that order.',
      keyMessage: 'Ten years in, AWING is moving forward: the next chapter starts here.',
      system: [
        { t: 'Stage & broadcast', d: 'The chevron at full scale, light pushing forward behind the speakers.' },
        { t: 'VTV app & web banners', d: 'Chevron cropped to one side, message on the other, re-cut per ratio.' },
        { t: 'Email & link thumbnails', d: 'Only the chevron, the date and the venue: what has to be read at a glance.' },
        { t: 'Microsite', d: 'Live countdown and agenda on desktop and mobile, built from the same blocks as the key visual.' },
        { t: 'Card game', d: 'Flip-to-match cards that introduce AWING’s product family, so guests learn the portfolio while they play.' },
        { t: 'Agency brief & QC', d: 'I wrote the creative brief for the event agency and reviewed every piece against the key visual and the brand guideline before production, so stage, print and screens stayed in one direction.' }
      ],
      wall: [
        { type: 'desktop', img: F(SUB, 'summit-desktop.jpg'), scroll: true },
        { type: 'phone', src: F(SUB, 'axn.mp4'), fit: 'screen' }
      ],
      gallery: [
        { title: 'Microsite', layout: 'devices', items: [
          { type: 'desktop', img: F(SUB, 'summit-desktop.jpg'), scroll: true, wide: true, caption: 'awing.vn/summit2026 — desktop' },
          { type: 'phone', img: F(SUB, 'summit-mobile.jpg'), fit: 'scroll', caption: 'Mobile' }
        ] },
        { title: 'Interactive game', layout: 'phones', items: [
          { type: 'phone', src: F(SUB, 'axn.mp4'), fit: 'screen', caption: 'Live demo — taps recorded' },
          ...['game-1.jpg', 'game-3.jpg', 'game-lose.jpg', 'game-win.jpg'].map(n => ({ type: 'phone', img: F(SUB, n), fit: 'portal', ratio: 600 / 860 }))
        ] },
        { title: 'Key visual & adaptation', layout: 'masonry', items: [
          'link-thumb.jpg', 'vtv-1920.jpg', 'vtv-1074.jpg', 'vtv-1160.jpg', 'fb-cover.jpg', 'mail-thumb.jpg', 'vtv-stage.jpg', 'thank-you.jpg', 'vtv-app-web.jpg', 'vtv-app-popup.jpg', 'vtv-app-mobile.jpg'
        ].map(n => ({ type: 'frame', img: F(SUB, n) })) },
        { title: 'Social', layout: 'grid-2', items: all(SUB).filter(p => /social post/.test(p)).map(p => ({ type: 'frame', img: p })) }
      ]
    },
    {
      id: 'tea-plus-sampling',
      accent: '#7cc242',
      extras: [],
      title: 'TEA+ Sampling Delivery',
      kicker: 'UX research · UI redesign · A/B test',
      client: 'Suntory PepsiCo Vietnam × Circle K',
      year: '2025',
      tags: ['UX research', 'UI design', 'A/B test'],
      role: 'Graphic Designer across all three phases — turned drop-off data and user interviews into UX findings, redesigned the UI and CTA around them, designed every screen and state of the flow, and worked with AWING’s internal tech team on the A/B test, form logic and edge cases.',
      deliverables: ['UX research — drop-off analysis & user survey insights', 'Phase 1 — launch banner & voucher flow', 'Phase 2 — redesigned banner & full flow (v1.3), A/B tested', 'Phase 3 — step guide, confirmation & FOMO pop-ups', 'Button colour codes & specs for the tech team', 'Campaign blog visuals'],
      links: [{ label: 'Read the Yuzu campaign blog', url: 'https://awing.vn/vi/media/news/voucher-tea-plus-tra-chanh-yuzu-circle-k' }],
      challenge: 'AWING’s first sampling-delivery campaign: Suntory wanted free TEA+ bottles in students’ hands at Circle K stores in Hà Nội, Hải Phòng and Hưng Yên, claimed through the Wi-Fi login page. Success was counted in bottles picked up in store, not in clicks, with 80% of voucher holders expected to redeem.',
      keyMessage: 'Free TEA+, right now, at the store next to you.',
      approach: 'The biggest win in this campaign came from UX research, not from a new visual. A sampling ad is judged at the till, so I treated the banner as the first step of a real-world journey and used the data to find where people dropped out. Phase 1 stalled at 46% redemption. In phase 2 we called the people who had dropped out, and their answers became UX findings: they feared hassle, wanted the reward right away and read only short, urgent words. I changed the UI around those findings, free, now, here, one green button, phone number first, a screenshot reminder, and A/B tested it against the original until the client switched. Phase 3 took the research further with a cross-team session, ruled out one hypothesis with data, and fixed what remained with clearer steps and pop-ups for mis-taps and skips.',
      system: [
        { t: 'Data signal', d: 'Phase 1: 6% voucher take-up and 46% redemption, against an expected 80%.' },
        { t: 'UX research', d: 'From a quick-call survey of users who dropped out: people fear hassle, want to use a reward right away and only read short, urgent words.' },
        { t: 'UI changes', d: 'The bottle and “free” first, one green button, and short words that answer the doubt: “Miễn phí”, “Ngay”, “Tại đây”, “Chỉ 30s”.' },
        { t: 'Flow & states', d: 'Progressive form, a two-step guide, a screenshot check, and screens for out of stock, duplicate numbers and code errors.' },
        { t: 'Pop-ups', d: 'A confirmation pop-up against mis-taps, and a FOMO pop-up for anyone about to skip the voucher.' }
      ],
      caseStudy: {
        title: 'From UX research to UI changes — Suntory TEA+ sampling on AWING Ads',
        facts: [
          { k: 'Client', v: 'Suntory PepsiCo Vietnam' },
          { k: 'Product', v: 'TEA+ ready-to-drink tea' },
          { k: 'Approach', v: 'Data → UX research → UI changes → A/B test' },
          { k: 'Where', v: 'Circle K — Hà Nội, Hải Phòng, Hưng Yên' },
          { k: 'Audience', v: 'Students in those cities' },
          { k: 'Expected', v: '80% of voucher holders redeem' }
        ],
        phases: [
          { tag: 'Phase 1 · TEA+ Ô Long', title: 'Launch, and the warning signs', wide: true,
            text: 'The first banner put the form on the banner itself: name and phone before any reward was shown, then a barcode voucher with long terms, and the programme details on a separate blog page. On paper it was complete. In practice only 6% of users took a voucher, and fewer than half of them redeemed it.',
            points: ['Form before reward, long terms, details on a separate blog', '6% voucher take-up', '46% redemption, against an expected 80%'],
            stat: '6% voucher take-up · 46% redemption, against an 80% target',
            media: [
              { type: 'phone', src: F(IA, 'olong-flow.mp4'), fit: 'screen', caption: 'Phase 1 flow' },
              { type: 'phone', img: F(IA, 'phase 1/02.jpg'), fit: 'screen', caption: 'Form before reward' },
              { type: 'phone', img: F(IA, 'phase 1/03.jpg'), fit: 'screen', caption: 'Barcode, long terms' },
              { type: 'phone', img: F(IA, 'phase 1/04.jpg'), fit: 'screen', caption: 'Details on a separate blog' }
            ] },
          { tag: 'Phase 2 · UX research & UI redesign · TEA+ Ô Long Đào', title: 'Research the drop-off, change the UI, A/B test', wide: true,
            text: 'A quick-call survey of users who took a voucher but never redeemed it gave the reasons: they hadn’t screenshotted it, didn’t understand the programme and only left their details. The insight: people fear hassle, want to use a reward right away, and read only short, urgent calls to action. I redesigned the banner and flow around that, and it ran as an A/B test against the live banner.',
            points: ['Lead with “Miễn phí · Ngay · Tại đây · Chỉ 30s”', 'Bold layout, a clear colour hierarchy, one green button; small print made smaller', 'Progressive form: phone number first, the name field appears after 10 digits', 'A screenshot reminder before the user moves on', 'A/B tested side by side with the old banner'],
            stat: 'Voucher take-up 6% → 20% (3×) · redemptions doubled · client switched fully to the new banner',
            media: [
              { type: 'phone', src: F(IA, 'olong-dao-flow.mp4'), fit: 'screen', caption: 'Phase 2 flow' },
              { type: 'phone', img: F(IA, 'phase 2/02.jpg'), fit: 'screen', caption: 'Free · now · here · 30s' },
              { type: 'phone', img: F(IA, 'phase 2/04.jpg'), fit: 'screen', caption: 'Phone first, then name' },
              { type: 'phone', img: F(IA, 'phase 2/05.jpg'), fit: 'screen', caption: 'Voucher & 2 steps' },
              { type: 'phone', img: F(IA, 'phase 2/06.jpg'), fit: 'screen', caption: 'Screenshot reminder' }
            ] },
          { tag: 'Phase 3 · Deeper research · TEA+ Trà Chanh-Yuzu', title: 'Make every step feel simple', wide: true,
            text: 'Half of voucher holders still didn’t redeem, and take-up was below target. This time a cross-team meeting looked for causes instead of a two-person review. One hypothesis, that women would claim more than men, was ruled out with demographic data. What remained: the content was clear but didn’t yet feel simple, and nothing protected users from tapping by mistake.',
            points: ['The claim-and-redeem steps shown plainly: “Chỉ 2 bước để nhận trà”', 'Two honest choices: “Nhận trà ngay” or “Chỉ kết nối Wi-Fi”', 'A confirmation pop-up so nobody leaves their details by mistake', 'A FOMO pop-up for anyone about to skip the voucher', 'A screenshot check: “Quay lại để chụp” or “Tôi đã chụp”'],
            stat: 'Goal: 30–35% voucher take-up and up to 80% redemption',
            media: [
              { type: 'phone', src: F(IA, 'yuzu.mp4'), fit: 'screen', caption: 'Phase 3 flow' },
              { type: 'phone', img: F(IA, 'phase 3/01.jpg'), fit: 'screen', caption: 'Two honest choices' },
              { type: 'phone', img: F(IA, 'phase 3/02.jpg'), fit: 'screen', caption: 'One-step form' },
              { type: 'phone', img: F(IA, 'phase 3/03.jpg'), fit: 'screen', caption: 'Voucher & 2 steps' },
              { type: 'phone', img: F(IA, 'phase 3/04.jpg'), fit: 'screen', caption: 'Screenshot check' }
            ] }
        ],
        resultsNote: 'What the UX research changed',
        results: [
          { n: '3×', t: 'voucher take-up after the UI redesign, 6% → 20%' },
          { n: '2×', t: 'redemptions — better-quality leads, not just more clicks' },
          { n: '97%', t: 'of the redemption KPI delivered' },
          { n: '84%', t: 'of impressions turned into an engagement' },
          { n: '97%', t: 'share of voice on the network' }
        ],
        quote: 'The client rated the campaign a success against its redemption target and will run it again.'
      },
      wall: [
        { type: 'phone', src: F(IA, 'olong-flow.mp4'), fit: 'screen', size: 2.85 },
        { type: 'phone', src: F(IA, 'olong-dao-flow.mp4'), fit: 'screen', size: 2.85 },
        { type: 'phone', src: F(IA, 'yuzu.mp4'), fit: 'screen', size: 2.85 }
      ],
      wallShift: -0.3,
      hero: { type: 'phone', src: F(IA, 'yuzu.mp4'), fit: 'screen' },
      gallery: [
        { title: 'Demo — the flow in each phase', layout: 'phones', items: [
          { type: 'phone', src: F(IA, 'olong-flow.mp4'), fit: 'screen', caption: 'Phase 1 — TEA+ Ô Long, form first' },
          { type: 'phone', src: F(IA, 'olong-dao-flow.mp4'), fit: 'screen', caption: 'Phase 2 — TEA+ Ô Long Đào, redesigned' },
          { type: 'phone', src: F(IA, 'yuzu.mp4'), fit: 'screen', caption: 'Phase 3 — TEA+ Trà Chanh-Yuzu' } ] },
        { title: 'Phase 3 — button states', layout: 'phones', items: [
          { type: 'phone', img: F(IA, '05_Nút Nhận Trà.jpg'), fit: 'screen', caption: 'Button state — Nhận trà ngay' },
          { type: 'phone', img: F(IA, '05_Nút Chỉ kết nối Wi-Fi.jpg'), fit: 'screen', caption: 'Button state — Chỉ kết nối Wi-Fi' }
        ] },
        { title: 'On the AWING blog — Trà Chanh-Yuzu × Circle K', layout: 'single', link: 'https://awing.vn/vi/media/news/voucher-tea-plus-tra-chanh-yuzu-circle-k', items: [
          { type: 'desktop', img: F(IA, 'yuzu-blog.jpg'), scroll: true, wide: true, caption: 'Nhận voucher đổi TEA+ Trà Chanh-Yuzu tại Circle K — awing.vn' }
        ] }
      ]
    },
    {
      id: 'mo-hop-mo-vi',
      accent: '#c8102e',
      extras: [{ face: 'ceil', img: F(TET, 'mockup-postcards.jpg'), ratio: 1.5 }],
      title: 'Mở hộp, Mở vị, Mở kết nối',
      kicker: 'Tết gift box · Wi-Fi interactive games',
      client: 'AWING — Lunar New Year 2026',
      year: '2026',
      tags: ['Packaging', 'Print', 'Interactive ads'],
      role: 'Graphic Designer — campaign line to print and screen: gift box and dieline, postcard set and four Wi-Fi mini-games.',
      deliverables: ['Gift box & dieline', 'Postcard set', '4 interactive captive-portal games'],
      challenge: 'Partner Tết gifts usually end up on a shelf. AWING wanted its gift to say something about the company: its Wi-Fi network reaches people in every region of Vietnam. The same story then had to run on that network for the millions of users logging in over Tết.',
      approach: 'Tết food changes from region to region, and AWING’s coverage runs through all of them. I used regional cuisine as the map of the campaign: opening the box becomes a journey from the North through the Centre to the South, the same journey AWING’s network makes across the country. The line gives one action, opening, that repeats in the lid, the postcards and the tap-to-play games, and the galloping horse of the year carries the momentum.',
      keyMessage: 'Mở hộp, Mở vị, Mở kết nối: from the North to the South, every taste of Tết, connected by AWING.',
      system: [
        { t: 'Gift box', d: 'The North-to-South story of Tết food, wrapped in red and cream with the horse in motion; opening it is the reveal.' },
        { t: 'Postcards', d: 'The journey told card by card, each with a word of intention for the year.' },
        { t: 'Wi-Fi mini-games', d: 'Đu xuân, Lì xì, Mã đáo and Đua ngựa về đích on the login page nationwide: one tap, then a lucky message before going online.' },
        { t: 'Shared kit', d: 'One palette and one horse illustration, so the partner gift and the public game read as one campaign about connecting the country.' }
      ],
      wall: [
        { type: 'frame', img: F(TET, 'thumbnail.jpg'), ratio: 3 / 2 },
        { type: 'phone', src: F(TET, 'madao.mp4'), fit: 'screen' }
      ],
      wall2: [
        { type: 'phone', src: F(TET, 'race.mp4'), fit: 'screen', size: 2.6 },
        { type: 'phone', src: F(TET, 'lixi.mp4'), fit: 'screen', size: 2.6 },
        { type: 'phone', src: F(TET, 'duxuan.mp4'), fit: 'screen', size: 2.6 }
      ],
      wall2Shift: 1.6,
      gallery: [
        { title: 'Interactive mini-games', layout: 'phones', items: ['madao.mp4', 'race.mp4', 'lixi.mp4', 'duxuan.mp4'].map(n => ({ type: 'phone', src: F(TET, n), fit: 'screen' })) },
        { title: 'Packaging & print', layout: 'masonry', items: ['thumbnail.jpg', 'mockup-postcards.jpg', 'box dieline.jpg'].map(n => ({ type: 'frame', img: F(TET, n) })) }
      ]
    },
    {
      id: 'interactive-ads',
      accent: '#ff7ab6',
      extras: [],
      title: 'Interactive Gamification',
      kicker: 'Rich-media mini-games',
      client: 'Garnier · OMO',
      year: '2025 – 2026',
      tags: ['Interactive', 'Gamification', 'Mobile'],
      role: 'Graphic Designer — user insight, game idea proposals, interaction flow and screen design; worked with AWING’s internal tech team on what the Wi-Fi format could deliver.',
      deliverables: ['Insight & concept proposals', 'Garnier — swipe-to-clean mini-game', 'OMO — confidence quiz', 'Screen UI & interaction flow', 'Tech hand-off: assets, timing, file weight'],
      challenge: 'Wi-Fi ads have a reputation problem: people want to get online, and an ad in the way feels like a toll. Garnier and OMO wanted more than a view. They wanted users to interact with the brand for a few seconds and leave with its promise in mind.',
      keyMessage: 'Turn the brand promise into one gesture the user plays with their thumb.',
      approach: 'People accept an ad that gives them something to do and resent one that only asks for attention, so each concept is a short game built on what the product actually promises. Garnier cleans, so the user swipes to clean a face. OMO is about confidence in the wash, so the user answers a quick quiz that ends on the brand’s answer. I proposed the ideas from the brand insight, designed the screens and flow, and worked with the internal tech team on screen count, animation and file weight so the game loaded fast on the login portal.',
      system: [
        { t: 'Insight', d: 'On the login page, people give a few seconds to an ad that is fun to touch.' },
        { t: 'Idea', d: 'One gesture per brand that proves its promise: swipe to clean, choose with confidence.' },
        { t: 'Flow', d: 'Hook, play, reveal, with the brand visible from frame one and a single call to action.' },
        { t: 'Tech fit', d: 'Screens, animation and file weight agreed with the internal tech team to balance creative ambition with load speed.' }
      ],
      wall: [
        { type: 'phone', src: F(IA, 'garnier.mp4'), fit: 'screen', size: 3.05 },
        { type: 'phone', src: F(IA, 'omo.mp4'), fit: 'screen', size: 3.05 }
      ],
      wallShift: -1.1,
      gallery: [
        { title: 'Live demos', layout: 'phones', items: [
          { type: 'phone', src: F(IA, 'garnier.mp4'), fit: 'screen', caption: 'Garnier — swipe-to-clean mini-game' },
          { type: 'phone', src: F(IA, 'omo.mp4'), fit: 'screen', caption: 'OMO — confidence quiz mini-game' }
        ] }
      ]
    },
    {
      id: 'ntt-signing',
      accent: '#5aa9e6',
      extras: [],
      title: 'AWING × NTT e-Asia Signing Ceremony',
      kicker: 'Event identity · Print',
      client: 'AWING & NTT e-Asia',
      year: '2024',
      tags: ['Event', 'Stage backdrop', 'Stationery'],
      role: 'Graphic Designer — event identity across stage backdrop, 3D stage plan, standees, invitation, programme and thank-you card.',
      deliverables: ['Stage backdrop & 3D stage plan', 'Welcome standees', 'Invitation, programme & thank-you card'],
      challenge: 'A strategic-investment signing between a Vietnamese ad-tech company and a Japanese group is formal and bilingual, and both sides read every detail. The materials had to feel calm and credible on stage and in hand.',
      approach: 'The message needed balance more than decoration. Both logos sit on equal footing over a soft blue gradient, and one skyline joins Hanoi landmarks with a modern city, so the partnership is drawn as a single line. That skyline is the thread guests follow from the invitation to the stage to the thank-you card.',
      keyMessage: 'Two companies, one horizon.',
      system: [
        { t: 'Stage backdrop', d: 'Skyline across the full width, the two logos centred and equal.' },
        { t: '3D stage plan', d: 'Backdrop, podium and signing table planned in 3D before anything was built.' },
        { t: 'Welcome standees', d: 'The skyline at eye level to greet guests at the door.' },
        { t: 'Invitation, programme & thank-you card', d: 'The same skyline in hand, so the story starts before the event and ends after it.' }
      ],
      wall: [
        { type: 'frame', img: F(NTT, 'event-2.jpg'), ratio: 2200 / 1467 },
        { type: 'frame', img: F(NTT, 'mockup-stationery.jpg'), ratio: 1.6 }
      ],
      gallery: [
        { title: 'Ceremony materials', layout: 'masonry', items: ['backdrop.jpg', 'event-3d-1.jpg', 'standees.jpg', 'mockup-stationery.jpg'].map(n => ({ type: 'frame', img: F(NTT, n) })) },
        { title: 'On the day', layout: 'single', items: [{ type: 'frame', img: F(NTT, 'event-2.jpg') }] }
      ]
    },
    {
      id: 'mma-booth',
      accent: '#ff3b30',
      extras: [],
      title: 'AWING Channel Booth — MMA',
      kicker: 'Booth design · Exhibition & tech conference',
      client: 'AWING at MMA Vietnam',
      year: '2025',
      tags: ['Booth', '3D', 'Brochure'],
      role: 'Graphic Designer — low-budget booth concept and 3D, reuse of existing screens and demo ads as the live phone display, and the bilingual brochure.',
      deliverables: ['3 × 3 m booth design', 'Live phone-screen demo', 'Bilingual brochure'],
      challenge: 'MMA Vietnam combines an exhibition with one of the country’s leading marketing-technology conferences. Between sessions, visitors walk a hall where every booth has a screen. AWING had a low budget and a few seconds as people passed to explain a location-based Wi-Fi channel and why it matters to them.',
      approach: 'A small budget ruled out a big build, so I worked with what AWING already had: its demo ads and screens, and the phone mockup from the brand guideline. Turned into a two-metre phone-shaped wall around a vertical screen, they became the visual tool that explains the product: visitors see a real AWING ad playing on a phone before they read a single word. The product is the architecture, and almost nothing had to be made from scratch.',
      keyMessage: 'Your ad, on the phone in their hand, right where they are.',
      system: [
        { t: 'Phone wall', d: 'The guideline’s mockup standard at human scale, readable from the aisle.' },
        { t: 'Live demo screen', d: 'An existing screen reused inside the phone, playing AWING’s demo ads exactly as they run on a handset.' },
        { t: 'Red floor & plinth', d: 'Brand colour on the ground to pull people off the aisle and into the booth, at minimal cost.' },
        { t: 'Brochure', d: 'Bilingual follow-up with numbers and QR codes for the conversation after the visit.' }
      ],
      wall: [
        { type: 'screen', src: F(MMA, 'booth-live.mp4'), ratio: 4 / 3 },
        { type: 'frame', img: F(MMA, 'dab1ae7e-fccc-4126-b1cc-615acd45861c.png'), ratio: 1536 / 1024, size: 2.9 }
      ],
      gallery: [
        { title: 'Booth', layout: 'masonry', items: [
          { type: 'frame', img: F(MMA, 'MMA booth.png') },
          { type: 'screen', src: F(MMA, 'booth-live.mp4'), ratio: 4 / 3 },
          { type: 'frame', img: F(MMA, 'booth-photo.jpg') },
          { type: 'frame', img: F(MMA, 'booth-live.jpg') }
        ] },
        { title: 'Brochure', layout: 'grid-2', items: [
          { type: 'frame', img: F(MMA, 'dab1ae7e-fccc-4126-b1cc-615acd45861c.png'), ratio: 1536 / 1024 },
          { type: 'frame', img: F(MMA, 'brochure.png'), ratio: 1754 / 1241 }
        ] }
      ]
    },
    {
      id: 'ads-motion',
      accent: '#ffb020',
      scene: 'tunnel',
      tunnel: motionFiles.map(p => ({ src: p, ratio: motionRatio(p) })),
      extras: [],
      title: 'Ads Motion',
      kicker: 'Motion design · Display ads',
      client: 'CGV · Coca-Cola · Samsung · Vinhomes · Geely · Grab & more',
      year: '2022 – 2026',
      tags: ['Motion', 'Display', '30+ brands'],
      role: 'Motion & Graphic Designer — storyboard, layout, animation and export for the Wi-Fi display format.',
      deliverables: [motionFiles.length + ' motion display ads', 'Brand-safe export specs', 'Portal-ready variants'],
      challenge: 'A Wi-Fi display ad gets about six seconds on a small screen, often with the sound off. In that window it has to land the brand, the offer and the action, for more than thirty brands that each arrive with their own guideline.',
      approach: 'Each brand keeps its own look; what stays constant is the structure. I storyboard every ad in three beats, hook, product, call to action, and decide which one line the viewer must remember before animating anything. Motion is there to lead the eye to that line.',
      keyMessage: 'Six seconds, sound off: the brand, the offer and the action still have to land.',
      system: [
        { t: 'Beat 1 — Hook', d: 'Brand on screen from the first frame, with movement that catches the eye.' },
        { t: 'Beat 2 — Product & offer', d: 'The one line to remember, set large enough to read at arm’s length.' },
        { t: 'Beat 3 — Action', d: 'A clear call to action held long enough to tap.' },
        { t: 'Delivery', d: 'Exported to the portal’s size and weight limits, with variants for each placement.' }
      ],
      wall: [
        { type: 'phone', src: F(MOT, 'Sprite.mp4'), fit: 'portal', ratio: 600 / 860 },
        { type: 'phone', src: F(MOT, 'Coke_Bàn ăn vượt thời gian.mp4'), fit: 'portal', ratio: 600 / 860 }
      ],
      gallery: [
        { title: 'On device', layout: 'phones', items: [
          ['Coke_Bàn ăn vượt thời gian.mp4', 'Coca-Cola'], ['Samsung_Galaxy Fold 5.mp4', 'Samsung'], ['CGV_Liên minh siêu thú.mp4', 'CGV'],
          ['EX2_2.mp4', 'Geely EX2'], ['MIK cityon_1.mp4', 'MIK Group']
        ].map(([n, c]) => ({ type: 'phone', src: F(MOT, n), fit: 'portal', ratio: 600 / 860, caption: c })) },
        { title: 'All motion ads', layout: 'motion', items: motionFiles.map(p => ({ type: 'frame', src: p, ratio: motionRatio(p) })) }
      ]
    },
    {
      id: 'on-media-channel',
      accent: '#2f80ff',
      scene: 'columns',
      columns: { img: F(OMC, 'AWING business wall.jpg'), cols: 6, rows: 7, w: 1306, h: 1522 },
      extras: [{ face: 'ceil', src: F(OMC, 'weather ads 1.mp4'), ratio: 1 }, { face: 'floor', img: F(OMC, '785146436_1687087582809009_3933468483149382995_n.jpg'), ratio: 1 }],
      title: 'AWING On-media Channel',
      kicker: 'Brand direction · Social & owned media',
      client: 'AWING — Facebook, LinkedIn, Zalo OA, website blog',
      year: '2025 – 2026',
      tags: ['Brand direction', 'Social', 'Content system'],
      role: 'Graphic Designer — visual direction for AWING’s owned channels (Facebook, LinkedIn, Zalo OA and the website blog), keeping every post on the brand guideline; templates, explainer series and motion posts.',
      deliverables: ['Product launch series', 'Launch teasers & motion posts', 'Templates for Facebook, LinkedIn, Zalo OA & blog', 'Social content wall'],
      challenge: 'AWING publishes on Facebook, LinkedIn, Zalo OA and its website blog, each with its own format and reader. As AWING launched new products, each launch had to be explained clearly in crowded feeds while the brand still looked like one company on every channel.',
      approach: 'Consistency across channels comes from rules, not from copying one post everywhere. I built the channel look on the brand guideline and gave product launches one visual world: a blue gradient sky where each post makes a single point and a real phone screen shows the ad doing it. Weather-based ads were one of those launches; the same frame carries every new product. A separate red system handles news and numbers, and short motion loops show each product working in a few seconds.',
      keyMessage: 'Every AWING launch, explained one clear idea at a time, in one recognisable look.',
      system: [
        { t: 'Channel rules', d: 'One set of templates adapted per platform: Facebook, LinkedIn, Zalo OA and blog covers, all built on the brand guideline from Room 01.' },
        { t: 'Product launch series', d: 'One idea per post in the blue sky world, with the phone screen as proof; weather-based ads is one launch among several.' },
        { t: 'Announcements & numbers', d: 'A separate red system, so news never gets mistaken for an explainer.' },
        { t: 'Motion loops', d: 'Each product shown working in a short loop.' },
        { t: 'Content wall', d: 'Seen together, every post reads as one channel.' }
      ],
      wall: [
        { type: 'frame', src: F(OMC, 'weather ads 1.mp4'), ratio: 1 },
        { type: 'frame', img: F(OMC, '777327862_1680666336784467_8691854386663964621_n.jpg'), ratio: 1638 / 2048 }
      ],
      gallery: [
        { title: 'Motion posts', layout: 'grid-2', items: all(OMC, '.mp4').map(p => ({ type: 'frame', src: p, ratio: 1 })) },
        { title: 'Product launch series', layout: 'masonry', items: all(OMC, '.jpg').filter(p => !/business wall/.test(p)).map(p => ({ type: 'frame', img: p })) },
        { title: 'Content wall', layout: 'single', items: [{ type: 'frame', img: F(OMC, 'AWING business wall.jpg') }] }
      ]
    }
  ];
})();
