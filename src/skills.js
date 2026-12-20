// 角色顺序同时决定图集位置。合体只从当前两枚基础技能中选一枚。
(function (root) {
  "use strict";
  const heroes = [
    { id: 0, name: "拳团团", role: "近战物理", icon: "fist", color: "#ed5473", deep: "#be345a", soft: "#ffacbc", light: "#ffedf1", tip: "把对手逼到石头或场边，再正面出拳。" },
    { id: 1, name: "啾啾", role: "远程物理", icon: "bow", color: "#f3a327", deep: "#b96a0c", soft: "#ffd66c", light: "#fff7d9", tip: "横向走位，让多个敌人排成一条直线。" },
    { id: 2, name: "火花喵", role: "远程火法", icon: "fire", color: "#ff7040", deep: "#d04a23", soft: "#ffb077", light: "#ffede0", tip: "瞄准敌群中间，也可以借岩石引爆火球。" },
    { id: 3, name: "冰泡泡", role: "远程冰法", icon: "ice", color: "#32a7ef", deep: "#1679ca", soft: "#87dcff", light: "#e3f7ff", tip: "留意敌人脚下的红圈，快蓄满时冻住它。" },
    { id: 4, name: "芽芽兔", role: "近战自然", icon: "leaf", color: "#65bc42", deep: "#388932", soft: "#b6ec77", light: "#f0ffdc", tip: "钻进敌群，拉拢后趁它们停手时撤出红圈。" }
  ];
  // 数值以 960 × 540 的场地和秒为单位。攻击判定与瞄准预览共用这组参数。
  const skills = {};
  function define(key, name, shape, range, power, cooldown, summary, desc, effects = {}) {
    const parts = key.split("").map(Number);
    const type = parts.length === 1 ? "基础" : parts[0] === parts[1] ? "强化" : "融合";
    skills[key] = { key, parts, name, shape, range, power, cooldown, summary, desc, type, ...effects };
  }

  define("0", "破阵撞", "dash", 205, 3, 1.2, "击退撞墙，追加伤害",
    "冲向首个敌人，打出 3 点伤害并击退。撞墙、岩石或其他敌人时，碰撞双方再受 2 点伤害。", {push: 148});
  define("1", "穿云箭", "line", 830, 2, 1.05, "一箭贯穿整排敌人",
    "射出直线长箭，对沿途所有敌人各造成 2 点伤害。岩石会挡住箭。");
  define("2", "爆米火球", "orb", 565, 3, 1.65, "火球爆炸，范围伤害",
    "火球碰到第一个敌人、岩石或到达落点时爆炸，对周围敌人造成 3 点伤害。", {radius: 110});
  define("3", "霜铃弹", "orb", 615, 2, 1.45, "冻结目标，打断蓄力",
    "冰弹命中首个敌人，造成 2 点伤害并冻结 1.5 秒，取消它正在蓄力的攻击。", {freeze: 1.5});
  define("4", "藤蔓回旋", "ring", 165, 2, 1.3, "聚拢敌人，打断攻击",
    "挥动藤蔓，对身边敌人造成 2 点伤害。将它们拉向自己，打断攻击并缠住 0.6 秒。", {radius: 165, pull: true, root: .6});

  define("00", "震山拳", "dash", 245, 4, 1.3, "重拳击退，碰撞震地",
    "重拳造成 4 点伤害并击退。碰撞时在撞点产生冲击波，周围敌人再受 3 点伤害。", {push: 200, shock: 108});
  define("11", "破界箭", "line", 1100, 3, 1.15, "无视岩石，贯穿全场",
    "蓄满弓弦的箭能穿过岩石，命中沿途所有敌人，各造成 3 点伤害。", {pierceRock: true});
  define("22", "连环爆米花", "orb", 570, 3, 1.95, "双重爆炸，封锁区域",
    "火球爆炸造成 3 点伤害，0.7 秒后在同一位置再次爆炸，追加 2 点伤害。", {radius: 132, echo: 2});
  define("33", "极地霜铃", "orb", 625, 3, 1.85, "大范围冻结与打断",
    "冰弹碎裂成霜雾，范围内敌人受到 3 点伤害，停止蓄力并冻结 1.8 秒。", {radius: 112, freeze: 1.8});
  define("44", "双生藤环", "ring", 205, 2, 1.65, "拉拢后再绞击一次",
    "拉拢身边敌人，造成 2 点伤害并缠住 0.8 秒。0.7 秒后在原地再绞击 2 点。", {radius: 205, pull: true, root: .8, echo: 2});

  define("01", "飞拳贯阵", "line", 670, 2, 1.5, "远程贯穿，沿线击退",
    "拳风贯穿沿途敌人，造成 2 点伤害并击退。撞到障碍或其他敌人时追加 2 点伤害。", {push: 129});
  define("02", "焰爆拳", "dash", 228, 4, 1.55, "突进后引爆火环",
    "突进重击造成 4 点伤害。命中处爆发火环，其他附近敌人受到 3 点伤害。", {radius: 132, splash: 3});
  define("03", "碎冰冲", "dash", 245, 3, 1.6, "冰冻结界，击退撞墙",
    "冲拳造成 3 点伤害，冻结并击退目标。撞上障碍时追加 2 点，周围敌人一起冻结。", {push: 143, freeze: 1.3, radius: 94, splash: 1});
  define("04", "荆棘跃击", "leap", 264, 3, 1.7, "跃过岩石，落地聚怪",
    "跳到指定地点，落地造成 3 点范围伤害并将敌人拉到身边，缠住 0.65 秒。", {radius: 156, pull: true, root: .65, pierceRock: true});
  define("12", "流星火箭", "line", 740, 2, 1.8, "每个命中点都会爆炸",
    "贯穿箭对沿途敌人造成 2 点伤害，命中每个敌人时额外引发一次 1 点范围爆炸。", {burst: 90});
  define("13", "冰棱长箭", "line", 775, 2, 1.6, "直线贯穿，整排冻结",
    "冰箭贯穿沿途敌人，各造成 2 点伤害，打断它们的攻击并冻结 1.25 秒。", {freeze: 1.25});
  define("14", "牵藤箭", "line", 745, 3, 1.55, "将一列敌人束在一起",
    "箭矢将沿途敌人拉向首个命中点，各造成 3 点伤害并缠住 0.8 秒。", {pull: true, root: .8});
  define("23", "冰火脆爆", "orb", 565, 2, 1.9, "先冻住，再引爆",
    "霜环造成 2 点伤害并冻结 1 秒。0.7 秒后火焰在同一位置爆炸，追加 2 点伤害。", {radius: 116, freeze: 1, echo: 2});
  define("24", "焰心花", "orb", 490, 1, 1.95, "远程聚怪，花心爆炸",
    "藤球把敌人拉向花心，造成 1 点伤害并缠住 0.8 秒。0.7 秒后花心爆炸，追加 3 点伤害。", {radius: 154, pull: true, root: .8, echo: 3, echoRadius: 87});
  define("34", "霜花绽放", "ring", 185, 3, 1.65, "聚拢并冻结四周敌人",
    "冰藤卷起身边敌人，各造成 3 点伤害，拉到自己身边并冻结 1.4 秒。", {radius: 185, pull: true, freeze: 1.4});

  function combine(a, b) {
    if (!heroes[a] || !heroes[b]) throw new RangeError("请选择两个基础技能");
    return skills[[a, b].sort().join("")];
  }
  function choices(skill) { return [...new Set(skill.parts)]; }
  const data = {heroes, skills, combine, choices};
  if (typeof module !== "undefined" && module.exports) module.exports = data;
  else root.Wi = data;
})(globalThis);
