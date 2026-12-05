// 결락 사이트 v10 · 낮 하늘 — 장면·핫스팟 데이터
// 이미지: assets/pc/<id>.webp (16:9), assets/mo/<id>.webp (9:16, 있을 때만)
// 핫스팟 좌표: x,y = 16:9 플레이트 기준 %, mx,my = 9:16 플레이트 기준 % (모바일 이미지가 없으면 x,y를 그대로 씀)
// 장면 교체: 같은 id로 webp만 바꿔 넣으면 된다
window.GY = {
  MO: ['g_rose','g_arch','g_toplaza','w2','w3','w4','w5','w6','w7','w8','w9','m1','m2','m3','m4','m5','b1','b2','b3','gm1','gm4','gd1','gd4','y4','y5','y6','f1','f2','f3','e1','e2','e4','e5','e6','e7','e8','e9','e10','sp_b14','m3a','m3b','m3c','m6','w4v','gd5j','sp_b20v'],

  // tr = 이 컷에서 다음 컷으로 넘어가는 방식 (x,y = 통과 지점)
  TRACKS: {
    main: { name: '정원', cuts: [
      { id:'k1', code:'K1', title:'열쇠구멍 헤지', tr:{t:'arch', x:50, y:44, w:12, h:38} },
      { id:'k1b', code:'G1', title:'체커 정원길', tr:{t:'zoom', x:50, y:52} },
      { id:'g_maze', code:'G2', title:'장미 미로 · 토피어리', tr:{t:'wipe', dir:1} },
      { id:'g_rose', code:'G3', title:'장미길 끝의 괘종시계', tr:{t:'clock', x:50, y:45} },
      { id:'g_fork', code:'G4', title:'갈림길', tr:{t:'zoom', x:50, y:50},
        hs:[{x:22, y:46, label:'비밀문', sub:'노란 전시실로', go:'yellow'}] },
      { id:'g_chess', code:'G5', title:'체스 정원', tr:{t:'arch', x:50, y:55, w:30, h:60},
        hs:[{x:16, y:52, label:'숲 쪽 샛길', sub:'잃어버린 시간의 숲', go:'forest'}] },
      { id:'g_arch', code:'G6', title:'장미 아치', tr:{t:'zoom', x:50, y:55} },
      { id:'g_toplaza', code:'G7', title:'광장 앞', tr:{t:'zoom', x:50, y:48} },
      { id:'hub', code:'H', title:'분수 체스 광장', hub:true, fx:[{k:'fountain'},{k:'jellies', at:'hub'}] },
    ]},

    water: { name: '수면', from:'분수', cuts: [
      { id:'x_water', code:'W0', title:'물길 입구', tr:{t:'dive'}, fx:[{k:'ripple'}] },
      { id:'w2', code:'B19', title:'수면 갈림길 · 미끄럼틀', tr:{t:'zoom', x:24, y:55}, fx:[{k:'ripple'}] },
      { id:'w3', code:'B09', title:'미끄럼틀 입구', tr:{t:'zoom', x:52, y:42} },
      { id:'w4', code:'B10', title:'역류 터널', tr:{t:'zoom', x:50, y:45}, fx:[{k:'rush'}] },
      { id:'w4v', code:'B10→B16', title:'미끄럼틀 · 물보라 착지', vid:'slide_landing', once:true, tr:{t:'flash'} },
      { id:'w5', code:'B16', title:'물보라 착지', tr:{t:'fade'}, fx:[{k:'splash'}] },
      { id:'w6', code:'A4', title:'UFO TV탑 허브', tr:{t:'wipe', dir:1},
        hs:[{x:11, y:46, mx:20, my:46, label:'빨래방', sub:'세탁기 · 젤리', go:'laundry'},
            {x:90, y:46, mx:80, my:48, label:'굿즈샵', sub:'카트 · 진열대', go:'goods', at:5},
            {x:66, y:44, mx:66, my:40, label:'회전목마', sub:'젤리랑 같이 돌기', go:'goods', at:10},
            {x:50, y:9, mx:50, my:12, label:'우주선', sub:'정거장까지 날아가기', go:'ship'},
            {x:34, y:62, mx:35, my:62, label:'오락실', sub:'태준이 쾅쾅', go:'game', at:2}] },
      { id:'w7', code:'W6', title:'젤리 광장 · 비눗방울', bubbles:true, tr:{t:'wipe', dir:1}, fx:[{k:'jellies', at:'w7'}] },
      { id:'w8', code:'W7', title:'버섯 정원 · 멤버들', tr:{t:'whip'} },
      { id:'w_g8', code:'G8', title:'버섯 피크닉 TV', tr:{t:'fade'},
        hs:[{x:66, y:55, label:'피크닉 TV', sub:'MV는 공개 후 이 자리에', toast:'MV 준비 중이에요. 유튜브 흑묘령 채널에 먼저 올라가요.'}] },
      { id:'w9', code:'W8', title:'버섯 수로', fx:[{k:'ripple'}], end:{label:'정거장으로', go:'ending'} },
    ]},

    laundry: { name: '빨래방', from:'UFO TV탑', cuts: [
      { id:'ld_a1', code:'A1', title:'잠긴 빨래방', tr:{t:'fade'}, fx:[{k:'drums'},{k:'ripple'}] },
      { id:'ld_b5', code:'B5', title:'빨래방 · 젤리 물놀이', tr:{t:'wipe', dir:1}, fx:[{k:'drums'}] },
      { id:'ld_l1', code:'L1', title:'세탁기 콕콕', tr:{t:'fade'} },
      { id:'ld_l2', code:'L2', title:'인형이 쏟아짐', end:{label:'UFO TV탑으로', go:'water', at:6} },
    ]},

    ship: { name: '우주선', from:'UFO TV탑', cuts: [
      { id:'sp_b14', code:'B14', title:'우주선 안', tr:{t:'fade'} },
      { id:'sp_b20v', code:'B20→B06', title:'우주선 출발 · 정거장까지', vid:'spaceship_station', once:true, tr:{t:'fade'} },
      { id:'e1', code:'B06', title:'민트 정거장 도착', end:{label:'열차 타기', go:'ending', at:2} },
    ]},

    music: { name: 'MUSIC', from:'유리 돔', cuts: [
      { id:'x_music', code:'P01', title:'유리 돔', tr:{t:'arch', x:50, y:55, w:18, h:40} },
      { id:'m1', code:'P02', title:'낮 온실', tr:{t:'zoom', x:52, y:62}, fx:[{k:'notes'}],
        hs:[{x:36, y:60, mx:25, my:58, label:'축음기', sub:'《장마의 잔향》 트랙', panel:'album'}] },
      { id:'m2', code:'P04', title:'건반', tr:{t:'fade'}, fx:[{k:'notes', n:5}],
        hs:[{x:30, y:72, mx:30, my:62, label:'건반', sub:'Intro 듣기', play:0}] },
      { id:'m3a', code:'P05', title:'능소화 축음기', tr:{t:'wipe', dir:1}, bloom:['m3a','m3b','m3c'], fx:[{k:'notes', n:4}],
        hs:[{x:30, y:44, mx:35, my:42, label:'능소화', sub:'눌러서 피우기', bloomGo:true},
            {x:66, y:62, mx:62, my:66, label:'앨범', sub:'트랙 리스트', panel:'album'}] },
      { id:'m4', code:'P06', title:'창가 감상', tr:{t:'fade'},
        hs:[{x:50, y:42, mx:50, my:40, label:'창가', sub:'감상 모드', listen:true}] },
      { id:'m5', code:'P03', title:'밤 공연', tr:{t:'fade'}, fx:[{k:'notes', n:6}],
        hs:[{x:52, y:65, mx:50, my:60, label:'피아노', sub:'트랙 리스트', panel:'album'}] },
      { id:'m6', code:'ST', title:'밴드 무대', vid:'loop_stage' },
    ]},

    members: { name: 'MEMBERS', from:'거울', cuts: [
      { id:'x_members', code:'M00', title:'거울 문', tr:{t:'mirror', x:46, y:60, w:12, h:30} },
      { id:'b1', code:'M01', title:'금문 거울', vid:'mirror_portal', once:true, tr:{t:'mirror', x:50, y:48, w:14, h:34} },
      { id:'b2', code:'M02', title:'조각상 홀 · 네 개의 받침대', tr:{t:'fade'},
        hs:[
          {x:24.5, y:62, mx:15, my:57, label:'백합', sub:'문태준', panel:'member:taejun'},
          {x:41.5, y:62, mx:37, my:57, label:'수국', sub:'하진우', panel:'member:jinwoo'},
          {x:58, y:62, mx:63, my:57, label:'동백', sub:'채유성', panel:'member:yuseong'},
          {x:75, y:62, mx:85, my:57, label:'능소화', sub:'채류현', panel:'member:ryuhyeon'},
        ] },
      { id:'mb_m1', code:'M1', title:'백합 · 이끼 동굴의 조각', tr:{t:'fade'}, fx:[{k:'motes', c:'#F2EFE6'}],
        hs:[{x:52, y:40, label:'문태준', sub:'백합 · 프로필', panel:'member:taejun'}] },
      { id:'mb_m2', code:'M2', title:'수국 · 체스판에 박힌 조각', tr:{t:'fade'}, fx:[{k:'motes', c:'#9FB0F0'}],
        hs:[{x:50, y:38, label:'하진우', sub:'수국 · 프로필', panel:'member:jinwoo'}] },
      { id:'mb_m3', code:'M3', title:'동백 · 벽에 박힌 조각', tr:{t:'fade'}, fx:[{k:'motes', c:'#F2A3B8'}],
        hs:[{x:30, y:40, label:'채유성', sub:'동백 · 프로필', panel:'member:yuseong'}] },
      { id:'mb_m4', code:'M4', title:'능소화 · 물에 잠긴 조각', tr:{t:'fade'}, fx:[{k:'motes', c:'#F3A070'},{k:'ripple'}],
        hs:[{x:46, y:40, label:'채류현', sub:'능소화 · 프로필', panel:'member:ryuhyeon'}] },
      { id:'mb_t4', code:'T4', title:'네 사람의 조각', tr:{t:'fade'}, fx:[{k:'motes', c:'#F3EFE6'}] },
      { id:'b3', code:'M03', title:'받침대 · 달',
        hs:[{x:50, y:65, mx:50, my:62, label:'받침대', sub:'네 사람 보기', panel:'member:taejun'}] },
    ]},

    game: { name: 'GAME', from:'헤지 문', cuts: [
      { id:'x_game', code:'GM0', title:'헤지 벽의 작은 문', tr:{t:'crt', x:69, y:61} },
      { id:'gm1', code:'GM1', title:'오락실 입구', tr:{t:'wipe', dir:1} },
      { id:'ga_b2', code:'B2', title:'핀볼 통로 · 젤리들이 따라옴', tr:{t:'fade'} },
      { id:'ga_r2', code:'R2', title:'태준이 쾅쾅', tr:{t:'craneUp'},
        hs:[{x:22, y:30, label:'게임기', sub:'꽃길 건너기', game:true}] },
      { id:'gm3', code:'GM3', title:'오락실 전경 · 메자닌', tr:{t:'fade'}, fx:[{k:'ripple'}],
        hs:[{x:59, y:50, mx:50, my:50, label:'인형뽑기', sub:'멤버 젤리 뽑기', claw:true}] },
      { id:'gm4', code:'GM4', title:'게임 섬',
        hs:[{x:70, y:40, mx:50, my:40, label:'결락 섬', sub:'멤버들이랑 놀기', island:'picnic'}] },
    ]},

    goods: { name: 'GOODS', from:'미끄럼틀', cuts: [
      { id:'w3', code:'B09', title:'미끄럼틀 입구', tr:{t:'zoom', x:52, y:42} },
      { id:'w4', code:'B10', title:'역류 터널', tr:{t:'zoom', x:50, y:45}, fx:[{k:'rush'}] },
      { id:'w4v', code:'B10→B16', title:'미끄럼틀 · 물보라 착지', vid:'slide_landing', once:true, tr:{t:'flash'} },
      { id:'w5', code:'B16', title:'물보라 착지', tr:{t:'fade'}, fx:[{k:'splash'}] },
      { id:'w6', code:'A4', title:'UFO TV탑 · 굿즈샵 쪽', tr:{t:'zoom', x:90, y:48} },
      { id:'gd2', code:'W23', title:'굿즈샵 앞 · 카트 행렬', tr:{t:'zoom', x:40, y:45} },
      { id:'gd_b3', code:'B3', title:'굿즈샵 · 젤리들', tr:{t:'fade'} },
      { id:'gd3', code:'S5', title:'빈 진열대', tr:{t:'wipe', dir:1},
        hs:[{x:24, y:45, label:'진열대', sub:'굿즈 보기', panel:'goods'}] },
      { id:'gd_r4', code:'R4', title:'뽑기 · 쏟아진 젤리', tr:{t:'fade'}, fx:[{k:'shakeAll'}] },
      { id:'gd4', code:'GD4', title:'회전목마 · 정거장 길', tr:{t:'fade'} },
      { id:'gd5j', code:'GD5', title:'회전목마 · 젤리들이 탔어', vid:'carousel_jellies', tr:{t:'fade'} },
      { id:'gd5a', code:'GD5', title:'회전목마 · 젤리랑 같이', seasons:['gd5a','gd5b','gd5c','gd5d'], tr:{t:'fade'}, fx:[{k:'carousel'}],
        hs:[{x:50, y:22, label:'회전목마', sub:'계절 바꾸기', season:true}] },
      { id:'gd_w1', code:'W1', title:'연못에서 데굴', end:{label:'정거장으로', go:'ending'} },
    ]},

    yellow: { name: '노란 전시실', from:'비밀문', cuts: [
      { id:'y1', code:'YA1', title:'비밀문 · 노란 명화의 방', tr:{t:'wipe', dir:1} },
      { id:'y2', code:'YA2', title:'커튼 복도', tr:{t:'arch', x:80, y:55, w:10, h:50} },
      { id:'y3', code:'YA3', title:'무대 분장실', tr:{t:'fade'} },
      { id:'y4', code:'DR01', title:'드레스룸', tr:{t:'fade'} },
      { id:'y5', code:'ST01', title:'닫힌 커튼', tr:{t:'curtain'},
        hs:[{x:50, y:42, mx:50, my:40, label:'커튼', sub:'열기', next:true}] },
      { id:'y6', code:'ST02', title:'무대 · 네 사람이 설 자리', tr:{t:'clock', x:50, y:50} },
      { id:'y7', code:'YC4', title:'시계 벽 · 미로로 돌아가는 길', end:{label:'미로로 돌아가기', go:'main', at:2} },
    ]},

    forest: { name: '시간의 숲', from:'샛길', cuts: [
      { id:'f1', code:'F01', title:'숲 입구', tr:{t:'zoom', x:50, y:45} },
      { id:'f2', code:'F02', title:'잃어버린 시간의 숲', vid:'lost_forest', tr:{t:'fade'} },
      { id:'f3', code:'F03', title:'멈춘 회중시계와 카드', end:{label:'광장으로', go:'main', at:8} },
    ]},

    ending: { name: '연리지', from:'정거장', cuts: [
      { id:'e1', code:'T20', title:'민트 정거장', tr:{t:'fade'} },
      { id:'st_k5', code:'K5', title:'굿즈 든 젤리들', tr:{t:'zoom', x:57, y:52}, fx:[{k:'ripple'}] },
      { id:'e2', code:'T21', title:'열차 안', tr:{t:'fade'} },
      { id:'st_g1', code:'G1', title:'쏟아지는 곰젤리', tr:{t:'zoom', x:50, y:48} },
      { id:'st_g10', code:'G10', title:'눈 오는 객차', tr:{t:'fade'} },
      { id:'e3', code:'T23', title:'보랏빛 시간 경계 · 연리지 문', vid:'train_yeonriji', once:true, tr:{t:'fade'} },
      { id:'e4', code:'B07', title:'열차 문 너머', tr:{t:'arch', x:50, y:50, w:16, h:40} },
      { id:'e5', code:'YL01', title:'천 년의 문턱', tr:{t:'fade'} },
      { id:'e6', code:'YL02', title:'등불 돌길', tr:{t:'zoom', x:50, y:50}, fx:[{k:'ripple'}] },
      { id:'e7', code:'YL03', title:'연리지', tr:{t:'fade'} },
      { id:'e8', code:'YL04', title:'마지막 문 · 묵연', tr:{t:'arch', x:50, y:55, w:10, h:30} },
      { id:'e9', code:'YL05', title:'문 안쪽', tr:{t:'fade'} },
      { id:'e10', code:'YL06', title:'내원', end:{label:'처음으로', go:'main', at:0}, outro:true },
    ]},
  },

  // 허브 게이트 (hub 플레이트 16:9 기준 %, 세로 화면은 mx,my = 같은 플레이트에서 화면 안에 들어오는 위치)
  GATES: {
    water:   { label:'WATER', ko:'수면', sub:'분수 수반', x:50, y:79, mx:50, my:80, tr:'pool' },
    music:   { label:'MUSIC', ko:'유리 돔', sub:'음악 · 작업물', x:82, y:24, mx:57, my:20, tr:'dome' },
    game:    { label:'GAME', ko:'헤지 문', sub:'오락실 · 게임 섬', x:17, y:52, mx:42, my:56, tr:'crt' },
    members: { label:'MEMBERS', ko:'거울', sub:'멤버 프로필', x:46, y:40, mx:46, my:36, tr:'mirror' },
    goods:   { label:'GOODS', ko:'미끄럼틀', sub:'굿즈샵 · 회전목마', x:81, y:52, mx:57, my:64, tr:'spin' },
  },
  NAV: ['music','members','game','goods','water'],
  ISLAND: true,

  // 꽃 순서: 류현이 마지막
  MEMBERS: {
    taejun:   { ko:'문태준', en:'MOON TAEJUN', role:'리더 · 드럼', h:'195', flower:'백합', fc:'#F2EFE6', id:'b2', line:'물 아래의 자신을 내려다보는 사람. 묵묵한 겉과 달리 안쪽은 늘 흔들린다.', story:'《파문의 안쪽》' },
    jinwoo:   { ko:'하진우', en:'HA JINWOO', role:'키보드', h:'189', flower:'수국', fc:'#7C8FD6', line:'빛나는 나비를 따라 얕은 수면 위를 뛰는 사람.', story:'《수면의 빛》' },
    yuseong:  { ko:'채유성', en:'CHAE YUSEONG', role:'기타 · 보컬', h:'190', flower:'동백', fc:'#BE1E4A', line:'하늘을 올려다보면 꽃이 통째로 떨어진다. 빛나기 전에 지는 아름다움.', story:'《낙화》' },
    ryuhyeon: { ko:'채류현', en:'CHAE RYUHYEON', role:'보컬 · 베이스', h:'188', flower:'능소화', fc:'#E8743B', line:'심연으로 천천히 내려가는 사람. 닿을 듯 닿지 않는 물속.', story:'개인편 제목 미정' },
  },
  ORDER: ['taejun','jinwoo','yuseong','ryuhyeon'],

  // 《장마의 잔향》 — 사이트는 미리듣기(30초)만. 정식 유통은 Ditto
  ALBUM: [
    { n:'01', t:'Intro', f:'audio/00_intro_pv.mp3' },
    { n:'02', t:'Crescent Scar' },
    { n:'03', t:'능소화' },
    { n:'04', t:'Amnesia', f:'audio/03_amnesia_pv.mp3' },
    { n:'05', t:'상사화', f:'audio/05_sangsahwa_pv.mp3' },
    { n:'06', t:'Rewind', f:'audio/06_rewind_preview30.mp3' },
    { n:'07', t:'결로', f:'audio/02_gyeolro_pv.mp3' },
    { n:'08', t:'잔불' },
    { n:'09', t:'연소' },
    { n:'10', t:'치자 · Hidden', f:'audio/07_chija_pv.mp3' },
  ],
  EXTRA: [
    { n:'EV', t:'Soda Pop', f:'audio/06_sodapop_pv.mp3' },
    { n:'EV', t:'첫눈이 오면', f:'audio/08_firstsnow_pv.mp3' },
  ],
};
