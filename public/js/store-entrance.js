(()=>{'use strict';
const root=document.createElement('div');root.id='storeLaunch';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.innerHTML="<div id=\"storeCurtain\"></div><svg id=\"storeFX\" xmlns=\"http://www.w3.org/2000/svg\"></svg><svg id=\"storeFlightWordmark\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-60 -190 5603 960\"></svg><div id=\"storeSurface\"><div id=\"storeViewport\"><iframe id=\"storeFrame\" title=\"犬笠商城\" allow=\"\" referrerpolicy=\"same-origin\"></iframe></div><svg id=\"storeProxyLogo\" viewBox=\"-60 -190 5603 960\" aria-hidden=\"true\"></svg></div><div id=\"storeRing\"></div><div id=\"storeOrb\"></div><div id=\"storeVeil\"></div><div id=\"storeWave\"></div><div id=\"storeStage\"><svg id=\"storeWordmark\" viewBox=\"-60 -190 5603 960\"><defs><clipPath id=\"store-tBt\"><rect x=\"3766.0560302734375\" y=\"204\" width=\"436\" height=\"700\" /></clipPath></defs><defs><clipPath id=\"store-tBr\"><path d=\"M4622.0560302734375 182H4982.4L4797.4 740H4622.0560302734375Z\" /></clipPath></defs><clipPath id=\"store-tBs\"><rect x=\"4622.0560302734375\" y=\"182\" width=\"209.9991271972658\" height=\"780\" /></clipPath><g class=\"glyph\" data-index=\"0\"><path fill=\"#111214\" d=\"M0 700V204H99.99920654296875V700.0Z\" /></g><g class=\"glyph\" data-index=\"1\"><path fill=\"#111214\" d=\"M187.99920654296875 700V204H274.87213134765625L283.97552490234375 282.91949462890625H287.97552490234375Q313.423828125 241.0 355.1479797363281 216.5Q396.87213134765625 192.0 456.7916259765625 192.0Q515.2628173828125 192.0 558.2628173828125 216.41949462890625Q601.2628173828125 240.8389892578125 624.4869689941406 290.1665344238281Q647.7111206054688 339.49407958984375 647.7111206054688 413.677978515625V700.0H547.8958129882812V423.7813720703125Q547.8958129882812 351.562744140625 517.3784484863281 314.3097839355469Q486.861083984375 277.05682373046875 427.25177001953125 277.05682373046875Q387.01025390625 277.05682373046875 355.6250915527344 296.6775817871094Q324.23992919921875 316.29833984375 306.1191711425781 353.03985595703125Q287.9984130859375 389.7813720703125 287.9984130859375 443.3677978515625V700.0Z\" /></g><g class=\"glyph\" data-index=\"2\"><path fill=\"#111214\" d=\"M916.918701171875 712.0Q858.6314086914062 712.0 815.947509765625 687.6724548339844Q773.2636108398438 663.3449096679688 749.6314086914062 613.9254150390625Q725.9992065429688 564.5059204101562 725.9992065429688 490.322021484375V204H825.8145141601562V480.2186279296875Q825.8145141601562 552.437255859375 856.3318786621094 589.6902160644531Q886.8492431640625 626.9431762695312 946.4585571289062 626.9431762695312Q986.8839721679688 626.9431762695312 1018.1771850585938 607.3224182128906Q1049.4703979492188 587.70166015625 1067.5911560058594 550.5520935058594Q1085.7119140625 513.4025268554688 1085.7119140625 460.6322021484375V204.0H1185.7111206054688V700.0H1098.8381958007812L1089.7348022460938 621.6322021484375H1085.7348022460938Q1061.2864990234375 662.3677978515625 1019.154296875 687.1838989257812Q977.0220947265625 712.0 916.918701171875 712.0Z\" /></g><g class=\"glyph\" data-index=\"3\"><path fill=\"#111214\" d=\"M1590.4356689453125 700.0 1357.159423828125 427.0 1566.06787109375 204.0H1686.9060668945312L1439.0899658203125 465.27545166015625L1438.9060668945312 390.56353759765625L1716.5611572265625 700.0ZM1272.9992065429688 700V0H1372.9984130859375V700.0Z\" /></g><g class=\"glyph\" data-index=\"4\"><path fill=\"#111214\" d=\"M1921.976318359375 712.0Q1862.976318359375 712.0 1823.5280151367188 691.2758483886719Q1784.0797119140625 670.5516967773438 1765.0394592285156 635.8275451660156Q1745.9992065429688 601.1033935546875 1745.9992065429688 560.1033935546875Q1745.9992065429688 510.75848388671875 1771.5797119140625 475.8504333496094Q1797.1602172851562 440.9423828125 1845.476318359375 422.0745849609375Q1893.7924194335938 403.206787109375 1961.9992065429688 403.206787109375H2093.0568237304688Q2093.0568237304688 357.884765625 2079.5280151367188 328.3674011230469Q2065.9992065429688 298.85003662109375 2040.0220947265625 284.5453796386719Q2014.0449829101562 270.24072265625 1976.8839721679688 270.24072265625Q1931.1941528320312 270.24072265625 1897.7687377929688 292.85003662109375Q1864.3433227539062 315.4593505859375 1856.89501953125 362.677978515625H1756.7348022460938Q1762.5509033203125 308.49407958984375 1792.3267517089844 270.5745849609375Q1822.1026000976562 232.65509033203125 1869.889892578125 212.32754516601562Q1917.6771850585938 192.0 1977.06787109375 192.0Q2048.2517700195312 192.0 2096.498809814453 216.94830322265625Q2144.745849609375 241.8966064453125 2168.9009399414062 287.3046569824219Q2193.0560302734375 332.71270751953125 2193.0560302734375 395.0V700.0H2109.9992065429688L2099.976318359375 617.3906860351562H2095.976318359375Q2081.6085205078125 641.0228881835938 2063.016571044922 658.6550903320312Q2044.4246215820312 676.2872924804688 2022.5165710449219 687.9194946289062Q2000.6085205078125 699.5516967773438 1975.2004699707031 705.7758483886719Q1949.7924194335938 712.0 1921.976318359375 712.0ZM1946.3551635742188 630.5177612304688Q1981.0449829101562 630.5177612304688 2007.4703979492188 617.6728515625Q2033.8958129882812 604.8279418945312 2052.24072265625 582.58642578125Q2070.5856323242188 560.3449096679688 2080.533935546875 532.0631408691406Q2090.4822387695312 503.7813720703125 2091.4017333984375 473.7237548828125H1971.5737915039062Q1928.274658203125 473.7237548828125 1901.4928894042969 484.0284118652344Q1874.7111206054688 494.33306884765625 1862.9064636230469 512.3101806640625Q1851.101806640625 530.2872924804688 1851.101806640625 553.7127075195312Q1851.101806640625 577.322021484375 1862.5903625488281 594.7071838378906Q1874.0789184570312 612.0923461914062 1895.4640808105469 621.3050537109375Q1916.8492431640625 630.5177612304688 1946.3551635742188 630.5177612304688Z\" /></g><g class=\"glyph\" data-index=\"5\"><path fill=\"#111214\" d=\"M2469.1483764648438 712.0Q2407.9415893554688 712.0 2359.7462463378906 691.0402526855469Q2311.5509033203125 670.0805053710938 2282.4992065429688 632.3046569824219Q2253.447509765625 594.52880859375 2246.9992065429688 544.0805053710938H2348.2628173828125Q2353.89501953125 566.8737182617188 2367.5674743652344 587.9830322265625Q2381.2399291992188 609.0923461914062 2406.441192626953 622.437255859375Q2431.6424560546875 635.7821655273438 2469.2288818359375 635.7821655273438Q2502.4703979492188 635.7821655273438 2523.6314086914062 626.20166015625Q2544.7924194335938 616.6211547851562 2555.280975341797 600.7762451171875Q2565.76953125 584.9313354492188 2565.76953125 566.322021484375Q2565.76953125 542.52880859375 2551.5970764160156 528.1838989257812Q2537.4246215820312 513.8389892578125 2510.487762451172 503.4423828125Q2483.5509033203125 493.0457763671875 2446.7576904296875 482.7813720703125Q2416.0220947265625 473.7813720703125 2384.194549560547 463.3733215332031Q2352.3670043945312 452.96527099609375 2326.1314086914062 437.8733215332031Q2299.8958129882812 422.7813720703125 2283.936065673828 398.59747314453125Q2267.976318359375 374.41357421875 2267.976318359375 338.0457763671875Q2267.976318359375 297.12628173828125 2290.6199645996094 264.1148376464844Q2313.2636108398438 231.1033935546875 2355.3267517089844 211.55169677734375Q2397.389892578125 192.0 2455.1483764648438 192.0Q2537.4585571289062 192.0 2588.8780517578125 231.64364624023438Q2640.2975463867188 271.28729248046875 2648.6653442382812 344.735595703125H2551.8729248046875Q2547.505126953125 307.884765625 2522.2119140625 288.14324951171875Q2496.918701171875 268.4017333984375 2454.332275390625 268.4017333984375Q2411.8263549804688 268.4017333984375 2389.1653442382812 286.2868957519531Q2366.5043334960938 304.17205810546875 2366.5043334960938 330.677978515625Q2366.5043334960938 348.8389892578125 2378.5962829589844 360.8275451660156Q2390.688232421875 372.81610107421875 2416.176788330078 381.58050537109375Q2441.6653442382812 390.34490966796875 2480.0907592773438 402.24151611328125Q2528.4814453125 416.24151611328125 2570.6250915527344 432.87371826171875Q2612.7687377929688 449.50592041015625 2639.176788330078 477.00592041015625Q2665.5848388671875 504.50592041015625 2665.5848388671875 552.6093139648438Q2666.5848388671875 598.9771118164062 2642.3492431640625 635.02880859375Q2618.1136474609375 671.0805053710938 2574.1424560546875 691.5402526855469Q2530.1712646484375 712.0 2469.1483764648438 712.0Z\" /></g><g class=\"glyph\" data-index=\"6\"><path fill=\"#111214\" d=\"M2895.976318359375 712.0Q2836.976318359375 712.0 2797.5280151367188 691.2758483886719Q2758.0797119140625 670.5516967773438 2739.0394592285156 635.8275451660156Q2719.9992065429688 601.1033935546875 2719.9992065429688 560.1033935546875Q2719.9992065429688 510.75848388671875 2745.5797119140625 475.8504333496094Q2771.1602172851562 440.9423828125 2819.476318359375 422.0745849609375Q2867.7924194335938 403.206787109375 2935.9992065429688 403.206787109375H3067.0568237304688Q3067.0568237304688 357.884765625 3053.5280151367188 328.3674011230469Q3039.9992065429688 298.85003662109375 3014.0220947265625 284.5453796386719Q2988.0449829101562 270.24072265625 2950.8839721679688 270.24072265625Q2905.1941528320312 270.24072265625 2871.7687377929688 292.85003662109375Q2838.3433227539062 315.4593505859375 2830.89501953125 362.677978515625H2730.7348022460938Q2736.5509033203125 308.49407958984375 2766.3267517089844 270.5745849609375Q2796.1026000976562 232.65509033203125 2843.889892578125 212.32754516601562Q2891.6771850585938 192.0 2951.06787109375 192.0Q3022.2517700195312 192.0 3070.498809814453 216.94830322265625Q3118.745849609375 241.8966064453125 3142.9009399414062 287.3046569824219Q3167.0560302734375 332.71270751953125 3167.0560302734375 395.0V700.0H3083.9992065429688L3073.976318359375 617.3906860351562H3069.976318359375Q3055.6085205078125 641.0228881835938 3037.016571044922 658.6550903320312Q3018.4246215820312 676.2872924804688 2996.516571044922 687.9194946289062Q2974.6085205078125 699.5516967773438 2949.200469970703 705.7758483886719Q2923.7924194335938 712.0 2895.976318359375 712.0ZM2920.3551635742188 630.5177612304688Q2955.0449829101562 630.5177612304688 2981.4703979492188 617.6728515625Q3007.8958129882812 604.8279418945312 3026.24072265625 582.58642578125Q3044.5856323242188 560.3449096679688 3054.533935546875 532.0631408691406Q3064.4822387695312 503.7813720703125 3065.4017333984375 473.7237548828125H2945.5737915039062Q2902.274658203125 473.7237548828125 2875.492889404297 484.0284118652344Q2848.7111206054688 494.33306884765625 2836.906463623047 512.3101806640625Q2825.101806640625 530.2872924804688 2825.101806640625 553.7127075195312Q2825.101806640625 577.322021484375 2836.590362548828 594.7071838378906Q2848.0789184570312 612.0923461914062 2869.464080810547 621.3050537109375Q2890.8492431640625 630.5177612304688 2920.3551635742188 630.5177612304688Z\" /></g><g class=\"glyph\" data-index=\"7\"><path fill=\"#8b8d93\" d=\"M3618.0560302734375 712Q3560.0560302734375 712 3514.5560302734375 692.0Q3469.0560302734375 672 3440.5560302734375 635.0Q3412.0560302734375 598 3405.0560302734375 546H3478.0560302734375Q3484.0560302734375 574 3501.5560302734375 597.5Q3519.0560302734375 621 3549.0560302734375 635.5Q3579.0560302734375 650 3620.0560302734375 650Q3658.0560302734375 650 3682.0560302734375 639.0Q3706.0560302734375 628 3718.0560302734375 609.0Q3730.0560302734375 590 3730.0560302734375 567Q3730.0560302734375 535 3714.5560302734375 517.5Q3699.0560302734375 500 3670.0560302734375 491.0Q3641.0560302734375 482 3600.0560302734375 474Q3570.0560302734375 468 3540.0560302734375 458.5Q3510.0560302734375 449 3485.0560302734375 433.5Q3460.0560302734375 418 3445.0560302734375 394.0Q3430.0560302734375 370 3430.0560302734375 337Q3430.0560302734375 294 3451.0560302734375 261.5Q3472.0560302734375 229 3511.5560302734375 210.5Q3551.0560302734375 192 3604.0560302734375 192Q3680.0560302734375 192 3729.5560302734375 230.5Q3779.0560302734375 269 3787.0560302734375 343H3716.0560302734375Q3712.0560302734375 302 3682.0560302734375 278.0Q3652.0560302734375 254 3602.0560302734375 254Q3554.0560302734375 254 3528.0560302734375 274.5Q3502.0560302734375 295 3502.0560302734375 330Q3502.0560302734375 351 3516.5560302734375 366.0Q3531.0560302734375 381 3558.5560302734375 392.0Q3586.0560302734375 403 3623.0560302734375 411Q3668.0560302734375 420 3708.5560302734375 434.5Q3749.0560302734375 449 3775.5560302734375 477.5Q3802.0560302734375 506 3802.0560302734375 560Q3803.0560302734375 604 3780.5560302734375 638.5Q3758.0560302734375 673 3716.5560302734375 692.5Q3675.0560302734375 712 3618.0560302734375 712Z\" /></g><g class=\"glyph\" data-index=\"8\"><path clip-path=\"url(#store-tBt)\" fill=\"#8b8d93\" d=\"M4055.3252610426684 700.0Q4012.0560302734375 700 3981.0164263130414 686.6447368421052Q3949.9768223526453 673.2894736842105 3933.5164263130414 641.3322368421052Q3917.0560302734375 609.375 3917.0560302734375 555V264H3831.0560302734375V204H3917.0560302734375L3927.222696940104 89.0H3987.0560302734375V204H4137.0560302734375V264H3987.0560302734375V555Q3987.0560302734375 604.8875 4007.7769605059957 622.44375Q4028.497890738554 640.0 4079.0560302734375 640H4128.0560302734375V700Z\" /><path fill=\"#8b8d93\" d=\"M3912.1 174.0L3942.3 83.0L4002.1 83.0L3972.0 174.0Z\" /></g><g class=\"glyph\" data-index=\"9\"><path fill=\"#8b8d93\" d=\"M4406.0560302734375 712Q4337.450624868032 712.0 4281.753327570735 680.0Q4226.0560302734375 648 4193.5560302734375 589.286941580756Q4161.0560302734375 530.573883161512 4161.0560302734375 452.2886597938144Q4161.0560302734375 372 4194.0560302734375 314.0Q4227.0560302734375 256 4283.0560302734375 224.0Q4339.0560302734375 192 4407.559431633982 192.0Q4478.0560302734375 192 4533.0560302734375 224.0Q4588.0560302734375 256 4620.5560302734375 313.92413793103447Q4653.0560302734375 371.848275862069 4653.0560302734375 452.42758620689654Q4653.0560302734375 531 4620.0560302734375 589.5Q4587.0560302734375 648 4531.658180811071 680.0Q4476.260331348706 712.0 4406.0560302734375 712ZM4406.0560302734375 652Q4452.122696940104 652.0 4491.58936360677 629.5Q4531.0560302734375 607 4556.0560302734375 562.3827433628319Q4581.0560302734375 517.7654867256638 4581.0560302734375 451.91150442477874Q4581.0560302734375 385 4556.5560302734375 341.0Q4532.0560302734375 297 4492.6022487608325 274.5Q4453.1484672482275 252.0 4408.0560302734375 252Q4362.7431468378545 252.0 4323.019220457487 274.7192118226601Q4283.295294077118 297.4384236453202 4258.1756621752775 341.3768472906404Q4233.0560302734375 385.3152709359606 4233.0560302734375 452Q4233.0560302734375 517.6305418719212 4257.658514745487 562.0960591133005Q4282.260999217537 606.5615763546798 4321.481496111946 629.2807881773399Q4360.701993006357 652.0 4406.0560302734375 652Z\" /></g><g class=\"glyph\" data-index=\"10\"><path clip-path=\"url(#store-tBr)\" fill=\"#8b8d93\" d=\"M4722.0560302734375 700V204H4786.0560302734375L4791.0560302734375 301H4795.0560302734375Q4811.0560302734375 266 4836.5560302734375 242.0Q4862.0560302734375 218 4898.0560302734375 205.0Q4934.0560302734375 192 4979.0560302734375 192V265H4960.0560302734375Q4926.0560302734375 265 4895.5560302734375 273.5Q4865.0560302734375 282 4842.0560302734375 302.5Q4819.0560302734375 323 4805.5560302734375 357.5Q4792.0560302734375 392 4792.0560302734375 443V700Z\" /><path clip-path=\"url(#store-tBs)\" fill=\"#8b8d93\" d=\"M4722.0560302734375 700V204H4786.0560302734375L4791.0560302734375 301H4795.0560302734375Q4811.0560302734375 266 4836.5560302734375 242.0Q4862.0560302734375 218 4898.0560302734375 205.0Q4934.0560302734375 192 4979.0560302734375 192V265H4960.0560302734375Q4926.0560302734375 265 4895.5560302734375 273.5Q4865.0560302734375 282 4842.0560302734375 302.5Q4819.0560302734375 323 4805.5560302734375 357.5Q4792.0560302734375 392 4792.0560302734375 443V700Z\" /></g><g class=\"glyph\" data-index=\"11\"><path fill=\"#8b8d93\" d=\"M5253.0560302734375 712Q5183.0560302734375 712 5129.0560302734375 679.5Q5075.0560302734375 647 5044.0560302734375 588.5Q5013.0560302734375 530 5013.0560302734375 451Q5013.0560302734375 372 5043.5560302734375 314.0Q5074.0560302734375 256 5129.0560302734375 224.0Q5184.0560302734375 192 5255.0560302734375 192Q5327.0560302734375 192 5378.0560302734375 224.5Q5429.0560302734375 257 5456.0560302734375 309.0Q5483.0560302734375 361 5483.0560302734375 421Q5483.0560302734375 431 5483.0560302734375 442.0Q5483.0560302734375 453 5482.0560302734375 467H5067.0560302734375V407H5415.0560302734375Q5412.0560302734375 334 5366.0560302734375 293.0Q5320.0560302734375 252 5252.0560302734375 252Q5207.0560302734375 252 5168.0560302734375 272.0Q5129.0560302734375 292 5105.0560302734375 330.5Q5081.0560302734375 369 5081.0560302734375 426V453Q5081.0560302734375 520 5106.0560302734375 564.5Q5131.0560302734375 609 5170.5560302734375 630.5Q5210.0560302734375 652 5253.0560302734375 652Q5309.0560302734375 652 5347.0560302734375 626.0Q5385.0560302734375 600 5401.0560302734375 554H5469.0560302734375Q5457.0560302734375 599 5428.0560302734375 635.0Q5399.0560302734375 671 5355.0560302734375 691.5Q5311.0560302734375 712 5253.0560302734375 712Z\" /></g><g id=\"storeOriginalDot\"><path fill=\"#2456d6\" d=\"M-26.0 134.0L22.0 -11.0L126.0 -11.0L78.0 134.0Z\" /></g><path id=\"storeBall\" fill=\"#2456d6\"/></svg></div><div id=\"storeWait\" role=\"status\" aria-live=\"polite\"><span id=\"storeWaitText\">正在进入商城…</span><button type=\"button\" id=\"storeReturn\">返回首页</button><button type=\"button\" id=\"storeRetry\" hidden>重试</button></div>";document.body.append(root);

'use strict';
const $=s=>root.querySelector(s),page=$('#storeSurface'),stage=$('#storeStage'),svg=$('#storeWordmark'),ball=$('#storeBall'),ring=$('#storeRing'),headerLogo=$('#storeProxyLogo');
const glyphs=[...svg.querySelectorAll('.glyph')];
// 顶部导航 logo 直接复用同一套矢量路径，保证交接时一模一样
{const c=svg.cloneNode(true);c.querySelector('#storeBall').remove();c.querySelector('#storeOriginalDot').removeAttribute('id');
 const d=c.lastElementChild;d.style.opacity=1;
 c.querySelectorAll('clipPath').forEach(p=>{const o=p.id;p.id='h'+o;c.querySelectorAll(`[clip-path="url(#${o})"]`).forEach(e=>e.setAttribute('clip-path',`url(#h${o})`))});
 headerLogo.innerHTML=c.innerHTML;}

const R=96,BASE=700,HOME={x:50,y:61.5};
// 试验调色板：只上色四个指定字母，官方蓝点和 store 灰色保持不变。
const PALETTE=Object.freeze({dianRed:'#B9413F',navy:'#19365B',snorlaxBlue:'#47788B',armyGreen:'#596B43'});
const TARGET_COLORS={0:PALETTE.dianRed,2:PALETTE.navy,4:PALETTE.snorlaxBlue,6:PALETTE.armyGreen};
const headerGlyphs=[...headerLogo.querySelectorAll('.glyph')];
const originalFills=glyphs.map(g=>[...g.querySelectorAll('path')].map(p=>p.getAttribute('fill')));
const COLOR_CYCLE=[PALETTE.armyGreen,PALETTE.snorlaxBlue,PALETTE.navy,PALETTE.dianRed];
let colorHits={};
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
function mixColor(a,b,t){const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function paintGlyph(i,color,from=null,progress=1){
 for(const g of [glyphs[i],headerGlyphs[i]])if(g){
  [...g.querySelectorAll('path')].forEach((p,k)=>{const base=originalFills[i][k];p.setAttribute('fill',mixColor(from||base,color||base,progress))})
 }
}
function finalColors(){glyphs.forEach((g,i)=>paintGlyph(i,TARGET_COLORS[i]||null))}
const clamp=v=>Math.max(0,Math.min(1,v)),lerp=(a,b,t)=>a+(b-a)*t;
const inOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function bezier(x1,y1,x2,y2){const f=(a,b,t)=>3*a*t*(1-t)**2+3*b*t*t*(1-t)+t**3;return p=>{if(p<=0)return 0;if(p>=1)return 1;let l=0,h=1;for(let i=0;i<22;i++){const m=(l+h)/2;f(x1,x2,m)<p?l=m:h=m}return f(y1,y2,(l+h)/2)}}
const openEase=bezier(.2,.7,.1,1),flyEase=bezier(.6,0,.75,.6),zoomEase=bezier(.55,0,.75,.55);
const orb=$('#storeOrb'),originalDot=$('#storeOriginalDot'),viewport=$('#storeViewport'),shakers=[];

const landX={0:50,2:780,3:1323,8:3962},FALLBACK_X=[50,418,956,1495,1970,2454,2895,3618,3980,4406,4840,5253],TOP=[204,192,204,0,192,192,192,192,86,192,192,192];
let T=[];
function measure(){T=glyphs.map((g,i)=>{const b=g.getBBox(),cx=b.width>0?b.x+b.width/2:FALLBACK_X[i];return{x:landX[i]??cx,top:TOP[i],cx}})}
const onTop=i=>({x:T[i].x,y:T[i].top-R});

/* ---------- V6：回程动量单调衰减，不为凑色补撞 u ---------- */
const GRAV=.029,LAUNCH=250,CONTACT=45;
const Z_AT=90,GROW=860,OPEN_AT=Z_AT,FULL=Z_AT+GROW,BACK_AT=FULL+120,BACK=520,FLY_AT=BACK_AT+BACK+150,FLY=520,HIT=FLY_AT+FLY,SHAKE=760;
let hops=[],land=null,readyAt=Infinity,hits=[],restAt=Infinity,turnAt=Infinity,returnSpeeds=[];
function forward(t,from,to,n,src,energy){
 const apex=Math.min(from.y,to.y)-energy;
 const tu=Math.sqrt(2*(from.y-apex)/GRAV),td=Math.sqrt(2*(to.y-apex)/GRAV);
 const c=src==null?0:CONTACT;
 return {t,from,to,apex,tu,td,c,dur:c+tu+td,i:n,src,v:GRAV*td,energy};
}
function returning(t,from,to,n,src,speed,height,impact){
 const c=src===6?64:40,air=Math.max(65,Math.abs(to.x-from.x)/speed);
 return {t,from,to,c,dur:c+air,i:n,src,v:impact,energy:height,coast:true,air};
}
function reset(){
 hops=[];hits=[];colorHits={};land=null;restAt=turnAt=Infinity;returnSpeeds=[];
 glyphs.forEach((g,i)=>paintGlyph(i,TARGET_COLORS[i]||null));
 let t=LAUNCH,a=HOME,src=null,activeColors=new Set(),k=0;
 function record(h,impact=true,final=false){
  hops.push(h);const time=h.t+h.dur;
  if(impact){
   hits.push({t:time,i:h.i,v:h.v});
   if(TARGET_COLORS[h.i])activeColors.add(h.i);
   // 每次真实接触推进色阶：已激活字母会变色，不需要追加一次碰撞来凑最终色。
   for(const i of activeColors){
    const list=colorHits[i]??=[],from=list.at(-1)?.color||TARGET_COLORS[i]||originalFills[i][0];
    let color=final?TARGET_COLORS[i]:COLOR_CYCLE[(k+i)%4];
    if(!final&&color===from)color=COLOR_CYCLE.find(x=>x!==from);
    list.push({t:time,from,color});
   }
   k++;
  }
  t=time;a=h.to;src=h.i;
 }
 const approach=[0,2,4,6],energy=[330,280,230,165];
 for(let i=0;i<approach.length;i++){
  const n=approach[i];record(forward(t,a,onTop(n),n,src,energy[i]));
 }
 // 最后一个 a 被撞击时斜向压缩回弹，将水平冲量反向；不先原地停再凭空加速。
 turnAt=t;
 const before=hops.at(-1),incomingV=Math.abs(before.to.x-before.from.x)/(before.dur-before.c);
 let vx=incomingV*.76;
 // 依次轻弹 s、a、k、n，掠过 u 不触发任何撞击事件；返程 vx 每段乘 .86。
 const route=[5,4,3,1,0],peaks=[140,105,62,29,10],contactV=[3.4,2.6,1.85,1.15,.65];
 for(let i=0;i<route.length;i++){
  const n=route[i],b=onTop(n);
  // k 的斜笔在前段承接较低的小球，避开 tall stem 突兀起跳。
  if(n===3){b.x=1630;b.y=204-R}
  const h=returning(t,a,b,n,src,vx,peaks[i],contactV[i]);
  returnSpeeds.push(Math.abs(b.x-a.x)/(h.dur-h.c));
  record(h,true,i===route.length-1);
  vx*=.86;
 }
 restAt=t+180;
}
function extend(t){if(land==null&&t>=restAt&&t>=readyAt)land=Math.max(restAt,readyAt)}
const spring=(dt,decay,period)=>dt<0||dt>decay*6?0:Math.exp(-dt/decay)*Math.sin(dt/period*Math.PI*2);
// 字母像琴键一样被砸下去，再弹回
const dipOf=(i,t)=>hits.reduce((s,h)=>h.i===i?s+h.v*10*spring(t-h.t,77,230):s,0);
const POLY=[[-26,134],[22,-11],[126,-11],[78,134]];
function rayPoly(q){const dx=Math.cos(q),dy=Math.sin(q);let best=1e9;for(let k=0;k<4;k++){const[ax,ay]=POLY[k],[bx,by]=POLY[(k+1)%4],ex=bx-ax,ey=by-ay,den=dx*ey-dy*ex;if(Math.abs(den)<1e-6)continue;const r=((ax-HOME.x)*ey-(ay-HOME.y)*ex)/den,u=((ax-HOME.x)*dy-(ay-HOME.y)*dx)/den;if(r>0&&u>=-.001&&u<=1.001)best=Math.min(best,r)}return[HOME.x+dx*best,HOME.y+dy*best]}
// m=1 是原版斜方蓝点，m=0 是圆球：始终是同一个图形
const circleSamples=Array.from({length:64},(_,k)=>{const q=k/64*Math.PI*2,[px,py]=rayPoly(q);return {cx:Math.cos(q)*R,cy:Math.sin(q)*R,px:px-HOME.x,py:py-HOME.y}});
function shape(x,y,sx=1,sy=1,m=0){let d='';for(let k=0;k<circleSamples.length;k++){const a=circleSamples[k],u=lerp(a.cx,a.px,m)*sx,v=lerp(a.cy,a.py,m)*sy;d+=(k?'L':'M')+(x+u).toFixed(1)+' '+(y+v).toFixed(1)}return d+'Z'}

function drawLogo(t){
  for(const key of Object.keys(colorHits)){const i=+key,hit=colorHits[i].filter(h=>h.t<=t).at(-1);if(hit)paintGlyph(i,hit.color,hit.from,clamp((t-hit.t)/55));}
  const dips=glyphs.map((g,i)=>{const d=dipOf(i,t),cx=T[i].cx,k=d*.4/(BASE-TOP[i]);
    const tilt=i===6?5*spring(t-turnAt,67,190):0;g.setAttribute('transform',`translate(${cx} ${BASE+d*.6}) rotate(${tilt}) scale(${1+k*.5} ${1-k}) translate(${-cx} ${-BASE})`);return d});
  const since=land==null?-1:t-land;
  const back=since<0?0:clamp((since-BACK_AT-BACK+60)/300);
  originalDot.style.opacity=back>0?1:0;
  const pop=back>0?1+2.4*(back-1)**3+1.4*(back-1)**2:0;
  originalDot.setAttribute('transform',`translate(${HOME.x} ${HOME.y}) scale(${pop}) translate(${-HOME.x} ${-HOME.y})`);
  ball.style.opacity=since>=Z_AT?0:1;
  if(since>=Z_AT)return;
  if(since>=0){const q=.07*Math.sin(clamp(since/Z_AT)*Math.PI/2);ball.setAttribute('d',shape(T[0].x,TOP[0]+dips[0]-R*(1-q),1+q,1-q));return}
  if(t>=hops.at(-1).t+hops.at(-1).dur){ball.setAttribute('d',shape(T[0].x,TOP[0]+dips[0]-R,1,1));return}
  if(t<LAUNCH){const p=clamp((t-90)/(LAUNCH-90)),k=Math.sin(p*Math.PI);ball.setAttribute('d',shape(HOME.x,HOME.y+k*40,1+.24*k,1-.22*k,1-inOut(clamp(p*1.5))));return}
  let h=hops[0];for(const q of hops)if(q.t<=t)h=q;
  const lt=t-h.t;
  if(lt<h.c){
    const prev=hops[hops.indexOf(h)-1];
    const vi=prev?.v??4,q=Math.min(.33,vi*.042)*Math.sin(lt/h.c*Math.PI);
    ball.setAttribute('d',shape(h.from.x,h.from.y+R+dips[h.src]-R*(1-q),1/(1-q),1-q));return
  }
  const ft=Math.min(h.dur-h.c,Math.max(0,lt-h.c)),T2=h.dur-h.c;
  const phase=clamp(ft/T2),x=lerp(h.from.x,h.to.x,phase),y=h.coast?lerp(h.from.y,h.to.y,phase)-4*h.energy*phase*(1-phase):h.apex+GRAV/2*(ft-h.tu)**2;
  const vy=h.coast?(h.to.y-h.from.y-4*h.energy*(1-2*phase))/T2:GRAV*(ft-h.tu),edge=Math.min(1,ft/22,(T2-ft)/22),k=Math.min(.14,Math.abs(vy)*.024)*edge;
  ball.setAttribute('d',shape(x,y,1/(1+k),1+k));
}

let G=null;
function geometry(){const w=innerWidth,h=innerHeight;stage.style.transform='none';const sw=stage.offsetWidth,sh=stage.offsetHeight;
  const x=(w-sw)/2,y=(h-sh)/2-h*.03,k=sw/5603;
  fullSurface();shakers.forEach(e=>e.style.transform='');headerLogo.style.transform='';if(storeBrand)storeBrand.style.transform='';
  const b=(storeBrand||headerLogo).getBoundingClientRect();
  G={w,h,x,y,k,sw,sh,b:{x:b.left,y:b.top,s:b.width/sw,cx:b.left+b.width/2,cy:b.top+b.height/2},
     dot:{x:x+(onTop(0).x+60)*k,y:y+(onTop(0).y+190)*k},D:Math.min(w,h)*.34,
     shake:shakers.map((e,i)=>{const r=e.getBoundingClientRect();return{e,i,d:Math.hypot(r.left+r.width/2-b.left,r.top+r.height/2-b.top)}})}}
// Keep the iframe's layout viewport stable; clip the unscaled outer window instead.
function fullSurface(){
  Object.assign(page.style,{left:'0px',top:'0px',width:'100%',height:'100%',borderRadius:'0px'});
  viewport.style.width='100%';viewport.style.height='100%';viewport.style.transform='none';
}
function box(el,cx,cy,w,h,r){Object.assign(el.style,{left:cx-w/2+'px',top:cy-h/2+'px',width:w+'px',height:h+'px',borderRadius:r+'px'})}

const veil=$('#storeVeil'),wave=$('#storeWave');
const growEase=bezier(.42,0,.16,1),backEase=bezier(.6,0,.15,1);
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
function drawScene(t){
  const since=land==null?-1:t-land,{w:W,h:H}=G;
  // ① 小球就是一扇窗：一条曲线从圆点长到全屏，中途不停
  const a=since<0?0:clamp((since-Z_AT)/GROW),open=since>=Z_AT,full=since>=FULL;
  // Once the actual storefront starts to reveal, the loading controls no longer belong on-screen.
  if(open&&!wait.hidden)wait.hidden=true;
  if(!open){page.style.visibility='visible';page.style.zIndex='-1';orb.style.display=ring.style.display='none'}
  else if(!full){const u=growEase(a),d0=2*R*G.k,
    // 尺寸按比例增长（指数与线性混合），眼睛看到的是匀顺的推近
    size=to=>lerp(d0*Math.pow(to/d0,u),lerp(d0,to,u),u*u),w=size(W),h=w*Math.pow(H/W,smooth((u-.3)/.7)), // 前段保持圆球，之后才拉成页面比例
   
    r=Math.min(w,h)/2*(1-smooth((u-.4)/.6)),
    cx=lerp(G.dot.x,W/2,u),cy=lerp(G.dot.y,H/2,u)-4*H*.07*u*(1-u),s=Math.max(w/W,h/H);
    page.style.visibility='visible';page.style.zIndex='3';
    box(page,cx,cy,w,h,r);
    // The clipping window never has a scale or a clip-path. Fixed iframe dimensions
    // prevent Android Chromium from repeatedly laying out/rasterizing its contents.
    viewport.style.width=W+'px';viewport.style.height=H+'px';
    viewport.style.transform=`translate3d(${(w-s*W)/2}px,${(h-s*H)/2}px,0) scale(${s})`;
    orb.style.display='block';orb.style.opacity=1;orb.style.background='#fff';box(orb,cx,cy,w,h,r);
    orb.style.boxShadow=`0 24px 70px rgba(32,33,36,${.24*(1-u)})`;
    ring.style.display='block';ring.style.opacity=1-smooth((u-.7)/.3);box(ring,cx,cy,w,h,r);
    ring.style.borderWidth=Math.min(Math.min(w,h)/2,lerp(Math.min(w,h)/2+1,3,smooth(u/.4)))+'px'}
  else{page.style.visibility='visible';page.style.zIndex='3';fullSurface();orb.style.display=ring.style.display='none'}

  // ② 蓝圈收回来，把 logo 带到屏幕中央  ③ logo 缩小落到左上角
  const b=since<0?0:clamp((since-BACK_AT)/BACK),p=since<0?0:clamp((since-FLY_AT)/FLY),hit=since<0?-1:since-HIT;
  const mid={x:W/2,y:H/2},bigS=Math.min(1.2,W*.84/G.sw);
  let cx=G.x+G.sw/2,cy=G.y+G.sh/2,ls=1,alpha=1,dim=0;
  if(since>=BACK_AT){const e=backEase(b),breathe=1+.025*Math.sin(clamp((since-BACK_AT-BACK)/220)*Math.PI);
    cx=mid.x;cy=mid.y;ls=lerp(bigS*2.1,bigS,e)*breathe;alpha=smooth((b-.3)/.45);dim=.94*smooth(b/.5);
    if(p>0){const f=flyEase(p),m=inOut(p);ls=lerp(bigS,G.b.s,m);
      cx=lerp(mid.x,G.b.cx,m);cy=lerp(mid.y,G.b.cy,f)-Math.sin(clamp(p/.7)*Math.PI)*26;dim=.94*(1-smooth(p/.75))}}
  else if(full)alpha=0;
  stage.style.zIndex=since>=BACK_AT?5:1;
  stage.style.transform=`translate(${cx}px,${cy}px) scale(${ls}) translate(${-G.sw/2}px,${-G.sh/2}px)`;
  stage.style.opacity=alpha;
  veil.style.display=dim>0&&hit<0?'block':'none';veil.style.opacity=dim;
  if(since>=BACK_AT&&b<1){ // 收缩的蓝圈，最后落成 i 上的点
    const e=backEase(b),k=ls*G.sw/5603,tx=cx+(HOME.x+60-5603/2)*k,ty=cy+(HOME.y+190-960/2)*k;
    const d0=Math.hypot(W,H)*1.1,d1=140*k,d=d0*Math.pow(d1/d0,e);
    wave.style.display='block';wave.style.opacity=1;box(wave,lerp(mid.x,tx,smooth(e)),lerp(mid.y,ty,smooth(e)),d,d,d/2);
    wave.style.borderWidth=Math.min(d/2,lerp(3,d/2,smooth((b-.65)/.3)))+'px'}
  else wave.style.display='none';
  stage.style.visibility=hit>=0?'hidden':'';
  headerLogo.style.visibility='hidden'; if(hit>=0&&frameReady&&!logoRevealed){logoRevealed=true;storeFrame.contentWindow.postMessage({type:'INUKASA_STORE_REVEAL'},location.origin)}
  // ④ 落地：压扁回弹，震波扫过所有橱窗
  if(hit>=0){const q=.3*spring(hit,110,260);root.dataset.impact='active';if(storeBrand)storeBrand.style.transform=`scale(${1+q*.6},${1-q})`;
    for(const{e,i,d}of G.shake){const v=spring(hit-d*.22,150,230),big=e.matches('.card,.hero');
      e.style.transform=v?`translateY(${v*(big?19:10)}px) rotate(${v*(e.matches('.card')?(i%2?1.8:-1.8):0)}deg) scale(${1+v*(big?.018:.04)})`:''}}
}
function render(t){extend(t);drawLogo(t);drawScene(t);return land!=null&&t>=land+HIT+SHAKE+200}


let storeBrand=null;
let active=false, raf=0, flightRAF=0, start=0, frameReady=false, logoRevealed=false, launchState='idle', timeout=0, savedInert=[], originalOverflow='', originalTitle='', bgmWasPlaying=false, launchHref='/store/';
const storeFrame=$('#storeFrame'),curtain=$('#storeCurtain'),fx=$('#storeFX'),flightLogo=$('#storeFlightWordmark'),wait=$('#storeWait'),waitText=$('#storeWaitText'),retry=$('#storeRetry');
const NS='http://www.w3.org/2000/svg',E_COLORS=['#10A34A','#F23232','#009ADE','#2459FF'],E_TARGETS=[6,0,4,2],E_CENTERS=[[95,90],[939,60],[59,577],[990,526]];
const prefers=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const markReady=()=>{if(!['flight','loading'].includes(launchState)||frameReady)return;
 const doc=storeFrame.contentDocument; if(!doc?.body||doc.body.dataset.storeReady!=='true')return;
 storeBrand=doc.getElementById('headerLogo');
 shakers.splice(0,shakers.length,...doc.querySelectorAll('.search,.chips span,.hero,.card,nav>*'));
 frameReady=true;clearTimeout(timeout);
 if(active&&readyAt===Infinity){geometry();readyAt=performance.now()-start}
 if(prefers())completeEntry()};
function toggleHome(on){
 if(!on){originalOverflow=document.body.style.overflow;originalTitle=document.title;document.body.style.overflow='hidden';savedInert=[...document.body.children].filter(e=>e!==root).map(e=>[e,e.inert]);savedInert.forEach(([e])=>e.inert=true);
 const audio=document.getElementById('bgmAudio');bgmWasPlaying=Boolean(audio&&!audio.paused);audio?.pause();window.inukasaAtmo?.(false);window.inukasaDeck?.(false)}
 else{document.body.style.overflow=originalOverflow;document.title=originalTitle||document.title;savedInert.forEach(([e,v])=>e.inert=v);savedInert=[];window.inukasaAtmo?.(true);window.inukasaDeck?.(true);if(bgmWasPlaying)document.getElementById('bgmAudio')?.play().catch(()=>{});bgmWasPlaying=false}
}
function clearMotion(){cancelAnimationFrame(raf);cancelAnimationFrame(flightRAF);clearTimeout(timeout);active=false;for(const el of [orb,veil,wave,ring])el.style.display='none';stage.style.cssText='';headerLogo.style.cssText='';page.style.cssText='';viewport.style.cssText='';shakers.forEach(e=>e.style.transform='');if(storeBrand)storeBrand.style.transform='';delete root.dataset.impact;root.classList.remove('launch-running','launch-flight','launch-error');fx.replaceChildren();flightLogo.replaceChildren();curtain.style.opacity='0';document.querySelectorAll('#entryBanner .entry-launch-hide').forEach(el=>el.classList.remove('entry-launch-hide'))}
function closeEntry(){if(launchState==='idle')return;clearMotion();launchState='idle';frameReady=logoRevealed=false;storeBrand=null;shakers.length=0;root.hidden=true;root.inert=false;storeFrame.removeAttribute('src');toggleHome(true);document.getElementById('homePrimaryCTA')?.focus({preventScroll:true})}
function completeEntry(){if(!frameReady||launchState==='open'||launchState==='idle')return;clearMotion();launchState='open';page.style.visibility='visible';fullSurface();storeFrame.contentWindow?.postMessage({type:'INUKASA_STORE_REVEAL'},location.origin);wait.hidden=true;root.classList.add('launch-open');root.setAttribute('aria-label','犬笠商城');if(location.pathname!=='/store/')history.pushState({inukasaStore:true},'',launchHref);document.title='犬笠商城 · INUKASA store';storeFrame.focus()}
function exitEntry(){
 if(launchState!=='open')return;
 launchState='exiting';root.inert=true;
 const finish=()=>{
  if(launchState!=='exiting')return;
  const onStore=location.pathname==='/store/',owned=history.state?.inukasaStore;
  closeEntry();
  if(onStore){if(owned)history.back();else location.assign('/')}
 };
 if(typeof window.inukasaStoreExit!=='function'){finish();return}
 window.inukasaStoreExit({brand:storeBrand,onCover:()=>{root.hidden=true},onDone:finish});
}
function errorEntry(){if(launchState==='idle'||launchState==='open')return;clearMotion();launchState='error';root.classList.add('launch-error');wait.hidden=false;waitText.textContent='暂时无法加载商城，请重试。';retry.hidden=false}
function requestFrame(){frameReady=logoRevealed=false;storeBrand=null;shakers.length=0;storeFrame.src='/store/?embed=1&v=2';clearTimeout(timeout);timeout=setTimeout(errorEntry,20000)}
function runLoading(){
 if(launchState==='idle'||launchState==='error')return;launchState='loading';root.classList.remove('launch-flight');root.classList.add('launch-running');curtain.style.opacity='1';flightLogo.style.display='none';fx.style.display='none';wait.hidden=false;waitText.textContent='正在进入商城…';retry.hidden=true;
 if(prefers()){if(frameReady)completeEntry();return}
 active=true;readyAt=Infinity;measure();geometry();reset();ball.style.opacity=1;start=performance.now();if(frameReady)readyAt=0;const loop=now=>{if(!active)return;try{if(render(Math.max(0,now-start)))completeEntry();else raf=requestAnimationFrame(loop)}catch(err){console.error('商城入场动效降级',err);if(frameReady)completeEntry();else {active=false;errorEntry()}}};try{render(0);raf=requestAnimationFrame(loop)}catch(err){console.error('商城入场初始化降级',err);if(frameReady)completeEntry();else errorEntry()}
}
function paintFlight(i,progress){const g=flightLogo.querySelector('[data-index="'+i+'"]');if(g)[...g.querySelectorAll('path')].forEach((n,k)=>n.setAttribute('fill',mixColor(originalFills[i][k],TARGET_COLORS[i],progress)))}
function flight(){
 const poster=document.querySelector('#entryBanner'),word=poster?.querySelector('#entryWordmark');if(!poster||!word||prefers()){runLoading();return}
 const W=innerWidth,H=innerHeight,rect=poster.getBoundingClientRect(),lb=word.getBoundingClientRect(),k=rect.width/1080;
 if(!rect.width||!lb.width){runLoading();return}
 const targetW=Math.max(196,Math.min(W*.58,244)),targetH=targetW*960/5603,targetX=(W-targetW)/2,targetY=H*.47-targetH/2,cx=W/2,cy=H*.37;
 const make=(tag,attrs)=>{const n=document.createElementNS(NS,tag);for(const [key,val] of Object.entries(attrs))n.setAttribute(key,val);return n};
 fx.replaceChildren();fx.style.display='block';flightLogo.style.display='block';fx.setAttribute('viewBox','0 0 '+W+' '+H);flightLogo.innerHTML=word.innerHTML;
 flightLogo.querySelectorAll('[id]').forEach(n=>{const id=n.id;n.id='flight-'+id;flightLogo.querySelectorAll('[clip-path="url(#'+id+')"]').forEach(q=>q.setAttribute('clip-path','url(#flight-'+id+')'))});
 const defs=make('defs',{}),clip=make('clipPath',{id:'storeFlightClip'}),clipRect=make('rect',{x:rect.left,y:rect.top,width:rect.width,height:rect.height});clip.append(clipRect);defs.append(clip);fx.append(defs);const layer=make('g',{'clip-path':'url(#storeFlightClip)'});fx.append(layer);
 const shapes=[...poster.querySelectorAll('[data-shape]')];const flying=shapes.map((n,i)=>{const outer=make('g',{});outer.append(n.cloneNode(true));layer.append(outer);const [x,y]=E_CENTERS[i];return{outer,x,y,sx:rect.left+x*k,sy:rect.top+y*k}});
 const particles=[];for(let i=0;i<4;i++)for(let j=0;j<15;j++){const a=2*Math.PI*(j+.16*i)/15,rad=25+((j*13+i*9)%25),node=make('circle',{r:1.4+(j%4)*.38,fill:E_COLORS[i],opacity:0});fx.append(node);particles.push({node,i,j,a,rad})}
 root.classList.add('launch-flight');shapes.forEach(n=>n.classList.add('entry-launch-hide'));word.classList.add('entry-launch-hide');poster.querySelector('#entryTagline')?.classList.add('entry-launch-hide');curtain.style.opacity='0';
 const t0=performance.now(),D=1170,curve=v=>1-Math.pow(1-clamp(v),3),smoothstep=v=>{v=clamp(v);return v*v*(3-2*v)};
 function draw(now){if(launchState!=='flight')return;const t=now-t0,pan=smoothstep(t/920),fade=smoothstep(t/230),converge=smoothstep(t/475),collapse=curve((t-445)/135);
 curtain.style.opacity=String(fade);clipRect.setAttribute('x',lerp(rect.left,0,fade));clipRect.setAttribute('y',lerp(rect.top,0,fade));clipRect.setAttribute('width',lerp(rect.width,W,fade));clipRect.setAttribute('height',lerp(rect.height,H,fade));
 const lx=lerp(lb.left,targetX,pan),ly=lerp(lb.top,targetY,pan),lw=lerp(lb.width,targetW,pan),lh=lerp(lb.height,targetH,pan);Object.assign(flightLogo.style,{left:lx+'px',top:ly+'px',width:lw+'px',height:lh+'px'});
 flying.forEach((p,i)=>{const a=i*Math.PI/2,ex=cx+Math.cos(a)*14*(1-collapse),ey=cy+Math.sin(a)*14*(1-collapse),px=lerp(p.sx,ex,converge),py=lerp(p.sy,ey,converge),f=k*lerp(1,.17,converge)*(1-collapse);p.outer.setAttribute('transform','translate('+px+' '+py+') scale('+f+') translate('+(-p.x)+' '+(-p.y)+')');p.outer.setAttribute('opacity',String(1-collapse))});
 for(const p of particles){const u=clamp((t-475-p.i*17-p.j*2)/470);if(u<=0||u>=1){p.node.setAttribute('opacity','0');continue}const bi=E_TARGETS[p.i],gx=lx+([50,418,956,1495,1970,2454,2895][bi]+60)*lw/5603,gy=ly+(445+190)*lh/960,arc=Math.sin(Math.PI*u),f=smoothstep(u),sx=cx+Math.cos(p.a)*p.rad*arc,sy=cy+Math.sin(p.a)*p.rad*arc;p.node.setAttribute('cx',lerp(sx,gx,f));p.node.setAttribute('cy',lerp(sy,gy,f));p.node.setAttribute('opacity',String(Math.min(1,u*12,(1-u)*8)));p.node.setAttribute('fill',mixColor(E_COLORS[p.i],TARGET_COLORS[bi],f))}
 E_TARGETS.forEach((idx,i)=>paintFlight(idx,smoothstep((t-715-i*17)/205)));if(t>=D)runLoading();else flightRAF=requestAnimationFrame(draw)}
 flightRAF=requestAnimationFrame(draw)
}
function beginEntry(){
 if(launchState!=='idle')return;
 root.hidden=false;root.classList.remove('launch-open');root.setAttribute('aria-label','正在进入犬笠商城');launchState='flight';wait.hidden=true;toggleHome(false);requestFrame();flight()
}
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==storeFrame.contentWindow)return;
 if(e.data?.type==='INUKASA_STORE_READY')markReady();if(e.data?.type==='INUKASA_STORE_EXIT'&&launchState==='open')exitEntry()});
storeFrame.addEventListener('load',()=>{try{if(storeFrame.contentDocument?.body?.dataset.storeReady==='true')markReady()}catch{}});
document.addEventListener('pointerdown',e=>{const a=e.target.closest?.('#homePrimaryCTA');if(a?.getAttribute('href')==='/store/')window.inukasaDeck?.(false)},true);
document.addEventListener('pointercancel',()=>{if(launchState==='idle')window.inukasaDeck?.(true)},{passive:true});
document.addEventListener('click',e=>{const a=e.target.closest?.('#homePrimaryCTA');if(!a||a.getAttribute('href')!=='/store/'||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();e.stopImmediatePropagation();beginEntry()},true);
window.addEventListener('inukasa:store-poster-visible',()=>{if(document.getElementById('storePrefetch'))return;const link=document.createElement('link');link.id='storePrefetch';link.rel='prefetch';link.href='/store/?embed=1&v=2';document.head.append(link)},{once:true});
$('#storeReturn').addEventListener('click',closeEntry);retry.addEventListener('click',()=>{if(launchState==='error'){closeEntry();beginEntry()}});
window.addEventListener('popstate',()=>{if(location.pathname==='/store/'&&launchState==='idle')beginEntry();else if(location.pathname!=='/store/'&&launchState==='open')exitEntry();else if(location.pathname!=='/store/'&&!['idle','exiting'].includes(launchState))closeEntry()});
window.addEventListener('resize',()=>{if(launchState==='flight') {cancelAnimationFrame(flightRAF);runLoading()}else if(active&&land===null)geometry()});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&['flight','loading','error'].includes(launchState))closeEntry()});

})();
