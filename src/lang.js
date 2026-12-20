(function(Wi) {
  "use strict";
  // Data rows share the order below. A missing label is a build error, never a silent fallback.
  const languages={en:"English",ru:"Русский",es:"Español",pt:"Português",zh:"中文",ar:"العربية",ja:"日本語",ko:"한국어",id:"Bahasa Indonesia"};
  const rows=[
    "book practice start title mute unmute help close language",
    "home again back next resume pause retry reset demo dodge cast dojo",
    "base boost mix power wait sec total pair keep connect scan linked",
    "stage clear lives left win loss shield slam shots final battles extra",
    "controls move shoot avoid guide objective rule training ready practiceTip",
    "levels","tips","names","roles","short","skills","descriptions"
  ];
  const order=["0","1","2","3","4","00","11","22","33","44","01","02","03","04","12","13","14","23","24","34"];
  const dict={};
  function register(code,lines){
    const item=dict[code]={};
    lines.trim().split("\n").map(x=>x.trim().split("|")).forEach((values,i)=>{
      const keys=rows[i].split(" ");
      if(i<5){
        if(values.length!==keys.length)throw Error(code+" "+keys[0]+" "+values.length);
        keys.forEach((key,j)=>item[key]=values[j]);
      }else{
        if(values.length!==(i<10?5:20))throw Error(code+" "+keys[0]+" "+values.length);
        item[keys[0]]=values;
      }
    });
    if(!item.tips||(!item.descriptions&&code!=="zh"))throw Error("Missing locale "+code);
  }
  register("zh",`
技能图鉴|试试技能|开始冒险|选择你的初始伙伴|关闭音效|开启音效|玩法说明|关闭|语言
返回选人|再来一局|返回|下一关|继续冒险|暂停|重新开始|重置靶子|演示|闪避|出招|试招草坪
基础|强化|融合|伤害|冷却|秒|总伤害|选择连接伙伴|保留一个基础技能|连接并出发|正在连接…|连接成功
第 {n} 关|信号恢复！|生命|剩余|全岛连通！|连接中断|护盾|碰撞！|出招|最终关|通过关卡|过关回复 1 颗心
操作|点地面或用 WASD / 方向键移动。|点敌人出招。按住场地减速瞄准，松手释放。按 J 攻击最近目标。|在红区蓄满前离开，或按空格闪避。按 Esc 暂停。|冒险规则|每关消灭所有干扰蝠，恢复 5 座岛的信号。青色守卫能给连线的敌人套上护盾，先击败它。|过关后只留一个基础技能，和新伙伴连接。同伴相同则强化，不同则融合。每次合体替换上一招。|试招|移动或出招开始|点靶子出招，或按「演示」查看效果。这里不会受伤。
晴风草坡|回声谷|风铃高地|双子哨站|云顶主塔
躲开红圈，击退两只干扰蝠。|红色直线是冲撞路线，借岩石挡住它。|粉色耳朵的法师会远程轰击你所在的位置。|先击败青色守卫，解除连线保护。|先破除青色守卫的护盾，再击败蝠王。蝠王受控时间较短。
`);
  Object.assign(dict.zh,{names:Wi.heroes.map(h=>h.name),roles:Wi.heroes.map(h=>h.role),
    short:Wi.heroes.map(h=>Wi.skills[h.id].summary),skills:order.map(k=>Wi.skills[k].name),
    descriptions:order.map(k=>Wi.skills[k].desc)});
  register("en",`
Skill Book|Try Skills|Start Run|Choose your starter|Mute|Sound on|How to play|Close|Language
Choose starter|New run|Back|Next stage|Resume|Pause|Restart run|Reset targets|Demo|Dodge|Attack|Practice field
Base|Boost|Fusion|Damage|Cooldown|s|Total damage|Pick a partner|Keep one base skill|Link & play|Connecting…|Connected!
Stage {n}|Signal restored!|Hearts|Bats left|All islands online!|Signal lost|Shield|Crash!|Casts|Final stage|Stages cleared|Heal one heart on clear
Controls|Click the ground to move, or use WASD or the arrow keys.|Tap a bat to attack. Hold to aim in slow motion, release to cast. J targets the nearest bat.|Escape red zones before they fill. Space dodges, Esc pauses.|How to win|Defeat the bats on five islands. Take out teal guards first to break their shield links.|Keep one base skill after each stage. Pair it with the same buddy to boost it or another to fuse. Each new skill replaces the last one.|Practice|Move or attack to begin|Tap a target or try Demo. You can’t take damage here.
Breezy Meadow|Echo Valley|Chime Heights|Twin Outposts|Cloud Spire
Dodge the red circles and take down both bats.|Duck behind rocks to stop charging bats.|Pink mages strike from afar. Keep moving.|Defeat the teal guard to break its shield link.|Break the guard’s link, then attack the Bat King. Stuns wear off faster on him.
BamBam|Pip|Ember|Frosty|Sprout
Melee • Physical|Ranged • Physical|Ranged • Fire|Ranged • Ice|Melee • Nature
Slam foes into walls|Pierce a line of foes|Blast nearby foes|Freeze and interrupt|Pull enemies closer
Power Rush|Sky Arrow|Pop Fireball|Frost Bell|Vine Spin|Quake Punch|Phase Arrow|Double Pop|Polar Bell|Twin Vines|Rocket Fist|Flame Punch|Glacier Rush|Briar Leap|Meteor Arrow|Ice Lance|Tether Shot|Flash Thaw|Fire Bloom|Frost Bloom
Dash into the first bat for 3 and knock it back. A crash deals 2 more to each bat involved.|Shoot through every bat in a line for 2 each. Rocks stop the arrow.|Burst at the first bat, rock or aim point for 3 area damage.|Deal 2 to the first bat, cancel its attack and freeze it for 1.5 s.|Deal 2 all around you. Pull enemies in and interrupt them for 0.6 s.|Rush for 4 and knock back. A crash sends out a shockwave for 3 more.|Pierce rocks and all bats in a line for 3 each.|Deal 3 in an area, then blast the same spot for 2 after 0.7 s.|Freeze a group for 1.8 s, interrupting attacks and dealing 3.|Pull foes in for 2 and bind for 0.8 s. Strike again for 2 after 0.7 s.|Punch through a line for 2 and push foes back. Collisions deal 2 more.|Dash for 4. Flames deal 3 to nearby bats.|Rush for 3, knock back and freeze for 1.3 s. Nearby bats take 1 and freeze. Crashes add 2.|Leap over rocks. Land for 3, pull enemies in and bind for 0.65 s.|Pierce for 2. Every hit sets off a blast for 1.|Pierce a line for 2 and freeze it for 1.25 s.|Drag a line of bats to the first hit for 3 and bind them for 0.8 s.|Freeze an area for 1 s and deal 2. Fire erupts for 2 after 0.7 s.|Pull foes in for 1, bind for 0.8 s and detonate the center for 3 after 0.7 s.|Pull nearby foes in for 3 and freeze them for 1.4 s.
`);
  register("es",`
Habilidades|Practicar|Jugar|Elige a tu compañero|Silenciar|Activar sonido|Cómo jugar|Cerrar|Idioma
Elegir personaje|Otra partida|Volver|Siguiente|Continuar|Pausa|Reiniciar|Restablecer|Demo|Esquivar|Atacar|Campo de práctica
Base|Mejora|Fusión|Daño|Recarga|s|Daño total|Elige un compañero|Conserva una habilidad base|Conectar y jugar|Conectando…|¡Conectados!
Fase {n}|¡Señal recuperada!|Vidas|Enemigos|¡Islas conectadas!|Sin señal|Escudo|¡Choque!|Ataques|Fase final|Fases superadas|Recuperas un corazón al ganar
Controles|Pulsa el suelo o usa WASD o las flechas para moverte.|Toca un enemigo para atacar. Mantén pulsado para apuntar a cámara lenta y suelta para atacar. J elige al más cercano.|Sal de la zona roja antes de que se llene. Espacio esquiva y Esc pausa.|Objetivo|Derrota a los murciélagos de las cinco islas. Elimina al guardián turquesa para romper su escudo.|Conserva una habilidad base por fase. Conéctate al mismo personaje para mejorarla o a otro para fusionarla. Cada habilidad sustituye a la anterior.|Práctica|Muévete o ataca para empezar|Toca un objetivo o prueba la demo. Aquí no recibes daño.
Prado del viento|Valle del eco|Cumbres sonoras|Torres gemelas|Aguja celeste
Esquiva los círculos rojos y vence a los dos murciélagos.|Usa las rocas para frenar las embestidas.|Los magos rosas atacan a distancia. Sigue en movimiento.|Vence al guardián turquesa para quitar el escudo.|Rompe el enlace y ataca al rey. Sus aturdimientos duran menos.
Pum Pum|Pío|Chispa|Nevín|Brote
Cuerpo a cuerpo|Tiro físico|Fuego a distancia|Hielo a distancia|Melé natural
Empuja a la pared|Atraviesa la fila|Explosión en área|Congela e interrumpe|Atrae enemigos
Embestida|Flecha celeste|Bola de fuego|Campana fría|Látigo de vid|Sísmico|Flecha etérea|Doble estallido|Campana polar|Vides gemelas|Puño cohete|Puño ardiente|Carga glacial|Salto espinoso|Flecha meteoro|Lanza de hielo|Flecha de vid|Deshielo|Flor de fuego|Flor de hielo
Carga, inflige 3 y empuja. El choque inflige 2 más a cada enemigo implicado.|Atraviesa una fila e inflige 2 a cada objetivo. Las rocas frenan la flecha.|Explota al tocar un enemigo, una roca o el punto elegido. Inflige 3 en área.|Inflige 2 al primer objetivo, interrumpe su ataque y congela 1,5 s.|Inflige 2 a tu alrededor, atrae e interrumpe durante 0,6 s.|Carga, inflige 4 y empuja. El choque genera una onda de 3.|Atraviesa rocas y enemigos e inflige 3 a cada uno.|Explota por 3 y repite por 2 tras 0,7 s.|Congela al grupo 1,8 s, interrumpe e inflige 3.|Atrae, inflige 2 y ata 0,8 s. Repite el golpe tras 0,7 s.|Atraviesa la fila, inflige 2 y empuja. El choque añade 2.|Carga por 4 e inflige 3 a los enemigos cercanos.|Carga por 3, congela 1,3 s y empuja. Los cercanos reciben 1 y se congelan. El choque añade 2.|Salta sobre las rocas, inflige 3 al caer, atrae y ata 0,65 s.|Atraviesa por 2. Cada impacto crea una explosión de 1.|Atraviesa por 2 y congela la fila 1,25 s.|Atrae la fila al primer impacto por 3 y ata 0,8 s.|Congela la zona 1 s por 2. Tras 0,7 s el fuego inflige 2 más.|Atrae por 1 y ata 0,8 s. El centro explota por 3 tras 0,7 s.|Atrae, inflige 3 y congela a los enemigos cercanos 1,4 s.
`);
  register("pt",`
Habilidades|Treinar|Jogar|Escolha seu parceiro|Silenciar|Ativar som|Como jogar|Fechar|Idioma
Escolher herói|Nova partida|Voltar|Próxima fase|Continuar|Pausa|Reiniciar|Repor alvos|Demo|Esquiva|Atacar|Campo de treino
Básica|Reforço|Fusão|Dano|Recarga|s|Dano total|Escolha um parceiro|Guarde uma habilidade básica|Conectar e jogar|Conectando…|Conectados!
Fase {n}|Sinal restaurado!|Vidas|Inimigos|Ilhas conectadas!|Sem sinal|Escudo|Colisão!|Ataques|Fase final|Fases concluídas|Recupere um coração por fase
Controles|Clique no chão ou use WASD ou as setas para andar.|Toque no inimigo para atacar. Segure para mirar em câmera lenta e solte para disparar. J mira no mais próximo.|Saia da área vermelha antes que ela encha. Use Espaço para esquivar e Esc para pausar.|Objetivo|Derrote os morcegos nas cinco ilhas. Elimine o guarda turquesa para quebrar o escudo.|Guarde uma habilidade básica por fase. Conecte o mesmo parceiro para reforçar ou outro para fundir. A nova habilidade substitui a anterior.|Treino|Mova-se ou ataque para iniciar|Toque no alvo ou use a opção Demo. Aqui você não sofre dano.
Prado da Brisa|Vale do Eco|Serra dos Sinos|Torres Gêmeas|Pico Celeste
Desvie dos círculos e derrote os dois morcegos.|Use rochas para barrar as investidas.|Magos rosas atacam de longe. Continue andando.|Elimine o guarda turquesa para quebrar o escudo.|Quebre o elo do guarda e ataque o rei. Ele se recupera mais rápido.
Pancada|Piu|Faísca|Floquinho|Broto
Físico de perto|Tiro físico|Fogo à distância|Gelo à distância|Natureza de perto
Jogue na parede|Atravesse a fila|Explosão em área|Congele e interrompa|Atraia inimigos
Investida|Flecha celeste|Bola de fogo|Sino de gelo|Cipó giratório|Abalo sísmico|Flecha etérea|Estouro duplo|Sino polar|Cipós gêmeos|Punho foguete|Soco de fogo|Carga glacial|Salto espinhoso|Flecha meteoro|Lança gelada|Flecha de cipó|Degelo|Flor de fogo|Flor de gelo
Avance, cause 3 e empurre. A colisão causa mais 2 a cada inimigo envolvido.|Atravesse a fila causando 2 por alvo. Rochas bloqueiam a flecha.|Explode no primeiro inimigo, rocha ou ponto de mira. Causa 3 em área.|Cause 2 ao primeiro alvo, interrompa o ataque e congele por 1,5 s.|Cause 2 ao redor, puxe e interrompa por 0,6 s.|Avance causando 4 e empurre. A colisão gera uma onda de 3.|Atravesse rochas e inimigos causando 3 em cada.|Exploda por 3 e de novo por 2 após 0,7 s.|Congele o grupo por 1,8 s, interrompa e cause 3.|Puxe, cause 2 e prenda por 0,8 s. Repita o golpe após 0,7 s.|Atravesse a fila, cause 2 e empurre. A colisão soma 2.|Avance por 4 e cause 3 aos inimigos próximos.|Avance por 3, empurre e congele por 1,3 s. Os próximos recebem 1 e congelam. A colisão soma 2.|Salte sobre rochas, cause 3 ao cair, puxe e prenda por 0,65 s.|Perfure por 2. Cada impacto cria uma explosão de 1.|Perfure por 2 e congele a fila por 1,25 s.|Puxe a fila para o primeiro alvo, cause 3 e prenda por 0,8 s.|Congele a área por 1 s e cause 2. Após 0,7 s, o fogo causa mais 2.|Puxe por 1 e prenda por 0,8 s. O centro explode por 3 após 0,7 s.|Puxe os inimigos próximos, cause 3 e congele por 1,4 s.
`);
  register("ru",`
Навыки|Тренировка|В бой|Выбери напарника|Выключить звук|Включить звук|Как играть|Закрыть|Язык
Выбор героя|Новый забег|Назад|Дальше|Продолжить|Пауза|Начать заново|Сброс целей|Показать|Рывок|Атака|Полигон
Основа|Усиление|Слияние|Урон|Откат|с|Всего урона|Выбери напарника|Сохрани один базовый навык|Связать и играть|Подключение…|Связь есть!
Этап {n}|Сигнал восстановлен!|Жизни|Врагов|Все острова на связи!|Связь потеряна|Щит|Удар!|Атак|Финал|Пройдено этапов|За победу даётся одно сердце
Управление|Нажимай на землю или двигайся с помощью WASD и стрелок.|Нажми на врага для атаки. Удерживай для прицела в замедлении, отпусти для удара. J атакует ближайшего.|Покинь красную зону до её заполнения. Пробел для рывка, Esc для паузы.|Цель игры|Победи летучих мышей на пяти островах. Бирюзовый страж даёт щит. Победи его первым.|Оставь один базовый навык. Тот же герой его усилит, а другой создаст слияние. Новый навык заменяет прежний.|Тренировка|Начни с движения или атаки|Нажми на цель или посмотри пример. Здесь не теряются жизни.
Луг ветров|Долина эха|Звонкие вершины|Парные башни|Небесный шпиль
Уворачивайся от красных кругов и победи двух мышей.|Прячься за камнями от рывков.|Розовые маги бьют издалека. Не стой на месте.|Победи бирюзового стража, чтобы снять щит.|Сними щит и атакуй короля. Он быстрее выходит из оглушения.
Бам-Бам|Чик|Искра|Снежок|Росток
Ближний бой|Стрелок|Маг огня|Маг льда|Боец леса
Толчок к стене|Пробивает ряд|Взрыв по области|Заморозка и срыв|Стягивает врагов
Натиск|Небострел|Огнешар|Криозвон|Вихрь лоз|Землетрясение|Сквозная стрела|Двойной взрыв|Полярный звон|Двойная лоза|Кулак-ракета|Огненный удар|Ледяной рывок|Прыжок шипов|Метеор|Копьё льда|Стрела лозы|Таяние|Огнецвет|Иней
Рывок наносит 3 и отбрасывает. При столкновении каждый враг получает ещё 2.|Пробивает ряд, нанося по 2. Камни останавливают стрелу.|Взрыв у первого врага, камня или цели наносит 3 по области.|Наносит 2, прерывает атаку и замораживает первую цель на 1,5 с.|Наносит 2 вокруг, притягивает и прерывает атаки на 0,6 с.|Удар на 4 отбрасывает. Столкновение вызывает волну на 3.|Пробивает камни и ряд врагов, нанося по 3.|Взрыв на 3, через 0,7 с ещё один на 2.|Наносит 3 группе, прерывает атаки и замораживает на 1,8 с.|Стягивает, наносит 2 и связывает на 0,8 с. Через 0,7 с бьёт снова.|Пробивает ряд на 2 и отбрасывает. Столкновение добавляет 2.|Рывок наносит 4 цели и 3 соседям.|Удар на 3 отбрасывает и замораживает на 1,3 с. Соседи получают 1 и замерзают. Столкновение добавляет 2.|Прыжок через камни наносит 3, притягивает и связывает на 0,65 с.|Пробивает на 2. Каждое попадание вызывает взрыв на 1.|Пробивает ряд на 2 и замораживает на 1,25 с.|Стягивает ряд к первой цели, наносит 3 и связывает на 0,8 с.|Замораживает на 1 с и наносит 2. Через 0,7 с огонь наносит ещё 2.|Притягивает на 1, связывает на 0,8 с. Через 0,7 с центр взрывается на 3.|Притягивает соседей, наносит 3 и замораживает на 1,4 с.
`);
  register("id",`
Buku Jurus|Coba Jurus|Mulai|Pilih teman pertamamu|Matikan suara|Nyalakan suara|Cara bermain|Tutup|Bahasa
Pilih teman|Main lagi|Kembali|Tahap berikut|Lanjutkan|Jeda|Ulangi|Atur ulang|Demo|Hindar|Serang|Arena latihan
Dasar|Penguatan|Gabungan|Daya|Jeda|dtk|Total kerusakan|Pilih teman|Simpan satu jurus dasar|Sambung & main|Menyambung…|Tersambung!
Tahap {n}|Sinyal kembali!|Nyawa|Sisa musuh|Semua pulau terhubung!|Sinyal putus|Perisai|Tabrak!|Serangan|Tahap akhir|Tahap selesai|Pulihkan satu hati setiap menang
Kontrol|Ketuk tanah atau gunakan WASD atau tombol panah untuk bergerak.|Ketuk musuh untuk menyerang. Tahan untuk membidik dalam gerak lambat, lalu lepaskan. J membidik musuh terdekat.|Keluar sebelum zona merah penuh. Spasi untuk menghindar, Esc untuk jeda.|Tujuan|Kalahkan kelelawar di lima pulau. Kalahkan penjaga hijau kebiruan untuk memutus perisai.|Simpan satu jurus dasar. Pilih teman yang sama untuk memperkuatnya atau teman lain untuk menggabungkannya. Jurus baru menggantikan yang lama.|Latihan|Bergerak atau serang untuk mulai|Ketuk sasaran atau pilih Demo. Kamu aman di sini.
Padang Angin|Lembah Gema|Bukit Lonceng|Menara Kembar|Puncak Awan
Hindari lingkaran merah dan kalahkan kedua kelelawar.|Berlindung di balik batu untuk menahan serbuan.|Penyihir merah muda menyerang dari jauh. Terus bergerak.|Kalahkan penjaga hijau kebiruan untuk memutus perisai.|Putus perisai lalu serang raja. Ia pulih lebih cepat dari efek kendali.
Bam Bam|Pipit|Bara|Salju|Tunas
Fisik dekat|Fisik jauh|Api jauh|Es jauh|Alam dekat
Hantam ke dinding|Tembus satu baris|Ledakan area|Bekukan dan gagalkan|Tarik musuh dekat
Seruduk|Panah Langit|Bola Api|Lonceng Es|Pusaran Sulur|Tinju Gempa|Panah Tembus|Ledakan Ganda|Lonceng Kutub|Sulur Kembar|Tinju Roket|Tinju Api|Terjang Es|Lompat Duri|Panah Meteor|Tombak Es|Panah Sulur|Es Membara|Bunga Api|Bunga Es
Terjang musuh pertama dengan daya 3 dan dorong. Benturan memberi 2 lagi ke tiap musuh yang bertabrakan.|Tembus satu baris dengan daya 2 per musuh. Batu menahan panah.|Ledakan berdaya 3 di musuh pertama, batu, atau titik bidik.|Hantam musuh pertama dengan daya 2, batalkan serangan dan bekukan 1,5 detik.|Serang sekitar dengan daya 2, tarik dan hentikan selama 0,6 detik.|Terjang dengan daya 4 dan dorong. Benturan memicu gelombang berdaya 3.|Tembus batu dan barisan dengan daya 3 per musuh.|Ledakan berdaya 3 lalu 2 setelah 0,7 detik.|Bekukan kelompok 1,8 detik, batalkan serangan dan beri 3 kerusakan.|Tarik dengan daya 2 dan ikat 0,8 detik. Ulangi setelah 0,7 detik.|Tembus barisan dengan daya 2 dan dorong. Benturan menambah 2.|Terjang dengan daya 4 dan beri 3 ke musuh sekitar.|Terjang dengan daya 3, dorong dan bekukan 1,3 detik. Musuh sekitar terkena 1 dan membeku. Benturan menambah 2.|Lompati batu, hantam dengan daya 3, tarik dan ikat 0,65 detik.|Tembus dengan daya 2. Tiap sasaran meledak dengan daya 1.|Tembus barisan dengan daya 2 dan bekukan 1,25 detik.|Tarik barisan ke sasaran pertama dengan daya 3 dan ikat 0,8 detik.|Bekukan area 1 detik dengan daya 2. Api memberi 2 lagi setelah 0,7 detik.|Tarik dengan daya 1 dan ikat 0,8 detik. Pusat meledak dengan daya 3 setelah 0,7 detik.|Tarik musuh sekitar dengan daya 3 dan bekukan 1,4 detik.
`);
  register("ja",`
スキル図鑑|試し打ち|冒険開始|最初の仲間を選ぼう|消音|音を出す|遊び方|閉じる|言語
仲間選びへ|もう一度|戻る|次の島|再開|一時停止|最初から|的を戻す|お手本|回避|攻撃|練習場
基本|強化|融合|威力|再使用|秒|合計ダメージ|つなぐ仲間を選ぼう|残す基本スキルをひとつ選ぼう|つないで出発|接続中…|接続成功！
ステージ {n}|電波が復活！|体力|残り|全島つながった！|通信が切れた|シールド|激突！|攻撃回数|最終ステージ|クリアした島|クリアでハートを1つ回復
操作方法|地面をタップ、またはWASDか矢印キーで移動。|敵をタップして攻撃。長押しで時間を遅くして狙い、離すと発動。Jで最寄りの敵を攻撃。|赤い範囲が満ちる前に外へ。スペースで回避、Escで一時停止。|冒険のルール|5つの島でコウモリを倒そう。青緑の守り役を先に倒すとシールドが消えるよ。|クリア後に残せる基本スキルは1つ。同じ仲間なら強化、違う仲間なら融合。前のスキルは新しい技に入れ替わるよ。|練習|移動か攻撃でスタート|的をタップするか「お手本」を選ぼう。ここではダメージを受けないよ。
そよ風の丘|こだまの谷|鈴の高原|ふたご砦|天空の塔
赤い円を避けて2匹を倒そう。|突進は岩陰でやり過ごそう。|ピンクの魔法使いは遠くから狙ってくるよ。|青緑の守り役を倒してシールドを消そう。|守り役を倒してから王様を攻撃。王様は早く立ち直るよ。
パンチ|ピヨ|ホノカ|ユキ|わかば
近接物理|遠距離物理|遠距離・炎|遠距離・氷|近接・自然
壁にぶつけて追撃|一直線に貫通|爆発でまとめて攻撃|凍らせて攻撃を中断|敵を引き寄せる
突撃パンチ|空の矢|ぽんぽん火球|氷の鈴|つる回転|地震パンチ|すり抜け矢|二段爆発|極地の鈴|双子のつる|ロケット拳|炎の拳|氷河突撃|いばら跳び|流星の矢|氷の槍|つるの矢|氷炎爆発|炎の花|霜の花
最初の敵に3ダメージを与え吹き飛ばす。衝突した敵にさらに2。|一直線に貫通して各2ダメージ。岩で止まる。|最初の敵、岩、または狙った地点で爆発。周囲に3ダメージ。|最初の敵に2ダメージ。攻撃を止めて1.5秒凍らせる。|周囲に2ダメージ。敵を引き寄せて0.6秒止める。|4ダメージで吹き飛ばす。激突で威力3の衝撃波。|岩を貫通して直線上の敵に各3ダメージ。|爆発で3ダメージ。0.7秒後に同じ場所にさらに2。|範囲内に3ダメージ。攻撃を止めて1.8秒凍らせる。|引き寄せて2ダメージと0.8秒の拘束。0.7秒後にもう一度攻撃。|直線上に2ダメージと吹き飛ばし。衝突でさらに2。|突撃で4ダメージ、周囲の敵には3。|3ダメージで吹き飛ばし1.3秒凍結。周囲にも1と凍結。衝突でさらに2。|岩を飛び越え着地で3ダメージ。引き寄せて0.65秒拘束。|貫通して2ダメージ。命中ごとに威力1の爆発。|貫通して各2ダメージと1.25秒の凍結。|最初の命中地点に敵を集めて3ダメージと0.8秒の拘束。|周囲に2ダメージと1秒の凍結。0.7秒後に炎で追加2。|引き寄せて1ダメージと0.8秒の拘束。0.7秒後に中心で威力3の爆発。|周囲の敵を引き寄せて3ダメージと1.4秒の凍結。
`);
  register("ko",`
스킬 도감|스킬 연습|모험 시작|첫 파트너를 고르세요|소리 끄기|소리 켜기|게임 방법|닫기|언어
캐릭터 선택|다시 도전|뒤로|다음 단계|계속하기|일시 정지|처음부터|표적 초기화|시범|회피|공격|훈련장
기본|강화|융합|피해|재사용|초|총 피해|연결할 파트너 선택|기본 스킬 하나를 남기세요|연결하고 출발|연결 중…|연결 완료!
{n}단계|신호 복구!|생명|남은 적|모든 섬 연결 완료!|연결 끊김|보호막|충돌!|공격 횟수|마지막 단계|완료한 단계|승리하면 하트 하나 회복
조작법|땅을 누르거나 WASD 또는 방향키로 이동하세요.|적을 누르면 공격합니다. 길게 누르면 시간이 느려지고 손을 떼면 발사합니다. J로 가장 가까운 적을 공격하세요.|빨간 구역이 차기 전에 피하세요. 스페이스로 회피하고 Esc로 멈춥니다.|목표|다섯 섬의 박쥐를 쓰러뜨리세요. 청록색 수호자를 먼저 쓰러뜨리면 보호막이 사라집니다.|매번 기본 스킬 하나만 남습니다. 같은 파트너와 연결하면 강화되고 다르면 융합됩니다. 새 스킬이 이전 스킬을 대체합니다.|연습|이동 또는 공격으로 시작|표적을 누르거나 시범을 보세요. 여기서는 피해를 입지 않습니다.
산들 초원|메아리 골짜기|방울 고원|쌍둥이 요새|구름 탑
빨간 원을 피해 두 마리를 쓰러뜨리세요.|바위 뒤에 숨어 돌진을 막으세요.|분홍 마법사는 멀리서 공격합니다. 계속 움직이세요.|청록색 수호자를 쓰러뜨려 보호막을 없애세요.|수호자부터 노린 뒤 왕을 공격하세요. 왕은 더 빨리 회복합니다.
팡팡|삐약이|불꽃이|눈송이|새싹이
근접 물리|원거리 물리|원거리 화염|원거리 얼음|근접 자연
벽에 밀쳐 추가 피해|한 줄로 관통|범위 폭발|얼려서 공격 차단|적을 끌어당김
돌진 펀치|하늘 화살|톡톡 불덩이|얼음 방울|덩굴 회전|지진 펀치|관통 화살|이중 폭발|극지 방울|쌍둥이 덩굴|로켓 주먹|불꽃 주먹|빙하 돌진|가시 도약|유성 화살|얼음 창|덩굴 화살|얼음불 폭발|불꽃송이|서리꽃
첫 적에게 3 피해를 주고 밀칩니다. 충돌한 적에게 2 추가 피해를 줍니다.|직선상의 적을 관통해 각각 2 피해를 줍니다. 바위에 막힙니다.|첫 적이나 바위 또는 조준 지점에서 폭발해 범위 피해 3을 줍니다.|첫 적에게 2 피해를 주고 공격을 끊어 1.5초간 얼립니다.|주위에 2 피해를 주고 끌어당겨 0.6초간 묶습니다.|4 피해를 주고 밀칩니다. 충돌하면 피해 3의 충격파가 생깁니다.|바위를 관통해 직선상의 적에게 각각 3 피해를 줍니다.|폭발로 3 피해를 준 후 0.7초 뒤 2 피해를 더 줍니다.|범위 피해 3을 주고 공격을 끊어 1.8초간 얼립니다.|끌어당겨 2 피해를 주고 0.8초간 묶습니다. 0.7초 후 반복합니다.|직선상의 적에게 2 피해를 주고 밀칩니다. 충돌 시 2 추가 피해를 줍니다.|돌진해 4 피해를 주고 주위 적에게 3 피해를 줍니다.|3 피해로 밀치고 1.3초간 얼립니다. 주위 적도 1 피해를 받고 얼어붙습니다. 충돌 시 2 추가 피해를 줍니다.|바위를 뛰어넘어 착지하며 3 피해를 주고 끌어당겨 0.65초간 묶습니다.|관통 피해 2를 주고 명중할 때마다 피해 1의 폭발이 일어납니다.|관통 피해 2를 주고 1.25초간 얼립니다.|첫 적에게 한 줄을 끌어모아 3 피해를 주고 0.8초간 묶습니다.|1초간 얼리고 2 피해를 줍니다. 0.7초 후 불로 2 추가 피해를 줍니다.|끌어당겨 1 피해를 주고 0.8초간 묶습니다. 0.7초 후 중심에 3 피해를 줍니다.|주변 적을 끌어당겨 3 피해를 주고 1.4초간 얼립니다.
`);
  register("ar",`
دليل المهارات|جرّب المهارات|ابدأ المغامرة|اختر رفيق البداية|كتم الصوت|تشغيل الصوت|طريقة اللعب|إغلاق|اللغة
اختيار الرفيق|مغامرة جديدة|رجوع|المرحلة التالية|متابعة|إيقاف مؤقت|إعادة البدء|إعادة الأهداف|عرض|تفادَ|هجوم|ساحة التدريب
أساسي|تعزيز|دمج|الضرر|الانتظار|ث|مجموع الضرر|اختر رفيق الاتصال|احتفظ بمهارة أساسية واحدة|اتصل والعب|جارٍ الاتصال…|تم الاتصال!
المرحلة {n}|عادت الإشارة!|القلوب|الأعداء|اتصلت كل الجزر!|انقطع الاتصال|درع|اصطدام!|الهجمات|المرحلة الأخيرة|المراحل المكتملة|تستعيد قلبًا عند الفوز
التحكم|اضغط على الأرض أو استخدم الأسهم أو WASD للتحرك.|اضغط على عدو لمهاجمته. اضغط مطولًا للتصويب بالحركة البطيئة ثم ارفع إصبعك. يستهدف J أقرب عدو.|اخرج من المنطقة الحمراء قبل امتلائها. زر المسافة للتفادي وEsc للإيقاف المؤقت.|هدف اللعبة|اهزم الخفافيش في الجزر الخمس. اهزم الحارس الفيروزي أولًا لكسر درع من يحميه.|احتفظ بمهارة أساسية واحدة. اختر الرفيق نفسه لتعزيزها أو رفيقًا مختلفًا لدمجها. تحل المهارة الجديدة محل السابقة.|تدريب|تحرك أو هاجم للبدء|اضغط على هدف أو اختر العرض. لن تتلقى ضررًا هنا.
مرج النسيم|وادي الصدى|تل الأجراس|البرجان|قمة السحاب
تفادَ الدوائر الحمراء واهزم الخفاشين.|احتمِ بالصخور لصد الاندفاع.|يهاجم السحرة الورديون من بعيد. واصل التحرك.|اهزم الحارس الفيروزي لكسر الدرع.|اهزم الحارس ثم هاجم الملك. يتعافى من التجميد بسرعة أكبر.
بام بام|زقزوق|جمرة|ثلجي|برعم
اشتباك بدني|رمي بدني|نار عن بعد|جليد عن بعد|اشتباك طبيعي
ادفع نحو الجدار|اخترق صفًا|انفجار واسع|جمّد وأوقف الهجوم|اسحب الأعداء
اندفاع|سهم السماء|كرة النار|جرس الجليد|دوامة الكروم|قبضة الزلزال|السهم الخارق|انفجار مزدوج|جرس القطب|كرمتان|القبضة الطائرة|لكمة اللهب|اندفاع الجليد|قفزة الشوك|سهم الشهاب|رمح الجليد|سهم الكرمة|ذوبان خاطف|زهرة النار|زهرة الصقيع
اندفع بقوة 3 وادفع أول عدو. يسبب الاصطدام ضررًا إضافيًا قدره 2 لكل عدو يصطدم.|اخترق الصف بقوة 2 لكل عدو. توقف الصخور السهم.|تنفجر الكرة عند أول عدو أو صخرة أو نقطة التصويب بقوة 3 في المنطقة.|أصب أول عدو بقوة 2 وأوقف هجومه وجمّده لمدة 1.5 ث.|أصب المحيطين بقوة 2 واسحبهم وعطّلهم لمدة 0.6 ث.|ادفع بقوة 4. يطلق الاصطدام موجة بقوة 3.|اخترق الصخور وصف الأعداء بقوة 3 لكل عدو.|انفجار بقوة 3 ثم آخر بقوة 2 بعد 0.7 ث.|جمّد المجموعة لمدة 1.8 ث وأوقف الهجوم بقوة 3.|اسحب بقوة 2 وقيّد لمدة 0.8 ث. كرر الضربة بعد 0.7 ث.|اخترق الصف بقوة 2 وادفعه. يضيف الاصطدام 2.|اندفع بقوة 4 وأصب المحيطين بقوة 3.|اندفع بقوة 3 وادفع وجمّد لمدة 1.3 ث. يتجمد القريبون ويتلقون 1. يضيف الاصطدام 2.|اقفز فوق الصخور وأصب بقوة 3 واسحب وقيّد لمدة 0.65 ث.|اخترق بقوة 2. تسبب كل إصابة انفجارًا بقوة 1.|اخترق الصف بقوة 2 وجمّده لمدة 1.25 ث.|اسحب الصف إلى أول هدف بقوة 3 وقيّد لمدة 0.8 ث.|جمّد المنطقة لمدة ثانية بقوة 2. بعد 0.7 ث تضرب النار بقوة 2.|اسحب بقوة 1 وقيّد لمدة 0.8 ث. ينفجر المركز بقوة 3 بعد 0.7 ث.|اسحب المحيطين بقوة 3 وجمّدهم لمدة 1.4 ث.
`);
  const touch={
    en:["Move the stick to start","Auto attack","Drag the stick to move. Release to stop. Steer clear of red zones.","Your buddy aims and attacks automatically when a foe is in reach and the bar is full. Move closer for melee attacks."],
    ru:["Сдвиньте стик, чтобы начать","Автоатака","Ведите стик, чтобы двигаться. Отпустите его, чтобы остановиться. Избегайте красных зон.","Когда шкала заполнена и враг в пределах досягаемости, герой сам целится и атакует. Для ближнего боя подойдите поближе."],
    es:["Mueve la palanca para empezar","Ataque auto.","Arrastra la palanca para moverte y suéltala para parar. Esquiva las zonas rojas.","Con la barra llena, tu personaje apunta y ataca automáticamente a los enemigos a su alcance. Acércate para atacar cuerpo a cuerpo."],
    pt:["Mova o controle para começar","Ataque auto.","Arraste o controle para se mover e solte para parar. Evite as áreas vermelhas.","Quando a barra estiver cheia e houver um inimigo ao alcance, o personagem mira e ataca sozinho. Aproxime-se para atacar corpo a corpo."],
    zh:["推动摇杆开始","自动攻击","拖动摇杆移动，松手停步。赶在红色区域蓄满前离开。","进度条满后，伙伴会自动瞄准并攻击范围内的敌人。近战需要你先走近敌人。"],
    ar:["حرّك العصا للبدء","هجوم تلقائي","اسحب العصا للتحرك وأفلتها للتوقف. تجنّب المناطق الحمراء.","عند امتلاء الشريط، يصوّب رفيقك ويهاجم تلقائيًا إذا كان العدو في المدى. اقترب من العدو للقتال القريب."],
    ja:["スティックを動かして開始","自動攻撃","スティックを倒して移動し、離すと止まります。赤い範囲から逃げましょう。","ゲージが満タンになると、射程内の敵を自動で狙って攻撃します。近接攻撃のときは敵に近づきましょう。"],
    ko:["스틱을 움직여 시작","자동 공격","스틱을 밀어 이동하고 손을 떼면 멈춰요. 붉은 구역을 피하세요.","게이지가 가득 차면 사거리 안의 적을 자동으로 조준하고 공격해요. 근접 공격은 적에게 다가가야 해요."],
    id:["Gerakkan stik untuk mulai","Serang otomatis","Geser stik untuk bergerak dan lepaskan untuk berhenti. Hindari zona merah.","Saat bilah penuh, karaktermu otomatis membidik dan menyerang musuh dalam jangkauan. Dekati musuh untuk serangan jarak dekat."]
  };
  for(const [code,item] of Object.entries(dict)){
    [item.stick,item.auto,item.stickHelp,item.autoHelp]=touch[code];
  }
  function change(code){
    if(!Object.hasOwn(dict,code))code="en";
    const l=dict[code];
    Wi.text=l; Wi.lang=code;
    Wi.heroes.forEach((h,i)=>{h.name=l.names[i];h.role=l.roles[i]});
    order.forEach((key,i)=>{
      const s=Wi.skills[key];
      s.name=l.skills[i];s.desc=l.descriptions[i];
      s.summary=i<5?l.short[i]:s.desc;
      s.type=i<5?l.base:i<10?l.boost:l.mix;
    });
    if(typeof document!=="undefined"){
      document.documentElement.lang=code;
      document.documentElement.dir=code==="ar"?"rtl":"ltr";
      document.title="Wi-Fight · "+l.title;
    }
  }
  Object.assign(Wi,{languages,change});
  let code="en";
  try{code=localStorage.getItem("wi-fight-locale")||code}catch{}
  change(code);
})(typeof window!=="undefined"?window.Wi:globalThis.Wi);
