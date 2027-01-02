/* COR DO LOGIN (26/12/2026). ARQUIVO GERADO por ferramentas/gerar_login_tema.js: não editar à mão.
   Põe no login a cor que a pessoa usa NESTE navegador (cor do tema, claro/escuro, Metalizado, Preto e branco e, no Vidro,
   o fundo e o véu da foto), ANTES do 1º desenho. Só lê o que está guardado no navegador (nunca o banco): sem escolha
   guardada = Azul. Tabela: [fundo, texto, apagado, link, brilho, painel, borda, letra do botão, destaque]. */
(function(){
var CORES={
"azul":{"v":0,"e":["#172234","#E7EAF0","#A0AABB","#7AA7F4","#4B8AF5","#212E44","#FFFFFF1F","#172234","#4B8AF5"],"c":["#ADC4E6","#0E1725","#37465C","#1246A1","#1246A1","#D7E3F4","#192F4E52","#FFFFFF","#1246A1"]},
"vidro-azul":{"v":1,"e":["#0B121E","#F7F8FB","#CACFD8","#6399F5","#3E81F4","#142034","#DAE6F329","#0B121E","#3E81F4"],"c":["#C7D4EB","#0E1520","#343D4B","#093F9B","#0C58D9","#EEF2F9","#192D4B33","#FFFFFF","#093F9B"]},
"grafite":{"v":0,"e":["#191714","#F2F2F2","#A39D93","#E6E6E6","#E6E6E6","#272420","#F0E8D121","#191714","#E6E6E6"],"c":["#D0CCC3","#211F1C","#4F4C45","#634D2C","#634D2C","#E9E7E2","#3B352C52","#FFFFFF","#634D2C"]},
"vidro-grafite":{"v":1,"e":["#181511","#FAF9F8","#D8D2CA","#C7A56B","#C7A56B","#29241E","#DAE6F329","#181511","#C7A56B"],"c":["#DFDAD2","#1B1713","#4A4136","#765C2D","#A6813F","#F5F4F2","#41372333","#FFFFFF","#765C2D"]},
"vidro-onix":{"v":1,"e":["#0B0B0B","#F9F9F9","#D1D1D1","#D1D1D1","#D1D1D1","#141414","#DAE6F329","#0B0B0B","#D1D1D1"],"c":["#D9D9D9","#171717","#404040","#525252","#737373","#F4F4F4","#372D2D33","#FFFFFF","#525252"]},
"onix":{"v":0,"e":["#070707","#F0F0F0","#A8A8A8","#D9D9D9","#D9D9D9","#151515","#FFFFFF1F","#070707","#D9D9D9"],"c":["#C9C9C9","#1C1C1C","#4A4A4A","#2E2E2E","#2E2E2E","#E6E6E6","#382F2F52","#FFFFFF","#2E2E2E"]},
"vidro-pb":{"v":1,"e":["#0B0B0B","#F9F9F9","#D1D1D1","#D1D1D1","#D1D1D1","#141414","#DAE6F329","#0B0B0B","#D1D1D1"],"c":["#D9D9D9","#171717","#404040","#525252","#737373","#F4F4F4","#372D2D33","#FFFFFF","#525252"]},
"pb":{"v":0,"e":["#070707","#F0F0F0","#A8A8A8","#D9D9D9","#D9D9D9","#151515","#FFFFFF1F","#070707","#D9D9D9"],"c":["#C9C9C9","#1C1C1C","#4A4A4A","#2E2E2E","#2E2E2E","#E6E6E6","#382F2F52","#FFFFFF","#2E2E2E"]},
"vidro":{"v":1,"e":["#0A1B2E","#E9F0F8","#A5B6C8","#5AA9FF","#5AA9FF","#112A46","#DAE6F329","#0A1B2E","#5AA9FF"],"c":["#C5D8ED","#0E1720","#343F4B","#1C5087","#2270C3","#EEF3FA","#19324B33","#FFFFFF","#1C5087"]},
"profundo":{"v":0,"e":["#0A1522","#EBF0F4","#99A8B8","#4C9BF0","#4C9BF0","#132639","#C6D5EA24","#0A1522","#4C9BF0"],"c":["#A9C7EA","#0D1926","#37495C","#0C4D92","#0C4D92","#D6E4F5","#19324E52","#FFFFFF","#0C4D92"]},
"vidro-ciano":{"v":1,"e":["#04161C","#E6F7F7","#9CC3C6","#22D3EE","#22D3EE","#082730","#DAE6F329","#04161C","#22D3EE"],"c":["#C5EBED","#0E1F20","#344A4B","#0E6A6E","#1299A0","#EEF9FA","#194B4B33","#FFFFFF","#0E7277"]},
"ciano":{"v":0,"e":["#091D23","#EBF2F4","#99B2B8","#4CDBF0","#4CDBF0","#12333B","#C6E3EA24","#091D23","#4CDBF0"],"c":["#A9DFEA","#112C32","#395960","#095F6D","#095F6D","#D6F0F5","#19444E52","#FFFFFF","#095F6D"]},
"vidro-ambar":{"v":1,"e":["#120D08","#FBF1E4","#C9B39A","#FF8A3D","#FF8A3D","#22170F","#DAE6F329","#120D08","#FF8A3D"],"c":["#EBD9C7","#20170E","#4B4034","#8F5314","#C9751D","#F9F4EE","#4B321933","#FFFFFF","#8F5314"]},
"ambar":{"v":0,"e":["#1D150E","#F4EFEB","#B8A799","#FA8C42","#FA8C42","#32251A","#EAD5C624","#1D150E","#FA8C42"],"c":["#E9C9AA","#2E1F0F","#5C4A37","#893F06","#893F06","#F5E6D6","#4E321952","#FFFFFF","#893F06"]},
"vidro-aurora":{"v":1,"e":["#0E0A1F","#EEEAFB","#B2A9D3","#8F7BFF","#8F7BFF","#191334","#DAE6F329","#0E0A1F","#8F7BFF"],"c":["#CFC7EB","#120E20","#3A344B","#31168D","#461FC7","#F1EEF9","#23194B33","#FFFFFF","#31168D"]},
"aurora":{"v":0,"e":["#0F0C1F","#EDEBF4","#9E99B8","#9583F8","#8B77F8","#1C1736","#CDC6EA24","#0F0C1F","#8B77F8"],"c":["#B8ADE6","#020104","#3F375C","#3819B3","#3819B3","#DDD7F4","#25194E52","#FFFFFF","#3819B3"]},
"novembro":{"v":0,"e":["#0B1B2C","#E8F2FB","#9FB7CC","#4BA6E8","#3A9DE6","#132A42","#B1D5F824","#0B1B2C","#3A9DE6"],"c":["#A9CEEA","#0E1E2A","#374C5C","#0F5285","#0F5285","#D6E8F5","#19354E52","#FFFFFF","#0F5285"]},
"vidro-novembro":{"v":1,"e":["#091620","#F7F9FB","#CAD2D8","#4AA5E8","#4AA5E8","#102737","#DAE6F329","#091620","#4AA5E8"],"c":["#C3DCEF","#0E1820","#34414B","#125B91","#1A80CC","#EDF5FA","#19374B33","#FFFFFF","#125B91"]},
"rosa":{"v":0,"e":["#1E1219","#F8EAF0","#C4A3B3","#EA689C","#E85A93","#2C1A25","#FFC9E021","#1E1219","#E85A93"],"c":["#EAA9C7","#1B0911","#5C3749","#861848","#861848","#F5D6E4","#4E193252","#FFFFFF","#861848"]},
"vidro-rosa":{"v":1,"e":["#1C0D13","#FBF7F8","#D8CAD0","#EA6EA0","#E64C8A","#301721","#DAE6F329","#1C0D13","#E64C8A"],"c":["#E7CBD6","#1F0F15","#4B343D","#8F1445","#C91C62","#F8EFF3","#4B192D33","#FFFFFF","#8F1445"]},
"natal":{"v":0,"e":["#0E1D16","#EEF5EF","#A8BDAE","#E38B8D","#DB444C","#162C22","#D8F0E021","#000000","#DB444C"],"c":["#B4DEC7","#172C20","#365945","#A72027","#A72027","#DBF0E4","#1F482F52","#FFFFFF","#A72027"]},
"vidro-natal":{"v":1,"e":["#0C1D14","#F7FBF9","#CAD8D1","#E88389","#E25059","#153224","#DAE6F329","#000000","#E25059"],"c":["#C9E9D9","#0E2017","#344B40","#8C171E","#C5212A","#EFF8F4","#194B3233","#FFFFFF","#8C171E"]},
"rubi":{"v":0,"e":["#2B0505","#FDECEE","#A98586","#F26A6D","#F26A6D","#3B0707","#FFEAF124","#2B0505","#F26A6D"],"c":["#F8ABAE","#2B0505","#5B0A0B","#90161A","#90161A","#FCE2E4","#2B07074D","#FFFFFF","#90161A"]},
"vidro-rubi":{"v":1,"e":["#1D0B0C","#FBF7F7","#D8CACB","#E97074","#E44E53","#331415","#DAE6F329","#1D0B0C","#E44E53"],"c":["#EAC7C8","#200E0E","#4B3435","#8D161A","#C71F24","#F9EEEF","#4B191933","#FFFFFF","#8D161A"]},
"carmim":{"v":0,"e":["#3C070D","#FFE8EB","#C49097","#FFA3AE","#FFA3AE","#5C0611","#FFEAEA24","#5B0A14","#FFA3AE"],"c":["#FFC6CD","#510912","#9E1427","#9C2C35","#9C2C35","#FFE2E6","#590A144D","#FFFFFF","#9C2C35"]},
"vidro-carmim":{"v":1,"e":["#1F090B","#FBF7F7","#D8CACB","#F6626F","#F53D4D","#371014","#DAE6F329","#1F090B","#F53D4D"],"c":["#EEC3C7","#200E0F","#4B3436","#9B0815","#DA0B1D","#FAEDEE","#4B191E33","#FFFFFF","#9B0815"]},
"cereja":{"v":0,"e":["#2B010B","#FFE7EA","#AA7F87","#FF6B7A","#FF6B7A","#3B010E","#FFEAEA24","#2B010B","#FF6B7A"],"c":["#FFA9B2","#2B010B","#5D0113","#93112A","#93112A","#FFDDE1","#2B000A4D","#FFFFFF","#93112A"]},
"vidro-cereja":{"v":1,"e":["#1E0B0E","#FBF7F7","#D8CACD","#ED6C84","#E94967","#351319","#DAE6F329","#1E0B0E","#E94967"],"c":["#ECC6CD","#200E11","#4B3439","#921129","#CD183A","#F9EEF0","#4B192333","#FFFFFF","#921129"]},
"bordo":{"v":0,"e":["#1F080F","#F7E4E9","#9F828A","#D57089","#D1637E","#2D0A14","#F8E3EA24","#1F080F","#D1637E"],"c":["#DE8EA2","#010000","#470D1E","#6A142A","#6A142A","#F3D6DE","#1E07114D","#FFFFFF","#6A142A"]},
"vidro-bordo":{"v":1,"e":["#1D0C10","#FBF7F8","#D8CACE","#E5738F","#E05275","#32151C","#DAE6F329","#1D0C10","#E05275"],"c":["#E9C8D1","#200E12","#4B343A","#891A36","#C3224B","#F8EFF1","#4B192833","#FFFFFF","#891A36"]},
"marsala":{"v":0,"e":["#331015","#E8D8C4","#AF928C","#C7B7A3","#C7B7A3","#491A20","#EAD5C624","#561C24","#C7B7A3"],"c":["#D8C8B4","#371217","#62232B","#6D2932","#6D2932","#E5D5C1","#561A244D","#FFFFFF","#6D2932"]},
"vidro-marsala":{"v":1,"e":["#1B150E","#FBF9F7","#D8D2CA","#E88490","#E05264","#2E2519","#DAE6F329","#1B150E","#E05264"],"c":["#E5DACD","#1E1810","#4B4134","#83212E","#C32238","#F7F4F0","#46371E33","#FFFFFF","#83212E"]},
"rosaantigo":{"v":0,"e":["#2C141F","#F7E4E9","#B2969E","#E7A9BA","#E7A9BA","#451E2B","#F8E3EA24","#381A27","#E7A9BA"],"c":["#EFC7D2","#381A27","#68374A","#724956","#724956","#F6DFE5","#381A284D","#FFFFFF","#724956"]},
"vidro-rosaantigo":{"v":1,"e":["#191013","#FBF7F8","#D8CACF","#E57396","#E0527E","#2C1C21","#DAE6F329","#191013","#E0527E"],"c":["#E2D0D5","#200E14","#4B343B","#83213F","#C32255","#F6F1F3","#46232D33","#FFFFFF","#83213F"]},
"pessego":{"v":0,"e":["#32130C","#FFF4EF","#BFA098","#FFD6C2","#FFD6C2","#522015","#FFF1F124","#7A2E1E","#FFD6C2"],"c":["#FFE5D9","#5C2317","#9A4431","#855848","#855848","#FFF2EB","#7B2E1E4D","#FFFFFF","#855848"]},
"vidro-pessego":{"v":1,"e":["#1F0F09","#FBF8F7","#D8CECA","#F56E3D","#F56E3D","#371B10","#DAE6F329","#1F0F09","#F56E3D"],"c":["#EECFC3","#20130E","#4B3A34","#9B2F08","#DA420B","#FAF0ED","#4B281933","#FFFFFF","#9B2F08"]},
"cobre":{"v":0,"e":["#2C170B","#FCE9D8","#B19583","#E8A067","#E8A067","#44200E","#FFEAD524","#3B1F0E","#E8A067"],"c":["#F2C5A0","#341B0C","#6E3718","#814025","#814025","#FAE3CF","#3C1E0D4D","#FFFFFF","#814025"]},
"vidro-cobre":{"v":1,"e":["#1C110D","#FBF8F7","#D8CECA","#E07C52","#E07C52","#311E16","#DAE6F329","#1C110D","#E07C52"],"c":["#E8D3CA","#20130E","#4B3B34","#853D1F","#C35322","#F8F2EF","#4B281933","#FFFFFF","#853D1F"]},
"terracota":{"v":0,"e":["#261612","#F7EFEE","#A0918E","#D6A599","#D6A599","#311C16","#F8F1F124","#261612","#D6A599"],"c":["#E7CAC4","#261612","#47271F","#7A4437","#7A4437","#F4E9E7","#2417114D","#FFFFFF","#7A4437"]},
"vidro-terracota":{"v":1,"e":["#19110F","#FBF8F7","#D8CDCA","#E37D63","#E06F52","#2D1F1B","#DAE6F329","#19110F","#E06F52"],"c":["#E3D3CF","#20120E","#4B3934","#833521","#C34422","#F7F2F1","#46282333","#FFFFFF","#833521"]},
"cafe":{"v":0,"e":["#241A13","#FFF9F0","#B2A59A","#EDE3D4","#EDE3D4","#3E2C1F","#FFF8F124","#3B2A1F","#EDE3D4"],"c":["#F6EEE2","#3B2A1F","#765A44","#736451","#736451","#FEF7EE","#3C2B1E4D","#FFFFFF","#736451"]},
"vidro-cafe":{"v":1,"e":["#1C140D","#FBF8F7","#D8D1CA","#E09352","#E09352","#302317","#DAE6F329","#1C140D","#E09352"],"c":["#E7D8CB","#1F160F","#4B3F34","#834E21","#C36C22","#F8F3EF","#4B321933","#FFFFFF","#834E21"]},
"areia":{"v":0,"e":["#261A13","#FFF6E8","#B2A191","#F4D9B6","#F4D9B6","#402A1A","#FFF8EA24","#3E2A1F","#F4D9B6"],"c":["#FAE8CF","#3E2A1F","#6F492D","#7B5F3F","#7B5F3F","#FEF4E4","#3F2B1E4D","#FFFFFF","#7B5F3F"]},
"vidro-areia":{"v":1,"e":["#1C150D","#FBF9F7","#D8D2CA","#E09E52","#E09E52","#302517","#DAE6F329","#1C150D","#E09E52"],"c":["#E7DACB","#20180E","#4B4134","#835521","#C37822","#F8F4EF","#4B371933","#FFFFFF","#835521"]},
"ouro":{"v":0,"e":["#261A00","#FFF9E0","#AB9F7B","#FFD700","#FFD700","#3B2A00","#FFF8E324","#2F2000","#FFD700"],"c":["#FFE870","#2F2000","#654A00","#7D5F00","#7D5F00","#FFF6CE","#2E21004D","#FFFFFF","#7D5F00"]},
"vidro-ouro":{"v":1,"e":["#1F1A09","#FBFAF7","#D8D5CA","#F5C93D","#F5C93D","#372E10","#DAE6F329","#1F1A09","#F5C93D"],"c":["#EEE4C3","#201C0E","#4B4634","#7E6207","#AA8409","#FAF7ED","#4B411933","#FFFFFF","#7E6207"]},
"mel":{"v":0,"e":["#221C05","#FFF3D8","#B3A786","#F3D789","#F3D789","#3C2F09","#FFF1D524","#5A4A0D","#F3D789"],"c":["#F9E5B1","#3C3109","#735811","#755C25","#755C25","#FEF1D2","#59490D4D","#FFFFFF","#755C25"]},
"vidro-mel":{"v":1,"e":["#1D180B","#FBF9F7","#D8D4CA","#E4B54E","#E4B54E","#332A14","#DAE6F329","#1D180B","#E4B54E"],"c":["#EADFC7","#201A0E","#4B4434","#7B5B13","#B6851C","#F9F6EE","#4B3C1933","#FFFFFF","#856214"]},
"champanhe":{"v":0,"e":["#2A1805","#FFF5E1","#AC9881","#F2D7A4","#F2D7A4","#3D2209","#FFF8E324","#2E1A05","#F2D7A4"],"c":["#F9E6C3","#2E1A05","#6A431A","#765D2D","#765D2D","#FEF3DC","#2E1A074D","#FFFFFF","#765D2D"]},
"vidro-champanhe":{"v":1,"e":["#1C170D","#FBF9F7","#D8D3CA","#E0AF52","#E0AF52","#302717","#DAE6F329","#1C170D","#E0AF52"],"c":["#E7DDCB","#201A0E","#4B4334","#79591F","#B27F1F","#F8F5EF","#4B3C1933","#FFFFFF","#836021"]},
"lima":{"v":0,"e":["#0E1F08","#E2F7C2","#899F71","#A4E75A","#A4E75A","#172D0B","#E3F8BF24","#0E1F08","#A4E75A"],"c":["#C3EF8E","#0E1F08","#2B4F13","#406B18","#406B18","#DDF6BA","#0D1E074D","#FFFFFF","#406B18"]},
"vidro-lima":{"v":1,"e":["#141C0D","#F9FBF7","#D1D8CA","#97E052","#97E052","#233116","#DAE6F329","#141C0D","#97E052"],"c":["#D8E8C9","#17200E","#3F4B34","#416C19","#57981B","#F3F8EF","#324B1933","#FFFFFF","#46751A"]},
"oliva":{"v":0,"e":["#161E05","#F5FAE6","#A0AA89","#D9EC9A","#D9EC9A","#26350B","#F8F8E324","#2B3A0A","#D9EC9A"],"c":["#E7F3C0","#2B3A0A","#4F6819","#5A6B2C","#5A6B2C","#F3F9E0","#2B3C0A4D","#FFFFFF","#5A6B2C"]},
"vidro-oliva":{"v":1,"e":["#181C0D","#FAFBF7","#D4D8CA","#BAE052","#BAE052","#2A3117","#DAE6F329","#181C0D","#BAE052"],"c":["#DFE7CA","#1B200E","#454B34","#556A1A","#76981B","#F6F8EF","#3C4B1933","#FFFFFF","#556A1A"]},
"pistache":{"v":0,"e":["#0F200E","#F3FBE6","#98AB91","#C7E9A5","#C7E9A5","#193518","#F1F8E324","#1B3B1A","#C7E9A5"],"c":["#DDF2C6","#1B3B1A","#3B652F","#4A6C37","#4A6C37","#EFFAE1","#1A3C1A4D","#FFFFFF","#4A6C37"]},
"vidro-pistache":{"v":1,"e":["#131B0E","#F8FBF7","#CFD8CA","#86E052","#86E052","#212F19","#DAE6F329","#131B0E","#86E052"],"c":["#D5E5CC","#14200E","#3D4B34","#3C721D","#4DA01C","#F3F7F0","#2D4B1E33","#FFFFFF","#3C721D"]},
"esmeralda":{"v":0,"e":["#071D16","#D6F7E8","#7B9C8F","#5EBE97","#5EBE97","#0A281F","#D5F8EA24","#071D16","#5EBE97"],"c":["#9ADBC0","#071D16","#0F3527","#215A42","#215A42","#CCF2E2","#071E174D","#FFFFFF","#215A42"]},
"vidro-esmeralda":{"v":1,"e":["#0F1A15","#F7FBF9","#CAD8D2","#52E0A3","#52E0A3","#1A2E25","#DAE6F329","#0F1A15","#52E0A3"],"c":["#CEE4DA","#0E2018","#344B41","#1D724D","#1CA068","#F0F7F4","#1E463733","#FFFFFF","#1D724D"]},
"salvia":{"v":0,"e":["#161D19","#F0F4F2","#939A96","#C4D5CA","#C4D5CA","#1D2721","#F1F1F124","#18201B","#C4D5CA"],"c":["#DAE5DE","#18201B","#2C3B31","#516357","#516357","#ECF2EF","#17211A4D","#FFFFFF","#516357"]},
"vidro-salvia":{"v":1,"e":["#101913","#F7FBF8","#CAD8CF","#52E080","#52E080","#1C2B21","#DAE6F329","#101913","#52E080"],"c":["#D0E1D6","#0E2014","#344B3C","#1D7238","#1CA047","#F1F6F3","#23412D33","#FFFFFF","#1D7238"]},
"esp-limao":{"v":0,"e":["#050505","#FAFAFA","#C2C2C2","#B4F000","#B4F000","#171717","#FFFFFF24","#0A0A0A","#B4F000"],"c":["#ECECEC","#0D0D0D","#3B3B3B","#4B6403","#4B6403","#FFFFFF","#00000029","#FFFFFF","#4B6403"]},
"vidro-esp-limao":{"v":1,"e":["#050505","#FAFAFA","#C2C2C2","#B4F000","#B4F000","#171717","#FFFFFF24","#0A0A0A","#B4F000"],"c":["#ECECEC","#0D0D0D","#3B3B3B","#4B6403","#A9E100","#FFFFFF","#00000029","#FFFFFF","#4B6403"]},
"esp-laranja":{"v":0,"e":["#161616","#FAFAFA","#C2C2C2","#FF7A1F","#FF7A1F","#282828","#FFFFFF24","#0A0A0A","#FF7A1F"],"c":["#ECECEC","#0D0D0D","#3B3B3B","#9B4104","#9B4104","#FFFFFF","#00000029","#FFFFFF","#9B4104"]},
"vidro-esp-laranja":{"v":1,"e":["#161616","#FAFAFA","#C2C2C2","#FF7A1F","#FF7A1F","#282828","#FFFFFF24","#0A0A0A","#FF7A1F"],"c":["#ECECEC","#0D0D0D","#3B3B3B","#9B4104","#FF7A1F","#FFFFFF","#00000029","#FFFFFF","#9B4104"]},
"esp-sprint":{"v":0,"e":["#050505","#FAFAFA","#C2C2C2","#FF5173","#FF5173","#171717","#FFFFFF24","#0A0A0A","#FF5173"],"c":["#ECECEC","#0D0D0D","#3B3B3B","#B80528","#B80528","#FFFFFF","#00000029","#FFFFFF","#B80528"]},
"vidro-esp-sprint":{"v":1,"e":["#050505","#FAFAFA","#C2C2C2","#FF5173","#FF3D63","#171717","#FFFFFF24","#0A0A0A","#FF5173"],"c":["#ECECEC","#0D0D0D","#3B3B3B","#B80528","#FF3D63","#FFFFFF","#00000029","#FFFFFF","#B80528"]},
"esp-raia":{"v":0,"e":["#161616","#FAFAFA","#C2C2C2","#1FD2F2","#1FD2F2","#282828","#FFFFFF24","#0A0A0A","#1FD2F2"],"c":["#ECECEC","#0D0D0D","#3B3B3B","#076576","#076576","#FFFFFF","#00000029","#FFFFFF","#076576"]},
"vidro-esp-raia":{"v":1,"e":["#161616","#FAFAFA","#C2C2C2","#1FD2F2","#1FD2F2","#282828","#FFFFFF24","#0A0A0A","#1FD2F2"],"c":["#ECECEC","#0D0D0D","#3B3B3B","#076576","#1FD2F2","#FFFFFF","#00000029","#FFFFFF","#076576"]},
"esp-podio":{"v":0,"e":["#050505","#FAFAFA","#C2C2C2","#FFD21F","#FFD21F","#171717","#FFFFFF24","#0A0A0A","#FFD21F"],"c":["#ECECEC","#0D0D0D","#3B3B3B","#6E5803","#6E5803","#FFFFFF","#00000029","#FFFFFF","#6E5803"]},
"vidro-esp-podio":{"v":1,"e":["#050505","#FAFAFA","#C2C2C2","#FFD21F","#FFD21F","#171717","#FFFFFF24","#0A0A0A","#FFD21F"],"c":["#ECECEC","#0D0D0D","#3B3B3B","#6E5803","#FAC800","#FFFFFF","#00000029","#FFFFFF","#6E5803"]},
"esp-eletrico":{"v":0,"e":["#161616","#FAFAFA","#C2C2C2","#C785FF","#C785FF","#282828","#FFFFFF24","#0A0A0A","#C785FF"],"c":["#ECECEC","#0D0D0D","#3B3B3B","#8106EA","#8106EA","#FFFFFF","#00000029","#FFFFFF","#8106EA"]},
"vidro-esp-eletrico":{"v":1,"e":["#161616","#FAFAFA","#C2C2C2","#C785FF","#B45CFF","#282828","#FFFFFF24","#0A0A0A","#C785FF"],"c":["#ECECEC","#0D0D0D","#3B3B3B","#8106EA","#B45CFF","#FFFFFF","#00000029","#FFFFFF","#8106EA"]},
"esp-multi":{"v":0,"e":["#050505","#FAFAFA","#C2C2C2","#8DF01E","#8DF01E","#171717","#FFFFFF24","#0A0A0A","#8DF01E"],"c":["#ECECEC","#0D0D0D","#3B3B3B","#386407","#386407","#FFFFFF","#00000029","#FFFFFF","#386407"]},
"vidro-esp-multi":{"v":1,"e":["#050505","#FAFAFA","#C2C2C2","#8DF01E","#8DF01E","#171717","#FFFFFF24","#0A0A0A","#8DF01E"],"c":["#ECECEC","#0D0D0D","#3B3B3B","#386407","#80E50F","#FFFFFF","#00000029","#FFFFFF","#386407"]},
"esp-triatlo":{"v":0,"e":["#161616","#FAFAFA","#C2C2C2","#FF7771","#FF7771","#282828","#FFFFFF24","#0A0A0A","#FF7771"],"c":["#ECECEC","#0D0D0D","#3B3B3B","#B80D05","#B80D05","#FFFFFF","#00000029","#FFFFFF","#B80D05"]},
"vidro-esp-triatlo":{"v":1,"e":["#161616","#FAFAFA","#C2C2C2","#FF7771","#FF5A52","#282828","#FFFFFF24","#0A0A0A","#FF7771"],"c":["#ECECEC","#0D0D0D","#3B3B3B","#B80D05","#FF5A52","#FFFFFF","#00000029","#FFFFFF","#B80D05"]},
"petroleo":{"v":0,"e":["#0F1E1F","#EEF6F7","#8E9D9E","#6FC0C2","#6FC0C2","#152B2C","#F1F8F824","#122526","#6FC0C2"],"c":["#AFDBDD","#122526","#204547","#295C5E","#295C5E","#E4F2F3","#1124244D","#FFFFFF","#295C5E"]},
"vidro-petroleo":{"v":1,"e":["#101919","#F7FAFB","#CAD8D8","#52DDE0","#52DDE0","#1B2C2C","#DAE6F329","#101919","#52DDE0"],"c":["#CFE2E2","#0E2020","#344B4B","#1D7072","#1C9DA0","#F1F6F6","#23464633","#FFFFFF","#1D7072"]},
"aco":{"v":0,"e":["#06141B","#CCD0CF","#80898C","#9BA8AB","#9BA8AB","#0A1922","#CDCDCD24","#06141B","#9BA8AB"],"c":["#B4BCBD","#050F14","#162630","#3A4853","#3A4853","#C8CDCC","#07141A4D","#FFFFFF","#3A4853"]},
"vidro-aco":{"v":1,"e":["#0D151C","#F7F9FB","#CAD2D8","#52A2E0","#52A2E0","#172530","#DAE6F329","#0D151C","#52A2E0"],"c":["#CBDBE7","#0F181F","#34414B","#215883","#227DC3","#EFF4F8","#19374B33","#FFFFFF","#215883"]},
"glacial":{"v":0,"e":["#091B3C","#EAF6FF","#869CB7","#B9DEFF","#B9DEFF","#0A2954","#EAF8FF24","#0A1F44","#B9DEFF"],"c":["#D2EAFF","#0A1F44","#104C95","#366792","#366792","#E6F4FF","#0A1E464D","#FFFFFF","#366792"]},
"vidro-glacial":{"v":1,"e":["#09151F","#F7F9FB","#CAD2D8","#3D9FF5","#3D9FF5","#102537","#DAE6F329","#09151F","#3D9FF5"],"c":["#C3DAEE","#0E1820","#34404B","#08569B","#0B79DA","#EDF4FA","#19374B33","#FFFFFF","#08569B"]},
"agua":{"v":0,"e":["#002121","#E8FFFB","#85ADAA","#A6F4EA","#A6F4EA","#003534","#EAFFF824","#004D4D","#A6F4EA"],"c":["#C7FAF3","#003F3F","#006D67","#1B7268","#1B7268","#E3FEFA","#004C4C4D","#FFFFFF","#1B7268"]},
"vidro-agua":{"v":1,"e":["#0C1D1B","#F7FBFA","#CAD8D6","#51E1CF","#51E1CF","#15332F","#DAE6F329","#0C1D1B","#51E1CF"],"c":["#C8EAE6","#0E201E","#344B48","#137165","#1A9888","#EEF9F7","#194B4633","#FFFFFF","#137165"]},
"eletrico":{"v":0,"e":["#001F2E","#E6FCFF","#7FA0AC","#7BEFFF","#7BEFFF","#002B3F","#E3FFFF24","#001F2E","#7BEFFF"],"c":["#B1F6FF","#001F2E","#004F6B","#006E90","#006E90","#DDFBFF","#001E2E4D","#FFFFFF","#006E90"]},
"vidro-eletrico":{"v":1,"e":["#091A1F","#F7FAFB","#CAD5D8","#3DC9F5","#3DC9F5","#102E37","#DAE6F329","#091A1F","#3DC9F5"],"c":["#C3E4EE","#0E1C20","#34464B","#096886","#0A92BD","#EDF7FA","#19414B33","#FFFFFF","#087091"]},
"lavanda":{"v":0,"e":["#21143A","#F5F2FF","#ABA0CB","#DDD0FF","#DDD0FF","#362269","#F8F1FF24","#4B2E83","#DDD0FF"],"c":["#E9E1FF","#3B2467","#6849AE","#665A8A","#665A8A","#F3EFFF","#4C2E844D","#FFFFFF","#665A8A"]},
"vidro-lavanda":{"v":1,"e":["#0F091F","#F8F7FB","#CECAD8","#9A7CF7","#7247F5","#1A1037","#DAE6F329","#FFFFFF","#7247F5"],"c":["#CEC3EE","#120E20","#3A344B","#2C089B","#3F0BDA","#F0EDFA","#28194B33","#FFFFFF","#2C089B"]},
"ameixa":{"v":0,"e":["#20181F","#F4F0F3","#9B9399","#B798B1","#B798B1","#291E27","#F1F1F124","#20181F","#B798B1"],"c":["#D6C4D2","#20181F","#3B2B38","#62465C","#62465C","#EFE9EE","#21171E4D","#FFFFFF","#62465C"]},
"vidro-ameixa":{"v":1,"e":["#191017","#FBF7FA","#D8CAD5","#E363C9","#E052C3","#2B1C28","#DAE6F329","#191017","#E052C3"],"c":["#E1D0DE","#200E1C","#4B3447","#83216E","#C322A2","#F6F1F5","#41233C33","#FFFFFF","#83216E"]}};
var html=document.documentElement,LS=null;try{LS=window.localStorage;}catch(e){}
function g(k){try{return LS?LS.getItem(k):null;}catch(e){return null;}}
var tema=g('saga-tema')==='light'?'light':'dark',cor=g('saga-cor-salva')||g('saga-cor')||'azul';
if(cor==='vidro-livre')cor='vidro-azul';if(!CORES[cor])cor='azul';
var d=CORES[cor],p=d[tema==='light'?'c':'e'],claro=tema==='light',s=html.style;
html.setAttribute('data-theme',tema);html.setAttribute('data-login-cor',cor);s.colorScheme=claro?'light':'dark';s.background=p[0];
s.setProperty('--fundo',p[0]);s.setProperty('--texto',p[1]);s.setProperty('--apagado',p[2]);s.setProperty('--destaque',p[3]);
s.setProperty('--brilho',p[4]);s.setProperty('--painel',p[5]);s.setProperty('--borda',p[6]);s.setProperty('--botao',p[8]);s.setProperty('--botao-texto',p[7]);
s.setProperty('--anel','color-mix(in srgb,'+p[8]+' 24%,transparent)');s.setProperty('--info',p[3]);
var metal=false;try{var mc=JSON.parse(g('saga-metal-cores')||'null');metal=!!(mc&&mc[cor]);if(!mc&&g('saga-metal')==='1')metal=true;}catch(e){}
if(metal)html.classList.add('login-metal');
if(cor==='pb'||cor==='vidro-pb')html.classList.add('login-pb');
if(d.v){html.classList.add('login-vidro');
  var fixo=g('saga-fundo-fixo')?g('saga-fundo-fixo-img'):null,f=fixo?'imagem':(g('saga-vidro-fundo')||'montanhas'),img=fixo||(f==='imagem'?g('saga-vidro-imagem'):null);
  if(f==='imagem'&&!img)f='montanhas';if(['montanhas','cidade','grade','imagem','limpo'].indexOf(f)<0)f='montanhas';
  html.setAttribute('data-login-fundo',f);
  try{
    (function(){
      function hsl2rgb(h,s,l){h=((h%360)+360)%360;s=Math.max(0,Math.min(1,s));l=Math.max(0,Math.min(1,l));var c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,r=0,g=0,b=0;
        if(h<60){r=c;g=x;}else if(h<120){r=x;g=c;}else if(h<180){g=c;b=x;}else if(h<240){g=x;b=c;}else if(h<300){r=x;b=c;}else{r=c;b=x;}
        return [Math.round((r+m)*255),Math.round((g+m)*255),Math.round((b+m)*255)];}
      function hex2hsl(hex){var n=parseInt(String(hex||'').replace('#',''),16);if(isNaN(n))n=0x5AA9FF;var r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,h=0,s=0,d=mx-mn;
        if(d){s=d/(1-Math.abs(2*l-1));if(mx===r)h=60*(((g-b)/d)%6);else if(mx===g)h=60*((b-r)/d+2);else h=60*((r-g)/d+4);}return [h,s,l];}
      function hx(c){return '#'+c.map(function(v){return ('0'+v.toString(16)).slice(-2);}).join('');}
      function lum(c){var a=c.map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);});return .2126*a[0]+.7152*a[1]+.0722*a[2];}
      function contraste(a,b){var x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
      // sobe (ou desce) a luz da cor até ter o contraste pedido com o fundo
      function ajustar(h,s,l,fundo,min,subir){var c=hsl2rgb(h,s,l);for(var i=0;i<40&&contraste(c,fundo)<min;i++){l+=subir?.02:-.02;c=hsl2rgb(h,s,l);}return c;}
      function rgba(c,a){return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')';}
      var W=1600,H=900;
      function estrelas(){var s=7,o='';function rnd(){s=(s*9301+49297)%233280;return s/233280;}for(var i=0;i<110;i++){o+="<circle cx='"+Math.round(rnd()*W)+"' cy='"+Math.round(rnd()*H*.5)+"' r='"+(rnd()*1.2+.3).toFixed(1)+"' fill='%23fff' fill-opacity='"+(.25+rnd()*.6).toFixed(2)+"'/>";}return o;}
      function svg(corpo){return "url(\"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 "+W+" "+H+"' preserveAspectRatio='xMidYMax slice'>").replace(/%23/g,'%23')+corpo+encodeURIComponent('</svg>')+"\")";}
      function montes(cores,escuro,alfas){var o=escuro?estrelas():'';cores.forEach(function(cor,k){var base=H*(.52+k*.14),amp=H*(.16-k*.03),seed=k*37+11,d='M0 '+H;
        for(var px=0;px<=W+40;px+=40){d+='L'+px+' '+Math.round(base-Math.abs(Math.sin(px/(180-k*30)+seed))*amp-Math.sin(px/67+seed*2)*amp*.25);}
        o+="<path d='"+d+"L"+W+" "+H+"Z' fill='"+cor.replace('#','%23')+"' fill-opacity='"+alfas[k]+"'/>";});return svg(o);}
      function cidade(cores,escuro,alfas,bri){var o=escuro?estrelas():'';for(var k=0;k<3;k++){var px=-10,base=H*(.62+k*.12),d='',j2='';
        while(px<W){var bw=24+((px*7+k*13)%46),bh=H*(.08+((px*13+k*29)%100)/100*.22)*(1-k*.2);d+='M'+px+' '+Math.round(base-bh)+'h'+bw+'V'+H+'h-'+bw+'Z';
          if(escuro&&k===2){for(var j=0;j<6;j++){if(((px+j*17)%5)===0)j2+='M'+(px+5+(j%3)*7)+' '+Math.round(base-bh+8+Math.floor(j/3)*10)+'h3v4h-3Z';}}px+=bw+2;}
        o+="<path d='"+d+"' fill='"+cores[k].replace('#','%23')+"' fill-opacity='"+alfas[k]+"'/>";if(j2)o+="<path d='"+j2+"' fill='"+bri.replace('#','%23')+"' fill-opacity='.5'/>";}return svg(o);}
      // op (17/11, cores em dobro): matizFundo/satFundo = o fundo com outra cor que o destaque (ex.: Natal = fundo verde e
      // destaque vermelho; Grafite e Ônix = fundo sem cor); satDestaque/luzDestaque = destaque cinza (Ônix); halo = cor do brilho
      // do céu no escuro (Ônix: brilho quente). Sem op = o "A sua cor" de sempre (mesma conta).
      window.sagaVidroLivre=function(hex,op){op=op||{};
        var t=hex2hsl(hex),h=t[0],s=Math.max(.35,Math.min(.9,t[1])),v={},hf=op.matizFundo!=null?op.matizFundo:h,sb=op.satFundo!=null?op.satFundo:s*.6;
        var saB=op.satDestaque!=null?op.satDestaque:Math.max(s,.7),saD=op.satDestaque!=null?op.satDestaque:Math.max(s,.6),stx=op.satFundo!=null?Math.min(.3,sb):.3,smu=op.satFundo!=null?Math.min(.15,sb):.15;
        var lB=op.luzDestaque!=null?op.luzDestaque:.6,lD=op.luzDestaque!=null?Math.min(.95,op.luzDestaque+.12):.72;
        var halo=op.halo?(function(){var n=parseInt(op.halo.replace('#',''),16);return [n>>16&255,n>>8&255,n&255];})():null;
        // 03/12/2026 (Dr. Victor: "as letras pequenas e apagadas quase não se leem sobre a foto"): texto e apagado mais firmes
        // (escuro: texto 97% de luz e apagado com contraste >= 7; claro: texto >= 14 e apagado >= 8); o halo fica no saga_tema.css
        // escuro
        // luzFundo (19/11, Dr. Victor: Ônix x Grafite bem diferentes no escuro): o Ônix usa fundo mais preto; sem op = .08 de sempre
        var lz=op.luzFundo!=null?op.luzFundo/.08:1;
        var f=hsl2rgb(hf,sb,.08*lz),f2=hsl2rgb(hf,sb,.14*lz),vid=hsl2rgb(hf,sb,.18*lz);
        var bri=ajustar(h,saB,lB,f2,3.2,true),dest=ajustar(h,saD,lD,f2,4.5,true),tx=hsl2rgb(hf,stx,.975),mu=ajustar(hf,smu,.82,f2,7,true);
        var mo=[hx(hsl2rgb(hf,sb*.8,.10*lz)),hx(hsl2rgb(hf,sb*.8,.13*lz)),hx(hsl2rgb(hf,sb*.8,.16*lz))];
        v.e={fundo:hx(f),navy2:rgba(f,.55),navy3:rgba(f2,.6),panel:rgba(vid,.58),panel2:rgba(vid,.66),solid:hx(f2),borda:'rgba(220,232,245,.16)',borda2:'rgba(220,232,245,.09)',texto:hx(tx),muted:hx(mu),gold:hx(bri),gold2:hx(dest),
          ceu:'linear-gradient(180deg,'+hx(hsl2rgb(hf,sb,.06*lz))+' 0%,'+hx(hsl2rgb(hf,sb,.17*lz))+' 60%,'+hx(hsl2rgb(hf,sb*.8,.32*lz))+' 100%)',halo:'radial-gradient(900px 600px at 78% 18%,'+rgba(halo||bri,.30)+',transparent 70%)',
          montes:montes(mo,true,[1,1,1]),cidade:cidade(mo,true,[1,1,1],hx(bri)),grade:rgba(bri,.22),veu:'linear-gradient(180deg,'+rgba(f,.42)+','+rgba(f,.76)+')',vidro:rgba(vid,.40),vidro2:rgba(vid,.66),brilho:hx(bri),
          // 03/12/2026: com FOTO de fundo as superfícies ficam mais firmes (a foto aparece menos atrás do texto)
          panelf:rgba(vid,.76),panel2f:rgba(vid,.82),navy2f:rgba(f,.72),navy3f:rgba(f2,.76)};
        // claro (19/11, Dr. Victor: "o modo claro está muito puxado para o branco; mais puxado para a cor; o que é branco no
        // escuro vai para o preto no claro e vice-versa"): céu, fundo e vidro TINGIDOS da cor (nada de branco puro) e a
        // barra de cima ESCURA na cor (top*), com o texto, o apagado e o destaque conferidos sobre o vidro tingido
        var sc=Math.min(.6,Math.max(.12,sb*1.05));if(op.satFundo!=null&&sb<.05)sc=sb;
        var cf=hsl2rgb(hf,sc,.85),cf2=hsl2rgb(hf,sc,.92),branco=[255,255,255],vtc=hsl2rgb(hf,sc,.955),vtc2=hsl2rgb(hf,sc,.925);
        var cdest=ajustar(h,saD,.32,vtc2,4.8,false),cbri=ajustar(h,saB,.45,vtc,3,false),ctx=ajustar(hf,op.satFundo!=null?Math.min(.4,sb):.4,.09,vtc2,14,false),cmu=ajustar(hf,op.satFundo!=null?Math.min(.18,sb):.18,.25,vtc2,8,false);
        while(contraste(cdest,branco)<4.5){var ht=hex2hsl(hx(cdest));cdest=hsl2rgb(ht[0],ht[1],ht[2]-.02);}
        // 11/12/2026 (Dr. Victor: "no modo claro o texto deve ficar preto para ter contraste"): montanhas e cidade do CLARO mais claras
        // (antes .62/.50/.38: a de baixo ficava azul-escura e a letra preta sumia nela); o desenho continua, só um tom mais claro
        var cmo=[hx(hsl2rgb(hf,sb,.78)),hx(hsl2rgb(hf,sb,.70)),hx(hsl2rgb(hf,sb,.62))];
        var ctop=op.satDestaque===0?hsl2rgb(0,0,.09):hsl2rgb(h,Math.min(.65,Math.max(.25,saD*.7)),.17),ctopTx=hsl2rgb(hf,Math.min(.3,sc),.96);
        var ctopDest=op.satDestaque===0?hsl2rgb(0,0,.9):ajustar(h,saB,.7,ctop,4.6,true),ctopMu=ajustar(hf,Math.min(.25,sc),.78,ctop,4.6,true),borC=hsl2rgb(hf,Math.min(.5,sc+.1),.2);
        v.c={fundo:hx(cf),navy2:rgba(cf,.55),navy3:rgba(cf2,.6),panel:rgba(vtc,.62),panel2:rgba(vtc2,.72),solid:hx(vtc),borda:rgba(borC,.2),borda2:rgba(borC,.12),texto:hx(ctx),muted:hx(cmu),gold:hx(cdest),gold2:hx(cbri),
          ceu:'linear-gradient(180deg,'+hx(hsl2rgb(hf,sc,.72))+' 0%,'+hx(cf)+' 60%,'+hx(cf2)+' 100%)',halo:'radial-gradient(900px 600px at 78% 18%,'+rgba(cbri,.34)+',transparent 70%)',
          montes:montes(cmo,false,[.55,.7,.85]),cidade:cidade(cmo,false,[.55,.7,.85],hx(cbri)),grade:rgba(cbri,.22),veu:'linear-gradient(180deg,'+rgba(cf,.42)+','+rgba(cf,.66)+')',vidro:rgba(vtc,.55),vidro2:rgba(vtc,.78),brilho:hx(cbri),
          top:rgba(ctop,.86),toptx:hx(ctopTx),topmu:hx(ctopMu),topdest:hx(ctopDest),
          // 03/12 tarde (Dr. Victor: "esse contraste está uma merda no claro"): com FOTO de fundo, no claro, painéis, menu e
          // barra quase sólidos (alfa >= .9), véu mais forte sobre a foto e contornos firmes
          panelf:rgba(vtc,.92),panel2f:rgba(vtc2,.95),navy2f:rgba(cf,.90),navy3f:rgba(cf2,.92),vidrof:rgba(vtc,.92),vidro2f:rgba(vtc,.96),
          topf:rgba(ctop,.96),bordaf:rgba(borC,.38),borda2f:rgba(borC,.24),veuf:'linear-gradient(180deg,'+rgba(cf,.72)+','+rgba(cf,.84)+')'};
        v.amostra=[v.e.fundo,v.e.solid,v.e.gold,v.c.fundo,v.c.gold2,v.c.gold];
        return v;};
      // 17/11 (Dr. Victor, cores em dobro): a versão VIDRO das cores normais e o Vidro Ônix (preto e cinza) saem da mesma
      // conta do "A sua cor", com a semente fixa de cada uma (variáveis --vl-*, regras do vidro-livre no saga_tema.css)
      window.SAGA_VIDRO_SEMENTES={
        'vidro-azul':{cor:'#4B8AF5',satFundo:.45},
        // 19/11 (Dr. Victor): o tom QUENTE fica só no Grafite (cinza grafite levemente quente, destaque champanhe)
        'vidro-grafite':{cor:'#D4B98A',matizFundo:34,satFundo:.16,satDestaque:.45,halo:'#C9A46A'},
        'vidro-novembro':{cor:'#3A9DE6',satFundo:.55},
        'vidro-rosa':{cor:'#E85A93',satFundo:.35},
        'vidro-natal':{cor:'#E0454E',matizFundo:150,satFundo:.40},
        // 19/11 (Dr. Victor): Ônix = preto e cinza NEUTROS (sem o brilho amarelado), fundo bem preto, brilho prata
        'vidro-onix':{cor:'#E8E8E8',satFundo:.0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.045},
        'vidro-pb':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#CCCCCC',luzFundo:.045},
        // 31/12/2026: ESPORTES em vidro: a base é a do Vidro Ônix (preto ou grafite, sem cor); a cor viva vem do bloco ESPORTES do saga_tema.css
        'vidro-esp-limao':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.045},'vidro-esp-laranja':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.085},'vidro-esp-sprint':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.045},'vidro-esp-raia':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.085},'vidro-esp-podio':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.045},'vidro-esp-eletrico':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.085},'vidro-esp-multi':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.045},'vidro-esp-triatlo':{cor:'#E8E8E8',satFundo:0,satDestaque:0,luzDestaque:.82,halo:'#C8CDD2',luzFundo:.085},
        // 19/11: paletas do Dr. Victor em vidro
        'vidro-rubi':{cor:'#C71F24'},'vidro-bordo':{cor:'#991D3C'},'vidro-ouro':{cor:'#D4A200'},'vidro-lima':{cor:'#76C52C'},'vidro-aco':{cor:'#4A5C6A',satFundo:.35},'vidro-marsala':{cor:'#6D2932',matizFundo:33,satFundo:.3},'vidro-cafe':{cor:'#B08968',satFundo:.35},'vidro-mel':{cor:'#CC961F'},
        // 01/12: as 14 paletas novas em vidro
        'vidro-cereja':{cor:'#D4193C'},'vidro-glacial':{cor:'#5BAFF9'},'vidro-pistache':{cor:'#8FCF6A'},'vidro-lavanda':{cor:'#BCA6FF'},'vidro-agua':{cor:'#34DCC7'},'vidro-carmim':{cor:'#FF4757'},'vidro-areia':{cor:'#D9A870'},'vidro-eletrico':{cor:'#00C2FF'},'vidro-oliva':{cor:'#B4D658'},'vidro-pessego':{cor:'#FFA98A'},'vidro-esmeralda':{cor:'#2E7D5B'},'vidro-rosaantigo':{cor:'#C27C92'},'vidro-champanhe':{cor:'#D1A450'},'vidro-cobre':{cor:'#D2693C'},
        // 23/12: Petróleo, Terracota, Ameixa e Sálvia em vidro
        'vidro-petroleo':{cor:'#3E8B8D'},'vidro-terracota':{cor:'#B76752'},'vidro-ameixa':{cor:'#886180'},'vidro-salvia':{cor:'#8AA994'}};
      // 19/11 (modo claro com a cor): as 4 cores de vidro antigas usam a conta só no CLARO (o escuro delas fica no saga_tema.css)
      window.SAGA_VIDRO_CLARO={vidro:{cor:'#3C86D6',satFundo:.5},'vidro-ciano':{cor:'#14A8B0',satFundo:.5},'vidro-ambar':{cor:'#D27A1E',satFundo:.45},'vidro-aurora':{cor:'#7C5CE6',satFundo:.45}};
      // põe as variáveis no html (vale para o claro e o escuro; o tema troca sem refazer a conta)
      window.sagaVidroAplicarLivre=function(hex,op){var html=document.documentElement,v=window.sagaVidroLivre(hex,op);
        ['e','c'].forEach(function(p){Object.keys(v[p]).forEach(function(k){html.style.setProperty('--vl-'+p+'-'+k,v[p][k]);});});
        return v;};
    })();
    var sem=window.SAGA_VIDRO_SEMENTES[cor]||window.SAGA_VIDRO_CLARO[cor]||window.SAGA_VIDRO_SEMENTES['vidro-azul'],v=window.sagaVidroLivre(sem.cor,sem)[claro?'c':'e'],cam;
    if(f==='montanhas')cam=v.montes+' center bottom/cover no-repeat,'+v.halo+','+v.ceu;
    else if(f==='cidade')cam=v.cidade+' center bottom/cover no-repeat,'+v.halo+','+v.ceu;
    else if(f==='grade'){cam=v.halo+','+v.ceu;s.setProperty('--login-grade',v.grade);}
    else if(f==='limpo')cam=p[0];
    else{var veu=g('saga-vidro-veu'),u='url("'+String(img).replace(/["\\\n\r]/g,'')+'") center/cover no-repeat';html.classList.add('login-foto');
      cam=(veu==='forte'?(claro?v.veuf:v.veu)+',':veu!=='sem'?(function(){var n=parseInt(g('saga-vidro-veu-int'),10),c=g('saga-vidro-veu-cor');if(!(n>=0&&n<=100))n=35;c=/^#[0-9a-f]{6}$/i.test(c||'')?c:p[0];var q=function(x,m){return ' '+Math.round(Math.min(m,x)*10)/10+'%';};return 'linear-gradient(180deg,color-mix(in srgb,'+c+(claro?q(n*18/35,92):q(n*32/35,95))+',transparent),color-mix(in srgb,'+c+(claro?q(n*30/35,92):q(n*52/35,95))+',transparent)),';})():'')+u+','+v.ceu;}
    s.setProperty('--login-camada',cam);
  }catch(e){}
}
})();
